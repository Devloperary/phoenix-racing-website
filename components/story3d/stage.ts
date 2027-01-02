// The engine behind the 3D scenes (Ashwath page, Garage). It owns the renderer, the camera path that follows the scroll,
// the tour that scrolls by itself, dragging, the labels, and the picture quality. What is in a scene, and how it moves, lives in car.ts and tsac.ts.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { whenLoaded } from "@/lib/loading";
import { Lens } from "./lens";
import { loadTextures, type TextureName, type Textures } from "./textures";

export type Vec = [number, number, number];
/** One camera stop: direction to look from, point to look at, half width and half height that must fit, focus point, lens opening. */
type Stop = { from: Vec; at: Vec; w: number; h: number; focus: Vec; open: number; /** lift the picture on phones */ lift?: number; /** move the picture on wide screens, in half screens: right, down */ pan?: [number, number] };

type Frame = {
  /** scroll position in stops, 0 .. last */
  p: number;
  /** the stop we are leaving, and how far we are to the next one (0..1) */
  i: number;
  f: number;
  /** seconds since the last drawn frame, and scroll movement in stops */
  dt: number;
  moved: number;
  /** seconds the scene has been playing */
  clock: number;
  /** what the buttons at the last stop show, what they showed before, and how far the change is (0..1) */
  mode: string;
  before: string;
  mix: number;
  atEnd: boolean;
};
export type Actor = {
  update(f: Frame): void;
  /** does anything move by itself at this scroll position? */
  alive(p: number): boolean;
  /** extra camera distance (0 = none) and extra turn, for the current frame */
  camera?(f: Frame): { back: number; turn: number };
};
type Label = { text: string; dx: number; dy: number; at(v: THREE.Vector3): THREE.Vector3; opacity(f: Frame): number };
export type Kit = {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  root: HTMLElement;
  textures: Textures;
  small: boolean;
  /** phone or laptop graphics: keep things light */
  modest: boolean;
  still: boolean;
  redraw(): void;
  redrawShadow(): void;
  addLabel(l: Label): void;
};
export type SceneDef = {
  model: string;
  /** size of the model file, for the loading counter: a server that compresses it doesn't say */
  bytes: number;
  textures: TextureName[];
  stops: Stop[];
  /** camera buttons: [angle from above, angle around] */
  views: Record<string, [number, number]>;
  build(kit: Kit, model: THREE.Group): Promise<Actor> | Actor;
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = THREE.MathUtils.lerp;
const TAU = Math.PI * 2;
const PAN: [number, number] = [0.34, -0.02];
// The tour: left alone for this long, the page scrolls itself to the next stop, stays long enough to read it, and goes on.
const IDLE = 2;
const RIDE = 1.6; // seconds from one stop to the next
/** the scenes that fill the screen now: a page can hold more than one, and they share the `in-3d` class */
const full = new Set<HTMLElement>();
const fills = (scene: HTMLElement, yes: boolean) => {
  full[yes ? "add" : "delete"](scene);
  document.documentElement.classList.toggle("in-3d", full.size > 0);
};
const reading = (text: string) => clamp(0.8 + text.trim().split(/\s+/).length * 0.13, 2, 5);
/** the same turn, the short way round */
const short = (a: number) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

const SKY = new THREE.Color("#030c14");
export const HORIZON = new THREE.Color("#0a2132");

/** Lamps as [x, y, z, width, height, strength, colour], baked into an environment map for the reflections. */
export type Lamp = [number, number, number, number, number, number, string?];
export function light(kit: Kit, lamps: Lamp[], base: Vec, aim: number) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(...base);
  for (const [x, y, z, w, h, strength, color = "#ffffff"] of lamps) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, aim, 0);
    room.add(m);
  }
  const p = new THREE.PMREMGenerator(kit.renderer);
  kit.scene.environment = p.fromScene(room, 0.008).texture;
  p.dispose();
  // a soft glow at the horizon, so black parts keep their outline
  const sky = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { a: { value: HORIZON }, b: { value: SKY } },
    vertexShader: "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 v;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(a,b,smoothstep(-.02,.42,normalize(v).y)),1.);}",
  });
  kit.scene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), sky));
}
/** The key light, the only one that casts the shadow map. */
export function keyLight(kit: Kit, color: string, strength: number, from: Vec, aim: number, box: Vec) {
  const l = new THREE.DirectionalLight(color, strength);
  l.position.set(...from);
  l.target.position.set(0, aim, 0);
  l.castShadow = true;
  l.shadow.mapSize.setScalar(kit.modest ? 2048 : 3072);
  l.shadow.radius = kit.modest ? 3 : 5;
  l.shadow.bias = -0.0003;
  l.shadow.normalBias = 0.01;
  Object.assign(l.shadow.camera, { left: -box[0], right: box[0], top: box[1], bottom: -box[2], near: 0.5, far: 11 });
  kit.scene.add(l, l.target);
}

/** A mesh from the model file with full-precision numbers in scene space, and its baked occlusion as `ao`. */
export function unpack(o: THREE.Mesh, pivot = new THREE.Vector3()) {
  const from = o.geometry.attributes;
  const n = from.position.count;
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  const v = new THREE.Vector3();
  const turn = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(from.position, i).applyMatrix4(o.matrixWorld).sub(pivot).toArray(pos, i * 3);
    v.fromBufferAttribute(from.normal, i).applyMatrix3(turn).normalize().toArray(nor, i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setIndex(o.geometry.index);
  if (from.uv) g.setAttribute("uv", from.uv);
  if (from.color) {
    const a = new Float32Array(n);
    for (let i = 0; i < n; i++) a[i] = from.color.getX(i);
    g.setAttribute("ao", new THREE.BufferAttribute(a, 1));
  }
  return g;
}

/** /ashwath?fps shows the frame rate while a scene moves. Add &fixed to switch the phone version off. */
function makeMeter() {
  const box = document.getElementById("fps") ?? document.createElement("output");
  box.id = "fps";
  box.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:999;padding:8px 12px;border-radius:8px;background:#000;color:#fff;font:600 15px monospace";
  document.body.append(box);
  const times: number[] = [];
  let seen = 0;
  return (ms: number, pixels: number) => {
    if (++seen <= 120 || ms > 250) return; // let it settle first
    times.push(ms);
    if (times.length % 30) return;
    const mean = times.reduce((a, b) => a + b) / times.length;
    const slow = [...times].sort((a, b) => a - b)[Math.floor(times.length * 0.95)];
    box.textContent = `${Math.round(1000 / mean)} fps | slowest ${Math.round(1000 / slow)} | ${(pixels / 1e6).toFixed(1)}M px | ${times.length}`;
  };
}

/** Starts a scene inside `root`. Returns a function that stops it and frees its memory. */
export function mountStage(root: HTMLElement, def: SceneDef, on: { progress(v: number): void; ready(): void; fail(e: unknown): void }) {
  const host = root.querySelector<HTMLElement>(".s3d-canvas")!;
  const page = root.querySelector<HTMLElement>(".s3d-page")!;
  const tags = root.querySelector<HTMLElement>(".s3d-labels")!;
  const words = [...root.querySelectorAll<HTMLElement>(".s3d-stop")];
  const heads = words.map((w) => w.querySelector<HTMLElement>("h1, h2, h3"));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(pointer: coarse)").matches || innerWidth < 700;
  const mouse = matchMedia("(hover: hover)").matches;
  const stop = new AbortController();
  const listen = { signal: stop.signal };

  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NoToneMapping;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
  const dpr = Math.min(devicePixelRatio, 2);
  // The scene is drawn with at most this many pixels and scaled up to the screen. Laptop and phone graphics start lower;
  // `adapt` below then finds what the device can draw 60 times a second.
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const chip = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  const query = new URLSearchParams(location.search);
  const fixed = query.has("fixed");
  const meter = query.has("fps") ? makeMeter() : null;
  const modest = !fixed && (small || /intel|adreno|mali|powervr|swiftshader|basic render/i.test(chip));
  let pixels = modest ? 1e6 : 3e6;
  // four samples per pixel are cheap on phones and on big graphics cards, but not on laptop chips
  const lens = new Lens(renderer, modest ? 16 : 24, modest && !small ? 2 : 4);

  // ---- stops
  const stops = def.stops.map((s) => ({
    ...s,
    turn: new THREE.Spherical().setFromVector3(new THREE.Vector3(...s.from).normalize()),
    at: new THREE.Vector3(...s.at),
    focus: new THREE.Vector3(...s.focus),
  }));
  for (let i = 1; i < stops.length; i++) stops[i].turn.theta = stops[i - 1].turn.theta + short(stops[i].turn.theta - stops[i - 1].turn.theta);
  const last = stops.length - 1;

  // ---- state
  let actor: Actor | undefined;
  let p = 0;
  let goal = 0;
  let need = 3; // frames still to draw
  let clock = 0;
  let mode = root.querySelector<HTMLElement>("[data-mode]")?.dataset.mode ?? "";
  let before = mode;
  let mixed = 1;
  // drag: where the hand has turned the scene to, and where it is easing towards
  let yaw = 0;
  let pitch = 0;
  let yawTo = 0;
  let pitchTo = 0;
  let view: { theta: number; phi: number; a: number; b: number; c: number; e: number; t: number; done: boolean } | null = null;
  const redraw = () => {
    need = Math.max(need, 2);
  };

  const labels: (Label & { el: HTMLElement; line: SVGLineElement; box: HTMLElement; half: number; seen: string })[] = [];
  const kit: Kit = {
    scene,
    renderer,
    root,
    textures: {} as Textures,
    small,
    modest,
    still,
    redraw,
    redrawShadow: () => {
      renderer.shadowMap.needsUpdate = true;
    },
    addLabel(l) {
      const el = document.createElement("div");
      el.className = "s3d-label";
      el.innerHTML = `<i></i><svg width="1" height="1"><line x1="0" y1="0" x2="${l.dx}" y2="${l.dy}"/></svg><span></span>`;
      const box = el.querySelector("span")!;
      box.textContent = l.text;
      tags.append(el);
      labels.push({ ...l, el, line: el.querySelector("line")!, box, half: 0, seen: "0.00" });
    },
  };

  // ---- size, scroll
  let awake = true;
  const wide = () => cam.aspect > 1.05;
  const size = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    if (!awake) {
      // far off screen: give the picture memory back
      renderer.setPixelRatio(1);
      renderer.setSize(2, 2, false);
      lens.size(2, 2);
      return;
    }
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    const scale = Math.min(1, Math.sqrt(pixels / (w * h * dpr * dpr)));
    lens.size(Math.round(w * dpr * scale), Math.round(h * dpr * scale));
    redraw();
  };
  // Every stop has its text on screen while the camera rests there, so the camera runs a quarter stop behind the scroll.
  const lag = 0.24;
  const scrolled = () => {
    const r = root.getBoundingClientRect();
    const u = clamp(-r.top / Math.max(1, r.height - innerHeight)) * last;
    const e = last - 1 + lag;
    const at = u < e ? Math.max(0, u - lag) : last - 1 + (u - e) / (last - e);
    return still ? Math.round(at) : at;
  };
  addEventListener(
    "scroll",
    () => {
      goal = scrolled();
      rest();
      redraw();
    },
    { passive: true, ...listen },
  );
  const watchSize = new ResizeObserver(() => {
    size();
    goal = scrolled();
  });
  watchSize.observe(host);

  // ---- drag to turn; vertical swipes still scroll the page
  let hand: { x: number; y: number; yaw: number; pitch: number; mouse: boolean } | null = null;
  page.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target instanceof Element && e.target.closest("button, a")) return;
      hand = { x: e.clientX, y: e.clientY, yaw: yawTo, pitch: pitchTo, mouse: e.pointerType === "mouse" };
      page.classList.add("is-held");
    },
    listen,
  );
  addEventListener(
    "pointermove",
    (e) => {
      if (!hand) return;
      yawTo = hand.yaw - ((e.clientX - hand.x) / innerWidth) * (small ? 3.4 : 4.2);
      if (hand.mouse) pitchTo = clamp(hand.pitch + ((e.clientY - hand.y) / innerHeight) * 1.2, -0.5, 0.9);
      redraw();
    },
    listen,
  );
  const drop = () => {
    hand = null;
    page.classList.remove("is-held");
  };
  addEventListener("pointerup", drop, listen);
  addEventListener("pointercancel", drop, listen);

  // ---- the tour: any wheel, touch, key or click stops it at once, and it carries on after IDLE seconds
  let ride: { from: number; to: number; t: number } | null = null;
  let wait = Infinity;
  const hold = () => {
    ride = null;
    if (wait < Infinity) wait = IDLE;
  };
  const html = document.documentElement.classList;
  const tour = (dt: number) => {
    if (hand || html.contains("tour-off") || html.contains("menu-open")) return hold();
    // someone is on a link here with the mouse or the keyboard: moving on would take it away from them
    if (root.querySelector(mouse ? "a:hover, :focus-visible:not([data-play])" : ":focus-visible:not([data-play])")) return hold();
    if (ride) {
      ride.t = Math.min(1, ride.t + dt / RIDE);
      scrollTo(0, mix(ride.from, ride.to, ramp(0, 1, ride.t)));
      if (ride.t === 1) {
        ride = null;
        wait = reading(words[Math.round(scrolled())]?.textContent ?? "");
      }
      return;
    }
    if ((wait -= dt) > 0) return;
    const at = scrolled();
    const r = root.getBoundingClientRect();
    if (at > last - 0.02 || r.top > 1 || r.bottom < innerHeight - 1) return;
    const next = Math.floor(at + 1.02);
    const u = next < last ? next + lag : last;
    ride = { from: scrollY, to: scrollY + r.top + ((r.height - innerHeight) * u) / last, t: 0 };
  };
  if (last && !still) {
    for (const e of ["wheel", "touchstart", "touchmove", "keydown", "pointerdown"]) addEventListener(e, hold, { passive: true, ...listen });
    // one switch for every scene on the page
    root.querySelector("[data-play]")?.addEventListener(
      "click",
      () => {
        const off = document.documentElement.classList.toggle("tour-off");
        for (const b of document.querySelectorAll("[data-play]")) b.setAttribute("aria-label", off ? "Play the tour" : "Pause the tour");
        wait = 0.2;
      },
      listen,
    );
  }

  // ---- buttons at the last stop
  const look = new THREE.Spherical();
  const setMode = (m: string, now = false) => {
    if (m === mode) return;
    before = mode;
    mode = m;
    mixed = still || now ? 1 : 0;
    for (const b of root.querySelectorAll<HTMLElement>("[data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === m));
    redraw();
  };
  const firstMode = mode;
  page.addEventListener(
    "click",
    (e) => {
      const b = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-mode], [data-view]") : null;
      if (b?.dataset.mode) setMode(b.dataset.mode);
      const v = b?.dataset.view && def.views[b.dataset.view];
      if (v) {
        const now = (view ? view.theta : stops[last].turn.theta) + yaw;
        view = { theta: now, phi: look.phi, a: now, b: now + short(v[1] - now), c: look.phi, e: v[0], t: still ? 1 : 0, done: false };
        yaw = yawTo = pitch = pitchTo = 0;
        redraw();
      }
    },
    listen,
  );

  // ---- one frame
  const target = new THREE.Vector3();
  const focus = new THREE.Vector3();
  const v3 = new THREE.Vector3();
  const facing = new THREE.Vector3();
  const reach = (s: (typeof stops)[number]) => {
    const t = Math.tan((cam.fov * Math.PI) / 360);
    return Math.max(s.h / (t * (wide() ? 1 : 0.72)), s.w / (t * cam.aspect * (wide() ? 0.8 : 1.06)));
  };
  function draw(dt: number, moved: number) {
    const i = clamp(Math.floor(p), 0, Math.max(0, last - 1));
    const f = p - i;
    const k = ramp(0.1, 0.9, f);
    const A = stops[i];
    const B = stops[Math.min(last, i + 1)];
    const frame: Frame = { p, i, f, dt, moved, clock, mode, before, mix: mixed, atEnd: last > 0 && p > last - 0.01 };
    const extra = actor!.camera?.(frame) ?? { back: 0, turn: 0 };

    target.lerpVectors(A.at, B.at, k);
    target.y -= extra.back * 0.45;
    focus.lerpVectors(A.focus, B.focus, k);
    look.set(
      Math.exp(mix(Math.log(reach(A)), Math.log(reach(B)), k)) * (1 + extra.back),
      clamp(mix(A.turn.phi, B.turn.phi, k) - pitch, 0.12, 1.54),
      mix(A.turn.theta, B.turn.theta, k) + yaw + extra.turn,
    );
    if (view) {
      look.theta = view.theta + yaw;
      look.phi = clamp(view.phi - pitch, 0.05, 1.54);
    }
    cam.position.setFromSpherical(look).add(target);
    cam.position.y = Math.max(cam.position.y, 0.07);
    cam.lookAt(target);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    // make room for the text: to the left on wide screens, below on tall ones
    const end = last ? ramp(last - 0.8, last - 0.1, p) : 0;
    const [ax, ay] = A.pan ?? PAN;
    const [bx, by] = B.pan ?? PAN;
    cam.projectionMatrix.elements[8] = wide() ? -mix(ax, bx, k) * (1 - end) : 0;
    cam.projectionMatrix.elements[9] = wide() ? mix(ay, by, k) : -0.21 - mix(A.lift ?? 0, B.lift ?? 0, k);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();

    actor!.update(frame);

    // labels, kept inside the screen and off the headings
    const w = host.clientWidth;
    const h = host.clientHeight;
    const head = !wide() && p < last - 0.3 ? heads[Math.round(p)]?.getBoundingClientRect() : undefined;
    for (const l of labels) {
      let o = l.opacity(frame);
      if (o > 0.01) {
        l.at(v3).project(cam);
        const x = ((v3.x + 1) / 2) * w;
        const y = ((1 - v3.y) / 2) * h;
        l.half ||= l.box.offsetWidth / 2 + 8;
        const dx = clamp(x + l.dx, l.half, w - l.half) - x;
        l.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        l.box.style.transform = `translate(calc(${dx.toFixed(1)}px - 50%), calc(${l.dy}px${l.dy < 0 ? " - 100%" : ""}))`;
        l.line.setAttribute("x2", dx.toFixed(1));
        if (head && head.bottom > 0 && y + l.dy + (l.dy < 0 ? 0 : 28) > head.top) o = 0;
      }
      const now = o.toFixed(2);
      if (now === l.seen) continue;
      l.seen = now;
      l.el.style.opacity = now;
      l.el.style.visibility = o > 0.01 ? "visible" : "hidden";
    }

    v3.copy(focus).sub(cam.position);
    const turned = Math.min(1, Math.abs(short(yaw + extra.turn)));
    const distance = mix(v3.dot(cam.getWorldDirection(facing)), look.radius - 0.35, view ? 1 : ramp(0.2, 0.9, turned));
    lens.render(scene, cam, distance, mix(A.open, B.open, k) * (1 - 0.55 * turned) * (1 - 0.8 * Math.min(0.5, extra.back)));
  }

  // ---- loop: draws only when something changed, and lowers the quality on slow devices
  let t0 = 0;
  let sum = 0;
  let count = 0;
  let good = 0;
  let changes = 0;
  const start = { pixels, ms: 0 };
  const adapt = (ms: number) => {
    if (fixed || ms > 250 || changes > 8) return;
    sum += ms;
    if (++count < 24) return;
    const mean = sum / count;
    sum = count = 0;
    if (mean < 18.5) {
      // on time: after a while, try a slightly sharper picture
      if (++good < 8 || pixels >= start.pixels) return;
      good = 0;
      pixels = Math.min(start.pixels, pixels * 1.2);
    } else {
      good = 0;
      start.ms ||= mean;
      if (pixels < start.pixels * 0.45 && mean > start.ms * 0.9) {
        // far fewer pixels and no faster: the device holds the frame rate down itself (battery saver)
        pixels = start.pixels;
        changes = 9;
      } else if (pixels > 3.2e5) pixels *= clamp(17 / mean, 0.6, 0.9);
      else return;
    }
    changes++;
    size();
  };
  const tick = (now: number) => {
    const ms = now - t0;
    const dt = clamp(ms / 1000, 0, 0.05); // the first frame's clock can lie just before t0
    t0 = now;
    if (!actor) return;
    const was = p;
    if (Math.abs(goal - p) > 1.4) p = goal; // a link to a stop further on: cut, don't fly through the others
    p += (goal - p) * (still ? 1 : 1 - Math.exp(-dt * 8));
    if (Math.abs(goal - p) < 0.0004) p = goal;
    const step = p - was;
    if (Math.abs(step) > 1e-5) {
      need = 2;
      if (goal < last - 0.3) {
        view = null;
        setMode(firstMode, true);
      }
      if (p < last - 0.15) {
        // scrolling on lets go of the hand's turn
        const q = Math.exp(-Math.abs(step) * 5);
        yawTo *= q;
        pitchTo *= q;
      }
    }
    const e = 1 - Math.exp(-dt * 9);
    if (Math.abs(yawTo - yaw) + Math.abs(pitchTo - pitch) > 4e-4) {
      yaw += (yawTo - yaw) * e;
      pitch += (pitchTo - pitch) * e;
      need = 2;
    }
    if (mixed < 1) {
      mixed = Math.min(1, mixed + dt / 1.3);
      need = 2;
    }
    if (view && !view.done) {
      view.t = still ? 1 : Math.min(1, view.t + dt / 0.9);
      const k = 1 - (1 - view.t) ** 3;
      view.theta = mix(view.a, view.b, k);
      view.phi = mix(view.c, view.e, k);
      view.done = view.t === 1;
      need = 2;
    }
    if (!still && actor.alive(p)) {
      clock += dt;
      need = Math.max(need, 1);
    }
    if (need > 0) {
      need--;
      draw(dt, step);
      adapt(ms);
      meter?.(ms, pixels);
    }
    tour(Math.min(0.1, ms / 1000));
  };

  // ---- run only while on screen
  const watchView = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      t0 = performance.now();
      goal = scrolled();
      redraw();
    }
    renderer.setAnimationLoop(e.isIntersecting ? tick : null);
  });
  const rest = () => {
    const box = root.getBoundingClientRect();
    fills(root, box.top <= 0 && box.bottom >= innerHeight);
  };
  const watchFar = new IntersectionObserver(
    ([e]) => {
      if (awake === e.isIntersecting) return;
      awake = e.isIntersecting;
      size();
    },
    { rootMargin: "150% 0px" },
  );
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    renderer.shadowMap.needsUpdate = true;
    redraw();
  });

  const empty = () =>
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      if (o instanceof THREE.InstancedMesh) o.dispose();
      o.geometry.dispose();
      for (const m of [o.material].flat()) m.dispose();
    });

  (async () => {
    // progress: mostly the download, then the textures, the parts and the shaders
    let got = 0;
    let done = 0;
    const report = () => on.progress(Math.min(0.99, got * 0.6 + done * 0.15));
    const step = () => {
      done++;
      report();
    };
    const [textures, model] = await Promise.all([
      loadTextures(def.textures, small).finally(step),
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(def.model, (e) => {
        got = Math.min(1, e.loaded / (e.total || def.bytes));
        report();
      }),
    ]);
    if (stop.signal.aborted) return;
    kit.textures = textures;
    model.scene.updateMatrixWorld(true);
    const a = await def.build(kit, model.scene);
    if (stop.signal.aborted) return empty(); // the visitor left while the parts were being built
    step();
    size();
    // let the graphics driver prepare the shaders in the background
    renderer.setRenderTarget(lens.target);
    await renderer.compileAsync(scene, cam);
    renderer.setRenderTarget(null);
    if (stop.signal.aborted) return;
    actor = a;
    p = goal = scrolled();
    renderer.shadowMap.needsUpdate = true;
    draw(0, 0); // the first picture sends everything to the graphics chip: better now than while someone is watching
    on.ready();
    watchView.observe(root);
    watchFar.observe(root);
    listen.signal.addEventListener(
      "abort",
      whenLoaded(() => {
        t0 = performance.now();
        if (last && !still) wait = IDLE; // no tour for a single stop, or for people who asked for less motion
        rest();
      }),
    );
  })().catch(on.fail);

  return () => {
    stop.abort();
    fills(root, false);
    watchSize.disconnect();
    watchView.disconnect();
    watchFar.disconnect();
    renderer.setAnimationLoop(null);
    empty();
    scene.environment?.dispose();
    lens.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    tags.replaceChildren();
  };
}
