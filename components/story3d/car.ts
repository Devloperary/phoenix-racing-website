// Ashwath in 3D. The frame and the drivetrain come from the team's CAD, the bodywork from photos (public/models/ashwath.glb).
// Wheels, brake discs, springs, chain and lamps are made here from code and drawn as instances.
// Units are metres: x to the rear, y up, z to the car's left; the origin is on the ground between the axles.
import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { carPalette, physical, surface } from "./materials";
import type { Textures } from "./textures";
import { HORIZON, keyLight, light, ramp, unpack, type Actor, type Kit, type SceneDef, type Vec } from "./stage";

const PI = Math.PI;
const TYRE = 0.265; // radius
const AXLES = [-0.765, 0.765];
const M4 = () => new THREE.Matrix4();
type Materials = ReturnType<typeof materials>;

function materials(T: Textures) {
  const palette = carPalette(T);
  const made = new Map<string, THREE.MeshPhysicalMaterial>();
  return (name: string, ao = false, map: THREE.Texture | null = null) => {
    const key = name + ao;
    if (!made.has(key)) {
      const [look, skin] = palette[/^(nose|pod)/.test(name) ? "paint" : name] ?? palette.matt;
      made.set(key, surface(physical({ ...look, side: THREE.DoubleSide, map }), { ...skin, ao }));
    }
    return made.get(key)!;
  };
}

function instances(g: THREE.BufferGeometry, m: THREE.Material, n: number, shadow = true) {
  const i = new THREE.InstancedMesh(g, m, n);
  i.castShadow = shadow;
  i.receiveShadow = true;
  i.frustumCulled = false;
  i.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return i;
}

// ---- wheels -----------------------------------------------------------------------------------------------------
type Points = [number, number][];
const lathe = (p: Points, segments: number, crease = 0) => {
  const g = new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), segments).rotateX(PI / 2);
  return crease ? toCreasedNormals(g, crease) : g;
};
const slab = (p: Points, depth: number, bevel: number, z: number) =>
  new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y))), {
    depth: depth - 2 * bevel,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 1,
  }).translate(0, 0, z - depth / 2 + bevel);

function wheels(mat: Materials, cap: THREE.Texture, small: boolean) {
  const group = new THREE.Group();
  const h = 0.1; // half width
  const R = 0.188; // rim radius
  const face = h - 0.03;
  const seg = small ? 56 : 80;
  type Part = { mesh: THREE.InstancedMesh; left: THREE.Matrix4[]; right: THREE.Matrix4[]; wheels: number[]; rolls: boolean };
  const parts: Part[] = [];
  const add = (g: THREE.BufferGeometry, m: THREE.Material, left = [M4()], fixed?: { wheels: number[]; right: THREE.Matrix4[] }) => {
    const on = fixed?.wheels ?? [0, 1, 2, 3];
    const mesh = instances(g, m, on.length * left.length);
    parts.push({ mesh, left, right: fixed?.right ?? left, wheels: on, rolls: !fixed });
    group.add(mesh);
  };

  const half: Points = [
    [R - 0.004, -h + 0.016], [R + 0.004, -h + 0.004], [0.205, -h - 0.003], [0.222, -h - 0.004], [0.236, -h - 0.001], [0.2495, -h + 0.007],
    [0.2565, -h + 0.0165], [0.2612, -h + 0.028], [0.2635, -h + 0.042], [0.2647, -h + 0.062], [TYRE, 0],
  ];
  add(lathe([...half, ...half.slice(0, -1).reverse().map(([r, y]): [number, number] => [r, -y])], seg), mat("tyre"));
  add(
    lathe(
      [
        [R - 0.004, -h + 0.012], [R + 0.002, h - 0.006], [R - 0.001, h - 0.001], [R - 0.007, h - 0.003], [R - 0.01, h - 0.012],
        [R - 0.012, h - 0.03], [R - 0.022, h - 0.045], [R - 0.024, -h + 0.02], [R - 0.004, -h + 0.012],
      ],
      seg,
      0.5,
    ),
    mat("rim"),
  );
  add(lathe([[R - 0.0068, h - 0.0025], [R - 0.0035, h + 0.0003], [R - 0.0003, h - 0.0012]], seg), mat("machined"));

  // five pairs of twin spokes: a black body with a machined face, leaning in towards the rim
  const spokes = (edge: number, z: number, depth: number, bevel: number) =>
    mergeGeometries(
      [1, -1].map((side) => {
        const p: Points = [[0.036, 0.0035 - edge * 0.3], [R - 0.013, 0.0085 - edge], [R - 0.013, 0.0275 + edge], [0.046, 0.0225 + edge]];
        const q = p.map(([x, y]): [number, number] => [x, y * side]);
        const g = slab(side < 0 ? q.reverse() : q, depth, bevel, z);
        const pos = g.attributes.position;
        for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) - 0.012 * Math.max(0, (pos.getX(i) - 0.05) / 0.13));
        return toCreasedNormals(g, 0.5);
      }),
    );
  const five = [0, 1, 2, 3, 4].map((k) => (2 * PI * k) / 5 + PI / 2);
  const turned = five.map((a) => M4().makeRotationZ(a));
  add(spokes(0.0045, face - 0.004, 0.022, 0.002), mat("rim"), turned);
  add(spokes(0, face + 0.0085, 0.003, 0.0007), mat("machined"), turned);
  add(lathe([[0.0001, face + 0.006], [0.034, face + 0.006], [0.04, face + 0.001], [0.046, face - 0.02]], 48, 0.5), mat("machined"));
  add(lathe([[0.0001, face + 0.0155], [0.018, face + 0.0155], [0.022, face + 0.012], [0.0235, face + 0.004]], 48, 0.5), mat("machined"));
  add(new THREE.CircleGeometry(0.0195, 40).translate(0, 0, face + 0.0161), physical({ map: cap, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 }));
  add(
    new THREE.CylinderGeometry(0.0068, 0.0068, 0.013, 6).rotateX(PI / 2),
    mat("steel"),
    five.map((a) => M4().makeTranslation(Math.cos(a + PI / 5) * 0.036, Math.sin(a + PI / 5) * 0.036, face + 0.007)),
  );
  // tyre valve
  add(new THREE.CylinderGeometry(0.003, 0.004, 0.03, 10).rotateX(PI / 2.6), mat("matt"), [M4().makeTranslation(0.1605 * Math.cos(1.05), 0.1605 * Math.sin(1.05), h - 0.026)]);

  // brake disc with real drilled holes, and the caliper, which stays put while the wheel turns
  const disc = new THREE.Shape().absarc(0, 0, 0.112, 0, 2 * PI);
  const hole = (x: number, y: number, r: number) => disc.holes.push(new THREE.Path().absarc(x, y, r, 0, 2 * PI, true));
  hole(0, 0, 0.068);
  for (let k = 0; k < 30; k++) hole(Math.cos((2 * PI * k) / 30) * (k % 2 ? 0.079 : 0.099), Math.sin((2 * PI * k) / 30) * (k % 2 ? 0.079 : 0.099), 0.0042);
  add(new THREE.ExtrudeGeometry(disc, { depth: 0.004, bevelEnabled: false, curveSegments: small ? 28 : 40 }).translate(0, 0, -0.014), mat("disc"));
  add(lathe([[0.03, 0], [0.066, -0.008], [0.07, -0.012]], 48), mat("matt"));
  const at = (a: number) => [M4().makeRotationZ(a).multiply(M4().makeTranslation(0.112, 0, -0.014))];
  const caliper = new RoundedBoxGeometry(0.044, 0.09, 0.056, 4, 0.009);
  add(caliper, mat("caliper"), at(0.61), { wheels: [0, 1], right: at(PI - 0.61) });
  add(caliper, mat("redb"), at(PI - 0.61), { wheels: [2, 3], right: at(0.61) });

  // front left, front right, rear left, rear right; the right-hand wheels are turned to face outwards
  const home = [[AXLES[0], 0.605], [AXLES[0], -0.605], [AXLES[1], 0.58], [AXLES[1], -0.58]].map(([x, z]) => {
    const m = M4().makeTranslation(x, TYRE, z);
    return z < 0 ? m.multiply(M4().makeRotationY(PI)) : m;
  });
  const wheel = M4();
  const spin = M4();
  const out = M4();
  let first = true;
  const roll = (angle: number) => {
    for (const { mesh, left, right, wheels: on, rolls } of parts) {
      if (!rolls && !first) continue;
      on.forEach((w, q) => {
        wheel.copy(home[w]);
        if (rolls) wheel.multiply(spin.makeRotationZ(w % 2 ? -angle : angle));
        (w % 2 ? right : left).forEach((l, k) => mesh.setMatrixAt(q * left.length + k, out.multiplyMatrices(wheel, l)));
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    first = false;
  };
  return { group, roll };
}

// ---- springs: one coil, four instances. Ends [x, across, up] in the frame's own coordinates.
const SPRINGS: [Vec, Vec][] = [
  [[0.215, -0.10358, 0.73409], [0.215, -0.21168, 0.77262]],
  [[1.8, -0.08633, 0.48993], [1.8, -0.1697, 0.54628]],
  [[0.215, 0.10358, 0.73409], [0.215, 0.21168, 0.77262]],
  [[1.8, 0.08633, 0.48993], [1.8, 0.1697, 0.54628]],
];
class Coil extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super();
  }
  getPoint(t: number, o = new THREE.Vector3()) {
    const flat = Math.min(1, t / 0.06, (1 - t) / 0.06);
    const a = 12.8 * PI * t;
    return o.set(0.0265 * Math.cos(a), 0.0265 * Math.sin(a), 0.11 * (t * 0.92 + 0.04 + (t < 0.5 ? -1 : 1) * 0.04 * (1 - flat)));
  }
}
function springs(mat: Materials, small: boolean) {
  const mesh = instances(new THREE.TubeGeometry(new Coil(), small ? 110 : 150, 0.005, 8), mat("frame"), SPRINGS.length);
  const q = new THREE.Quaternion();
  SPRINGS.forEach(([a, b], k) => {
    const from = new THREE.Vector3(a[0] - 0.965, a[2], -a[1]);
    const along = new THREE.Vector3(b[0] - 0.965, b[2], -b[1]).sub(from);
    const length = along.length();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), along.normalize());
    mesh.setMatrixAt(k, M4().compose(from, q, new THREE.Vector3(1, 1, length / 0.11)));
  });
  return mesh;
}

// ---- drive chain: 86 links of 12.7 mm round the 15 and 75 tooth sprockets
function driveChain(mat: Materials) {
  const N = 86;
  const PITCH = 0.0127;
  const big = { x: 0.76496, y: 0.26497, r: PITCH / 2 / Math.sin(PI / 75) };
  const tiny = { x: 0.53782, y: 0.26465, r: PITCH / 2 / Math.sin(PI / 15) };
  const lean = Math.acos((big.r - tiny.r) / (big.x - tiny.x));
  const arcBig = big.r * (2 * PI - 2 * lean);
  const run = (big.x - tiny.x) * Math.sin(lean);
  const total = arcBig + 2 * run + tiny.r * 2 * lean;
  const link = total / N;
  const tmp = new THREE.Vector2();
  const on = (c: typeof big, a: number, o: THREE.Vector2) => o.set(c.x + c.r * Math.cos(a), c.y + c.r * Math.sin(a));
  const at = (s: number, o: THREE.Vector2) => {
    s = ((s % total) + total) % total;
    if (s < arcBig) return on(big, PI + lean + s / big.r, o);
    s -= arcBig;
    if (s < run) return on(big, PI - lean, o).lerp(on(tiny, PI - lean, tmp), s / run);
    s -= run;
    if (s < tiny.r * 2 * lean) return on(tiny, PI - lean + s / tiny.r, o);
    return on(tiny, PI + lean, o).lerp(on(big, PI + lean, tmp), (s - tiny.r * 2 * lean) / run);
  };

  const r = 0.0056;
  const waist = 0.0026;
  const k = 0.62;
  const plate = new THREE.Shape();
  plate.absarc(-PITCH / 2, 0, r, k, 2 * PI - k, false);
  plate.quadraticCurveTo(0, -waist, PITCH / 2 - r * Math.cos(k), -r * Math.sin(k));
  plate.absarc(PITCH / 2, 0, r, PI + k, 3 * PI - k, false);
  plate.quadraticCurveTo(0, waist, -PITCH / 2 + r * Math.cos(k), r * Math.sin(k));
  const plates = instances(
    new THREE.ExtrudeGeometry(plate, { depth: 0.0016, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -0.0008),
    mat("chain"),
    N * 2,
  );
  const rollers = instances(mergeGeometries([new THREE.CylinderGeometry(0.00425, 0.00425, 0.0076, 10), new THREE.CylinderGeometry(0.0022, 0.0022, 0.0166, 8)]).rotateX(PI / 2), mat("steel"), N);
  const group = new THREE.Group().add(plates, rollers);

  const p = new THREE.Vector2();
  const q = new THREE.Vector2();
  const m = M4();
  const turn = M4();
  // turn each sprocket so its gaps meet the rollers; the tooth angles were measured on the CAD parts
  const bigStart = PI + lean - (0.033632 + PI / 75);
  const first = Math.ceil((arcBig + run) / link);
  const tinyStart = PI - lean + (first * link - arcBig - run) / tiny.r - (0.112394 + PI / 15);
  const roll = (angle: number, sprocket?: THREE.Object3D, pinion?: THREE.Object3D) => {
    for (let i = 0; i < N; i++) {
      at(angle * big.r + i * link, p);
      at(angle * big.r + (i + 1) * link, q);
      rollers.setMatrixAt(i, m.makeTranslation(p.x, p.y, 0));
      turn.makeRotationZ(Math.atan2(q.y - p.y, q.x - p.x));
      for (const side of [0, 1]) plates.setMatrixAt(i * 2 + side, m.makeTranslation((p.x + q.x) / 2, (p.y + q.y) / 2, (side ? 1 : -1) * (i % 2 ? 0.0048 : 0.0066)).multiply(turn));
    }
    plates.instanceMatrix.needsUpdate = rollers.instanceMatrix.needsUpdate = true;
    if (sprocket) sprocket.rotation.z = bigStart + angle;
    if (pinion) pinion.rotation.z = tinyStart + (angle * big.r) / tiny.r;
  };
  return { group, roll, big, tiny };
}

// ---- light bar on the main hoop: 24 glowing lamps, a red row over a green row, front and back
function lamps() {
  const m = new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.3, emissive: "#ffffff" });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance*=vColor.rgb;").replace("#include <color_fragment>", "");
  };
  const mesh = instances(new THREE.SphereGeometry(0.0066, 10, 6).scale(0.55, 1, 1), m, 24, false);
  const c = new THREE.Color(0, 0, 0);
  let k = 0;
  for (const x of [0.1035, 0.1365])
    for (const y of [1.238, 1.217])
      for (let j = 0; j < 6; j++) {
        mesh.setMatrixAt(k, M4().makeTranslation(x, y, -0.055 + j * 0.022));
        mesh.setColorAt(k++, c);
      }
  const set = (red: number, green: number) => {
    for (let q = 0; q < 24; q++) mesh.setColorAt(q, Math.floor(q / 6) % 2 ? c.setRGB(0.02 + 0.1 * green, 0.1 + 7 * green, 0.04 + 1.6 * green) : c.setRGB(0.12 + 9 * red, 0.004 + 0.25 * red, 0.004 + 0.18 * red));
    mesh.instanceColor!.needsUpdate = true;
  };
  return { mesh, set };
}

// ---- track surface that slides under the car as the wheels turn
function track(T: Textures) {
  const slide = { value: 0 };
  const m = new THREE.MeshLambertMaterial({ color: "#363c43" });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uT: { value: T.asphalt }, uG: { value: T.grain }, uX: slide, uBG: { value: HORIZON } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW;uniform sampler2D uT,uG;uniform float uX;uniform vec3 uBG;")
      .replace(
        "#include <normal_fragment_maps>",
        `vec2 g=vec2(vW.x-uX,vW.z);
vec4 a=texture2D(uT,mat2(.8,.6,-.6,.8)*g*.95),b=texture2D(uT,g.yx*.41+.37),n=texture2D(uG,g*.11);
float seam=abs(fract(g.x/3.2+.02*(texture2D(uG,vec2(g.y*.35,.2)).a-.5))-.5)*3.2,tar=1.-smoothstep(.010,.016,seam),wear=smoothstep(.36,.62,n.a);
vec2 d=((a.rg-.5)*.9+(b.rg-.5)*.45)*.8*(1.-tar);
normal=normalize((viewMatrix*vec4(d.x,1.,d.y,0.)).xyz);
diffuseColor.rgb*=(.45+.85*a.b)*mix(.72,1.12,wear)*mix(1.,.30,tar);`,
      )
      .replace(
        "#include <opaque_fragment>",
        `#include <opaque_fragment>
float r0=length(vW.xz*vec2(.82,1.));
gl_FragColor.rgb=mix(gl_FragColor.rgb*(1.25-.95*smoothstep(.6,3.6,r0)),uBG,smoothstep(1.8,6.2,r0));`,
      );
  };
  const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 64).rotateX(-PI / 2), m);
  floor.receiveShadow = true;
  // the soft dark patch under the car
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const y = c.getContext("2d")!;
  const blob = (px: number, pz: number, rx: number, rz: number, alpha: number) => {
    y.save();
    y.translate(256 + px * 128, 128 + pz * 128);
    y.scale(rx * 128, rz * 128);
    const g = y.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(0,0,0,${alpha})`);
    g.addColorStop(0.5, `rgba(0,0,0,${alpha * 0.62})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    y.fillStyle = g;
    y.fillRect(-1, -1, 2, 2);
    y.restore();
  };
  blob(0, 0, 1.25, 0.62, 0.75);
  blob(-0.5, 0, 1.15, 0.42, 0.5);
  for (const px of AXLES) for (const pz of [-0.59, 0.59]) blob(px, pz, 0.24, 0.17, 0.95);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(4, 2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  shade.position.y = 0.002;
  return { group: new THREE.Group().add(floor, shade), slide };
}

// how far each piece of bodywork lifts off
const LIFT: Record<string, Vec> = { nose: [-0.62, 0.08, 0], podL: [0, 0.02, 0.72], podR: [0, 0.02, -0.72], fairing: [0.42, 0.86, 0], cockpit: [-0.12, 0.92, 0] };

async function build(kit: Kit, model: THREE.Group): Promise<Actor> {
  const { scene, textures: T, small, still } = kit;
  light(
    kit,
    [
      ...[-5, -2.4, 0.2, 2.8, 5.4].map((x): [number, number, number, number, number, number] => [x, 4.6, 0, 0.42, 5.5, 8.5]),
      [0, 2.3, 6.5, 11, 0.55, 9, "#e6f1ff"], [0, 2.3, -6.5, 11, 0.7, 9, "#d6e8ff"],
      [-8, 2.2, 0, 5, 0.8, 7, "#dcecff"], [8, 2.8, 0, 4, 1, 6, "#bcdcff"], [0, -3, 0, 14, 14, 0.045, "#5b8fb4"],
    ],
    [0.01, 0.02, 0.034],
    0.4,
  );
  scene.environmentIntensity = 1.05;
  keyLight(kit, "#f3f8ff", 2.6, [-1.9, 5.4, 2.6], 0, [2.6, 2.5, 2.2]);
  const brakeLamp = new THREE.PointLight("#ff1a0c", 0, 2.6, 1.8);
  brakeLamp.position.set(1.05, 0.46, 0);
  scene.add(brakeLamp);

  const cap = await new THREE.TextureLoader().loadAsync("/models/hub-cap.webp");
  cap.colorSpace = THREE.SRGBColorSpace;
  cap.anisotropy = 8;
  const mat = materials(T);
  const road = track(T);
  const wheel = wheels(mat, cap, small);
  const chain = driveChain(mat);
  const bar = lamps();
  scene.add(road.group, wheel.group, chain.group, bar.mesh, springs(mat, small));

  // the pieces from the model file; the two sprockets get their own axle to turn on
  const piece: Record<string, THREE.Group> = {};
  const under = new THREE.MeshStandardMaterial({ color: "#020304", roughness: 1, envMapIntensity: 0.15, side: THREE.DoubleSide });
  for (const c of model.children) {
    const g = (piece[c.name] = new THREE.Group());
    const axle = c.name === "diff" ? chain.big : c.name === "pinion" ? chain.tiny : null;
    if (axle) g.position.set(axle.x, axle.y, 0);
    c.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const from = o.material as THREE.MeshStandardMaterial;
      const geo = unpack(o, g.position);
      if (from.map) from.map.anisotropy = kit.renderer.capabilities.getMaxAnisotropy();
      const mesh = new THREE.Mesh(geo, c.name === "lower" ? under : mat(from.name, !!geo.attributes.ao, from.map));
      mesh.castShadow = mesh.receiveShadow = true;
      g.add(mesh);
    });
    scene.add(g);
  }

  let angle = 0; // how far the wheels have turned
  let lifted = -1;
  // metres per second: it drives, stops while the bodywork is off, drives again for the chain, then brakes
  const speed = (p: number) => (still ? 0 : 0.55 * (1 - ramp(2.2, 2.8, p)) + 0.42 * ramp(3.5, 3.95, p) * (1 - ramp(4.3, 4.95, p)));

  return {
    alive: (p) => p < 5.05,
    update({ p, dt, moved, clock, mode, mix: m, atEnd }) {
      angle += (speed(p) * dt + (still || p > 4.95 ? 0 : moved * 1.1)) / TYRE;
      wheel.roll(angle);
      chain.roll(angle, piece.diff, piece.pinion);
      road.slide.value = (angle * TYRE) % 2048;

      // bodywork off between stops 2 and 3, clear of the frame at 4, back before 5; or with the button at the end
      const story = ramp(2.25, 3, p) * (1 - ramp(4.22, 4.86, p));
      const asked = atEnd ? (mode === "bare" ? m : 1 - m) * (m < 1 || mode === "bare" ? 1 : 0) : 0;
      const off = Math.max(story, asked);
      const far = 1 + ramp(3.15, 3.9, p) * (1 - ramp(4.22, 4.8, p)) * 1.6;
      for (const n in LIFT) {
        const g = piece[n];
        const start = n === "nose" ? 0 : n[0] === "p" ? 0.08 : 0.16;
        const e = ramp(start, start + 0.8, off) * far;
        g.position.set(LIFT[n][0] * e, LIFT[n][1] * e, LIFT[n][2] * e);
        g.rotation.z = n === "nose" ? 0.05 * e : 0;
        g.visible = e < 2.2 && asked < 0.98;
      }
      if (off * far !== lifted) {
        lifted = off * far;
        kit.redrawShadow();
      }

      // red while the car is live, the brake light as it stops, then green
      const blink = still || Math.floor(clock * 5) % 2 ? 1 : 0.18;
      const braking = ramp(4.45, 4.75, p) * (1 - ramp(5.45, 5.75, p));
      const green = ramp(4.94, 4.99, p);
      const red = (1 - ramp(4.92, 4.96, p)) * blink;
      mat("brake", true).emissiveIntensity = 0.12 + 7 * braking;
      brakeLamp.intensity = 0.42 * braking;
      bar.set(red, green);
    },
  };
}

/** The Garage's opening: the whole car, driving on the spot while the camera goes round it once every 40 seconds. */
export const turningCar: SceneDef = {
  model: "/models/ashwath.glb",
  bytes: 2.08e6,
  textures: ["grain", "brushed", "weave", "asphalt"],
  stops: [{ from: [-0.8, 0.17, 0.66], at: [-0.37, 0.5, 0], w: 1.5, h: 1.06, focus: [-1.1, 0.4, 0.3], open: 0.9, pan: [0.14, -0.12], lift: 0.02 }],
  views: {},
  build: async (kit, model) => ({ ...(await build(kit, model)), camera: ({ clock }) => ({ back: 0, turn: kit.still ? 0 : clock * 0.157 }) }),
};

export const car: SceneDef = {
  model: "/models/ashwath.glb",
  bytes: 2.08e6,
  textures: ["grain", "brushed", "weave", "asphalt"],
  stops: [
    { from: [-0.86, 0.17, 0.6], at: [-0.42, 0.47, 0], w: 1.56, h: 1.3, focus: [-1.25, 0.36, 0.2], open: 1.4, pan: [0.3, 0.35], lift: -0.02 },
    { from: [-0.36, 0.1, 0.92], at: [-1.44, 0.34, 0.2], w: 0.68, h: 0.38, focus: [-1.42, 0.32, 0.22], open: 1.7 },
    { from: [-0.66, 0.36, -0.66], at: [-0.72, 0.6, -0.16], w: 0.55, h: 0.36, focus: [-0.75, 0.7, -0.28], open: 2 },
    { from: [-0.5, 0.22, -0.84], at: [-0.5, 0.84, 0], w: 2.4, h: 1.16, focus: [0, 0.5, -0.2], open: 0.8 },
    { from: [-0.42, 0.74, -0.46], at: [0.66, 0.27, 0], w: 0.42, h: 0.27, focus: [0.6, 0.36, 0], open: 2 },
    { from: [0.8, 0.23, 0.52], at: [0.42, 0.66, 0], w: 1.05, h: 0.78, focus: [0.72, 0.6, 0.1], open: 1.5 },
    { from: [-0.72, 0.24, -0.66], at: [-0.37, 0.52, 0], w: 1.75, h: 0.98, focus: [-0.5, 0.4, -0.3], open: 0.7 },
  ],
  views: { front: [1.32, -0.93], side: [1.45, 0], back: [1.24, 1.02], top: [0.12, -0.5] },
  build,
};
