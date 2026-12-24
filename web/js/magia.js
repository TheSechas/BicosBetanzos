/* La parte bonita. Si algo de aquí falla, la web sigue funcionando sin ello. */
{
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tramo = (p, a, b) => { const t = lim((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const mezcla = (a, b, t) => a + (b - a) * t;
const alVer = (el, f, op = {}) => { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.unobserve(e.target); f(e.target); } }), { threshold: .15, ...op }); [].concat(el).forEach(x => o.observe(x)); };

/* ---------- Pétalos vivos (WebGL): respiran y la luz sigue al puntero ---------- */
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D f;uniform vec2 r,i,m;uniform float t,l;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(h(a),h(a+vec2(1,0)),b.x),mix(h(a+vec2(0,1)),h(a+1.),b.x),b.y);}
float g(vec2 u){return dot(texture2D(f,u).rgb,vec3(.4,.35,.25));}
void main(){
  float a=r.x/r.y,b=i.x/i.y;vec2 e=a>b?vec2(1.,b/a):vec2(a/b,1.);
  vec2 u=(v-.5)*e+.5;u.y=1.-u.y;
  vec2 q=u*vec2(b,1.);
  float cerca=mix(1.,smoothstep(.12,.42,length((u-vec2(.51,.51))*vec2(1.,1.15))),l);
  vec2 d=vec2(n(q*3.+t*.22),n(q*3.+vec2(7.3,2.1)-t*.18))-.5;
  d+=.5*(vec2(n(q*7.-t*.3),n(q*7.+4.+t*.25))-.5);
  vec2 w=.5+(u-.5)*.94+d*.045*(.12+.88*cerca);
  vec3 c=texture2D(f,w).rgb;
  float s=.004,k=g(w);vec2 z=vec2(g(w+vec2(s,0.))-k,g(w+vec2(0.,s))-k);
  vec3 N=normalize(vec3(-z*9.,1.));
  vec2 al=(m-v)*vec2(a,1.);
  vec3 L=normalize(vec3(al.x,-al.y,.38));
  float caida=exp(-dot(al,al)*2.2),dif=max(dot(N,L),0.),esp=pow(max(dot(N,normalize(L+vec3(0,0,1))),0.),26.);
  c*=.62+.75*dif*caida+.12*n(q*2.+t*.3);
  c+=vec3(.84,.91,1.)*esp*caida*.26;
  gl_FragColor=vec4(c,1.);}`;

function pintarPetalos(cv) {
  const gl = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return cv.remove();
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return cv.remove();
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(pr, k), u = { r: U('r'), i: U('i'), m: U('m'), t: U('t'), l: U('l') };
  const im = new Image(), caja = cv.parentElement;
  let visto = false, lista = false, mx = .5, my = .6, tx = .5, ty = .6, ultimo = -9e9, ant = 0;
  im.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    for (const [k, x] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[x]);
    gl.uniform2f(u.i, im.width, im.height); gl.uniform1f(u.l, cv.dataset.logo ? 1 : 0);
    lista = true; medir(); if (visto) requestAnimationFrame(cuadro);
  };
  const medir = () => {
    const k = Math.min(devicePixelRatio || 1, 1.25), w = Math.round(cv.clientWidth * k), a = Math.round(cv.clientHeight * k);
    if (w && a && (cv.width !== w || cv.height !== a)) { cv.width = w; cv.height = a; }
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u.r, cv.width, cv.height);
  };
  const ro = new ResizeObserver(medir); ro.observe(cv);
  caja.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = 1 - (e.clientY - b.top) / b.height; ultimo = performance.now(); });
  const cuadro = t => {
    if (!visto || !lista) return;
    requestAnimationFrame(cuadro);
    if (t - ant < 30) return; ant = t;
    /* sin puntero (móvil), la luz pasea sola */
    if (t - ultimo > 2500) { tx = .5 + .38 * Math.sin(t * .00045); ty = .55 + .3 * Math.cos(t * .0006); }
    mx += (tx - mx) * .07; my += (ty - my) * .07;
    gl.uniform2f(u.m, mx, my); gl.uniform1f(u.t, t * .001); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const io = new IntersectionObserver(([e]) => { const a = visto; visto = e.isIntersecting; if (visto && !a && lista) requestAnimationFrame(cuadro); });
  io.observe(cv); im.src = cv.dataset.foto;
}
if (quieto) $$('.tela').forEach(c => c.remove());
else $$('.tela').forEach(c => { try { pintarPetalos(c); } catch { c.remove(); } });

/* ---------- Pétalos que salen volando al abrirse la puerta ---------- */
const fachada = document.getElementById('fachada'), vuelo = document.getElementById('vuelo');
if (!quieto) {
  const cx = vuelo.getContext('2d'), TONOS = ['#8a5cbd', '#6b45a8', '#b48fdd', '#d5e9fb', '#4a2a86'];
  let ps = [], W, H, activo = false, viento = 0, t0;
  const talla = () => { const k = Math.min(devicePixelRatio || 1, 2); W = vuelo.clientWidth; H = vuelo.clientHeight; vuelo.width = W * k; vuelo.height = H * k; cx.setTransform(k, 0, 0, k, 0, 0); };
  const petalo = (x, y, vx, vy) => ({ x, y, vx, vy, s: 9 + Math.random() * 17, a: Math.random() * 6.3, va: (Math.random() - .5) * 2.4, f: Math.random() * 6.3, vf: 1.5 + Math.random() * 2.5, c: TONOS[Math.random() * TONOS.length | 0], v: 1 });
  const dibujar = p => {
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.scale(1, .25 + .75 * Math.abs(Math.cos(p.f))); cx.globalAlpha = p.v * .95;
    const s = p.s; cx.fillStyle = p.c;
    cx.beginPath(); cx.moveTo(0, s); cx.bezierCurveTo(-s * 1.1, s * .3, -s * .8, -s, -s * .12, -s * .82); cx.quadraticCurveTo(0, -s * .62, s * .12, -s * .82); cx.bezierCurveTo(s * .8, -s, s * 1.1, s * .3, 0, s); cx.fill();
    cx.strokeStyle = '#ffffff3d'; cx.lineWidth = .8; cx.beginPath(); cx.moveTo(0, s * .8); cx.quadraticCurveTo(s * .1, 0, 0, -s * .6); cx.stroke(); cx.restore();
  };
  const paso = t => {
    const d = Math.min(.04, (t - (t0 || t)) / 1000); t0 = t;
    cx.clearRect(0, 0, W, H);
    ps = ps.filter(p => {
      p.vx += (viento * 40 + Math.sin(t * .001 + p.f) * 26 - p.vx * .9) * d; p.vy += (46 - p.vy * .85) * d * 1.3;
      p.x += p.vx * d; p.y += p.vy * d; p.a += p.va * d; p.f += p.vf * d;
      if (p.y > H - 90) p.v -= d * 1.6;
      if (p.v > 0) dibujar(p); return p.v > 0 && p.x > -60 && p.x < W + 60;
    });
    if (ps.length) requestAnimationFrame(paso); else { activo = false; t0 = 0; }
  };
  const lanzar = xs => { ps.push(...xs); if (!activo) { activo = true; requestAnimationFrame(paso); } };
  const rafaga = n => {
    talla(); const b = document.getElementById('puerta').getBoundingClientRect(), f = fachada.getBoundingClientRect();
    const x = b.left - f.left + b.width / 2, y = b.top - f.top + b.height * .5;
    lanzar(Array.from({ length: n }, () => { const a = Math.random() * 6.283, v = 160 + Math.random() * 520; return petalo(x + Math.cos(a) * 30, y + Math.sin(a) * b.height * .28, Math.cos(a) * v * Math.min(1.3, W / 900), Math.sin(a) * v * .55 - 90); }));
  };
  setTimeout(() => rafaga(innerWidth < 700 ? 26 : 54), 1500);
  /* después cae alguno suelto mientras la portada está a la vista */
  let enPortada = true; const oP = new IntersectionObserver(([e]) => enPortada = e.isIntersecting); oP.observe(fachada);
  setInterval(() => { if (enPortada && !document.hidden && ps.length < 14 && W) lanzar([petalo(Math.random() * W, -20, 0, 30)]); }, 1500);
  addEventListener('resize', () => { if (W) talla(); });

  /* Escaparates: reflejo y profundidad con el puntero */
  fachada.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const x = e.clientX / innerWidth, y = e.clientY / innerHeight; viento = (x - .5) * 2;
    $$('.luna', fachada).forEach((l, i) => { l.style.setProperty('--luz', (1 - x) * 90 + i * 10); l.style.setProperty('--px', (.5 - x) * 16 + 'px'); l.style.setProperty('--py', (.5 - y) * 14 + 'px'); });
  });
  const o = document.querySelector('.o-img');
  o.addEventListener('pointermove', e => { const b = o.getBoundingClientRect(), i = document.getElementById('o-img'); i.style.setProperty('--px', (.5 - (e.clientX - b.left) / b.width) * 22 + 'px'); i.style.setProperty('--py', (.5 - (e.clientY - b.top) / b.height) * 10 + 'px'); });
}

/* ---------- Destellos en las joyas: posición en % de la foto original ---------- */
if (!quieto) $$('[data-brillos]').forEach(caja => {
  const im = caja.querySelector('img'), ptos = caja.dataset.brillos.split(',').map(s => s.trim().split(' ').map(Number));
  const donde = ([x, y]) => {
    const W = caja.clientWidth, H = caja.clientHeight, k = Math.max(W / im.naturalWidth, H / im.naturalHeight);
    const [ox, oy] = getComputedStyle(im).objectPosition.split(' ').map(parseFloat), w = im.naturalWidth * k, h = im.naturalHeight * k;
    const e = new DOMMatrix(getComputedStyle(im).transform);
    return [((W - w) * ox / 100 + w * x / 100 - W / 2) * e.a + W / 2 + e.e, ((H - h) * oy / 100 + h * y / 100 - H / 2) * e.d + H / 2 + e.f];
  };
  let dentro = false; const io = new IntersectionObserver(([e]) => dentro = e.isIntersecting); io.observe(caja);
  const uno = () => {
    setTimeout(uno, 380 + Math.random() * 900);
    if (!dentro || !im.naturalWidth || document.hidden) return;
    const [x, y] = donde(ptos[Math.random() * ptos.length | 0]), s = document.createElement('i');
    s.className = 'brillo'; s.style.cssText = `left:${x}px;top:${y}px;--t:${26 + Math.random() * 40}px;animation:brilla ${.7 + Math.random() * .6}s ease-in-out`;
    s.onanimationend = () => s.remove(); caja.append(s);
  };
  setTimeout(uno, 3000);
});

/* ---------- Un bico vuela hasta «Mi selección» ---------- */
const selBtn = document.getElementById('sel-btn');
addEventListener('bicos:beso', ({ detail: { desde, n = 1 } }) => {
  if (quieto) return;
  const a = desde.getBoundingClientRect(), b = selBtn.querySelector('.ico').getBoundingClientRect(), padre = document.querySelector('dialog[open]') || document.body;
  for (let i = 0; i < n; i++) {
    const k = selBtn.querySelector('.ico').cloneNode(true); k.setAttribute('class', 'ico volador'); padre.append(k);
    const x0 = a.left + 14 + i * 30, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2, mx = mezcla(x0, x1, .35) - 60, my = Math.min(y0, y1) - 30;
    const pasos = Array.from({ length: 21 }, (_, j) => { const t = j / 20, q = 1 - t, x = q * q * x0 + 2 * q * t * mx + t * t * x1, y = q * q * y0 + 2 * q * t * my + t * t * y1; return { transform: `translate(${x}px,${y}px) scale(${1 + Math.sin(t * 3.14) * 1.1 - t * .3}) rotate(${Math.sin(t * 9) * 16}deg)` }; });
    k.animate(pasos, { duration: 950, delay: i * 120, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'both' }).onfinish = () => { k.remove(); selBtn.classList.remove('late'); void selBtn.offsetWidth; selBtn.classList.add('late'); setTimeout(() => selBtn.classList.remove('late'), 600); };
  }
});

/* ---------- Las fotos de la colección se descubren al llegar ---------- */
if (!quieto) {
  const li = $$('#rejilla li').filter(l => l.getBoundingClientRect().top > innerHeight * .9);
  li.forEach(l => l.classList.add('espera'));
  /* la persiana recorta la foto, así que se observa la prenda entera */
  alVer(li, l => { l.style.setProperty('--c', Math.round(l.offsetLeft / l.parentElement.clientWidth * 4)); l.classList.remove('espera'); }, { threshold: .08 });
}

/* ---------- Scroll: cruzar la puerta y profundidad en las joyas ---------- */
const paseo = document.getElementById('tienda'), pasos = $$('.paso', paseo), [p1, p2, hoja, p3] = $$('#plano img');
/* Esquinas del cristal de la puerta, en píxeles de la foto de la fachada (800 × 800):
   arriba izq., arriba dcha., abajo dcha., abajo izq. Las bisagras están a la derecha.
   Si se cambia la foto, hay que volver a medirlas. */
const FOTO = 800, PUERTA = [[172, 322.5], [326.5, 320.5], [327.7, 737], [171.5, 735]], CENTRO = [249.5, 529];
if (!quieto) {
  document.documentElement.classList.add('anda');
  const plano = document.getElementById('plano'), jo = $$('.joyas figure');
  const recorrer = () => {
    pend = false;
    const b = paseo.getBoundingClientRect(), alto = paseo.offsetHeight - innerHeight + 72, p = lim((72 - b.top) / alto);
    if (b.top < innerHeight && b.bottom > 0) {
      const W = plano.clientWidth, H = plano.clientHeight, k = Math.max(W, H) / FOTO, ox = (W - k * FOTO) / 2, oy = (H - k * FOTO) / 2;
      /* de píxeles de la foto a píxeles del marco, sin zoom */
      const base = PUERTA.map(([x, y]) => [ox + x * k, oy + y * k]), fx = ox + CENTRO[0] * k, fy = oy + CENTRO[1] * k;
      const abre = tramo(p, .05, .3), u = tramo(p, .16, .64);
      /* el zoom acaba justo cuando el hueco de la puerta llena el marco */
      const s = Math.max(W / (152 * k), H / (408 * k)) ** u, cx = mezcla(fx, W / 2, u), cy = mezcla(fy, H / 2, u);
      const tx = cx - fx * s, ty = cy - fy * s, zoom = `translate(${tx}px,${ty}px) scale(${s})`;
      const q = base.map(([x, y]) => [tx + x * s, ty + y * s]);
      p1.style.transform = zoom;
      /* interior: se ve solo por el hueco exacto y siempre lo cubre */
      const hueco = p2.parentElement; hueco.style.visibility = abre > 0 ? 'visible' : 'hidden';
      hueco.style.clipPath = u >= 1 ? 'none' : `polygon(${q.map(([x, y]) => `${x}px ${y}px`).join(',')})`;
      const L = Math.max(0, Math.min(q[0][0], q[3][0])), D = Math.min(W, Math.max(q[1][0], q[2][0])), A = Math.max(0, Math.min(q[0][1], q[1][1])), B = Math.min(H, Math.max(q[2][1], q[3][1]));
      const z = Math.min(1, Math.max(mezcla(.6, 1, u), (D - L) / W * 1.02, (B - A) / H * 1.02));
      const ix = lim(cx, D - z * W / 2, L + z * W / 2), iy = lim(cy, B - z * H / 2, A + z * H / 2);
      p2.style.transform = `translate(${ix - z * W / 2}px,${iy - z * H / 2}px) scale(${z})`;
      p2.style.filter = u < 1 ? `brightness(${mezcla(.5, 1, tramo(p, .12, .5))})` : 'none';
      /* la hoja es el trozo de foto de la puerta, girando hacia dentro sobre sus bisagras */
      const bx = (base[1][0] + base[2][0]) / 2;
      hoja.style.visibility = abre > 0 && u < .9 ? 'visible' : 'hidden';
      hoja.style.clipPath = `polygon(${base.map(([x, y]) => `${x}px ${y}px`).join(',')})`;
      hoja.style.transform = `${zoom} translate(${bx}px,${fy}px) perspective(${620 * k}px) rotateY(${-84 * abre}deg) translate(${-bx}px,${-fy}px)`;
      hoja.style.filter = `brightness(${1 - .4 * abre})`; hoja.style.opacity = 1 - tramo(u, .45, .85);
      const c = tramo(p, .7, .86);
      p3.style.clipPath = `polygon(0 0,${c * 130}% 0,${c * 130 - 30}% 100%,0 100%)`; p3.style.transform = `scale(${mezcla(1.15, 1, c)})`;
      const i = p < .3 ? 0 : p < .72 ? 1 : 2;
      pasos.forEach((x, j) => { x.classList.toggle('va', j === i); x.classList.toggle('ya', j < i); });
    }
    jo.forEach((f, i) => { const r = f.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) f.firstElementChild.style.setProperty('--py', ((r.top + r.height / 2) / innerHeight - .5) * [-34, -20, -44][i] * Math.min(1, r.height / 500) + 'px'); });
  };
  let pend = false; const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(recorrer); } };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); recorrer();
  /* un recorrido de teclado o lector no debe quedarse sin textos */
}

/* ---------- Logo peonza ----------
   El puntero roza el logo como un dedo una peonza: le contagia su velocidad.
   Lento, gira lento; rápido, gira rápido. Luego el rozamiento la frena, cabecea y acaba de frente. */
if (!quieto) {
  const caja = document.getElementById('peonza'), giro = caja.firstElementChild, cara = giro.firstElementChild;
  for (let i = 1; i <= 6; i++) { const c = cara.cloneNode(); c.style.transform = `translateZ(${-i}px)`; c.style.filter = i < 6 ? 'brightness(.62) saturate(1.6)' : ''; giro.append(c); }
  cara.style.transform = 'none'; giro.style.transformOrigin = '50% 50% -3px';
  const RADIO = 26, TOPE = 48;
  let ang = 0, w = 0, fase = 0, gira = false, t0 = 0, antes = null;
  const paso = t => {
    const d = Math.min(.034, (t - t0) / 1000 || .016); t0 = t;
    const v = Math.abs(w), sg = Math.sign(w) || 1;
    /* lo que falta para volver a verse de frente, siempre hacia delante (el logo es simétrico, valen las dos caras) */
    const falta = (Math.floor(sg * ang / Math.PI + 1e-6) + 1) * Math.PI - sg * ang;
    w -= w * .42 * d + Math.sign(w) * Math.min(v, .7 * d);
    /* casi parada: termina la media vuelta con suavidad, sin retroceder */
    if (v < 2.4) w += (sg * Math.min(2.4, falta * 2.2 + .04) - w) * Math.min(1, 9 * d);
    ang += w * d; fase += d * (3 + v * .22);
    /* cabeceo de peonza: máximo a media velocidad, nada si va lanzada o quieta */
    const cab = 15 * Math.min(1, v / 5) / (1 + (v / 14) ** 2);
    giro.style.transform = `rotateX(${Math.sin(fase) * cab}deg) rotateZ(${Math.cos(fase) * cab * .7}deg) scale(${1 + Math.min(v, TOPE) / TOPE * .14}) rotateY(${ang}rad)`;
    if (v < .12 && falta < .02) { ang = w = 0; gira = false; giro.style.transform = ''; return; }
    requestAnimationFrame(paso);
  };
  const empujar = nueva => { w = lim(nueva, -TOPE, TOPE); if (!gira) { gira = true; t0 = performance.now(); requestAnimationFrame(paso); } };
  addEventListener('pointermove', e => {
    const b = caja.getBoundingClientRect(), a = antes; antes = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    if (!a) return;
    const dt = (antes.t - a.t) / 1000; if (dt <= 0 || dt > .15) return;
    /* se mira el tramo recorrido, no solo el punto: así una pasada muy rápida también cuenta */
    const m = 6, dx = antes.x - a.x, dy = antes.y - a.y;
    let e0 = 0, e1 = 1;
    for (const [o, r, lo, hi] of [[a.x, dx, b.left - m, b.right + m], [a.y, dy, b.top - m, b.bottom + m]]) {
      if (!r) { if (o < lo || o > hi) return; continue; }
      const i = (lo - o) / r, f = (hi - o) / r; e0 = Math.max(e0, Math.min(i, f)); e1 = Math.min(e1, Math.max(i, f));
    }
    if (e0 > e1) return;
    const roce = Math.abs(dx) * (e1 - e0), obj = lim(dx / dt / RADIO, -TOPE, TOPE);
    /* cuanto más trecho toca, más agarra; nunca frena una peonza que ya va más rápida en ese sentido */
    if (Math.sign(obj) === Math.sign(w) && Math.abs(w) > Math.abs(obj)) return;
    empujar(w + (obj - w) * (1 - Math.exp(-roce / 9)));
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => antes = null);
  addEventListener('pointerup', e => { if (e.pointerType === 'touch') antes = null; });
  /* en el móvil, un toque también la lanza */
  caja.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { antes = null; empujar(w + 16); } });
}

/* ---------- Detalles ---------- */
const media = document.getElementById('media'), besos = document.getElementById('besos');
if (!quieto) {
  besos.style.setProperty('--v', '0%');
  alVer(besos, () => {
    besos.style.setProperty('--v', '90%'); const t0 = performance.now();
    const c = t => { const k = lim((t - t0) / 1500), v = 4.5 * (1 - (1 - k) ** 3); media.textContent = v.toFixed(1).replace('.', ','); if (k < 1) requestAnimationFrame(c); };
    requestAnimationFrame(c);
  }, { threshold: .6 });
  alVer($$('.filtros,.v-con,.zocalo'), e => { e.classList.add('traza'); setTimeout(() => e.classList.remove('traza'), 1500); });
}
/* El menú marca la sección en la que estás */
const enlaces = Object.fromEntries($$('#nav a').map(a => [a.hash.slice(1), a]));
const oS = new IntersectionObserver(es => es.forEach(e => enlaces[e.target.id]?.classList.toggle('aqui', e.isIntersecting)), { rootMargin: '-45% 0px -54% 0px' });
Object.keys(enlaces).forEach(i => { const s = document.getElementById(i); if (s) oS.observe(s); });
}
