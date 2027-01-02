// PBR materials for the 3D scenes. `surface()` lays a procedural texture over a part without UVs:
// it is projected along the three axes and blended by the direction the surface faces.
import * as THREE from "three";
import type { Textures } from "./textures";

export type Look = {
  tex?: THREE.Texture;
  /** repeats per unit of length */
  scale?: number;
  bump?: number;
  /** how much the roughness varies */
  rough?: number;
  /** how much the colour varies */
  tone?: number;
  /** ripple in the clear coat */
  peel?: number;
  /** the part carries baked occlusion in the `ao` attribute */
  ao?: boolean;
  /** extra shader code, run once the surface is known */
  code?: string;
};
type Shader = THREE.WebGLProgramParametersWithUniforms;

export function surface(m: THREE.MeshPhysicalMaterial, { tex, scale = 20, bump = 0.3, rough = 0, tone = 0, peel = 0, ao = false, code = "" }: Look = {}) {
  if (!tex && !ao && !code) return m; // a plain surface needs nothing extra
  m.onBeforeCompile = (s) => {
    if (tex) Object.assign(s.uniforms, { uT: { value: tex }, uS: { value: scale }, uB: { value: new THREE.Vector4(bump, rough, tone, peel) } });
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vOP;varying vec3 vON;varying mat3 vNM;${ao ? "attribute float ao;varying float vAO;" : ""}`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vOP=position;vON=normal;vNM=normalMatrix;${ao ? "vAO=ao;" : ""}
#ifdef USE_INSTANCING
vNM=normalMatrix*mat3(instanceMatrix);
#endif`,
      );
    const read = `
uniform sampler2D uT;uniform float uS;uniform vec4 uB;
vec4 tri(vec3 p,vec3 n,out vec3 g){
  vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;
  vec4 a=texture2D(uT,p.zy),b=texture2D(uT,p.xz),c=texture2D(uT,p.xy);
  g=w.x*vec3(0.,a.g-.5,a.r-.5)+w.y*vec3(b.r-.5,0.,b.g-.5)+w.z*vec3(c.r-.5,c.g-.5,0.);
  return a*w.x+b*w.y+c*w.z;
}`;
    const use = `vec3 gT;vec4 sT=tri(vOP*uS,normalize(vON),gT);vec3 gV=vNM*gT;
normal=normalize(normal+gV*uB.x);
roughnessFactor=clamp(roughnessFactor+(sT.a-.5)*uB.y,.04,1.);
diffuseColor.rgb*=1.+(sT.b-.5)*uB.z;
#ifdef USE_CLEARCOAT
clearcoatNormal=normalize(clearcoatNormal+gV*uB.w);
#endif`;
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vOP;varying vec3 vON;varying mat3 vNM;${ao ? "varying float vAO;" : ""}${tex ? read : ""}`,
      )
      .replace("#include <clearcoat_normal_fragment_maps>", `#include <clearcoat_normal_fragment_maps>\n${tex ? use : ""}\n${code}`);
    if (ao)
      s.fragmentShader = s.fragmentShader.replace(
        "#include <aomap_fragment>",
        `#include <aomap_fragment>
float oc=mix(.10,1.,smoothstep(0.,.75,vAO));
reflectedLight.indirectDiffuse*=oc;reflectedLight.indirectSpecular*=oc;
reflectedLight.directDiffuse*=mix(1.,oc,.45);reflectedLight.directSpecular*=mix(1.,oc,.45);
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=oc;
#endif`,
      );
  };
  m.customProgramCacheKey = () => [!!tex, ao, code].join("|");
  return m;
}

/** Runs more shader edits after the ones a material already has. */
export function also(m: THREE.MeshPhysicalMaterial, key: string, edit: (s: Shader) => void) {
  const before = m.onBeforeCompile;
  const oldKey = m.customProgramCacheKey;
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r);
    edit(s);
  };
  m.customProgramCacheKey = () => oldKey.call(m) + key;
  return m;
}

/** Light given off by single instances (attribute aG, a colour). `mask` says where on the part it shows; vGP is the place on the part. */
export function glow(m: THREE.MeshPhysicalMaterial, mask: string) {
  const at = mask.includes("vGP");
  return also(m, `glow${mask}`, (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 aG;varying vec3 vG;" + (at ? "varying vec3 vGP;" : ""))
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvG=aG;" + (at ? "vGP=position;" : ""));
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vG;" + (at ? "varying vec3 vGP;" : ""))
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vG*(${mask});`);
  });
}
/** glow mask: brightest along the outline of the part */
export const EDGE = ".035+1.35*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2)";

/** Materials by name; each one is made the first time it is asked for. */
export type Palette = Record<string, [THREE.MeshPhysicalMaterialParameters, Look]>;
export const physical = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(p);

export function carPalette(T: Textures): Palette {
  return {
    matt: [{ color: "#121417", roughness: 0.62 }, { tex: T.grain, scale: 9, bump: 0.28, rough: 0.25 }],
    frame: [{ color: "#1c1f24", roughness: 0.42, metalness: 0.15, }, { tex: T.grain, scale: 7, bump: 0.16, rough: 0.2 }],
    black: [{ color: "#050608", roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05 }, {}],
    paint: [{ color: "#ffffff", roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.07 }, {}],
    panel: [{ color: "#ffffff", roughness: 0.45, clearcoat: 0.7, clearcoatRoughness: 0.14 }, {}],
    blueL: [{ color: "#1f4fe6", roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.06 }, {}],
    whiteL: [{ color: "#e9ebef", roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.06 }, {}],
    wall: [{ color: "#c4c8cd", roughness: 0.48 }, {}],
    casing: [{ color: "#a9acb1", roughness: 0.44, metalness: 1 }, { tex: T.grain, scale: 16, bump: 0.14, rough: 0.2 }],
    motor: [{ color: "#8d9096", roughness: 0.4, metalness: 1 }, { tex: T.grain, scale: 16, bump: 0.16, rough: 0.35 }],
    alu: [{ color: "#c3c6cb", roughness: 0.33, metalness: 1 }, { tex: T.brushed, scale: 12, bump: 0.24, rough: 0.3 }],
    machined: [{ color: "#dcdde0", roughness: 0.26, metalness: 1 }, { tex: T.brushed, scale: 14, bump: 0.2, rough: 0.25 }],
    steel: [{ color: "#85878c", roughness: 0.32, metalness: 1 }, { tex: T.brushed, scale: 18, bump: 0.12, rough: 0.3 }],
    gear: [{ color: "#a5a7ab", roughness: 0.3, metalness: 1 }, { tex: T.brushed, scale: 14, bump: 0.16, rough: 0.3 }],
    chain: [{ color: "#5e6066", roughness: 0.34, metalness: 1 }, { tex: T.grain, scale: 40, bump: 0.15, rough: 0.3 }],
    rim: [{ color: "#08090b", roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.12 }, {}],
    foam: [{ color: "#0b0b0c", roughness: 0.96 }, { tex: T.weave, scale: 26, bump: 0.5 }],
    strap: [{ color: "#111216", roughness: 0.85 }, { tex: T.weave, scale: 44, bump: 0.75 }],
    boot: [{ color: "#0d0d0e", roughness: 0.75 }, { tex: T.grain, scale: 12, bump: 0.3 }],
    orange: [{ color: "#e8380c", roughness: 0.38, }, { tex: T.grain, scale: 7, bump: 0.12, rough: 0.2 }],
    redb: [{ color: "#c40a10", roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.1 }, {}],
    yellow: [{ color: "#f0b010", roughness: 0.5 }, {}],
    blue2: [{ color: "#1767d6", roughness: 0.25, metalness: 1 }, {}],
    knob: [{ color: "#d9d2b8", roughness: 0.5 }, {}],
    caliper: [{ color: "#101114", roughness: 0.4, metalness: 0.4, clearcoat: 0.5 }, {}],
    // tread and sidewall come from the radius; scrub marks and mould rings are computed
    tyre: [
      { color: "#121213", roughness: 0.86 },
      {
        tex: T.grain,
        scale: 13,
        bump: 0.42,
        rough: 0.15,
        tone: 0.35,
        code: `
float rT=length(vOP.xy),sw=1.-smoothstep(.2495,.2535,rT),aT=atan(vOP.y,vOP.x);
roughnessFactor=mix(roughnessFactor,.55,sw);diffuseColor.rgb*=mix(1.+.35*sT.a,.62,sw);
float ring=(3.-smoothstep(0.,.0006,abs(rT-.2415))-smoothstep(0.,.0006,abs(rT-.2110))-smoothstep(0.,.0011,abs(rT-.2475)))*sw;
normal=normalize(normal+vNM*normalize(vec3(vOP.xy,0.))*ring*.55+vNM*vec3(0.,0.,1.)*(1.-sw)*.10*sin(aT*260.+sT.a*30.));`,
      },
    ],
    disc: [
      { color: "#8c8e92", roughness: 0.28, metalness: 1 },
      {
        tex: T.grain,
        scale: 4,
        bump: 0,
        rough: 0.1,
        code: `
float rD=length(vOP.xy);
normal=normalize(normal+vNM*normalize(vec3(vOP.xy,0.))*.16*sin(rD*5200.)*(1.-smoothstep(.0,.0009,fwidth(rD))));`,
      },
    ],
    brake: [{ color: "#6e0608", roughness: 0.25, clearcoat: 1, emissive: "#ff1208", emissiveIntensity: 0.15 }, {}],
    ledg: [{ color: "#0a3a18", roughness: 0.3, emissive: "#19ff5a", emissiveIntensity: 1.6 }, {}],
  };
}

export function packPalette(T: Textures): Palette {
  return {
    casing: [{ color: "#b4bac1", roughness: 0.5, metalness: 0.72 }, { tex: T.brushed, scale: 7, bump: 0.07, rough: 0.06 }],
    dark: [{ color: "#3a4048", roughness: 0.52, metalness: 0.25 }, { tex: T.grain, scale: 9, bump: 0.07, rough: 0.06 }],
    // the fine lines are the layers left by the 3D printer
    abs: [
      { color: "#d6d9da", roughness: 0.56 },
      {
        tex: T.grain,
        scale: 4,
        bump: 0.1,
        rough: 0.15,
        code: `
float lf=1.-smoothstep(.25,.9,fwidth(vOP.x)*1100.+fwidth(vOP.y+vOP.z)*800.);vec3 an=abs(vON);
normal=normalize(normal+vNM*(an.x>.7?vec3(0.,.7,.7)*sin((vOP.y+vOP.z)*800.):vec3(1.,0.,0.)*sin(vOP.x*1100.))*.10*lf);`,
      },
    ],
    hvorange: [{ color: "#f2590a", roughness: 0.44 }, { tex: T.grain, scale: 4, bump: 0.14, rough: 0.2 }],
    contactor: [{ color: "#22252a", roughness: 0.44 }, { tex: T.grain, scale: 11, bump: 0.1, rough: 0.08 }],
    gold: [{ color: "#b98f48", roughness: 0.36, metalness: 1 }, { tex: T.brushed, scale: 4, bump: 0.16, rough: 0.25 }],
    ceramic: [{ color: "#dcd7c8", roughness: 0.42 }, { tex: T.grain, scale: 3, bump: 0.06, rough: 0.2 }],
    pcb: [{ color: "#0c5b38", roughness: 0.38 }, { tex: T.grain, scale: 5, bump: 0.05, rough: 0.15, tone: 0.25 }],
    imd: [{ color: "#1f4a94", roughness: 0.42 }, { tex: T.grain, scale: 5, bump: 0.08 }],
    bms: [{ color: "#30353c", roughness: 0.44, metalness: 0.6 }, { tex: T.grain, scale: 11, bump: 0.08, rough: 0.08 }],
    alu: [{ color: "#c6cace", roughness: 0.42, metalness: 0.7 }, { tex: T.brushed, scale: 7, bump: 0.08, rough: 0.08 }],
    steel: [{ color: "#8d9096", roughness: 0.3, metalness: 1 }, { tex: T.brushed, scale: 4, bump: 0.1, rough: 0.25 }],
    relay: [{ color: "#3a68a8", roughness: 0.4 }, {}],
    chip: [{ color: "#101114", roughness: 0.45 }, {}],
    cap: [{ color: "#b79b6c", roughness: 0.5 }, {}],
  };
}
