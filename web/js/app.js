{
const $ = id => document.getElementById(id);
const el = (t, p = {}, ...h) => { const e = Object.assign(document.createElement(t), p); e.append(...h); return e; };
const porId = id => PRENDAS.find(p => p.id === id);
const foto = p => {
  const im = el('img', { src: `web/img/${p.foto}.webp`, alt: '', loading: 'lazy' });
  if (p.pos) im.style.objectPosition = p.pos;
  return im;
};
const marco = p => el('i', { className: 'pic' }, foto(p));

/* ---------- Selección guardada ---------- */
let sel = [], nota = '';
try { sel = (JSON.parse(localStorage.getItem('bicos-seleccion')) || []).filter(porId); nota = localStorage.getItem('bicos-nota') || ''; } catch {}
const guardar = () => { try { localStorage.setItem('bicos-seleccion', JSON.stringify(sel)); localStorage.setItem('bicos-nota', $('c-nota').value); } catch {} };
const alternar = id => {
  const esta = sel.includes(id);
  sel = esta ? sel.filter(x => x !== id) : [...sel, id];
  $('aviso').textContent = `${porId(id).nombre}: ${esta ? 'quitado de' : 'guardado en'} tu selección`;
  pintarSel();
};

function pintarSel() {
  $('sel-n').textContent = sel.length;
  document.querySelectorAll('[data-guardar]').forEach(b => {
    const si = sel.includes(b.dataset.guardar);
    b.textContent = si ? 'Guardado' : 'Guardar';
    b.setAttribute('aria-pressed', si);
  });
  $('c-lista').replaceChildren(...sel.map(id => {
    const p = porId(id);
    const quitar = el('button', { textContent: 'Quitar', onclick: () => { alternar(id); $('c-tit').focus(); } });
    quitar.setAttribute('aria-label', `Quitar ${p.nombre}`);
    return el('li', { className: p.recorte ? 'recorte' : '' }, marco(p), el('span', { textContent: p.nombre }), quitar);
  }));
  $('c-vacio').hidden = sel.length > 0;
  $('c-pie').hidden = !sel.length;
  const o = OCASIONES[oAct], todo = o.piezas.every(x => sel.includes(x));
  $('o-add').textContent = todo ? 'Conjunto guardado. Ver mi selección' : 'Guardar el conjunto';
  mensaje();
  guardar();
}
function mensaje() {
  const n = $('c-nota').value.trim();
  const t = `Hola, he visto en la web estas prendas y me gustaría saber talla y precio:\n${sel.map(id => '- ' + porId(id).nombre).join('\n')}${n ? '\n\n' + n : ''}`;
  $('c-wa').href = `https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent(t)}`;
  $('c-mail').href = `mailto:${TIENDA.correo}?subject=${encodeURIComponent('Consulta desde la web')}&body=${encodeURIComponent(t)}`;
}

/* ---------- Colección ---------- */
let cat = 'Todo';
function pintarRejilla() {
  document.querySelectorAll('#filtros button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
  $('rejilla').classList.toggle('todo', cat === 'Todo');
  $('rejilla').replaceChildren(...PRENDAS.filter(p => cat === 'Todo' || p.cat === cat).map(p => {
    const ver = el('button', { className: 'ver', onclick: () => abrirFicha(p) }, marco(p), el('span', { textContent: p.nombre }));
    const g = el('button', { className: 'guardar', onclick: () => alternar(p.id) });
    g.dataset.guardar = p.id; g.setAttribute('aria-label', `Guardar ${p.nombre}`);
    return el('li', { className: `${p.recorte ? 'recorte' : ''} ${p.ancho ? 'ancho' : ''}` }, ver, g);
  }));
  pintarSel();
}
$('filtros').append(...['Todo', ...CATEGORIAS].map(c => {
  const b = el('button', { textContent: c, onclick: () => { cat = c; pintarRejilla(); } });
  b.dataset.cat = c; return b;
}));
document.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => {
  cat = b.dataset.ir; pintarRejilla(); $('coleccion').scrollIntoView();
});

/* ---------- Ficha ---------- */
let actual;
function abrirFicha(p) {
  actual = p;
  $('f-img').src = `web/img/${p.foto}.webp`; $('f-img').alt = p.nombre;
  $('ficha').classList.toggle('recorte', !!p.recorte);
  $('f-nom').textContent = p.nombre; $('f-desc').textContent = p.desc;
  textoFicha(); $('ficha').showModal();
}
const textoFicha = () => $('f-add').textContent = sel.includes(actual.id) ? 'Quitar de mi selección' : 'Guardar en mi selección';
$('f-add').onclick = () => { alternar(actual.id); textoFicha(); };

/* ---------- Ocasiones ---------- */
let oAct = 0;
function pintarOcasion() {
  const o = OCASIONES[oAct];
  [...$('o-tabs').children].forEach((b, i) => { b.setAttribute('aria-selected', i === oAct); b.tabIndex = i === oAct ? 0 : -1; });
  $('o-panel').setAttribute('aria-labelledby', 'o-tab-' + oAct);
  $('o-tit').textContent = o.titulo; $('o-desc').textContent = o.desc;
  $('o-piezas').replaceChildren(...o.piezas.map(id => {
    const p = porId(id);
    return el('li', { className: p.recorte ? 'recorte' : '' }, el('button', { onclick: () => abrirFicha(p) }, marco(p), el('span', { textContent: p.nombre })));
  }));
  const im = foto(o); im.loading = 'eager';
  im.alt = o.titulo;
  $('o-img').className = 'o-img' + (o.recorte ? ' recorte' : '');
  $('o-img').replaceChildren(im);
  pintarSel();
}
$('o-tabs').append(...OCASIONES.map((o, i) => {
  const b = el('button', { id: 'o-tab-' + i, textContent: o.nombre, onclick: () => { oAct = i; pintarOcasion(); } });
  b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'o-panel'); return b;
}));
$('o-tabs').onkeydown = e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  e.preventDefault(); oAct = (oAct + d + OCASIONES.length) % OCASIONES.length; pintarOcasion(); $('o-tabs').children[oAct].focus();
};
$('o-add').onclick = () => {
  const p = OCASIONES[oAct].piezas;
  if (p.every(x => sel.includes(x))) return abrirCajon();
  sel = [...new Set([...sel, ...p])]; $('aviso').textContent = 'Conjunto guardado en tu selección'; pintarSel();
};

/* ---------- Diálogos y menú ---------- */
const abrirCajon = () => $('cajon').showModal();
$('sel-btn').onclick = abrirCajon;
$('c-tit').tabIndex = -1;
$('c-nota').value = nota;
$('c-nota').oninput = () => { mensaje(); guardar(); };
$('c-vaciar').onclick = () => { sel = []; pintarSel(); };
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-cerrar]')) d.close(); }));
const menu = si => { $('nav').classList.toggle('abierto', si); $('menu-btn').setAttribute('aria-expanded', si); $('menu-btn').textContent = si ? 'Cerrar' : 'Menú'; };
$('menu-btn').onclick = () => menu(!$('nav').classList.contains('abierto'));
$('nav').onclick = () => menu(false);
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

/* ---------- Horario ---------- */
const ahora = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(ahora.weekday), hora = `${ahora.hour}:${ahora.minute}`;
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const festivo = FESTIVOS.includes(`${ahora.month}-${ahora.day}`);
$('horario').append(...[1, 2, 3, 4, 5, 6, 0].map(d => {
  const t = HORARIO[d].map(x => x.join(' a ')).join(' y ') || 'Cerrado';
  return el('div', { className: d === dia ? 'hoy' : '' }, el('dt', { textContent: d === dia ? DIAS[d] + ', hoy' : DIAS[d] }), el('dd', { textContent: d === dia && festivo ? 'Festivo, llámanos' : t }));
}));
const tramo = HORARIO[dia].find(t => hora < t[1]);
$('estado').textContent = festivo ? 'Hoy es festivo, llámanos antes de venir'
  : !tramo ? (HORARIO[dia].length ? 'Por hoy ya hemos cerrado' : 'Hoy cerramos')
  : hora >= tramo[0] ? `Abierto hasta las ${tramo[1]}` : `Hoy abrimos a las ${tramo[0]}`;
$('anio').textContent = ahora.year;

pintarRejilla();
pintarOcasion();
}
