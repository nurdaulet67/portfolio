/* Вход: лента работ обвивает имя. Ближние витки проходят перед буквами, дальние за ними. В конце страницы те же работы раскрываются веером.
   Чистый WebGL2, без библиотек. Если его нет, остаётся обычный заголовок (см. style.css, .nogl). */
'use strict';
window.Hero = ({ canvas, title, brand, ring, atlas, calm, onOpen, onBack }) => {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, out = t => 1 - Math.pow(1 - clamp(t, 0, 1), 4);

  /* ---------- шейдеры ---------- */
  const HEAD = '#version 300 es\nprecision highp float;\n';
  const VS = HEAD + `in vec2 a; uniform vec2 uView; uniform float uD,uR,uSkew,uGrow,uLift,uTime; uniform vec4 uT; uniform mat3 uM; uniform vec2 uC; out vec2 uv; out vec3 N,P;
  void main(){ vec2 q=(a-.5)*uT.zw*uGrow; float c=cos(uSkew),s=sin(uSkew); vec2 d=vec2(q.x*c+q.y*s,q.x*s-q.y*c); float t=uT.x+d.x/uR;
    float R=uR+uLift*uR*.1+sin(t*2.+uTime*.55)*uR*.012; vec3 p=uM*vec3(sin(t)*R,uT.y+d.y+sin(t*1.5-uTime*.7)*uR*.014,cos(t)*R); N=uM*vec3(sin(t),0.,cos(t)); P=p; uv=(a-.5)*uGrow+.5;
    gl_Position=vec4((p.x*uD+uC.x*(uD-p.z))*2./uView.x,(p.y*uD+uC.y*(uD-p.z))*2./uView.y,0.,uD-p.z); }`;
  const FS = HEAD + `in vec2 uv; in vec3 N,P; uniform sampler2D uTex; uniform vec2 uSize; uniform float uRad,uSide,uD,uR,uFade,uShade; uniform vec3 uTone,uTop; out vec4 o;
  float box(vec2 p,float g){ vec2 q=abs((p-.5)*uSize)-uSize*.5+uRad+g; return length(max(q,0.))+min(max(q.x,q.y),0.)-uRad; }
  void main(){ float cut=uSide==0.?1.:clamp(uSide*P.z/max(fwidth(P.z),1e-4)+.5,0.,1.); if(cut<=0.) discard;
    if(uShade>0.){ float d=box(uv,0.); float k=(1.-smoothstep(-uShade*.6,uShade,d))*.36*uFade*cut; o=vec4(0.,0.,0.,k); return; }
    vec2 t=uv; if(!gl_FrontFacing) t.x=1.-t.x; float z=P.z/uR; float d=box(uv,.8); float al=(1.-smoothstep(-.5,.5,d/max(fwidth(d),1e-4)))*uFade*cut; if(al<=0.) discard;
    vec3 c=texture(uTex,t,mix(2.4,-.35,smoothstep(-1.,.25,z))).rgb; vec3 V=normalize(vec3(0.,0.,uD)-P); vec3 n=normalize(gl_FrontFacing?N:-N); float f=clamp(dot(n,V),0.,1.);
    float lit=mix(.2,1.,smoothstep(-1.15,.6,z))*mix(.55,1.,smoothstep(0.,.75,f)); c=c*lit+uTone*(1.-lit)*.42;
    vec3 h=normalize(normalize(vec3(-.55,.75,.8))+V); c+=pow(clamp(dot(n,h),0.,1.),64.)*.32*smoothstep(-.1,.8,z); c+=smoothstep(-2.6,-.6,d)*.26*smoothstep(-.3,.7,z); float v=uTop.z*(1.-smoothstep(uTop.y*.42,uTop.y,uTop.x-gl_FragCoord.y)); c=mix(c,uTone*.5,v*.86);
    o=vec4(c*al,al); }`;
  const BV = HEAD + `in vec2 a; out vec2 uv; void main(){ uv=a; gl_Position=vec4(a*2.-1.,0.,1.); }`;
  const BF = HEAD + `in vec2 uv; uniform vec2 uRes; uniform vec3 uHi,uMid,uLo; uniform float uA; uniform vec2 uAt; out vec4 o;
  float h(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
  void main(){ vec2 p=(uv-uAt)*vec2(uRes.x/uRes.y,1.); float k=min(1.,uRes.x/uRes.y); float d=length(p/vec2(mix(.62,1.05,k),.72)); vec3 c=mix(uHi,uMid,smoothstep(0.,.62,d)); c=mix(c,uLo,smoothstep(.42,1.35,d)); c+=(h(gl_FragCoord.xy*.37)-.5)*.014; o=vec4(c,1.)*uA; }`;
  const NV = HEAD + `in vec2 a; uniform vec2 uView; uniform vec4 uBox; uniform float uRise; out vec2 uv; void main(){ uv=a; vec2 p=uBox.xy+(a-.5)*vec2(1.,-1.)*uBox.zw; p.y-=uRise*uBox.w; gl_Position=vec4(p*2./uView,0.,1.); }`;
  const NF = HEAD + `in vec2 uv; uniform sampler2D uTex; uniform float uRise,uFade; out vec4 o; void main(){ float k=texture(uTex,uv).a*uFade; if(uRise>0.&&uv.y>1.-uRise+.02) k=0.; o=vec4(vec3(k),k); }`;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
  /* карта веера: ровный лист с лёгким прогибом */
  const CV = HEAD + `in vec2 a; uniform vec2 uView,uSz; uniform float uD,uGrow,uBend; uniform vec3 uPos; uniform mat3 uRot; out vec2 uv; out vec3 N;
  void main(){ vec2 q=(a-.5)*uSz*uGrow; float k=q.x/uSz.x*2.; vec3 v=uRot*vec3(q.x,-q.y,uBend*(1.-k*k))+uPos; N=uRot*normalize(vec3(uBend*k*4./uSz.x,0.,1.)); uv=(a-.5)*uGrow+.5; gl_Position=vec4(v.xy*uD*2./uView,0.,uD-v.z); }`;
  const CF = HEAD + `in vec2 uv; in vec3 N; uniform sampler2D uTex; uniform vec2 uSz; uniform float uRad,uShade,uLit,uGloss; out vec4 o;
  float box(vec2 p,float g){ vec2 q=abs((p-.5)*uSz)-uSz*.5+uRad+g; return length(max(q,0.))+min(max(q.x,q.y),0.)-uRad; }
  void main(){ if(uShade>0.){ float d=box(uv,0.); o=vec4(0.,0.,0.,(1.-smoothstep(-uShade*.7,uShade,d))*.42); return; }
    float d=box(uv,.8),al=1.-smoothstep(-.5,.5,d/max(fwidth(d),1e-4)); if(al<=0.) discard; vec3 c=texture(uTex,uv,-.4).rgb; vec3 n=normalize(N);
    c*=uLit*(.9+.16*dot(n,normalize(vec3(-.5,.4,.8)))); float g=(uv.x-.5)+(uv.y-.5)*.34-uGloss; c+=exp(-g*g*42.)*.15*uLit; c+=smoothstep(-2.6,-.6,d)*.24*uLit; o=vec4(c*al,al); }`;
  let tile, back, word, card; try { tile = prog(VS, FS); back = prog(BV, BF); word = prog(NV, NF); card = prog(CV, CF); } catch (e) { console.warn(e.message); return null; }
  /* сетка плитки: 28 полос по ширине, чтобы изгиб был гладким */
  const SEG = 28, g = []; for (let i = 0; i <= SEG; i++) g.push(i / SEG, 0, i / SEG, 1);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...g, 0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); const QUAD = (SEG + 1) * 2;
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const aniso = gl.getExtension('EXT_texture_filter_anisotropic');

  const texture = (src, mips) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mips) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (aniso && mips) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); return x; };

  /* ---------- тон света: OKLCH в RGB ---------- */
  const rgb = (L, C, h) => { h *= Math.PI / 180; const a = C * Math.cos(h), b = C * Math.sin(h), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => { v = clamp(v, 0, 1); return v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055; }); };
  const tones = ring.map(o => { let [L, C, h] = o.c.split(' ').map(Number); /* свет только холодный: на нём красные и жёлтые работы горят ярче, а переход между тонами не бывает грязным */ if (h < 140 || h > 266) { h = 205; C = .03; } const c = clamp(C, .024, .115); return [rgb(.4 + (L - .3) * .5, c * 1.18, h), rgb(.262, c * .86, h), rgb(.115, c * .4, h)]; });
  const now = tones[0].map(c => [...c]);

  /* ---------- размеры ---------- */
  let last2 = null; /* элемент, под которым раскрывается веер; null означает спираль на входе */
  const F = { h: 300, R: 1500, y: 700, L: 1, D: 1600 };
  let W = 0, H = 0, S = 0, dpr = 1, R = 500, D = 1800, pitch = 400, L = 1, off = 0, tau = .2, roll = 0, skew = 0, tx = null, nameBox = [0, 0, 1, 1], nameFs = 100, cap = 2.5;
  const items = ring.map((o, i) => ({ ...o, i, tex: null, sharp: false, lift: 0 }));
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; S = canvas.parentNode.clientHeight; if (!W || !H) return; dpr = Math.min(devicePixelRatio || 1, cap); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); if (last2) return spread();
    const tall = W < H * .8, base = tall ? clamp(S * .232, 130, 250) : clamp(S * .235, 120, 330);
    /* круг чуть шире имени, чтобы лента огибала его, а не закрывала; шаг витка такой, чтобы ближняя лента только касалась букв */
    const fs = parseFloat(getComputedStyle(title).fontSize), half = title.offsetWidth / 2, clear = fs * (tall ? .86 : .44), front = tall ? .1 : .075;
    R = Math.max(half + base * (tall ? .3 : .42), base * 1.15); D = R * (tall ? 3.3 : 3.1); const k = D / (D - R), step = 2 * Math.max((clear + half * front * .8) / k + base * .5, base * .62);
    tau = tall ? .15 : Math.min(.36, Math.asin(Math.min(.9, step / (2 * R)))); pitch = step / Math.cos(tau); roll = front - Math.atan(pitch / (2 * Math.PI * R)); let c = 0; const gap = base * .15;
    for (const o of items) { o.h = base * Math.pow(o.r, -.33); o.w = o.h * o.r; o.c = c + o.w / 2; c += o.w + gap; } L = c; skew = Math.atan(pitch / (2 * Math.PI * R)); off = pitch / 2 + Math.tan(tau) * R; letters();
  }
  /* веер: карты одной высоты стоят на большой дуге, её центр далеко под экраном */
  function spread() {
    const tall = W < H * .8, from = last2.offsetTop + last2.offsetHeight, free = Math.max(120, S - from); F.h = clamp(free * (tall ? .8 : .82), 130, tall ? 330 : 470); F.R = Math.max(W * (tall ? 1.35 : 1.12), F.h * 2.7); F.y = from + Math.max(free * (tall ? .13 : .09), (free - F.h) * .5) + F.h / 2; F.D = Math.max(1100, W * 1.2);
    let c = 0; for (const o of items) { o.fw = F.h * o.r; o.fc = c + o.fw / 2; c += o.fw + F.h * .07; } F.L = c;
  }
  /* имя рисуем в текстуру тем же шрифтом и на том же месте, где стоит настоящий заголовок */
  function letters() {
    const cs = getComputedStyle(title), fs = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing) || 0, s = title.textContent, b = title.getBoundingClientRect(), top = canvas.getBoundingClientRect(); nameFs = fs;
    const c = document.createElement('canvas'), x = c.getContext('2d'), font = `${cs.fontWeight} ${fs}px Medeo, system-ui, sans-serif`; x.font = font; const m = x.measureText(s), up = m.fontBoundingBoxAscent, dn = m.fontBoundingBoxDescent, pad = Math.ceil(fs * .12), w = b.width + pad * 2, h = b.height + pad * 2, base = pad + (b.height - up - dn) / 2 + up;
    const k = Math.min(dpr, 4096 / w); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); x.scale(k, k); x.font = font; x.fillStyle = '#fff'; let at = pad; for (let i = 0; i < s.length; i++) { x.fillText(s[i], at, base); const a = x.measureText(s[i]).width; at += a + ls + (i + 1 < s.length ? x.measureText(s[i] + s[i + 1]).width - a - x.measureText(s[i + 1]).width : 0); }
    if (tx) gl.deleteTexture(tx); tx = texture(c, true); nameBox = [b.left - top.left + b.width / 2 - W / 2, H / 2 - (b.top - top.top + b.height / 2), c.width / k, c.height / k];
  }

  /* ---------- картинки: сразу одна общая, потом чёткие, начиная с ближних ---------- */
  let ready = false, queue = 0, mid = 0;
  const bitmap = async (src, again = 2) => { try { const r = await fetch(src); if (!r.ok) throw Error(r.status); return await createImageBitmap(await r.blob()); } catch (e) { if (!again) throw e; await new Promise(r => setTimeout(r, 700)); return bitmap(src, again - 1); } };
  let done; const loaded = new Promise(r => { done = r; setTimeout(r, 9000); });
  bitmap('hero.webp').then(b => { for (const o of items) { const c = document.createElement('canvas'), [x, y, w, h] = o.a; c.width = w; c.height = h; c.getContext('2d').drawImage(b, x, y, w, h, 0, 0, w, h); o.tex = texture(c, true); } b.close(); ready = true; done(); t0 = performance.now(); run(); }).catch(() => { done(); for (const o of items) { o.sharp = true; bitmap(`s/${o.n}.webp`).then(b => { o.tex = texture(b, true); b.close(); if (!ready) { ready = true; t0 = performance.now(); } run(); }).catch(() => {}); } });   /* общая картинка не пришла: берём работы по одной */
  let stir = 0; /* пока страницу листают, чёткие картинки не грузим: пусть телефон занят только движением */
  function sharpen() {
    if (!ready || queue > 1 || !shown || held) return; if (performance.now() - stir < 300) { setTimeout(sharpen, 200); return; } const o = items.filter(o => !o.sharp).sort((a, b) => (b.z || -9e9) - (a.z || -9e9))[0]; if (!o) return; o.sharp = true; queue++;
    bitmap(`s/${o.n}.webp`).then(b => { const old = o.tex; o.tex = texture(b, true); b.close(); gl.deleteTexture(old); run(); }).catch(() => {}).then(() => { queue--; setTimeout(sharpen, 60); });
  }

  /* ---------- движение ---------- */
  let flow = 0, vel = 0, push = 0, drag = null, moved = 0, mx = 0, my = 0, sx = 0, sy = 0, prog0 = 0, p = 0, shown = true, held = false, raf = 0, last = 0, t0 = 0, drawn = [], sway = 0, open = 0, goal = 0, slow = 0, frames = 0, over = null;
  const M = new Float32Array(9), rot = (rx, ry, rz) => { const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz); /* Rz·Rx·Ry, по столбцам */ M.set([e * c - f * b * d, f * c + e * b * d, -a * d, -f * a, e * a, b, e * d + f * b * c, f * d - e * b * c, a * c]); };
  const at = (th, y, r) => { const x0 = Math.sin(th) * r, z0 = Math.cos(th) * r; return [M[0] * x0 + M[3] * y + M[6] * z0, M[1] * x0 + M[4] * y + M[7] * z0, M[2] * x0 + M[5] * y + M[8] * z0]; };

  /* ---------- веер в конце страницы ---------- */
  const Q = new Float32Array(9), turn3 = (rx, ry, rz) => { const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz); /* Rz·Ry·Rx, по столбцам */ Q.set([e * c, f * c, -d, e * d * b - f * a, f * d * b + e * a, c * b, e * d * a + f * b, f * d * a - e * b, c * a]); return Q; };
  function fan(dt, time) {
    if (calm.matches) open = 1; else open += (goal - open) * (1 - Math.exp(-dt * 6)); if (!calm.matches && Math.abs(goal - open) < .0005) open = goal; const rise = ease(0, .27, open), e = ease(.4, 1, open), shut = 1 - e, free = e > .6 ? 1 : 0;
    if (!drag) { const idle = calm.matches || over ? 0 : (W < 700 ? 15 : 24) * free; vel += (idle - vel) * (1 - Math.exp(-dt * 2.4)); flow += vel * dt; } flow += push * .3 * (1 - Math.exp(-dt * 9)); push *= Math.exp(-dt * 9); sway += (clamp(vel * .0002, -.2, .2) - sway) * (1 - Math.exp(-dt * 6));
    const edge = Math.asin(Math.min(.95, (W / 2 + F.h * .7) / F.R)); drawn = []; for (const o of items) { o.lift += ((over === o && !drag ? 1 : 0) - o.lift) * (1 - Math.exp(-dt * 9)); o.z = -9e9; if (!o.tex) continue; let q = ((o.fc + flow) % F.L + F.L) % F.L; if (q > F.L / 2) q -= F.L; const f = q / F.R; o.z = -Math.abs(q); if (Math.abs(f) > edge) continue; drawn.push({ o, f }); }
    drawn.sort((a, b) => Math.abs(b.f) - Math.abs(a.f) + (a.o.lift - b.o.lift) * 9);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (rise <= 0) return; const U = card.u; gl.useProgram(card.p); gl.uniform2f(U.uView, W, H); gl.uniform1f(U.uD, F.D); gl.uniform1f(U.uRad, W < 700 ? 9 : 13); gl.uniform1f(U.uBend, F.h * (.012 + Math.sin(e * Math.PI) * .05));
    for (const d of drawn) { const o = d.o, a = d.f * e, j = ((o.i * 7) % 5 - 2) * shut, R = F.R + o.lift * F.h * .045, k = 1 + o.lift * .04, x = Math.sin(a) * R + j * 5, y = H / 2 - F.y + Math.cos(a) * R - F.R - (1 - rise) * F.h * 1.5 + j * 2, z = -Math.abs(d.f) * F.R * .07 * e + o.lift * 40, m = turn3(-.05 + sy * .05, a * .5 + sx * .07 + sway, -a - j * .045); d.p = [x, y, z]; d.m = m.slice(); d.w = o.fw * k; d.h = F.h * k;
      gl.bindTexture(gl.TEXTURE_2D, o.tex); gl.uniform2f(U.uSz, d.w, d.h); gl.uniformMatrix3fv(U.uRot, false, m); gl.uniform3f(U.uPos, x, y - F.h * .035, z); gl.uniform1f(U.uShade, W < 700 ? 16 : 30); gl.uniform1f(U.uGrow, 1.36); gl.drawArrays(gl.TRIANGLE_STRIP, 0, QUAD);
      gl.uniform3f(U.uPos, x, y, z); gl.uniform1f(U.uShade, 0); gl.uniform1f(U.uGrow, 1); gl.uniform1f(U.uLit, mix(1, .62, ease(.5, 1.02, Math.abs(x) / (W / 2)))); gl.uniform1f(U.uGloss, d.f * 3.2 + sx * .5 + .12); gl.drawArrays(gl.TRIANGLE_STRIP, 0, QUAD); }
  }
  /* карта под пальцем или курсором */
  const pick = (x, y) => { for (let i = drawn.length - 1; i >= 0; i--) { const d = drawn[i]; if (!d.p) continue; const P = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([u, v]) => { const a = u * d.w / 2, b = v * d.h / 2, m = d.m, X = m[0] * a + m[3] * b + d.p[0], Y = m[1] * a + m[4] * b + d.p[1], Z = m[2] * a + m[5] * b + d.p[2], k = F.D / (F.D - Z); return [W / 2 + X * k, H / 2 - Y * k]; }); let inside = false; for (let a = 0, b = 3; a < 4; b = a++) if (P[a][1] > y !== P[b][1] > y && x < (P[b][0] - P[a][0]) * (y - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) inside = !inside; if (inside) return d.o; } return null; };

  function draw(time) {
    raf = 0; const dt = Math.min(.05, (time - last) / 1000 || .016); last = time; if (last2) { sx += (mx - sx) * (1 - Math.exp(-dt * 4)); sy += (my - sy) * (1 - Math.exp(-dt * 4)); if (ready) { fan(dt, time); if (goal > 0) sharpen(); } canvas.classList.add('on'); if (shown && !held && !document.hidden && (!calm.matches || Math.abs(push) > .5 || drag)) raf = requestAnimationFrame(draw); return; }
     const age = calm.matches ? 9 : (time - t0) / 1000, start = ready ? out(age / 2.1) : 0;
    p += (prog0 - p) * (1 - Math.exp(-dt * 12)); if (Math.abs(prog0 - p) < .0004) p = prog0;
    sx += (mx - sx) * (1 - Math.exp(-dt * 4)); sy += (my - sy) * (1 - Math.exp(-dt * 4));
    if (!drag) { const idle = calm.matches || over ? 0 : W < 700 ? 24 : 34; vel += (idle - vel) * (1 - Math.exp(-dt * 2.2)); flow += vel * dt; } flow += push * (1 - Math.exp(-dt * 9)); push *= Math.exp(-dt * 9);
    const leave = ease(.12, 1, p), r = R * (1 + (1 - start) * .55 + leave * .75), shift = flow - (1 - start) * L * .42 + leave * L * .32, turn = roll + leave * .16; rot(tau + sy * .07, sx * .1, turn);
    for (const o of items) { o.lift += ((over === o && !drag ? 1 : 0) - o.lift) * (1 - Math.exp(-dt * 9)); } sway += (clamp((vel + push * 6) * .00016, -.14, .14) - sway) * (1 - Math.exp(-dt * 6));
    /* какие плитки видно и где */
    const span = H / 2 + pitch * .75 + Math.tan(tau) * R, perTurn = 2 * Math.PI * R, s0 = (-span - off) / pitch * perTurn, s1 = (span - off) / pitch * perTurn; drawn = [];
    for (const o of items) { o.z = -9e9; if (!o.tex) continue; for (let m = Math.ceil((s0 - o.c - shift) / L); ; m++) { const s = o.c + shift + m * L; if (s > s1) break; const th = s / R, y = off + s / perTurn * pitch, q = at(th, y * (1 + leave * .5), r), k = D / (D - q[2]); if (q[2] > D * .9) continue; drawn.push({ o, th, y: y * (1 + leave * .5), z: q[2], x: q[0] * k, py: q[1] * k, k, s }); if (q[2] > o.z && Math.abs(q[1]) < H / 2) o.z = q[2]; } }
    drawn.sort((a, b) => a.z - b.z);
    /* свет берёт тон той работы, что сейчас ближе всех к зрителю */
    let near = null, bz = -9e9; for (const d of drawn) { const v = d.z - Math.abs(d.x) * .6 - Math.abs(d.py) * .25; if (v > bz) { bz = v; near = d; } }
    if (near) { const k = 1 - Math.exp(-dt * 1.1), a = tones[near.o.i]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) now[i][j] += (a[i][j] - now[i][j]) * k; }

    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const cy = (H - S) / 2; mid = cy;
    gl.useProgram(back.p); gl.uniform2f(back.u.uRes, W, H); gl.uniform3fv(back.u.uHi, now[0]); gl.uniform3fv(back.u.uMid, now[1]); gl.uniform3fv(back.u.uLo, now[2]); gl.uniform2f(back.u.uAt, .5 + sx * .03, .5 + cy / H + .04); gl.uniform1f(back.u.uA, 1 - ease(.5, 1, p)); gl.drawArrays(gl.TRIANGLE_STRIP, QUAD, 4);
    const fade = (1 - ease(.62, 1, p)) * clamp(start * 2.2, 0, 1), U = tile.u; const pass = side => {
      gl.useProgram(tile.p); gl.uniform2f(U.uView, W, H); gl.uniform1f(U.uD, D); gl.uniform1f(U.uR, r); gl.uniform1f(U.uSkew, skew + sway); gl.uniform1f(U.uTime, calm.matches ? 0 : time / 1000); gl.uniformMatrix3fv(U.uM, false, M); gl.uniform1f(U.uRad, W < 700 ? 9 : 12); gl.uniform1f(U.uSide, side); gl.uniform3fv(U.uTone, now[0]); gl.uniform2f(U.uC, 0, cy); gl.uniform3f(U.uTop, canvas.height, (W < 700 ? 96 : 118) * dpr, 1);
      for (const d of drawn) { const half = d.o.w * .55; if (side < 0 ? d.z > half + 40 : d.z < -half - 40) continue; const e = 1 - ease(H * .42, H * .62, Math.abs(d.py)) * .0; const g = 1 + d.o.lift * .07; gl.uniform4f(U.uT, d.th, d.y, d.o.w * g, d.o.h * g); gl.uniform1f(U.uLift, d.o.lift); gl.uniform2f(U.uSize, d.o.w * g, d.o.h * g); gl.uniform1f(U.uFade, fade * e); gl.bindTexture(gl.TEXTURE_2D, d.o.tex);
        if (side > 0) { gl.uniform1f(U.uShade, W < 700 ? 15 : 30); gl.uniform1f(U.uGrow, 1.36); gl.drawArrays(gl.TRIANGLE_STRIP, 0, QUAD); } gl.uniform1f(U.uShade, 0); gl.uniform1f(U.uGrow, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, QUAD); }
    };
    if (ready) pass(-1);
    const nameAt = f => { const q = ease(.02, .72, p), b = brand.getBoundingClientRect(), c = canvas.getBoundingClientRect(), bf = parseFloat(getComputedStyle(brand).fontSize), k = mix(1, bf / nameFs, q), bx = b.left - c.left + b.width / 2 - W / 2, by = H / 2 - (b.top - c.top + b.height / 2); gl.useProgram(word.p); gl.uniform2f(word.u.uView, W, H); gl.uniform4f(word.u.uBox, mix(nameBox[0], bx, q), mix(nameBox[1], by, ease(0, 1, q)), nameBox[2] * k, nameBox[3] * k); gl.uniform1f(word.u.uRise, 0); gl.uniform1f(word.u.uFade, f * (1 - ease(.74, .8, p))); gl.bindTexture(gl.TEXTURE_2D, tx); gl.drawArrays(gl.TRIANGLE_STRIP, QUAD, 4); };
    if (tx) nameAt(1);
    if (ready) pass(1); if (tx && p > .008) nameAt(ease(.01, .1, p));
    canvas.classList.add('on'); if (ready && age > .6) sharpen();
    /* если телефону тяжело, рисуем чуть мягче, но плавно */
    if (ready && age > 2 && dt < .049 && !calm.matches) { frames++; slow += dt; if (frames === 50) { if (slow / 50 > .0225 && cap > 1.25) { cap = Math.max(1.25, cap - .5); size(); } frames = slow = 0; } }
    if (shown && !held && !document.hidden && (!calm.matches || p !== prog0 || Math.abs(push) > .5 || drag)) raf = requestAnimationFrame(draw);
  }
  const run = () => { if (!raf && W && shown && !held) { last = performance.now(); raf = requestAnimationFrame(draw); } };

  /* ---------- рука ---------- */
  const hit = (x, y) => { const r = canvas.getBoundingClientRect(); x -= r.left; y -= r.top; if (last2) return pick(x, y); for (let i = drawn.length - 1; i >= 0; i--) { const d = drawn[i]; if (d.z < 0) break; const poly = []; for (const [u, v] of [[-.5, -.5], [0, -.5], [.5, -.5], [.5, .5], [0, .5], [-.5, .5]]) { const c = Math.cos(skew), s = Math.sin(skew), qx = u * d.o.w, qy = v * d.o.h, q = at(d.th + (qx * c + qy * s) / R, d.y + qx * s - qy * c, R), k = D / (D - q[2]); poly.push([W / 2 + q[0] * k, H / 2 - q[1] * k - mid]); } let inside = false; for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) if (poly[a][1] > y !== poly[b][1] > y && x < (poly[b][0] - poly[a][0]) * (y - poly[a][1]) / (poly[b][1] - poly[a][1]) + poly[a][0]) inside = !inside; if (inside) return d.o; } return null; };
  canvas.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, t: e.timeStamp, id: e.pointerId }; moved = 0; vel = 0; run(); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (!drag && p < .3 && e.target === canvas) { over = hit(e.clientX, e.clientY); canvas.style.cursor = over ? 'pointer' : 'grab'; } else if (e.target !== canvas) over = null; } if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dt = Math.max(1, e.timeStamp - drag.t) / 1000; moved += Math.abs(dx); flow += dx * .8; vel = vel * .5 + clamp(dx / dt, -2600, 2600) * .4; drag.x = e.clientX; drag.t = e.timeStamp; });
  const drop = e => { if (!drag || e.pointerId !== drag.id) return; drag = null; if (calm.matches) vel = 0; run(); if (e.type === 'pointerup' && moved < 7 && p < .3) { const o = hit(e.clientX, e.clientY); if (o) onOpen(o.id, o.n); } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  new IntersectionObserver(([e]) => { shown = e.isIntersecting; run(); }).observe(canvas); document.addEventListener('visibilitychange', run);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); document.documentElement.classList.add('nogl'); });
  canvas.addEventListener('webglcontextrestored', () => { held = true; onBack(); });   /* видеокарта вернулась: холст создаём заново */
  return { ready: loaded, /* переносим холст: в начало страницы или в конец */ move(box, el) { if (canvas.parentNode === box) return; last2 = el || null; box.prepend(canvas); p = prog0 = 0; push = 0; open = goal = 0; over = null; drawn = []; size(); run(); }, size() { size(); run(); }, scroll(v, dy, f) { if (dy) stir = performance.now(); prog0 = last2 ? 0 : v; goal = f || 0; push += clamp(dy, -400, 400) * .9; run(); }, stop(v) { held = v; run(); }, get tone() { return now; } };
};
