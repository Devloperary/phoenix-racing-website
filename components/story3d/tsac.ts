// The battery pack (TSAC) in 3D, straight from the team's CAD (assets/cad/Assem1.STEP).
// public/models/tsac.glb holds every different part once; lib/tsac-3d.json says where each copy sits. The 320 cells are made here.
// Units are quarter metres: x along the pack, y up, z towards the side with the control board.
import * as THREE from "three";
import { also, EDGE, glow, packPalette, physical, surface } from "./materials";
import type { Textures } from "./textures";
import { HORIZON, keyLight, light, mix, ramp, unpack, type Actor, type Kit, type SceneDef, type Vec } from "./stage";
import layout from "@/lib/tsac-3d.json";

type Row = [group: string, ...matrix: number[]];
const PARTS = layout.parts as unknown as Record<string, Row[]>;
const LOOK = layout.mats as Record<string, string>;
/** module 0..3, cell group 0..9, polarity, x, y, z */
const CELLS = layout.cells as [number, number, number, number, number, number][];
const PI = Math.PI;
const M4 = () => new THREE.Matrix4();

type Copies = { mesh: THREE.InstancedMesh; groups: string[]; home: THREE.Matrix4[]; glow?: THREE.InstancedBufferAttribute };
const GLOWS = new Set(["ev200", "resistor", "fuse", "socket", "imd", "bms"]);

function materials(T: Textures, melted: { value: number }) {
  const palette = packPalette(T);
  const made = new Map<string, THREE.MeshPhysicalMaterial>();
  return (name: string, { ao, box, lit }: { ao: boolean; box: boolean; lit: boolean }) => {
    const key = [name, ao, box, lit].join();
    if (!made.has(key)) {
      const [look, skin] = palette[name] ?? palette.steel;
      const m = surface(physical({ ...look, side: THREE.DoubleSide }), { ...skin, ao });
      // the casing fades out from the top down along a ragged, glowing edge
      if (box)
        also(m, "melt", (s) => {
          Object.assign(s.uniforms, { uD: melted, uN: { value: T.grain } });
          s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;");
          s.fragmentShader = s.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform float uD;uniform sampler2D uN;varying vec3 vWp;")
            .replace(
              "#include <map_fragment>",
              `#include <map_fragment>
float mE=0.;
if(uD>0.){
  float n=smoothstep(.2,.8,texture2D(uN,vWp.xy*.9+vWp.zy*.7).a),e=n*.30+(1.-vWp.y/1.35)*.70-(uD*1.06-.03);
  if(e<0.)discard;
  mE=1.-smoothstep(0.,.035,e);
}`,
            )
            .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.25,1.1,2.2)*mE;");
        });
      if (lit) glow(m, EDGE);
      made.set(key, m);
    }
    return made.get(key)!;
  };
}

/** Every CAD part as instances. */
function pack(model: THREE.Group, mat: ReturnType<typeof materials>) {
  const list: Copies[] = [];
  model.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    let n: THREE.Object3D | null = o;
    while (n && !PARTS[n.name]) n = n.parent;
    if (!n) return;
    const name = n.name;
    const shape = unpack(o);
    for (const box of [false, true]) {
      const rows = PARTS[name].filter((r) => (r[0] === "box") === box);
      if (!rows.length) continue;
      const lit = GLOWS.has(name) && !box;
      const g = shape.clone();
      const mesh = new THREE.InstancedMesh(g, mat(LOOK[name], { ao: !!g.attributes.ao, box, lit }), rows.length);
      mesh.name = name;
      mesh.castShadow = !/^(s6x|m4|r0603|c0603|sot|so8|dip|sma|nut)/.test(name); // screws and chips are too small to matter
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      const copies: Copies = {
        mesh,
        groups: rows.map((r) => r[0]),
        home: rows.map(([, a, b, c, d, e, f, g2, h, i, x, y, z]) => M4().set(a, d, g2, x, b, e, h, y, c, f, i, z, 0, 0, 0, 1)),
      };
      if (lit) {
        copies.glow = new THREE.InstancedBufferAttribute(new Float32Array(rows.length * 3), 3);
        g.setAttribute("aG", copies.glow);
      }
      list.push(copies);
    }
  });
  return list;
}

/** 320 21700 cells: printed sleeve, metal can, button top and insulator ring. */
function cells(T: Textures, small: boolean) {
  const mm = 0.004;
  const lathe = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([r, x]) => new THREE.Vector2(r * mm, x * mm)), small ? 12 : 18).rotateZ(-PI / 2);
  const shapes = [
    lathe([[9.5, -35.15], [10.3, -35], [10.6, -34.2], [10.6, 30.6], [10.35, 31.5], [10.6, 32.4], [10.6, 34.4], [10.1, 35.1], [9.2, 35.15]]),
    lathe([[0.001, -35], [9.6, -35]]),
    lathe([[6, 34.75], [5, 34.8], [4.4, 35.35], [0.001, 35.45]]),
    lathe([[9.4, 35], [6, 34.9]]),
  ];
  // the print on the sleeve
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const x = c.getContext("2d")!;
  const font = getComputedStyle(document.body).fontFamily;
  x.fillStyle = "#2566ad";
  x.fillRect(0, 0, 512, 256);
  x.fillStyle = "rgba(235,244,250,.92)";
  x.textBaseline = "middle";
  x.font = `600 30px ${font}`;
  x.fillText("INR21700-P45B", 112, 60);
  x.font = `500 17px ${font}`;
  x.fillText("Li-ion 3.6 V", 112, 92);
  x.fillRect(24, 0, 5, 256);
  const print = new THREE.CanvasTexture(c);
  print.colorSpace = THREE.SRGBColorSpace;
  print.wrapS = print.wrapT = THREE.RepeatWrapping;
  print.anisotropy = 8;
  print.center.set(0.5, 0.5);
  print.rotation = PI / 2;

  const ends = "smoothstep(.93,.99,abs(vGP.x)/.1405)*smoothstep(.45,.9,length(vGP.yz)/.0425)";
  const skins = [
    glow(surface(physical({ map: print, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.18 }), { tex: T.peel, scale: 3, bump: 0, rough: 0.1, peel: 0.02 }), ends),
    glow(surface(physical({ color: "#c9cbcf", roughness: 0.28, metalness: 1 }), { tex: T.brushed, scale: 9, bump: 0.18, rough: 0.25 }), ends),
    glow(surface(physical({ color: "#c9cbcf", roughness: 0.24, metalness: 1 }), { tex: T.brushed, scale: 9, bump: 0.12, rough: 0.2 }), "0."),
    glow(surface(physical({ color: "#e8ebee", roughness: 0.6 })), ends),
  ];
  const shine = new THREE.InstancedBufferAttribute(new Float32Array(CELLS.length * 3), 3);
  const flip = M4().makeRotationY(PI);
  const home = CELLS.map(([, , polarity, px, py, pz], i) => {
    const m = M4().makeTranslation(px, py, pz);
    if (polarity < 0) m.multiply(flip);
    return m.multiply(M4().makeRotationX((i * 2.399) % (2 * PI))); // every cell sits turned a little differently
  });
  const groups = CELLS.map((q) => `m${q[0] + 1}.cells`);
  const list = shapes.map((g, i): Copies => {
    g.setAttribute("aG", shine);
    const mesh = new THREE.InstancedMesh(g, skins[i], CELLS.length);
    mesh.castShadow = i === 0;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    return { mesh, groups, home };
  });
  return { list, shine };
}

// ---- sealed concrete floor, computed in the shader, with the dark patch under the box
function workshop(T: Textures, patch: { value: number }) {
  const m = new THREE.MeshStandardMaterial({ color: "#2a3037", roughness: 0.5, envMapIntensity: 0.45 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uG: { value: T.grain }, uP: { value: T.peel }, uBG: { value: HORIZON }, uSh: patch });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW;uniform sampler2D uG,uP;uniform vec3 uBG;uniform float uSh;")
      .replace(
        "#include <normal_fragment_maps>",
        `vec4 a=texture2D(uG,vW.xz*.9),b=texture2D(uG,vW.zx*.13+.3),c=texture2D(uP,vW.xz*.22);
vec2 d=(a.rg-.5)*.07;
normal=normalize((viewMatrix*vec4(d.x,1.,d.y,0.)).xyz);
float mott=b.a*.6+c.a*.4;
diffuseColor.rgb*=.86+.28*mott+.10*(a.b-.5);
roughnessFactor=mix(.52,.66,mott);
float sh=exp(-length(max(abs(vW.xz)-vec2(.98,.82),0.))*4.2);
diffuseColor.rgb*=1.-.82*sh*uSh;
roughnessFactor=mix(roughnessFactor,1.,sh*.8*uSh);`,
      )
      .replace(
        "#include <opaque_fragment>",
        `#include <opaque_fragment>
float r0=length(vW.xz);
gl_FragColor.rgb=mix(gl_FragColor.rgb*(1.2-.95*smoothstep(.6,3.6,r0)),uBG,smoothstep(1.8,6.2,r0));`,
      );
  };
  const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 64).rotateX(-PI / 2), m);
  floor.receiveShadow = true;
  return floor;
}

// ---- where every group of parts sits at each stop. 0..6 follow the scroll, "bare" and "apart" belong to the buttons.
const O: Vec = [0, 0, 0];
const UP: Vec = [0, 6, 0];
const AWAY: Vec = [-6, 0, 0];
const CENTRE: Vec = [-0.82, 0.34, 0.28]; // brings module 1 to the middle
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Path = { stops: Vec[]; apart: Vec };
const PATHS: Record<string, Path> = {
  box: { stops: [O, O, O, O, O, O, O], apart: O },
  bms: { stops: [O, O, AWAY, [-0.1, 0.24, -0.62], UP, O, O], apart: [0, 0.95, 0] },
  plate: { stops: [O, O, AWAY, AWAY, AWAY, O, O], apart: [0, 0, 0.05] },
  pcb: { stops: [O, O, AWAY, AWAY, AWAY, [0, 0, 0.3], O], apart: [-0.62, -0.1, 1.05] },
  imd: { stops: [O, O, AWAY, AWAY, AWAY, [0, 0, 0.3], O], apart: [0.42, 0.05, 1.05] },
  socket: { stops: [O, O, AWAY, AWAY, [6, 0, 0], O, O], apart: [0.5, 0, 0.35] },
  plug: { stops: [O, O, AWAY, AWAY, [6, 0, 0], [0.34, 0, 0], O], apart: [0.95, 0, 0.35] },
};
for (const g of ["neg", "pos", "fuse", "resistor"]) PATHS[g] = { stops: [O, O, AWAY, AWAY, O, O, O], apart: [0, 0, 0.72] };
const LAYERS: Record<string, Vec> = { tc: [0.95, 0, 0], th: [0.54, 0, 0], cells: O, rh: [-0.54, 0, 0], rc: [-0.92, 0, 0], base: [0, -0.24, 0], top: [0, 0.42, 0] };
for (const l in LAYERS)
  [0.62, 0.22, -0.22, -0.62].forEach((x, m) => {
    const raised: Vec = [0, 1.5, 0];
    const open = ["tc", "th", "top"].includes(l) ? add(CENTRE, [0, 5.5, 0]) : CENTRE;
    PATHS[`m${m + 1}.${l}`] = { stops: m === 0 ? [O, raised, add(CENTRE, LAYERS[l]), open, UP, O, O] : [O, raised, UP, UP, UP, O, O], apart: [x, 0, 0] };
  });
const CASING_OFF = [0, 0, 1, 1, 1, 0, 0];
const delay = (g: string) => (/^m\d/.test(g) ? 0.05 * (Number(g[1]) - 1) : g === "plug" ? 0.2 : 0.08);

// labels: text, group it rides on, point on the assembled pack, stop (or "apart"), shift in pixels
const LABELS: [string, string, Vec, number | "apart", number, number][] = [
  ["Maintenance plugs", "m1.top", [0.82, 0.98, 0.15], 1, 70, -14],
  ["Cover", "m1.tc", [1.02, 1.14, -0.28], 2, 34, -30],
  ["Cell holder", "m1.th", [0.97, 0.1, 0.29], 2, 0, 52],
  ["80 cells", "m1.cells", [0.82, 0.14, 0.29], 2, -34, 58],
  ["Cell holder", "m1.rh", [0.69, 0.12, 0.29], 2, -46, 54],
  ["Cover", "m1.rc", [0.63, 1.14, -0.28], 2, -34, -34],
  ["Orion BMS 2", "bms", [-0.02, 1.07, -0.32], 3, 0, -34],
  ["Negative contactor", "neg", [0.53, 0.14, 0.35], 4, -20, 60],
  ["Fuse", "fuse", [0.31, 0.9, 0.44], 4, -20, -44],
  ["Precharge resistor", "resistor", [0.01, 0.86, 0.42], 4, 20, -40],
  ["Positive and precharge contactors", "pos", [-0.56, 0.12, 0.35], 4, 20, 66],
  ["Insulation monitor", "imd", [0.19, 0.72, 0.66], 5, -10, 150],
  ["Control board", "pcb", [-0.36, 0.42, 0.62], 5, 10, 96],
  ["Connector with interlock", "plug", [1.05, 1.25, 0.75], 5, -50, -30],
  ["Orion BMS 2", "bms", [-0.01, 1, -0.1], "apart", -70, -10],
  ["Fuse", "fuse", [0.31, 0.9, 0.56], "apart", 0, -60],
  ["Precharge resistor", "resistor", [0.01, 0.3, 0.52], "apart", 64, 66],
  ["Contactors", "pos", [-0.56, 0.1, 0.6], "apart", 10, 62],
  ["Insulation monitor", "imd", [0.19, 0.7, 0.66], "apart", 30, 60],
  ["Control board", "pcb", [-0.74, 0.6, 0.62], "apart", -70, 14],
  ["Connector with interlock", "plug", [1.05, 1.25, 0.75], "apart", -50, -30],
];

// Switching the pack on, as a loop of nine seconds: negative contactor, precharge through the resistor, positive contactor.
function sequence(t: number) {
  const off = ramp(8.2, 8.4, t);
  const precharge = ramp(2, 2.1, t) * (1 - ramp(5.6, 5.7, t));
  return {
    negative: ramp(0.8, 0.9, t) * (1 - off),
    precharge,
    positive: ramp(5, 5.1, t) * (1 - off),
    heat: t > 2 ? Math.exp((2 - t) / 1.15) * precharge : 0, // the resistor is hottest at first, then the current dies away
    step: off > 0.5 ? 0 : t > 5 ? 3 : t > 2 ? 2 : t > 0.8 ? 1 : 0,
  };
}

function build(kit: Kit, model: THREE.Group): Actor {
  const { scene, textures: T, small, still, root } = kit;
  light(
    kit,
    [
      ...[-4.2, -1.4, 1.4, 4.2].map((x): [number, number, number, number, number, number] => [x, 4.6, 0, 0.55, 5.5, 8]),
      [0, 2.4, 6.5, 9, 1, 6, "#eaf3ff"], [0, 2.4, -6.5, 11, 0.7, 8, "#e6f1ff"],
      [-8, 2.2, 0, 5, 1, 6, "#dcecff"], [8, 2.8, 0, 4, 1.2, 6, "#bcdcff"], [0, -3, 0, 14, 14, 0.05, "#5b8fb4"],
    ],
    [0.014, 0.026, 0.04],
    0.6,
  );
  keyLight(kit, "#f6f9ff", 2.5, [-2.2, 5.6, 3.4], 0.8, [2.3, 2.4, 1.9]);
  const warm = new THREE.PointLight("#ff8a1e", 0, 1.8, 2);
  warm.position.set(0.01, 0.75, 1);
  const melted = { value: 0 };
  const patch = { value: 1 };
  scene.add(warm, workshop(T, patch));

  const cell = cells(T, small);
  const list = [...pack(model, materials(T, melted)), ...cell.list];
  const glowing: Record<string, THREE.InstancedBufferAttribute> = {};
  for (const c of list) {
    scene.add(c.mesh);
    if (c.glow) glowing[c.mesh.name] = c.glow;
  }
  const shine = (part: string, i: number, r: number, g: number, b: number) => {
    glowing[part].setXYZ(i, r, g, b);
    glowing[part].needsUpdate = true;
  };

  const offset: Record<string, THREE.Vector3> = {};
  for (const g in PATHS) offset[g] = new THREE.Vector3();
  for (const [text, group, point, stop, dx, dy] of LABELS)
    kit.addLabel({
      text,
      dx,
      dy,
      at: (v) => v.set(...point).add(offset[group]),
      opacity: ({ p, mode, mix: m, atEnd }) => (stop === "apart" ? (atEnd && mode === "apart" ? ramp(0.75, 1, m) : 0) : 1 - ramp(0.1, 0.17, Math.abs(p - stop))),
    });
  const steps = [...root.querySelectorAll<HTMLElement>("[data-step]")];

  const place = (mode: string, g: string) => (mode === "apart" ? PATHS[g].apart : PATHS[g].stops[6]);
  const m4 = M4();
  const half = M4().makeRotationY(PI);
  let last = "";

  return {
    alive: (p) => p < 0.4 || (p > 2.7 && p < 4.6),
    camera: ({ p, clock, mode, before, mix: m }) => ({
      back: 0.5 * (mode === "apart" ? ramp(0, 1, m) : before === "apart" ? 1 - ramp(0, 1, m) : 0),
      turn: still ? 0 : 0.1 * Math.sin(clock * 0.45) * (1 - ramp(0, 0.4, p)),
    }),
    update({ p, i, f, clock, mode, before, mix: m, atEnd }) {
      const key = [p.toFixed(4), mode, m.toFixed(3)].join();
      if (key !== last) {
        last = key;
        for (const g in PATHS) {
          const s = delay(g);
          const [a, b, t] = atEnd ? [place(before, g), place(mode, g), ramp(s, 0.8 + s, m)] : [PATHS[g].stops[i], PATHS[g].stops[i + 1], ramp(0.1 + s, 0.72 + s, f)];
          offset[g].set(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t));
        }
        const gone = (x: string) => (x === "full" ? 0 : 1);
        melted.value = atEnd ? mix(gone(before), gone(mode), ramp(0, 0.7, m)) : mix(CASING_OFF[i], CASING_OFF[i + 1], CASING_OFF[i + 1] > CASING_OFF[i] ? ramp(0.02, 0.45, f) : ramp(0.5, 0.9, f));
        patch.value = mix(1, 0.25, melted.value);
        for (const { mesh, groups, home } of list) {
          let any = false;
          home.forEach((h, n) => {
            const o = offset[groups[n]];
            if (o.y > 4.6 || Math.abs(o.x) > 4.6) m4.makeScale(0, 0, 0); // out of the picture
            else {
              any = true;
              m4.copy(h);
              if (groups[n] === "bms" && p >= 2 && p <= 4) m4.multiply(half); // show the BMS from its finned side
              m4.elements[12] += o.x;
              m4.elements[13] += o.y;
              m4.elements[14] += o.z;
            }
            mesh.setMatrixAt(n, m4);
          });
          mesh.instanceMatrix.needsUpdate = true;
          mesh.visible = any;
          if (groups[0] === "box") {
            mesh.visible = melted.value < 0.995;
            mesh.castShadow = melted.value < 0.5;
          }
        }
        kit.redrawShadow();
      }

      // the BMS reads one cell group after another
      const reading = ramp(2.7, 2.95, p) * (1 - ramp(3.35, 3.6, p));
      const head = still ? 4 : (clock * 2.6) % 13;
      CELLS.forEach(([module, group], n) => {
        const q = module === 0 ? head - (9 - group) : -1;
        const e = q > 0 ? reading * 3.2 * Math.exp(-q * 1.5) * ramp(0, 0.25, q) : 0;
        cell.shine.setXYZ(n, 0.18 * e, 0.95 * e, 1.5 * e);
      });
      cell.shine.needsUpdate = true;
      shine("bms", 0, 0.02 * reading, 0.12 * reading, 0.2 * reading);

      // the contactors close in order
      const on = ramp(3.6, 3.9, p) * (1 - ramp(4.35, 4.6, p));
      const s = sequence(still ? 6 : clock % 9);
      [s.negative, s.precharge, s.positive].forEach((v, n) => shine("ev200", n, 0.12 * v * on, 0.75 * v * on, 1.35 * v * on));
      shine("fuse", 0, 0.06 * s.positive * on, 0.38 * s.positive * on, 0.68 * s.positive * on);
      shine("resistor", 0, 2.6 * s.heat * on, 0.75 * s.heat * on, 0.08 * s.heat * on);
      warm.intensity = 1.6 * s.heat * on;
      for (const e of steps) e.classList.toggle("is-on", still || s.step === Number(e.dataset.step));

      const safe = ramp(4.7, 5, p) * (1 - ramp(5.2, 5.4, p));
      shine("imd", 0, 0.03 * safe, 0.2 * safe, 0.4 * safe);
      shine("socket", 0, 0.9 * safe, 0.22 * safe, 0.02 * safe);
    },
  };
}

export const tsac: SceneDef = {
  model: "/models/tsac.glb",
  bytes: 1e6,
  textures: ["grain", "peel", "brushed"],
  stops: [
    { from: [0.56, 0.44, 0.78], at: [0.1, 0.58, 0], w: 2, h: 1.12, focus: [0.45, 0.75, 0.85], open: 1 },
    { from: [0.62, 0.24, 0.78], at: [0, 1.36, 0], w: 1.75, h: 1.62, focus: [0.6, 1.9, 0.5], open: 0.8 },
    { from: [0.66, 0.3, 0.72], at: [-0.08, 1.06, 0], w: 1.78, h: 1.08, focus: [0.2, 1, 0.5], open: 0.8 },
    { from: [0.84, 0.2, 0.54], at: [0.1, 0.95, -0.14], w: 1.22, h: 0.68, focus: [0.16, 0.95, -0.05], open: 1.6 },
    { from: [0.24, 0.3, -0.92], at: [-0.04, 0.5, 0.48], w: 1.08, h: 0.72, focus: [-0.05, 0.4, 0.45], open: 1, lift: 0.1 },
    { from: [0.4, 0.2, 0.9], at: [0.37, 0.72, 0.55], w: 1.5, h: 0.86, focus: [0.45, 0.85, 0.8], open: 1.1, pan: [0.42, -0.02] },
    { from: [-0.55, 0.46, 0.74], at: [0, 0.58, 0], w: 1.95, h: 1.4, focus: [-0.4, 0.8, 0.7], open: 0.7 },
  ],
  views: { front: [1.12, 0.62], side: [1.18, 1.45], back: [1.05, PI - 0.5], top: [0.1, 0] },
  build,
};
