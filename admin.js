'use strict';
const $ = id => document.getElementById(id);
const STATUS = { new: 'New', confirmed: 'Confirmed', production: 'In production', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };
const MODELS = [[1,'Classic mug',330],[2,'Full print mug',330],[3,'Coffee cup',170],[4,'Big mug',420],[5,'Enamel cup',330],[6,'Travel mug',480],
  [7,'Jumbo mug',450],[8,'Beer mug',500],[9,'Small mug',270],[10,'Mug with spoon',350],[11,'Heart handle mug',330],[12,'Soda can',473],[13,'Tin can',330]];
let token = sessionStorage.getItem('ll-admin') || '';
let orders = [], filter = 'all', current = null, deleteArm = false;

async function api(method, url, body) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401 && url !== '/api/login') { logout(); throw new Error('Session expired'); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || r.status);
  return data;
}
function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  kids.forEach(k => e.append(k));
  return e;
}
const fmt = iso => new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
const localUrl = n => (window.llFileUrl && window.llFileUrl(n)) || '';
const fileUrl = n => localUrl(n) || `/files/${n}?t=${encodeURIComponent(token)}`;
const dlUrl = n => localUrl(n) ? fileUrl(n) : fileUrl(n) + '&dl=1';

/* ---------- auth ---------- */
function show(loggedIn) {
  $('login').hidden = loggedIn; $('app').hidden = !loggedIn;
  $('newBtn').hidden = $('logout').hidden = !loggedIn;
}
function logout() { token = ''; sessionStorage.removeItem('ll-admin'); closeDrawer(); show(false); }
$('logout').onclick = logout;
$('loginForm').onsubmit = async e => {
  e.preventDefault(); $('loginErr').textContent = '';
  try {
    token = (await api('POST', '/api/login', { password: $('pw').value })).token;
    sessionStorage.setItem('ll-admin', token); $('pw').value = ''; show(true); load();
  } catch (err) { $('loginErr').textContent = err.message === 'wrong password' ? 'Wrong password.' : 'Could not log in: ' + err.message + '. Is server.py running?'; }
};

/* ---------- list ---------- */
async function load() {
  try { orders = await api('GET', '/api/orders'); } catch { return; }
  renderStats(); renderRows();
}
function renderStats() {
  const box = $('stats'); box.replaceChildren();
  const all = [['all', 'All orders', orders.length], ...Object.entries(STATUS).map(([k, v]) => [k, v, orders.filter(o => o.status === k).length])];
  all.forEach(([k, label, n]) => {
    const s = el('div', { className: 'stat' + (filter === k ? ' on' : '') }, el('b', { textContent: n }), el('span', { textContent: label }));
    s.onclick = () => { filter = k; $('statusFilter').value = k; renderStats(); renderRows(); };
    box.append(s);
  });
}
function renderRows() {
  const q = $('q').value.trim().toLowerCase();
  const list = orders.filter(o => (filter === 'all' || o.status === filter) &&
    (!q || [o.id, o.customer.name, o.customer.phone, o.customer.email, o.model.name].join(' ').toLowerCase().includes(q)));
  const tb = $('rows'); tb.replaceChildren();
  $('empty').hidden = orders.length > 0;
  list.forEach(o => {
    const thumb = o.layoutFile ? el('img', { className: 'thumb', src: fileUrl(o.layoutFile), alt: '', loading: 'lazy' }) : el('span', { textContent: '-' });
    const tr = el('tr', {}, el('td', {}, thumb), el('td', { textContent: o.id }), el('td', { textContent: fmt(o.createdAt) }),
      el('td', { textContent: o.customer.name }), el('td', { textContent: `${o.model.name} ${o.model.ml} ml` }),
      el('td', { textContent: o.qty }), el('td', {}, el('span', { className: 'pill ' + o.status, textContent: STATUS[o.status] })));
    tr.onclick = () => openOrder(o.id);
    tb.append(tr);
  });
}
$('q').oninput = renderRows;
$('reload').onclick = load;
$('statusFilter').append(el('option', { value: 'all', textContent: 'All statuses' }), ...Object.entries(STATUS).map(([k, v]) => el('option', { value: k, textContent: v })));
$('statusFilter').onchange = e => { filter = e.target.value; renderStats(); renderRows(); };
$('dStatus').append(...Object.entries(STATUS).map(([k, v]) => el('option', { value: k, textContent: v })));

/* ---------- detail ---------- */
function openOrder(id) {
  const o = orders.find(x => x.id === id); if (!o) return;
  current = o; deleteArm = false; $('dDelete').textContent = 'Delete'; $('dMsg').textContent = '';
  $('dId').textContent = o.id;
  $('dMeta').textContent = `${fmt(o.createdAt)} · ${o.source === 'admin' ? 'created in admin' : 'placed on the site'}`;
  $('dPreview').hidden = !o.previewFile; if (o.previewFile) $('dPreview').src = fileUrl(o.previewFile);
  $('dLayout').hidden = !o.layoutFile; $('dLayoutDl').hidden = $('dLayoutView').hidden = !o.layoutFile;
  const cap = `Print file · ${o.printMM.w} × ${o.printMM.h} mm`;
  $('dLayoutCap').textContent = cap;
  if (o.layoutFile) {
    $('dLayout').onload = () => { $('dLayoutCap').textContent = `${cap} · ${$('dLayout').naturalWidth} × ${$('dLayout').naturalHeight} px`; };
    $('dLayout').src = fileUrl(o.layoutFile); $('dLayoutDl').href = dlUrl(o.layoutFile);
    $('dLayoutDl').setAttribute('download', o.layoutFile);
  }
  const assets = o.assets || [], box = $('dAssets'); box.replaceChildren();
  $('dAssetsTitle').hidden = box.hidden = !assets.length;
  assets.forEach(a => {
    const img = el('img', { src: fileUrl(a.file), alt: a.name, loading: 'lazy' });
    img.onclick = () => openLightbox(fileUrl(a.file), `${a.name} · ${a.w} × ${a.h} px · ${(a.bytes / 1024).toFixed(0)} KB`);
    const dl = el('a', { className: 'btn', href: dlUrl(a.file), textContent: 'Download original' }); dl.setAttribute('download', a.name || a.file);
    box.append(el('div', { className: 'asset' }, img, el('b', { textContent: a.name }), el('span', { textContent: `${a.w} × ${a.h} px · ${(a.bytes / 1024).toFixed(0)} KB` }), dl));
  });
  const rows = [['Customer', o.customer.name], ['Phone', o.customer.phone || '-'], ['Email', o.customer.email || '-'], ['Address', o.customer.address || '-'],
    ['Product', `${o.model.name} · ${o.model.ml} ml`], ['Quantity', o.qty], ['Print area', `${o.printMM.w} × ${o.printMM.h} mm`], ['Customer note', o.note || '-']];
  const dl = $('dInfo'); dl.replaceChildren();
  rows.forEach(([k, v]) => dl.append(el('dt', { textContent: k }), el('dd', { textContent: v })));
  const cols = Object.entries(o.colors || {});
  if (cols.length) {
    const dd = el('dd'); cols.forEach(([k, v]) => { const s = el('span', { className: 'sw' }); s.style.background = v; dd.append(s, `${k} ${v}  `); });
    dl.append(el('dt', { textContent: 'Colors' }), dd);
  }
  $('dStatus').value = o.status; $('dNote').value = o.adminNote || '';
  $('drawer').hidden = false;
}
function closeDrawer() { $('drawer').hidden = true; current = null; }
$('closeDrawer').onclick = closeDrawer;
$('dSave').onclick = async () => {
  if (!current) return;
  try {
    const u = await api('PATCH', '/api/orders/' + current.id, { status: $('dStatus').value, adminNote: $('dNote').value });
    Object.assign(current, u); $('dMsg').textContent = 'Saved.'; renderStats(); renderRows();
  } catch (e) { $('dMsg').textContent = 'Could not save: ' + e.message; }
};
$('dDelete').onclick = async () => {
  if (!current) return;
  if (!deleteArm) { deleteArm = true; $('dDelete').textContent = 'Click again to delete'; return; }
  try { await api('DELETE', '/api/orders/' + current.id); closeDrawer(); load(); } catch (e) { $('dMsg').textContent = 'Could not delete: ' + e.message; }
};

/* ---------- new order ---------- */
$('newModel').append(...MODELS.map(([id, n, ml]) => el('option', { value: id, textContent: `${n} · ${ml} ml` })));
$('newBtn').onclick = () => { $('newErr').textContent = ''; $('newDlg').showModal(); };
$('newCancel').onclick = () => $('newDlg').close();
const readFile = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
$('newForm').onsubmit = async e => {
  e.preventDefault(); $('newErr').textContent = '';
  const f = new FormData(e.target), m = MODELS.find(x => x[0] == f.get('model'));
  try {
    const file = f.get('design');
    if (file && file.size > 15 * 1024 * 1024) throw new Error('Design file is larger than 15 MB');
    const o = await api('POST', '/api/admin/orders', {
      customer: { name: f.get('name'), phone: f.get('phone'), email: f.get('email'), address: f.get('address') },
      qty: parseInt(f.get('qty')) || 1, note: f.get('note'), model: { id: m[0], name: m[1], ml: m[2] },
      printMM: { w: parseInt(f.get('pw')) || 200, h: parseInt(f.get('ph')) || 90 },
      layoutPng: file && file.size ? await readFile(file) : ''
    });
    e.target.reset(); $('newDlg').close(); await load(); openOrder(o.id);
  } catch (err) { $('newErr').textContent = err.message; }
};

/* ---------- full-size viewer ---------- */
function openLightbox(src, caption) {
  $('lbImg').src = src; $('lbImg').classList.remove('full'); $('lbFit').textContent = '100%';
  $('lbCap').textContent = caption || ''; $('lightbox').hidden = false;
}
const closeLightbox = () => { $('lightbox').hidden = true; $('lbImg').removeAttribute('src'); };
const toggleZoom = () => { const full = $('lbImg').classList.toggle('full'); $('lbFit').textContent = full ? 'Fit' : '100%'; };
$('lbClose').onclick = closeLightbox; $('lbFit').onclick = toggleZoom; $('lbImg').onclick = toggleZoom;
$('dLayoutView').onclick = () => openLightbox($('dLayout').src, $('dLayoutCap').textContent);
$('dLayout').onclick = $('dLayoutView').onclick;
$('dPreview').onclick = () => openLightbox($('dPreview').src, '3D preview');
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('lightbox').hidden) closeLightbox(); else closeDrawer(); } });

show(!!token);
if (token) load();
