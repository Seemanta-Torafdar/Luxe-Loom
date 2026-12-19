/**
 * Shared WebGL metaball renderer adapted from Molten Ink Template
 * tuned to the Luxe & Loom Emerald / Deep Forest / Warm Ivory / Tangerine palette.
 */

export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const span = (t, ab) => clamp01((t - ab[0]) / (ab[1] - ab[0]));
export const easeOut3 = (x) => 1 - Math.pow(1 - x, 3);
export const easeInOut3 = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function swooshAt(u) {
  const P = [
    [0.24, 0.1],
    [0.52, 0.42],
    [0.86, 0.56],
    [0.74, 0.94],
    [0.45, 0.68],
    [0.18, 0.58],
    [0.03, 0.86],
  ];
  const s = clamp01(u) * (P.length - 1);
  const i = Math.min(P.length - 2, Math.floor(s));
  const f = s - i;
  const p0 = P[Math.max(0, i - 1)];
  const p1 = P[i];
  const p2 = P[i + 1];
  const p3 = P[Math.min(P.length - 1, i + 2)];
  const cr = (a, b, c, d) =>
    0.5 *
    (2 * b +
      (-a + c) * f +
      (2 * a - 5 * b + 4 * c - d) * f * f +
      (-a + 3 * b - 3 * c + d) * f * f * f);
  return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
}

export function inkLife(age, hold) {
  if (age < hold) return 1;
  const k = (age - hold) / 0.32;
  return k >= 1 ? 0 : 1 - k * k;
}

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const INK_FRAG_BODY = [
  'precision highp float;',
  'uniform vec2 uRes;uniform float uDpr;uniform vec3 uPts[64];uniform int uCount;uniform float uTime;',
  'uniform vec3 uInk;uniform int uMode;uniform sampler2D uTex;uniform float uHasTex;',
  'float field(vec2 q){float f=0.;for(int i=0;i<64;i++){if(i>=uCount)break;vec3 b=uPts[i];vec2 d=q-b.xy;float k=clamp(1.-dot(d,d)/(4.*b.z*b.z+.001),0.,1.);f+=2.37*k*k*k;}return f;}',
  'void main(){',
  ' vec2 q=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;',
  ' float f=field(q);',
  '#ifdef GL_OES_standard_derivatives',
  ' float w=fwidth(f)*1.2+0.02;',
  '#else',
  ' float w=0.045;',
  '#endif',
  ' float a=smoothstep(1.-w,1.+w,f);',
  ' vec2 uv=gl_FragCoord.xy/uRes;',
  ' vec4 tex=uHasTex>0.5?texture2D(uTex,uv):vec4(0.);',
  ' vec3 col;',
  ' if(uMode==1){',
  '  float fs=field(q+vec2(22.,-26.));',
  '  float rim=1.-smoothstep(1.,1.6,fs);',
  '  col=mix(tex.rgb,vec3(0.09,0.24,0.21),rim*0.85);',
  ' }else{',
  '  vec3 irid=0.58+0.42*cos(6.2832*(f*0.24+q.x*0.0018-q.y*0.001+uTime*0.14+vec3(0.05,0.34,0.62)));',
  '  float edge=1.-smoothstep(1.,2.4,f);',
  '  vec3 chrome=mix(vec3(.97,.96,.94),irid,.22+.78*edge);',
  '  col=mix(uInk,chrome,tex.r);',
  ' }',
  ' gl_FragColor=vec4(col*a,a);',
  '}',
].join('\n');

// Loader fragment tuned to Deep Forest (#183D35) -> Tangerine (#F28C28) -> Warm Ivory (#F7F5EF)
const LOADER_FRAG = [
  'precision highp float;',
  'uniform vec2 uRes;uniform float uDpr;uniform float uT;',
  'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
  'float cl(float x){return clamp(x,0.,1.);}',
  'float sp(float t,float a,float b){return cl((t-a)/(b-a));}',
  'float eo(float x){return 1.-pow(1.-x,3.);}',
  'float markSdf(vec2 q,float t){',
  ' float grow=eo(sp(t,0.,.22));float sp2=eo(sp(t,.22,.62));',
  ' float r=7.*grow+2.*sp2;float d=length(q)-r*(1.-sp2*.25);',
  ' float s=14.*sp2;',
  ' for(int i=0;i<4;i++){float a=.7854+1.5708*float(i);vec2 c=vec2(cos(a),sin(a))*s;d=smin(d,length(q-c)-r*.8,8.*sp2+.01);}',
  ' return d;}',
  'float fieldSdf(vec2 q,float t,float maxD){',
  ' float g=34.;mat2 R=mat2(.7071,-.7071,.7071,.7071);vec2 p=R*q;',
  ' vec2 cell=floor(p/g);float d=1e5;',
  ' float front=eo(sp(t,.8,1.55))*maxD*1.15;float flood=sp(t,1.35,1.72);',
  ' for(int j=-1;j<=1;j++){float dr=1e5;float kr=.01;',
  '  for(int i=-1;i<=1;i++){',
  '   vec2 c=(cell+vec2(float(i),float(j))+.5)*g;vec2 cw=c*R;float D=length(cw);',
  '   float on=cl((front-D)/(maxD*.12));',
  '   float core=cl(1.-D/(maxD*.6))*cl((t-.95)/.4);',
  '   float r=g*(.13*on+.27*core*on)+g*1.2*flood*flood;',
  '   if(on<=0.)continue;',
  '   kr=max(kr,g*.55*core+g*.9*flood);',
  '   dr=smin(dr,length(p-c)-r,g*.55*core+g*.9*flood+.01);',
  '  }',
  '  d=smin(d,dr,g*.9*flood+.01);',
  ' }',
  ' return d;}',
  'void main(){',
  ' vec2 q=(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr)-(uRes/uDpr)*vec2(.5,.5);',
  ' float maxD=length(uRes/uDpr)*.5;',
  ' vec3 forest=mix(vec3(.06,.18,.15),vec3(.09,.24,.21),cl(.5-q.y/(uRes.y/uDpr)+.2));',
  ' vec3 ivory=vec3(.969,.961,.937);',
  ' vec3 tang=vec3(.949,.549,.157);',
  ' float t=uT;vec3 col=forest;',
  ' float md=markSdf(q,t);float mA=(1.-smoothstep(-.8,.8,md))*(1.-sp(t,.8,1.05));',
  ' vec3 mCol=mix(ivory,tang,sp(t,.6,.78));col=mix(col,mCol,mA);',
  ' float fa=1.-smoothstep(-.8,.8,fieldSdf(q,t,maxD));',
  ' float fr=1.-smoothstep(-.8,.8,fieldSdf(q+vec2(1.5,0.),t,maxD));',
  ' float fb=1.-smoothstep(-.8,.8,fieldSdf(q-vec2(1.5,0.),t,maxD));',
  ' float toIvory=sp(t,1.25,1.65);',
  ' vec3 dotCol=mix(tang,ivory,toIvory);',
  ' vec3 fcol=vec3(mix(col.r,dotCol.r,fr),mix(col.g,dotCol.g,fa),mix(col.b,dotCol.b,fb));',
  ' gl_FragColor=vec4(fcol,1.);',
  '}',
].join('\n');

export function makeInkGl(canvas) {
  return makeGl(canvas, INK_FRAG_BODY);
}

export function makeLoaderGl(canvas) {
  return makeGl(canvas, LOADER_FRAG);
}

function makeGl(canvas, frag) {
  const off = () => {
    canvas.style.display = 'none';
    return null;
  };
  canvas.addEventListener('webglcontextlost', off);
  const gl = canvas.getContext('webgl', {
    premultipliedAlpha: true,
    alpha: true,
    antialias: false,
  });
  if (!gl || gl.isContextLost()) return off();
  const hasDeriv = Boolean(gl.getExtension('OES_standard_derivatives'));
  const sh = (type, src) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const fragSrc = (hasDeriv ? '#extension GL_OES_standard_derivatives : enable\n' : '') + frag;
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const fs = sh(gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return off();
  const prog = gl.createProgram();
  if (!prog) return off();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return off();
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const cache = {};
  const u = (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(prog, n)));
  return { gl, prog, u, tex: null };
}

export function uploadTex(g, src) {
  const { gl } = g;
  if (!g.tex) g.tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, g.tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

export function paintTextMask(ctx, el, origin, dpr) {
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  const padLeft = parseFloat(cs.paddingLeft) || 0;
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const ls = parseFloat(cs.letterSpacing);
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${isNaN(ls) ? 0 : ls}px`;
  const m = ctx.measureText('Hg');
  const ascent = m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.8;
  const descent = m.fontBoundingBoxDescent || parseFloat(cs.fontSize) * 0.2;
  const lh = ascent + descent;
  const pad = (r.height - lh) / 2;
  const raw = el.textContent || '';
  const txt =
    cs.textTransform === 'uppercase'
      ? raw.toUpperCase()
      : cs.textTransform === 'lowercase'
      ? raw.toLowerCase()
      : raw;
  ctx.fillText(txt, r.left - origin.left + padLeft, r.top - origin.top + pad + ascent);
  ctx.restore();
}

export function sizeGlCanvas(c, box, dpr) {
  if (!c || !box) return { w: 1, h: 1 };
  const r = box.getBoundingClientRect();
  const w = Math.max(1, Math.round(r.width));
  const h = Math.max(1, Math.round(r.height));
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  return { w, h };
}

export function drawInkFrame(g, ptsBuf, blobs, mode, inkRgb, t, dpr) {
  if (!g || g.gl.isContextLost()) return;
  const { gl } = g;
  gl.useProgram(g.prog);
  gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  const n = Math.min(64, blobs.length);
  ptsBuf.fill(0);
  for (let i = 0; i < n; i++) {
    ptsBuf[i * 3] = blobs[i].x;
    ptsBuf[i * 3 + 1] = blobs[i].y;
    ptsBuf[i * 3 + 2] = blobs[i].r;
  }
  gl.uniform2f(g.u('uRes'), gl.canvas.width, gl.canvas.height);
  gl.uniform1f(g.u('uDpr'), dpr);
  gl.uniform3fv(g.u('uPts'), ptsBuf);
  gl.uniform1i(g.u('uCount'), n);
  gl.uniform1f(g.u('uTime'), t);
  gl.uniform3f(g.u('uInk'), inkRgb[0], inkRgb[1], inkRgb[2]);
  gl.uniform1i(g.u('uMode'), mode);
  gl.uniform1f(g.u('uHasTex'), g.tex ? 1 : 0);
  if (g.tex) {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, g.tex);
    gl.uniform1i(g.u('uTex'), 0);
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
