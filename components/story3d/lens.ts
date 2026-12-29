// The camera lens of the 3D scenes. The scene is drawn sharp once; the depth of field and the glow of the lights are worked
// out at half size and smaller, then everything is put together and tone mapped on the way to the screen.
import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

const VERTEX = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}";
const DEPTH = `
uniform highp sampler2D tD;
uniform float near,far,focus,ap,maxR;
float lin(float d){return near*far/(far-d*(far-near));}
float coc(float z){return min(abs(z-focus)/z*ap,1.);}`;

// gathers samples on a spiral; a sample counts where its own blur reaches this pixel.
// alpha: how blurred this pixel is, or how much blurred foreground covers it
const GATHER = `
varying vec2 vUv;
uniform sampler2D tC;
uniform vec2 px;
${DEPTH}
void main(){
  float z0=lin(texture2D(tD,vUv).r),r0=coc(z0)*maxR,tot=1.,front=0.;
  vec3 sum=min(texture2D(tC,vUv).rgb,vec3(6.5));
  for(int i=0;i<N;i++){
    float r=sqrt((float(i)+.5)/float(N))*maxR,a=float(i)*2.3999632;
    vec2 o=vUv+vec2(cos(a),sin(a))*r*px;
    float z=lin(texture2D(tD,o).r),r1=coc(z)*maxR;
    if(z>z0)r1=min(r1,r0*1.6);
    float w=smoothstep(r-2.,r+2.,r1);
    sum+=mix(sum/tot,min(texture2D(tC,o).rgb,vec3(6.5)),w);
    front+=z<z0-.15?w:0.;
    tot+=1.;
  }
  gl_FragColor=vec4(sum/tot,max(r0/maxR,min(1.,1.6*front/float(N))));
}`;

// a second, small gather that closes the gaps between the samples
const FILL = `
varying vec2 vUv;
uniform sampler2D tC;
uniform vec2 px;
uniform float maxR;
void main(){
  vec4 c=texture2D(tC,vUv);
  float r=c.a*maxR*.34,t=1.;
  vec4 s=c;
  for(int i=0;i<8;i++){
    float a=float(i)*.7854;
    vec4 q=texture2D(tC,vUv+vec2(cos(a),sin(a))*r*(i%2==0?1.:.6)*px);
    float w=min(1.,.15+q.a/max(c.a,.02));
    s+=q*w;
    t+=w;
  }
  gl_FragColor=s/t;
}`;

const BRIGHT = `
varying vec2 vUv;
uniform sampler2D tC;
uniform vec2 step1;
void main(){
  vec3 c=.25*(texture2D(tC,vUv+step1).rgb+texture2D(tC,vUv-step1).rgb+texture2D(tC,vUv+vec2(step1.x,-step1.y)).rgb+texture2D(tC,vUv+vec2(-step1.x,step1.y)).rgb);
  gl_FragColor=vec4(c*smoothstep(1.6,3.4,max(c.r,max(c.g,c.b))),1.);
}`;
const SOFTEN = `
varying vec2 vUv;
uniform sampler2D tC;
uniform vec2 step1;
void main(){
  vec3 c=texture2D(tC,vUv).rgb*.2270;
  c+=(texture2D(tC,vUv+step1*1.3846).rgb+texture2D(tC,vUv-step1*1.3846).rgb)*.3162;
  c+=(texture2D(tC,vUv+step1*3.2308).rgb+texture2D(tC,vUv-step1*3.2308).rgb)*.0703;
  gl_FragColor=vec4(c,1.);
}`;

const OUT = `
varying vec2 vUv;
uniform sampler2D tC,tB,tG1,tG2;
uniform float asp,exposure;
${DEPTH}
vec3 neutral(vec3 c){
  c*=exposure;
  float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;
  c-=o;
  float p=max(c.r,max(c.g,c.b));
  const float s=.76;
  if(p<s)return c;
  float d=1.-s,n=1.-d*d/(p+d-s);
  c*=n/p;
  float g=1.-1./(.15*(p-n)+1.);
  return mix(c,vec3(n),g);
}
#ifdef SMOOTH
// smooths the edges that are left when the scene is drawn with fewer samples (FXAA)
uniform vec2 px;
vec3 at(vec2 o){return texture2D(tC,vUv+o).rgb;}
float luma(vec3 c){float l=dot(c,vec3(.299,.587,.114));return l/(1.+l);}
vec3 sharp(){
  vec3 m=at(vec2(0.));
  float l=luma(m),nw=luma(at(-px)),se=luma(at(px)),ne=luma(at(vec2(px.x,-px.y))),sw=luma(at(vec2(-px.x,px.y)));
  float lo=min(l,min(min(nw,ne),min(sw,se))),hi=max(l,max(max(nw,ne),max(sw,se)));
  if(hi-lo<max(.02,hi*.12))return m;
  vec2 d=vec2(sw+se-nw-ne,nw+sw-ne-se);
  d=clamp(d/(min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03125,.0078)),-6.,6.)*px;
  vec3 a=.5*(at(d*-.1667)+at(d*.1667)),b=a*.5+.25*(at(d*-.5)+at(d*.5));
  float k=luma(b);
  return k<lo||k>hi?a:b;
}
#else
vec3 sharp(){return texture2D(tC,vUv).rgb;}
#endif
void main(){
  vec3 c=sharp();
  vec4 b=texture2D(tB,vUv);
  float r=max(coc(lin(texture2D(tD,vUv).r)),b.a>.12?b.a:0.)*maxR;
  c=mix(c,b.rgb,smoothstep(.7,2.4,r));
  c+=texture2D(tG1,vUv).rgb*.13+texture2D(tG2,vUv).rgb*.12;
  vec2 q=(vUv-.5)*vec2(min(asp,1.),1.);
  c*=1.-.55*smoothstep(.25,.85,length(q));
  c=neutral(c);
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
  c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`;

type Uniforms = Record<string, THREE.IUniform>;
const pass = (fragmentShader: string, uniforms: Uniforms, defines = {}) =>
  new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: `precision highp float;\n${fragmentShader}`, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false });

export class Lens {
  /** the scene is drawn into this one */
  readonly target: THREE.WebGLRenderTarget;
  private half: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget];
  private glow: THREE.WebGLRenderTarget[]; // quarter size twice, eighth size twice
  private gather: THREE.ShaderMaterial;
  private fill: THREE.ShaderMaterial;
  private bright: THREE.ShaderMaterial;
  private soften: THREE.ShaderMaterial;
  private out: THREE.ShaderMaterial;
  private quad: FullScreenQuad;
  private shared = {
    near: { value: 0.1 },
    far: { value: 40 },
    focus: { value: 3 },
    ap: { value: 1 },
    maxR: { value: 12 },
    px: { value: new THREE.Vector2() },
  };

  constructor(
    private r: THREE.WebGLRenderer,
    samples: number,
    edges: 2 | 4,
  ) {
    // 32-bit HDR colour where the device can draw to it: half the memory traffic of half floats
    const gl = r.getContext() as WebGL2RenderingContext;
    const packed =
      r.extensions.has("EXT_color_buffer_float") && (gl.getInternalformatParameter(gl.RENDERBUFFER, gl.R11F_G11F_B10F, gl.SAMPLES) as Int32Array | null)?.[0] !== undefined;
    this.target = new THREE.WebGLRenderTarget(2, 2, {
      ...(packed ? { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat } : { type: THREE.HalfFloatType }),
      samples: edges,
    });
    this.target.depthTexture = new THREE.DepthTexture(2, 2);
    const make = () => new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false });
    this.half = [make(), make()];
    this.glow = [make(), make(), make(), make()];
    const { px, maxR } = this.shared;
    const tD = { value: this.target.depthTexture };
    this.gather = pass(GATHER, { ...this.shared, tD, tC: { value: this.target.texture } }, { N: samples });
    this.fill = pass(FILL, { tC: { value: this.half[0].texture }, px, maxR });
    this.bright = pass(BRIGHT, { tC: { value: this.half[1].texture }, step1: { value: new THREE.Vector2() } });
    this.soften = pass(SOFTEN, { tC: { value: null }, step1: { value: new THREE.Vector2() } });
    this.out = pass(
      OUT,
      {
        ...this.shared,
        tD,
        tC: { value: this.target.texture },
        tB: { value: this.half[1].texture },
        tG1: { value: this.glow[0].texture },
        tG2: { value: this.glow[2].texture },
        asp: { value: 1 },
        exposure: { value: 1.18 },
      },
      edges === 2 ? { SMOOTH: "" } : {},
    );
    this.quad = new FullScreenQuad(this.out);
  }

  /** how many samples the blur takes */
  set samples(n: number) {
    this.gather.defines.N = n;
    this.gather.needsUpdate = true;
  }

  /** size of the drawn picture in pixels; the screen may be larger, the last step scales it up */
  size(w: number, h: number) {
    const part = (n: number) => [Math.max(1, Math.round(w / n)), Math.max(1, Math.round(h / n))] as const;
    this.target.setSize(w, h);
    this.half.forEach((t) => t.setSize(...part(2)));
    this.glow.forEach((t, i) => t.setSize(...part(i < 2 ? 4 : 8)));
    this.shared.px.value.set(1 / w, 1 / h);
    this.shared.maxR.value = Math.max(5, h * 0.0125);
    this.bright.uniforms.step1.value.set(1 / w, 1 / h);
    this.out.uniforms.asp.value = w / h;
  }

  private draw(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) {
    this.quad.material = m;
    this.r.setRenderTarget(to);
    this.quad.render(this.r);
  }
  private blur(from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget, x: number, y: number) {
    this.soften.uniforms.tC.value = from.texture;
    this.soften.uniforms.step1.value.set(x / from.width, y / from.height);
    this.draw(this.soften, to);
  }

  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, focus: number, aperture: number) {
    const u = this.shared;
    u.near.value = cam.near;
    u.far.value = cam.far;
    u.focus.value = focus;
    u.ap.value = aperture;
    this.r.setRenderTarget(this.target);
    this.r.render(scene, cam);
    this.draw(this.gather, this.half[0]);
    this.draw(this.fill, this.half[1]);
    const [a, b, c, d] = this.glow;
    this.draw(this.bright, a);
    this.blur(a, b, 1, 0);
    this.blur(b, a, 0, 1);
    this.blur(a, d, 1, 0);
    this.blur(d, c, 0, 1);
    this.draw(this.out, null);
  }

  dispose() {
    for (const t of [this.target, ...this.half, ...this.glow, this.gather, this.fill, this.bright, this.soften, this.out, this.quad]) t.dispose();
  }
}
