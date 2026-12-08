/* Lazzo — prototipo navegable. Sin servidor: cada visitante guarda su cuenta y lo que publica en su propio navegador (localStorage). */
(() => {
'use strict';
const D = window.LAZZO_DATA, I = window.ICONS;
const MAP_W = 1398, MAP_H = 1326; // tamaño del mapa decorativo del inicio
const KEY = 'lazzo:v1';
const $app = document.getElementById('app');
const $tab = document.getElementById('tabbar');
const $sheet = document.getElementById('sheet-root');
const $toast = document.getElementById('toast');

/* ---------- utilidades ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (n, cls = 'ico') => `<svg class="${cls}" viewBox="0 -960 960 960" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const catId = id => id === 'taller' ? 'movilidad' : id; // publicaciones antiguas guardadas como "taller"
const catIco = id => { const c = I['cat_' + catId(id)]; return c ? `<svg viewBox="${c.vb}" fill="currentColor" aria-hidden="true">${c.p}</svg>` : ''; };
const tileIco = k => { const t = window.TILE_ICONS[k]; return `<svg class="tile-art" viewBox="${t.vb}" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path fill="#f6f6f3" d="${t.d}"/></svg>`; };
const PIN_VB = { feria: '101.3 7.5 80 80', comedor: '111.2 7.5 80 80' };
const pinArt = k => `<svg class="pin-art" viewBox="${PIN_VB[k]}" fill="currentColor" aria-hidden="true">${window.PIN_ART[k]}</svg>`;
const catName = id => (D.CATS.find(c => c.id === catId(id)) || {}).name || id;
const uid = p => p + '-' + Math.random().toString(36).slice(2, 9);
const nowTime = () => new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });
let replacing = false;
const go = (h, rep) => { if (rep) { replacing = true; location.replace(h); } else location.hash = h; };
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

function toast(msg) {
  $toast.textContent = msg; $toast.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => $toast.classList.remove('show'), 2600);
}

/* ---------- almacenamiento ---------- */
function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
let S = load();
S.users = S.users || {}; S.data = S.data || {};
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch { toast('Tu celular no tiene espacio para guardar más fotos'); return false; }
}
function hash(s) { let h = 5381; for (const c of s) h = (h * 33) ^ c.charCodeAt(0); return (h >>> 0).toString(36); }

function me() {
  if (!S.session) return null;
  if (S.session === 'carmen') return { ...D.PEOPLE.carmen, demo: true };
  return S.users[S.session] || null;
}
function myData() {
  const u = me(); if (!u) return null;
  if (!S.data[u.id]) {
    S.data[u.id] = {
      items: D.STARTER_ITEMS.map(it => ({ ...it, id: uid('it'), owner: u.id, x: 640 + Math.random() * 200, y: 1000 + Math.random() * 150, created: Date.now(), starter: true })),
      convos: JSON.parse(JSON.stringify(D.CONVOS)),
      saved: [], comments: u.demo ? D.COMMENTS.slice() : []
    };
    save();
  }
  return S.data[u.id];
}
function allItems() {
  const extra = [];
  for (const k in S.data) for (const it of S.data[k].items || []) extra.push(it);
  return [...extra.filter(i => !i.starter).reverse(), ...D.ITEMS, ...extra.filter(i => i.starter)];
}
const findItem = id => allItems().find(i => i.id === id);
function person(id) {
  if (D.PEOPLE[id]) return D.PEOPLE[id];
  const u = Object.values(S.users).find(x => x.id === id);
  if (u) return { ...u, short: u.name.split(' ')[0] + (u.name.split(' ')[1] ? ' ' + u.name.split(' ')[1][0] : ''), since: sinceTxt(u.since) };
  return { id, name: 'Vecina/o', short: 'Vecina/o', cerro: 'Valparaíso', since: '', color: '#cabdf5' };
}
function sinceTxt(ts) {
  if (!ts) return '';
  const d = Math.floor((Date.now() - ts) / 864e5);
  return d < 1 ? 'desde hoy' : d < 30 ? `hace ${d} día${d > 1 ? 's' : ''}` : `hace ${Math.floor(d / 30)} mes${d >= 60 ? 'es' : ''}`;
}
const isMine = it => me() && it.owner === me().id;

/* ---------- componentes ---------- */
const avatar = (p, cls = '') => `<div class="avatar ${cls}" style="--c:${esc(p.color || '#cabdf5')}"></div>`;
const backBtn = (to) => `<button class="icon-btn back-btn" data-back="${esc(to || '')}" aria-label="Volver">${ico('back')}</button>`;
const imgTag = (it, cls = '') => it.img ? `<img src="${esc(it.img)}" alt="${esc(it.title)}" class="${cls}" loading="lazy">` : `<div style="display:grid;place-items:center;height:100%;color:var(--green)">${catIco(it.cat)}</div>`;

function itemCard(it) {
  const busca = it.mode === 'regalo' ? '' : `<div class="busca">Busca: ${(it.busca || []).map(c => `<span class="mini">${catIco(c)}</span>`).join('') || '<span>propuestas</span>'}</div>`;
  return `<button class="card" data-go="#/objeto/${esc(it.id)}">
    <div class="ph"><span class="tag ${it.mode === 'regalo' ? 'regalo' : ''}">${it.mode === 'regalo' ? 'Regalo' : 'Trueque'}</span>${imgTag(it)}</div>
    <div class="t">${esc(it.title)}</div>${busca}</button>`;
}

function setTabs(active) {
  if (!active) { $tab.hidden = true; return; }
  $tab.hidden = false;
  const d = myData();
  const unread = d && d.convos.some(c => c.unread);
  const tabs = [['inicio', '#/inicio', 'Inicio'], ['mapa', '#/mapa', 'Mapa'], ['publicar', '#/publicar', 'Publicar'], ['mensajes', '#/mensajes', 'Mensajes'], ['perfil', '#/perfil', 'Perfil']];
  const T = window.TAB_ICONS;
  // La barra se construye una sola vez: después solo se mueve la burbuja verde,
  // así no parpadea ni se redibuja en cada cambio de pantalla.
  if (!$tab.querySelector('.tab-pill')) {
    $tab.innerHTML = '<span class="tab-pill" aria-hidden="true"></span>' + tabs.map(([k, h, l]) => `<button data-tab="${k}" data-go="${h}" aria-label="${l}"><svg class="tab-ico" viewBox="${T[k].vb}" fill="currentColor" aria-hidden="true">${T[k].p}</svg><span class="badge" hidden></span></button>`).join('');
  }
  const pill = $tab.querySelector('.tab-pill');
  let target = null;
  $tab.querySelectorAll('button[data-tab]').forEach(b => {
    const on = b.dataset.tab === active;
    b.classList.toggle('on', on);
    if (on) target = b;
    const badge = b.querySelector('.badge');
    badge.hidden = !(b.dataset.tab === 'mensajes' && unread);
  });
  if (target) {
    pill.style.opacity = '1';
    pill.style.transform = `translate(${target.offsetLeft}px, ${target.offsetTop}px)`;
  } else pill.style.opacity = '0';
}

function sheet(html, onMount) {
  $sheet.innerHTML = `<div class="backdrop" data-close></div><div class="modal" role="dialog"><div class="grab"></div>${html}</div>`;
  onMount && onMount($sheet.querySelector('.modal'));
}
const closeSheet = () => { $sheet.innerHTML = ''; };

/* ---------- pantallas ---------- */
const R = {};

R.splash = () => {
  setTabs(null);
  $app.innerHTML = `<section class="screen no-pad splash" data-go="${me() ? '#/inicio' : '#/bienvenida'}">
    <img class="iso" src="assets/icons/isotipo.svg" alt="">
    <img class="word" src="assets/icons/wordmark.svg" alt="Lazzo"></section>`;
  later(() => go(me() ? '#/inicio' : '#/bienvenida', true), 1900);
};

R.bienvenida = () => {
  setTabs(null);
  $app.innerHTML = `<section class="screen no-pad welcome">
    <img class="word" src="assets/icons/wordmark.svg" alt="Lazzo">
    <div class="actions">
      <button class="btn" data-go="#/registro">Registrarse</button>
      <button class="btn light" data-go="#/login">Iniciar Sesión</button>
      <button class="demo" data-act="demo">Explorar sin cuenta</button>
    </div>
    <div class="note">Prototipo · tus datos se guardan solo en este celular</div></section>`;
};

R.registro = () => {
  setTabs(null);
  $app.innerHTML = `<section class="screen">
    <div class="auth-head">${backBtn('#/bienvenida')}</div>
    <img class="auth-logo" src="assets/icons/wordmark-small.svg" alt="Lazzo">
    <h1>Crea tu cuenta</h1>
    <p class="muted">Súmate a la red de trueque y ayuda de tu cerro.</p>
    <form id="f" autocomplete="on" novalidate>
      <div class="field"><label for="n">Nombre</label><input class="input" id="n" name="name" placeholder="Ej: Carmen Gloria" autocomplete="name" required></div>
      <div class="field"><label for="c">¿En qué cerro vives?</label><select class="select input" id="c" name="cerro">${D.CERROS.map(c => `<option>${esc(c)}</option>`).join('')}</select></div>
      <div class="field"><label for="e">Correo</label><input class="input" id="e" name="email" type="email" placeholder="tu@correo.cl" autocomplete="email" required></div>
      <div class="field"><label for="p">Contraseña</label><input class="input" id="p" name="pass" type="password" placeholder="Mínimo 4 caracteres" autocomplete="new-password" required></div>
      <div class="field"><label for="b">Cuéntale algo a tus vecinos <span class="muted">(opcional)</span></label><textarea class="textarea" id="b" name="bio" style="min-height:80px" placeholder="Me gustan las plantas y siempre tengo esquejes…"></textarea></div>
      <div class="form-error" id="err"></div>
      <button class="btn" type="submit">Registrarse</button>
      <p class="small muted" style="text-align:center;margin-top:14px">¿Ya tienes cuenta? <a class="link" href="#/login">Inicia sesión</a></p>
    </form></section>`;
  document.getElementById('f').onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const err = document.getElementById('err');
    const email = f.email.trim().toLowerCase();
    if (f.name.trim().length < 2) return err.textContent = 'Escribe tu nombre';
    if (!/^\S+@\S+\.\S+$/.test(email)) return err.textContent = 'Revisa el correo';
    if (f.pass.length < 4) return err.textContent = 'La contraseña debe tener al menos 4 caracteres';
    if (S.users[email]) return err.textContent = 'Ya existe una cuenta con ese correo en este celular';
    const colors = ['#cabdf5', '#9bd7f2', '#85c100'];
    S.users[email] = { id: uid('u'), name: f.name.trim(), email, pass: hash(f.pass), cerro: f.cerro, bio: f.bio.trim(), color: colors[Math.floor(Math.random() * 3)], since: Date.now() };
    S.session = email; save(); myData();
    toast(`¡Bienvenida/o a Lazzo, ${f.name.trim().split(' ')[0]}!`);
    depth = -1; go('#/inicio', true);
  };
};

R.login = () => {
  setTabs(null);
  $app.innerHTML = `<section class="screen">
    <div class="auth-head">${backBtn('#/bienvenida')}</div>
    <img class="auth-logo" src="assets/icons/wordmark-small.svg" alt="Lazzo">
    <h1>Hola de nuevo</h1>
    <p class="muted">Entra con el correo que usaste al registrarte en este celular.</p>
    <form id="f" novalidate>
      <div class="field"><label for="e">Correo</label><input class="input" id="e" name="email" type="email" autocomplete="email"></div>
      <div class="field"><label for="p">Contraseña</label><input class="input" id="p" name="pass" type="password" autocomplete="current-password"></div>
      <div class="form-error" id="err"></div>
      <button class="btn" type="submit">Iniciar sesión</button>
      <button class="btn outline" type="button" data-act="demo" style="margin-top:12px;color:var(--gray-2)">Entrar como Carmen Gloria (demo)</button>
      <p class="small muted" style="text-align:center;margin-top:14px">¿No tienes cuenta? <a class="link" href="#/registro">Regístrate</a></p>
    </form></section>`;
  document.getElementById('f').onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const u = S.users[f.email.trim().toLowerCase()];
    const err = document.getElementById('err');
    if (!u) return err.textContent = 'No encontramos esa cuenta en este celular';
    if (u.pass !== hash(f.pass)) return err.textContent = 'Contraseña incorrecta';
    S.session = f.email.trim().toLowerCase(); save(); depth = -1; go('#/inicio', true);
  };
};

R.inicio = () => {
  setTabs('inicio');
  const u = me();
  const pos = [...allItems().slice(0, 7).map(i => [i.x, i.y, '']), ...D.PLACES.map(p => [p.x, p.y, p.type === 'feria' ? 'sky' : 'lilac'])];
  $app.innerHTML = `<section class="screen">
    <div class="topbar"><img src="assets/icons/wordmark-small.svg" alt="Lazzo" style="height:40px"><div class="grow"></div><button class="bell" data-act="notifs" aria-label="Notificaciones">${ico('bell')}</button></div>
    <div class="loc">${ico('pin')}${esc(u.cerro)} · Valparaíso</div>
    <form class="search" id="sf"><input name="q" placeholder="Explora..." enterkeyhint="search" aria-label="Buscar"><button aria-label="Buscar">${ico('search')}</button></form>
    <h2>¿Qué buscas?</h2>
    <div class="catgrid">${D.CATS.map(c => `<button data-go="#/cat/${c.id}"><span class="cat-ico">${catIco(c.id)}</span>${c.name}</button>`).join('')}</div>
    <div class="tiles">
      <button class="tile lilac" data-go="#/lugares/comedor"><span class="top">Comedores<br>populares</span>${tileIco('comedor')}</button>
      <button class="tile sky" data-go="#/lugares/feria"><span class="bottom">Ferias</span>${tileIco('feria')}</button>
    </div>
    <h2>Cerca de tí</h2>
    <div class="minimap" data-go="#/mapa">
      <button class="pill-btn">Abrir mapa ${ico('map')}</button>
      ${pos.map(([x, y, c]) => `<span class="dot ${c}" style="left:${(x / MAP_W * 100).toFixed(1)}%;top:${(y / MAP_H * 100).toFixed(1)}%"></span>`).join('')}
      <span class="dot me" style="left:52%;top:80%"></span>
    </div></section>`;
  document.getElementById('sf').onsubmit = e => { e.preventDefault(); const q = e.target.q.value.trim(); if (q) go('#/buscar/' + encodeURIComponent(q)); };
};

function listScreen({ title, titleIco, items, others, back, filterKey }) {
  const f = listScreen.filter[filterKey] || 'todo';
  const pass = it => f === 'todo' || (f === 'trueque' ? it.mode === 'trueque' : it.mode === 'regalo');
  const main = items.filter(pass), rest = (others || []).filter(pass);
  $app.innerHTML = `<section class="screen">
    <div class="topbar" style="margin-left:-10px">${backBtn(back)}<h1>${esc(title)}</h1><span class="green" style="width:34px;display:grid">${titleIco || ''}</span></div>
    <form class="search" id="sf" style="margin-top:10px"><input name="q" placeholder="Buscar en ${esc(title)}" enterkeyhint="search"><button>${ico('search')}</button></form>
    <div class="chips">${[['todo', 'Todo'], ['trueque', 'Para trueque'], ['regalo', 'Para regalar']].map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" data-filter="${k}">${l}</button>`).join('')}</div>
    <div class="count">${main.length} objeto${main.length === 1 ? '' : 's'} cerca de tí</div>
    ${main.length ? `<div class="grid">${main.map(itemCard).join('')}</div>` : `<div class="empty">Todavía no hay nada aquí.<br><br><button class="btn" data-go="#/publicar" style="max-width:240px;margin:auto">Publica el primero</button></div>`}
    ${rest.length ? `<h2 style="font-size:20px;margin-top:30px">Otros objetos cerca de tí</h2><div class="grid">${rest.map(itemCard).join('')}</div>` : ''}
  </section>`;
  $app.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => { listScreen.filter[filterKey] = b.dataset.filter; route(); });
  document.getElementById('sf').onsubmit = e => {
    e.preventDefault(); const q = e.target.q.value.trim(); if (q) go('#/buscar/' + encodeURIComponent(q));
  };
}
listScreen.filter = {};

R.cat = id => {
  setTabs('inicio');
  const items = allItems();
  listScreen({ title: catName(id), titleIco: catIco(id), items: items.filter(i => catId(i.cat) === id), others: items.filter(i => catId(i.cat) !== id), back: '#/inicio', filterKey: id });
};

R.buscar = q => {
  setTabs('inicio');
  q = decodeURIComponent(q || '');
  const n = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const items = allItems().filter(i => n(i.title + ' ' + (i.desc || '') + ' ' + catName(i.cat)).includes(n(q)));
  listScreen({ title: `“${q}”`, items, back: '#/inicio', filterKey: 'q' });
};

R.objeto = id => {
  const it = findItem(id);
  if (!it) return notFound();
  setTabs(null);
  const p = person(it.owner), d = myData(), saved = d.saved.includes(id), mine = isMine(it);
  const isPhoto = it.img && it.img.startsWith('data:');
  $app.innerHTML = `<section class="screen no-pad">
    <div class="detail-top">
      <div class="float-bar">${backBtn()}<div class="grow"></div>
        <button class="icon-btn" data-act="share" aria-label="Compartir">${ico('share')}</button>
        <button class="icon-btn" data-act="save" aria-label="Guardar">${ico(saved ? 'bookmarkFill' : 'bookmark')}</button></div>
      ${imgTag(it, isPhoto ? 'cover' : '')}
    </div>
    <div class="sheet-body">
      <div class="chips" style="margin:0"><span class="chip sm on" style="color:var(--dark)">${catIco(it.cat).replace('<svg', '<svg class="ico"')}${catName(it.cat)}</span><span class="chip sm">${esc(it.estado || 'Buen estado')}</span><span class="chip sm">${it.mode === 'regalo' ? 'Regalo' : 'Trueque'}</span></div>
      <h1>${esc(it.title)}</h1>
      <p>${esc(it.desc || '')}</p>
      ${it.mode === 'trueque' ? `<div class="cambio"><span>Cambio por</span> ${(it.busca || []).map(c => `<span class="mini">${catIco(c)}</span>`).join('')}${it.buscaTxt ? `<span class="muted" style="margin-left:4px">${esc(it.buscaTxt)}</span>` : ''}</div>` : `<div class="cambio">Se regala · solo pasa a buscarlo</div>`}
      <button class="user-row" data-go="#/perfil/${esc(it.owner)}">${avatar(p)}<div><div class="n">${esc(mine ? 'Tú' : p.name)}</div><div class="s">${esc(p.cerro)}<br>En lazzo ${esc(p.since || '')}</div></div></button>
    </div>
    <div class="cta">${mine
      ? `<button class="btn outline" style="color:var(--white)" data-act="delete">Quitar publicación</button>`
      : `<button class="square" data-act="chat" aria-label="Escribir">${ico('forum')}</button>
         ${it.mode === 'regalo' ? `<button class="btn" data-act="pedir">Lo quiero</button>` : `<button class="btn" data-go="#/proponer/${esc(id)}">Proponer trueque</button>`}`}
    </div></section>`;
  $app.querySelector('[data-act=save]').onclick = () => {
    const i = d.saved.indexOf(id); i >= 0 ? d.saved.splice(i, 1) : d.saved.push(id); save();
    toast(i >= 0 ? 'Quitado de guardados' : 'Guardado en tu perfil'); route();
  };
  $app.querySelector('[data-act=share]').onclick = async () => {
    const url = location.href;
    try { if (navigator.share) await navigator.share({ title: it.title + ' · Lazzo', url }); else { await navigator.clipboard.writeText(url); toast('Link copiado'); } } catch {}
  };
  const del = $app.querySelector('[data-act=delete]');
  if (del) del.onclick = () => { d.items = d.items.filter(x => x.id !== id); save(); toast('Publicación quitada'); go('#/perfil'); };
  const chatB = $app.querySelector('[data-act=chat]');
  if (chatB) chatB.onclick = () => go('#/chat/' + openConvo(it, null, null).id);
  const ped = $app.querySelector('[data-act=pedir]');
  if (ped) ped.onclick = () => {
    const c = openConvo(it, null, `¡Hola! Me interesa tu ${it.title.toLowerCase()}. ¿Cuándo podría pasar a buscarlo?`, 'pedido');
    go('#/chat/' + c.id);
  };
};

function openConvo(it, offer, text, kind) {
  const d = myData();
  let c = d.convos.find(c => c.created && c.item === it.id && c.status !== 'cerrado');
  if (!c) {
    c = { id: uid('c'), with: it.owner, item: it.id, status: 'en curso', time: nowTime(), msgs: [], created: Date.now() };
    d.convos.unshift(c);
  } else { d.convos.splice(d.convos.indexOf(c), 1); d.convos.unshift(c); }
  if (offer) { c.offer = offer; c.deal = 'propuesta'; c.msgs.push({ from: 'sys', t: `Propusiste un trueque: ${findItem(offer)?.title || ''} ⇄ ${it.title}` }); }
  if (kind === 'pedido') { c.deal = 'pedido'; }
  if (text) { c.msgs.push({ from: 'me', t: text }); c.time = nowTime(); c.pendingReply = true; }
  save(); return c;
}

R.proponer = id => {
  const it = findItem(id);
  if (!it) return notFound();
  setTabs(null);
  const d = myData(), mine = d.items;
  const st = R.proponer.st && R.proponer.st.id === id ? R.proponer.st : (R.proponer.st = { id, sel: mine[0] && mine[0].id, msg: null, edited: false });
  if (st.sel && !mine.find(m => m.id === st.sel)) st.sel = mine[0] && mine[0].id;
  const selItem = mine.find(m => m.id === st.sel);
  const autoMsg = `¡Hola! Me interesa cambiar tu ${it.title}. ${selItem ? `Te ofrezco ${selItem.title}, ` : ''}¿te tinca?`;
  if (!st.edited) st.msg = autoMsg;
  const p = person(it.owner);
  $app.innerHTML = `<section class="screen dark with-cta">
    <div class="topbar" style="margin-left:-10px"><button class="icon-btn" data-back aria-label="Cerrar">${ico('close')}</button><h1 style="font-size:30px">Proponer trueque</h1></div>
    <div class="want"><div class="th">${imgTag(it)}</div><div><div class="small muted" style="letter-spacing:.06em">QUIERES</div><div class="t">${esc(it.title)}</div><div class="small">de ${esc(p.name)}</div></div></div>
    <div class="label">¿Qué ofreces a cambio?</div>
    <div class="offer-row">
      ${mine.map(m => `<button class="offer ${m.id === st.sel ? 'on' : ''}" data-sel="${esc(m.id)}"><div class="th">${imgTag(m)}</div><div class="n">${esc(m.title)}</div></button>`).join('')}
      <button class="offer" data-go="#/publicar?volver=${encodeURIComponent('#/proponer/' + id)}"><div class="th add">${ico('add')}</div><div class="n">Publicar otro</div></button>
    </div>
    <div class="label">Mensaje</div>
    <textarea class="textarea" id="msg">${esc(st.msg)}</textarea>
    <p class="fine">Al aceptar, coordinan el día y el punto de encuentro en el chat. No hay precios ni puntos: ustedes deciden si el cambio es justo.</p>
    <div class="cta"><button class="btn" id="send" ${st.sel ? '' : 'disabled'}>Enviar propuesta</button></div>
  </section>`;
  $app.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => { st.msg = document.getElementById('msg').value; st.sel = b.dataset.sel; route(); });
  document.getElementById('msg').oninput = e => { st.msg = e.target.value; st.edited = true; };
  document.getElementById('send').onclick = () => {
    const txt = document.getElementById('msg').value.trim() || autoMsg;
    const c = openConvo(it, st.sel, txt);
    R.proponer.st = null;
    go('#/enviado/' + c.id);
  };
};

R.enviado = cid => {
  setTabs(null);
  const c = myData().convos.find(x => x.id === cid); if (!c) return notFound();
  const p = person(c.with);
  $app.innerHTML = `<section class="screen success">
    <div class="big">${ico('swap')}</div>
    <h1>¡Propuesta enviada!</h1>
    <p>Le avisamos a ${esc(p.name)}. Cuando responda, van a poder coordinar el día y el punto de encuentro en el chat.</p>
    <button class="btn" data-go="#/chat/${esc(cid)}">Ir al chat</button>
    <button class="btn outline" style="color:var(--gray-2)" data-go="#/inicio">Seguir explorando</button>
  </section>`;
};

R.mensajes = () => {
  setTabs('mensajes');
  const d = myData(), f = R.mensajes.f || 'todos';
  const list = d.convos.filter(c => f === 'todos' || c.status === f);
  $app.innerHTML = `<section class="screen">
    <h1>Mensajes</h1>
    <div class="chips">${[['todos', 'Todos'], ['en curso', 'en curso'], ['cerrado', 'cerrados']].map(([k, l]) => `<button class="chip sm ${f === k ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
    ${list.length ? list.map(c => {
      const p = person(c.with), it = c.item ? findItem(c.item) : null, last = [...c.msgs].reverse().find(m => m.from !== 'sys');
      return `<button class="convo" data-go="#/chat/${esc(c.id)}">${avatar(p)}<div class="mid">
        <div class="top"><span>${esc(p.short)} · ${esc(it ? it.title : c.itemTitle || '')}</span><span class="time">${esc(c.time)}</span></div>
        <div class="prev">${last ? (last.from === 'me' ? 'tú: ' : '') + esc(last.t) : ''}</div></div>${c.unread ? '<span class="unread"></span>' : ''}</button>`;
    }).join('') : '<div class="empty">No hay conversaciones aquí.</div>'}
  </section>`;
  $app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { R.mensajes.f = b.dataset.f; route(); });
};

const BOT = {
  propuesta: ['¡Hola! Me tinca el cambio 🙌 ¿Cuándo y dónde nos juntamos?'],
  pedido: ['¡Hola! Claro, es tuyo. ¿Te queda bien pasar a buscarlo esta semana?'],
  general: ['Dale, me parece bien.', 'Perfecto, nos vemos ahí 👍', '¡Buenísimo! Gracias vecin@.', 'Te aviso cuando vaya saliendo.']
};

R.chat = cid => {
  setTabs(null);
  const d = myData(), c = d.convos.find(x => x.id === cid);
  if (!c) return notFound();
  c.unread = false; save();
  const p = person(c.with), it = c.item ? findItem(c.item) : null, off = c.offer ? findItem(c.offer) : null;
  const dealTxt = { propuesta: 'Esperando respuesta', aceptada: 'Aceptada · coordinen el encuentro', pedido: 'Pediste este regalo', cerrado: 'Trueque cerrado' };
  const st = c.status === 'cerrado' ? 'cerrado' : (c.deal || '');
  $app.innerHTML = `<section class="screen chat">
    <div class="chat-head">${backBtn('#/mensajes')}<button style="display:flex;gap:10px;align-items:center;text-align:left" data-go="#/perfil/${esc(c.with)}">${avatar(p, 'sm')}<div><div class="n">${esc(p.name)}</div><div class="s">${esc(p.cerro)}</div></div></button></div>
    ${it ? `<div class="deal"><button class="th" data-go="#/objeto/${esc(it.id)}">${imgTag(it)}</button><div class="mid">${off ? `${esc(off.title)} ⇄ <b>${esc(it.title)}</b>` : `<b>${esc(it.title)}</b>`}<div class="st">${esc(dealTxt[st] || (it.mode === 'regalo' ? 'Regalo' : 'Trueque'))}</div></div>
      ${c.status !== 'cerrado' && (c.deal === 'aceptada' || c.deal === 'pedido' || !c.deal) && c.msgs.length > 1 ? `<button class="act" data-act="close">Cerrar trato</button>` : ''}</div>` : ''}
    <div class="msgs" id="msgs">${c.msgs.map(m => `<div class="bubble ${m.from === 'me' ? 'me' : m.from === 'sys' ? 'sys' : ''}">${esc(m.t)}</div>`).join('')}${c.pendingReply ? '<div class="typing">escribiendo…</div>' : ''}</div>
    ${c.status === 'cerrado' ? `<div class="composer" style="justify-content:center;color:var(--gray-2)">Esta conversación está cerrada</div>` : `
    <div class="quick">${['¿Dónde nos juntamos?', 'Plaza del cerro, sábado 12:00', 'Mañana después de las 18:00', '¡Gracias!'].map(q => `<button data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
    <form class="composer" id="cf"><input name="t" placeholder="Escribe un mensaje" autocomplete="off" enterkeyhint="send"><button aria-label="Enviar">${ico('send')}</button></form>`}
  </section>`;
  const box = document.getElementById('msgs'); box.scrollTop = box.scrollHeight;
  const send = t => { c.msgs.push({ from: 'me', t }); c.time = nowTime(); c.pendingReply = true; save(); route(); };
  const cf = document.getElementById('cf');
  if (cf) cf.onsubmit = e => { e.preventDefault(); const t = e.target.t.value.trim(); if (t) send(t); };
  $app.querySelectorAll('[data-q]').forEach(b => b.onclick = () => send(b.dataset.q));
  const cl = $app.querySelector('[data-act=close]');
  if (cl) cl.onclick = () => closeDeal(c, p);
  if (c.pendingReply) later(() => {
    c.pendingReply = false;
    let t;
    if (c.deal === 'propuesta') { t = BOT.propuesta[0]; c.deal = 'aceptada'; c.msgs.push({ from: 'sys', t: `${p.short} aceptó tu propuesta` }); }
    else if (c.deal === 'pedido' && !c.botPedido) { t = BOT.pedido[0]; c.botPedido = true; }
    else { c.botN = (c.botN || 0) + 1; t = BOT.general[(c.botN - 1) % BOT.general.length]; }
    c.msgs.push({ from: 'them', t }); c.time = nowTime(); save();
    if (location.hash === '#/chat/' + cid) route(); else { c.unread = true; save(); toast(`${p.short}: ${t}`); }
  }, 1700);
};

function closeDeal(c, p) {
  let stars = 5;
  sheet(`<h3>¿Cómo te fue con ${esc(p.short)}?</h3><p class="muted small">Tu comentario aparece en su perfil y ayuda a que el barrio se tenga confianza.</p>
    <div class="stars">${[1, 2, 3, 4, 5].map(n => `<button data-s="${n}" class="on">★</button>`).join('')}</div>
    <textarea class="textarea" id="cm" placeholder="Ej: Súper buena onda, llegó puntual."></textarea>
    <button class="btn" id="ok" style="margin-top:14px">Cerrar trato</button>`, m => {
    m.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { stars = +b.dataset.s; m.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('on', +x.dataset.s <= stars)); });
    m.querySelector('#ok').onclick = () => {
      c.status = 'cerrado'; c.msgs.push({ from: 'sys', t: `Trato cerrado · ${'★'.repeat(stars)}` });
      const t = m.querySelector('#cm').value.trim(); if (t) c.myReview = t;
      save(); closeSheet(); toast('¡Trato cerrado! Gracias por intercambiar en tu barrio'); route();
    };
  });
}

R.perfil = pid => {
  const u = me();
  const own = !pid || pid === u.id;
  setTabs(own ? 'perfil' : null);
  const p = own ? { ...u, since: u.demo ? u.since : sinceTxt(u.since) } : person(pid);
  const d = myData();
  const items = allItems().filter(i => i.owner === p.id);
  const tab = R.perfil.tab || 'ofrece';
  const busca = [...new Set(items.flatMap(i => i.busca || []))];
  const comments = own ? d.comments : (pid === 'carmen' ? D.COMMENTS : [{ by: 'Carmen G', cerro: 'Cerro Monjas', t: 'Todo impecable, ¡gracias!' }]);
  let body;
  if (tab === 'ofrece') body = items.length ? `<div class="mini-grid">${items.map(i => `<button data-go="#/objeto/${esc(i.id)}">${imgTag(i)}</button>`).join('')}</div>` : `<div class="empty">Aún no publica nada.</div>`;
  else if (tab === 'busca') body = busca.length ? `<div class="chips" style="justify-content:center">${busca.map(c => `<span class="chip">${catName(c)}</span>`).join('')}</div>` : '<div class="empty">Abierto a propuestas.</div>';
  else body = comments.length ? comments.map(c => `<div class="comment">“${esc(c.t)}”<div class="by">${esc(c.by)} · ${esc(c.cerro)}</div></div>`).join('') : '<div class="empty">Todavía no tiene comentarios.<br>Aparecen después de cada trueque.</div>';
  const savedItems = own ? d.saved.map(findItem).filter(Boolean) : [];
  $app.innerHTML = `<section class="screen profile">
    <div class="topbar" style="text-align:left">${own ? '<h1>Perfil</h1>' : backBtn() + '<h1>Perfil</h1>'}</div>
    ${avatar(p, 'lg')}
    <div class="nm">${esc(p.name)}</div>
    <div class="meta">${esc(p.cerro)} • En lazzo ${esc(p.since || '')}</div>
    ${p.bio ? `<div class="bio">“${esc(p.bio)}”</div>` : ''}
    ${own ? `<button class="small-btn" data-act="edit">Editar perfil</button>` : ''}
    <div class="tabs">${[['ofrece', 'Ofrece'], ['busca', 'Busca'], ['comentarios', 'Comentarios']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</div>
    ${body}
    ${own && savedItems.length ? `<div class="label" style="text-align:left">Guardados</div><div class="mini-grid">${savedItems.map(i => `<button data-go="#/objeto/${esc(i.id)}">${imgTag(i)}</button>`).join('')}</div>` : ''}
    ${own ? `<div class="menu">
      <button data-act="about">${ico('swap')}Qué es Lazzo</button>
      <button data-act="reset">${ico('close')}Borrar mis datos de este celular</button>
      <button data-act="logout">${ico('logout')}Cerrar sesión</button></div>` : ''}
  </section>`;
  $app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { R.perfil.tab = b.dataset.t; route(); });
  if (!own) return;
  $app.querySelector('[data-act=logout]').onclick = () => { S.session = null; save(); go('#/bienvenida'); };
  $app.querySelector('[data-act=reset]').onclick = () => sheet(`<h3>¿Borrar tus datos?</h3><p class="muted">Se borran tu cuenta, tus publicaciones y tus mensajes de este celular.</p><button class="btn" id="y" style="background:#d9534f">Borrar todo</button><button class="btn outline" data-close style="margin-top:10px;color:var(--gray-2)">Cancelar</button>`, m => {
    m.querySelector('#y').onclick = () => {
      delete S.data[u.id]; if (!u.demo) delete S.users[S.session]; S.session = null; save(); closeSheet(); go('#/bienvenida');
    };
  });
  $app.querySelector('[data-act=about]').onclick = () => sheet(`<img src="assets/icons/isotipo.svg" alt="" style="width:90px;margin:0 auto 10px"><h3>Lazzo</h3><p>Una red de trueque, regalo y ayuda comunitaria entre vecinos de los cerros de Valparaíso. Sin precios ni puntos: ustedes deciden si el cambio es justo.</p><p class="muted small">Este es un prototipo de proyecto de título de diseño gráfico. Tu cuenta y lo que publiques se guardan solo en este celular.</p><button class="btn" data-close>Entendido</button>`);
  $app.querySelector('[data-act=edit]').onclick = () => {
    if (u.demo) return toast('El perfil demo no se puede editar. ¡Crea tu cuenta!');
    sheet(`<h3>Editar perfil</h3>
      <div class="field"><label>Nombre</label><input class="input" id="en" value="${esc(u.name)}"></div>
      <div class="field"><label>Cerro</label><select class="input" id="ec">${D.CERROS.map(c => `<option ${c === u.cerro ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
      <div class="field"><label>Bio</label><textarea class="textarea" id="eb" style="min-height:80px">${esc(u.bio || '')}</textarea></div>
      <button class="btn" id="ok">Guardar</button>`, m => {
      m.querySelector('#ok').onclick = () => {
        const nu = S.users[S.session]; nu.name = m.querySelector('#en').value.trim() || nu.name; nu.cerro = m.querySelector('#ec').value; nu.bio = m.querySelector('#eb').value.trim();
        save(); closeSheet(); toast('Perfil actualizado'); route();
      };
    });
  };
};

/* Publicar objeto (2 pasos) */
const blankDraft = () => ({ step: 1, photos: [], title: '', cat: '', mode: 'trueque', wants: [], open: true, desc: '', estado: 'Buen estado' });
R.publicar = () => {
  setTabs(null);
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const d0 = R.publicar.d || (R.publicar.d = blankDraft());
  d0.volver = q.get('volver') || d0.volver || '';
  const d = d0;
  if (d.step === 1) {
    const slots = [0, 1, 2].map(i => d.photos[i]
      ? `<div class="photo-slot"><img src="${d.photos[i]}" alt=""><button class="rm" data-rm="${i}" aria-label="Quitar foto">${ico('close')}</button></div>`
      : i === d.photos.length ? `<label class="photo-slot add">${ico('photo')}<input type="file" accept="image/*" hidden id="file"></label>` : `<div class="photo-slot ph"></div>`).join('');
    $app.innerHTML = `<section class="screen with-cta">
      <div class="topbar" style="margin-left:-10px"><button class="icon-btn" data-act="cancel" aria-label="Cerrar">${ico('close')}</button><h1 style="font-size:30px" class="grow">Publicar objeto</h1><span class="step">1/2</span></div>
      <div class="label">Fotos</div><div class="photos">${slots}</div>
      <div class="label">¿Qué es?</div><input class="input" id="title" placeholder="Ej: Gomero en macetero" value="${esc(d.title)}" maxlength="40">
      <div class="label">Categoría</div><div class="chips">${D.CATS.map(c => `<button class="chip sm ${d.cat === c.id ? 'on' : ''}" data-cat="${c.id}">${c.name}</button>`).join('')}</div>
      <div class="label">¿Cómo lo quieres soltar?</div>
      <div class="seg"><button class="${d.mode === 'trueque' ? 'on' : ''}" data-mode="trueque">TRUEQUE</button><button class="${d.mode === 'regalo' ? 'on' : ''}" data-mode="regalo">REGALO</button></div>
      ${d.mode === 'trueque' ? `<div class="label">¿Qué te gustaría a cambio?</div>
      <div class="tags-input">${d.wants.map((w, i) => `<span class="t">${esc(catName(w))}<button data-unw="${i}" aria-label="Quitar">${ico('close')}</button></span>`).join('')}
        <select id="addw" style="border:0;background:none;color:var(--gray-2);font-size:15px;outline:none"><option value="">Agregar...</option>${D.CATS.filter(c => !d.wants.includes(c.id)).map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select></div>
      <label class="check"><input type="checkbox" id="open" ${d.open ? 'checked' : ''}>abierto a propuestas</label>` : ''}
      <div class="form-error" id="err" style="margin-top:12px"></div>
      <div class="cta"><button class="btn" id="next">Siguiente paso</button></div></section>`;
    const sync = () => { d.title = document.getElementById('title').value; const o = document.getElementById('open'); if (o) d.open = o.checked; };
    const file = document.getElementById('file');
    if (file) file.onchange = async e => { sync(); const f = e.target.files[0]; if (!f) return; try { d.photos.push(await shrink(f)); } catch { toast('No pudimos leer esa foto'); } route(); };
    $app.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { sync(); d.photos.splice(+b.dataset.rm, 1); route(); });
    $app.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { sync(); d.cat = b.dataset.cat; route(); });
    $app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { sync(); d.mode = b.dataset.mode; route(); });
    $app.querySelectorAll('[data-unw]').forEach(b => b.onclick = () => { sync(); d.wants.splice(+b.dataset.unw, 1); route(); });
    const aw = document.getElementById('addw'); if (aw) aw.onchange = () => { sync(); if (aw.value) d.wants.push(aw.value); route(); };
    $app.querySelector('[data-act=cancel]').onclick = () => { const v = d.volver; R.publicar.d = null; history.length > 1 && !v ? history.back() : go(v || '#/inicio'); };
    document.getElementById('next').onclick = () => {
      sync(); const err = document.getElementById('err');
      if (!d.title.trim()) return err.textContent = 'Cuéntanos qué es';
      if (!d.cat) return err.textContent = 'Elige una categoría';
      d.step = 2; route();
    };
  } else {
    $app.innerHTML = `<section class="screen with-cta">
      <div class="topbar" style="margin-left:-10px"><button class="icon-btn" data-act="prev" aria-label="Volver">${ico('back')}</button><h1 style="font-size:30px" class="grow">Publicar objeto</h1><span class="step">2/2</span></div>
      <div class="label">Cuéntale a tus vecinos</div>
      <textarea class="textarea" id="desc" placeholder="Talla, medidas, por qué lo sueltas…">${esc(d.desc)}</textarea>
      <div class="label">Estado</div>
      <div class="chips">${D.ESTADOS.map(e => `<button class="chip sm ${d.estado === e ? 'on' : ''}" data-e="${esc(e)}">${esc(e)}</button>`).join('')}</div>
      <div class="label">¿Dónde se entrega?</div>
      <div class="loc" style="font-size:16px;color:var(--dark)">${ico('pin')}${esc(me().cerro)} · Valparaíso</div>
      <p class="fine">Tu dirección exacta nunca se muestra. Coordinas el punto de encuentro por chat.</p>
      <div class="cta"><button class="btn" id="pub">Publicar</button></div></section>`;
    const sync = () => { d.desc = document.getElementById('desc').value; };
    $app.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { sync(); d.estado = b.dataset.e; route(); });
    $app.querySelector('[data-act=prev]').onclick = () => { sync(); d.step = 1; route(); };
    document.getElementById('pub').onclick = () => {
      sync();
      const u = me(), md = myData();
      const it = { id: uid('it'), title: d.title.trim(), cat: d.cat, mode: d.mode, img: d.photos[0] || '', imgs: d.photos, busca: d.mode === 'trueque' ? d.wants : [],
        buscaTxt: d.mode === 'trueque' ? (d.open ? 'Abierto a propuestas' : '') : '', estado: d.estado,
        desc: d.desc.trim() || (d.mode === 'regalo' ? 'Lo regalo a quien le sirva.' : 'Abierto a propuestas.'),
        owner: u.id, x: 560 + Math.random() * 400, y: 860 + Math.random() * 300, created: Date.now() };
      { const b = D.CERRO_LL[u.cerro] || D.CERRO_LL['Plan de Valparaíso']; it.lat = b[0] + (Math.random() - .5) * .003; it.lng = b[1] + (Math.random() - .5) * .003; }
      md.items.push(it);
      if (!save()) { md.items.pop(); it.img = ''; it.imgs = []; md.items.push(it); save(); }
      const v = d.volver; R.publicar.d = null;
      if (v && v.startsWith('#/proponer/')) { R.proponer.st = { id: v.split('/')[2], sel: it.id, edited: false }; toast('¡Publicado! Ya puedes ofrecerlo'); go(v); }
      else go('#/publicado/' + it.id);
    };
  }
};

function shrink(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const m = 720, s = Math.min(1, m / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', .72));
    };
    img.onerror = rej; img.src = url;
  });
}

R.publicado = id => {
  setTabs(null);
  const it = findItem(id); if (!it) return notFound();
  $app.innerHTML = `<section class="screen success">
    <div class="big">${ico('check')}</div>
    <h1>¡Ya está publicado!</h1>
    <p>Tus vecinos de ${esc(me().cerro)} ya pueden ver “${esc(it.title)}” en ${esc(catName(it.cat))} y en el mapa.</p>
    <button class="btn" data-go="#/objeto/${esc(id)}">Ver publicación</button>
    <button class="btn outline" style="color:var(--gray-2)" data-go="#/mapa/${esc(id)}">Verlo en el mapa</button>
  </section>`;
};

/* Lugares: comedores y ferias */
R.lugares = type => {
  setTabs('inicio');
  const list = D.PLACES.filter(p => p.type === type);
  const title = type === 'feria' ? 'Ferias' : 'Comedores populares';
  $app.innerHTML = `<section class="screen">
    <div class="topbar" style="margin-left:-10px">${backBtn('#/inicio')}<h1 style="font-size:${type === 'feria' ? 34 : 28}px">${title}</h1></div>
    <p class="muted">${type === 'feria' ? 'Ferias libres cerca de tí: dónde y qué días.' : 'Ollas comunes y comedores del barrio. Mira qué necesitan hoy y suma lo que puedas.'}</p>
    ${list.map(p => `<button class="card" data-go="#/lugar/${p.id}" style="margin-bottom:18px"><div class="ph" style="aspect-ratio:16/8"><img src="${p.img}" alt="" style="filter:grayscale(1)">${p.type === 'comedor' ? `<span class="tag" style="background:${p.open ? 'var(--lilac)' : 'var(--gray-2)'};color:var(--dark)">${p.open ? 'Abierto hoy' : 'Cerrado hoy'}</span>` : ''}</div>
      <div class="t" style="font-size:17px">${esc(p.title)}</div><div class="busca">${esc(p.days)} · ${esc(p.hours)}</div></button>`).join('')}
  </section>`;
};

R.lugar = id => {
  const p = D.PLACES.find(x => x.id === id); if (!p) return notFound();
  setTabs(null);
  const feria = p.type === 'feria';
  $app.innerHTML = `<section class="screen no-pad">
    <div class="detail-top" style="height:40%">
      <div class="float-bar">${backBtn()}<div class="grow"></div><button class="icon-btn" data-act="share" aria-label="Compartir">${ico('share')}</button></div>
      <img class="cover" src="${p.img}" alt="" style="filter:grayscale(1)"></div>
    <div class="sheet-body place-sheet">
      ${feria ? `<span class="badge-pill" style="background:var(--sky)">${esc(p.days)}</span>` : `<span class="badge-pill ${p.open ? '' : 'closed'}">${p.open ? 'Abierto hoy' : 'Cerrado hoy'}</span>`}
      <h1 style="${feria ? 'color:var(--sky)' : ''}">${esc(p.title)}</h1>
      ${p.org ? `<p>Organiza: ${esc(p.org)}</p>` : `<p>${esc(p.desc)}</p>`}
      <div class="info-boxes"><div><b>CUÁNDO</b>${esc(p.days)}<br>${esc(p.hours)}</div><div><b>DÓNDE</b>${esc(p.where)}</div></div>
      ${p.needs ? `<div class="label">Lo que se necesita hoy</div><ul class="needs">${p.needs.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
    </div>
    <div class="cta">
      <a class="btn outline" style="color:var(--white);font-size:17px;text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.maps)}">${ico('directions')} Cómo llegar</a>
      ${feria ? '' : `<button class="btn lilac" style="font-size:17px" data-act="aportar">Quiero aportar</button>`}
    </div></section>`;
  $app.querySelector('[data-act=share]').onclick = async () => { try { if (navigator.share) await navigator.share({ title: p.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); toast('Link copiado'); } } catch {} };
  const ap = $app.querySelector('[data-act=aportar]');
  if (ap) ap.onclick = () => sheet(`<h3>¿Con qué quieres aportar?</h3><p class="muted small">Marca lo que puedes llevar. Le avisamos a ${esc(p.org)}.</p>
    ${p.needs.map((n, i) => `<label class="check" style="margin:14px 0"><input type="checkbox" value="${esc(n)}" ${i === 0 ? 'checked' : ''}>${esc(n)}</label>`).join('')}
    <button class="btn lilac" id="ok" style="margin-top:16px">Confirmar aporte</button>`, m => {
    m.querySelector('#ok').onclick = () => {
      const sel = [...m.querySelectorAll('input:checked')].map(x => x.value);
      if (!sel.length) return toast('Marca al menos una cosa');
      closeSheet(); toast(`¡Gracias! Avisamos que llevarás ${sel.join(', ').toLowerCase()}`);
    };
  });
};

/* Mapa: calles reales de Valparaíso (OpenStreetMap, estilo claro de CARTO). Necesita internet. */
const VALPO_BOUNDS = [[-33.115, -71.705], [-32.995, -71.530]];
function jitter(id, n) { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) | 0; return ((h % 1000) / 1000) * n; }
function itemLL(it) {
  if (it.lat) return [it.lat, it.lng];
  const base = D.CERRO_LL[person(it.owner).cerro] || D.CERRO_LL['Plan de Valparaíso'];
  return [base[0] + jitter(it.id, .003) - .0015, base[1] + jitter(it.id + 'x', .003) - .0015];
}
let map;
R.mapa = sel => {
  setTabs('mapa');
  const f = R.mapa.f || 'todo';
  $app.innerHTML = `<section class="screen no-pad"><div class="mapwrap"><div id="leaflet"></div>
    <div class="map-top">${backBtn('#/inicio')}<form class="search" id="ms"><input name="q" placeholder="Buscar en Mapa" value="${esc(R.mapa.q || '')}" enterkeyhint="search"><button>${ico('search')}</button></form></div>
    <div class="map-filter">${[['todo', 'Todo'], ['objetos', 'Objetos'], ['comedor', 'Comedores'], ['feria', 'Ferias']].map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" data-mf="${k}">${l}</button>`).join('')}</div>
    <div class="map-tools"><button class="map-tool" data-act="locate" aria-label="Mi ubicación">${ico('pin')}</button><button class="map-tool" data-act="zin" aria-label="Acercar">${ico('add')}</button><button class="map-tool" data-act="zout" aria-label="Alejar"><svg class="ico" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="2" rx="1"/></svg></button></div>
    <div id="mc"></div></div></section>`;
  if (map) { map.remove(); map = null; }
  const home = D.CERRO_LL[me().cerro] || D.CERRO_LL['Plan de Valparaíso'];
  map = L.map('leaflet', { zoomControl: false, minZoom: 13, maxZoom: 17, maxBounds: VALPO_BOUNDS, maxBoundsViscosity: .9, zoomSnap: .5 });
  // Fondo gris claro de Esri (no pide API key ni depende de la dirección desde donde se abre).
  // Base hasta zoom 16; más cerca se amplía la misma imagen. Encima va una capa con los nombres de las calles.
  const esri = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/';
  const tiles = L.tileLayer(esri + 'World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxNativeZoom: 16, maxZoom: 17,
    attribution: 'Mapa: © <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a>, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
  }).addTo(map);
  L.tileLayer(esri + 'World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 16, maxZoom: 17, className: 'lz-labels' }).addTo(map);
  let tileErr = 0;
  tiles.on('tileerror', () => { if (++tileErr === 6) toast('Sin conexión: el mapa necesita internet para cargar las calles'); });
  map.attributionControl.setPrefix(false);
  map.setView(R.mapa.view ? R.mapa.view.c : home, R.mapa.view ? R.mapa.view.z : 15.5);
  map.on('moveend', () => { R.mapa.view = { c: map.getCenter(), z: map.getZoom() }; });
  L.marker(home, { icon: L.divIcon({ className: '', html: '<div class="pin me" title="Tu cerro"></div>', iconSize: [22, 22] }), interactive: false }).addTo(map);
  const q = (R.mapa.q || '').toLowerCase();
  const add = (obj, kind, html) => {
    const m = L.marker(kind === 'obj' ? itemLL(obj) : [obj.lat, obj.lng], { icon: L.divIcon({ className: '', html: `<div class="pin ${kind}" data-pin="${esc(obj.id)}">${html}</div>`, iconSize: [44, 44], iconAnchor: [22, 22] }) }).addTo(map);
    m.on('click', e => { L.DomEvent.stopPropagation(e); showCard(obj, kind); });
  };
  const found = [];
  if (f === 'todo' || f === 'objetos') allItems().filter(i => !q || i.title.toLowerCase().includes(q)).forEach(i => { add(i, 'obj', catIco(i.cat)); found.push(itemLL(i)); });
  D.PLACES.filter(p => (f === 'todo' || f === p.type) && (!q || p.title.toLowerCase().includes(q))).forEach(p => { add(p, p.type, pinArt(p.type)); found.push([p.lat, p.lng]); });
  if (q) { if (found.length) map.fitBounds(found, { padding: [70, 70], maxZoom: 16 }); else toast('No encontramos nada con ese nombre'); }
  function showCard(o, kind) {
    document.querySelectorAll('.pin.sel').forEach(x => x.classList.remove('sel'));
    const el = document.querySelector(`[data-pin="${CSS.escape(o.id)}"]`); el && el.classList.add('sel');
    const mc = document.getElementById('mc');
    if (kind === 'obj') {
      mc.innerHTML = `<button class="map-card" data-go="#/objeto/${esc(o.id)}"><div class="th">${imgTag(o)}</div><div><div class="t">${esc(o.title)}</div>
        <div class="s">${o.mode === 'regalo' ? 'Se regala' : `cambio por ${(o.busca || []).map(c => `<span class="green" style="display:inline-block;width:20px;vertical-align:middle">${catIco(c)}</span>`).join(' ') || 'propuestas'}`}<br><span class="muted">${esc(person(o.owner).cerro)}</span></div>
        <span class="more">Ver más ...</span></div></button>`;
    } else {
      mc.innerHTML = `<button class="map-card ${kind}" data-go="#/lugar/${esc(o.id)}"><div class="th"><img src="${o.img}" alt="" style="filter:grayscale(1)"></div><div><div class="t">${esc(o.title)}</div>
        <div class="s">${esc(o.days)}<br>${esc(o.desc || ('Necesita: ' + o.needs.slice(0, 2).join(', ').toLowerCase()))}</div><span class="more">Ver más ...</span></div></button>`;
    }
    const ll = kind === 'obj' ? itemLL(o) : [o.lat, o.lng];
    const z = Math.max(map.getZoom(), 16);
    const pt = map.project(ll, z).add([0, 90]);
    map.setView(map.unproject(pt, z), z, { animate: true });
  }
  map.on('click', () => { document.getElementById('mc').innerHTML = ''; document.querySelectorAll('.pin.sel').forEach(x => x.classList.remove('sel')); });
  if (sel) {
    const o = findItem(sel) || D.PLACES.find(p => p.id === sel);
    if (o) setTimeout(() => showCard(o, o.type || 'obj'), 150);
  }
  $app.querySelectorAll('[data-mf]').forEach(b => b.onclick = () => { R.mapa.f = b.dataset.mf; route(); });
  document.getElementById('ms').onsubmit = e => { e.preventDefault(); R.mapa.q = e.target.q.value.trim(); route(); };
  $app.querySelector('[data-act=zin]').onclick = () => map.zoomIn();
  $app.querySelector('[data-act=zout]').onclick = () => map.zoomOut();
  let youMarker;
  $app.querySelector('[data-act=locate]').onclick = () => {
    if (!navigator.geolocation) return toast('Tu navegador no permite ver tu ubicación');
    navigator.geolocation.getCurrentPosition(p => {
      const ll = [p.coords.latitude, p.coords.longitude];
      if (!L.latLngBounds(VALPO_BOUNDS).contains(ll)) { toast('Parece que no estás en Valparaíso. Te llevamos a tu cerro'); map.setView(home, 16); return; }
      youMarker && youMarker.remove();
      youMarker = L.marker(ll, { icon: L.divIcon({ className: '', html: '<div class="pin me you"></div>', iconSize: [22, 22] }), interactive: false }).addTo(map);
      map.setView(ll, 16.5);
    }, () => toast('No pudimos ver tu ubicación. Revisa los permisos'), { enableHighAccuracy: true, timeout: 8000 });
  };
};

function notFound() {
  setTabs('inicio');
  $app.innerHTML = `<section class="screen success"><h1>Esto ya no está</h1><p>Puede que lo hayan quitado o que ya se haya intercambiado.</p><button class="btn" data-go="#/inicio">Volver al inicio</button></section>`;
}

function notifs() {
  sheet(`<h3>Notificaciones</h3>${D.NOTIFS.map(n => `<div class="notif"><span class="dot"></span><div>${esc(n.t)}<div class="time">${esc(n.time)}</div></div></div>`).join('')}<button class="btn" data-close style="margin-top:16px">Listo</button>`);
}

/* ---------- router ---------- */
const PUBLIC = ['', 'bienvenida', 'registro', 'login'];
let lastHash = '';
let depth = -1; // cuántas pantallas internas hay para volver atrás
function route() {
  timers.forEach(clearTimeout); timers = [];
  if (location.hash !== lastHash && !replacing) depth = Math.max(-1, depth + 1);
  replacing = false;
  closeSheet();
  const h = location.hash.replace(/^#\/?/, '').split('?')[0];
  const [name, arg] = h.split('/');
  if (!PUBLIC.includes(name) && !me()) { go('#/bienvenida', true); return; }
  const fn = name === '' ? R.splash : R[name];
  if (!fn) return go(me() ? '#/inicio' : '#/bienvenida', true);
  if (lastHash.split('?')[0] !== location.hash.split('?')[0]) $app.scrollTop = 0;
  lastHash = location.hash;
  const render = () => {
    if (map && name !== 'mapa') { map.remove(); map = null; }
    fn(arg);
    // El botón inferior (.cta) se saca del área con scroll para que quede fijo al deslizar
    $app.querySelectorAll('.screen .cta').forEach(c => $app.appendChild(c));
  };
  // Fundido suave entre pantallas (View Transitions). Si el navegador no lo soporta, se renderiza directo.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !reduce) {
    document.documentElement.classList.add('vt');
    document.startViewTransition(render);
  } else render();
}
window.addEventListener('hashchange', route);

/* clics globales */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-go],[data-back],[data-act],[data-close]');
  if (!t) return;
  if (t.hasAttribute('data-close')) { closeSheet(); return; }
  if (t.hasAttribute('data-back')) {
    const to = t.getAttribute('data-back');
    if (depth > 0) { depth -= 2; history.back(); } else go(to || '#/inicio');
    return;
  }
  if (t.dataset.go) {
    if (t.dataset.go === '#/publicar' && !location.hash.startsWith('#/publicar')) R.publicar.d = null;
    if (location.hash === t.dataset.go) route(); else go(t.dataset.go);
    return;
  }
  const a = t.dataset.act;
  if (a === 'demo') { S.session = 'carmen'; save(); myData(); toast('Estás viendo Lazzo como Carmen Gloria'); depth = -1; go('#/inicio', true); }
  if (a === 'notifs') notifs();
});

route();
})();
