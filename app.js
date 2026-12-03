import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
/* ---------- i18n ---------- */
const I18N = {
  en: { catDrink:'Mugs & Cups', catCan:'Cans', catAll:'All models', aFront:'Front', aRight:'Right', aBack:'Back', aLeft:'Left', aTop:'Top', aCustom:'Custom…',
    layout:'Print layout', addImage:'+ Image', addText:'+ Text', dlLayout:'Download layout', drop:'Drop an image here (JPG / PNG, max 10 MB)',
    colors:'Colors', rim:'Rim', inner:'Inner', handle:'Handle', body:'Print base', bg:'Scene', motion:'Motion', animate:'Animate', reverse:'Reverse', speed:'Speed', grid:'Grid',
    selected:'Selected object', noSel:'Click an item in the layout.', opacity:'Opacity', scale:'Scale', rotate:'Rotate', front:'Bring front', del:'Delete',
    snap:'Snapshot PNG', rec:'Record video', stopRec:'Stop & export', share:'Share design', tag:'3D mockup studio for mugs, cups and cans', terms:'Terms', privacy:'Privacy',
    copied:'Link copied to clipboard.', saved:'Saved.', angle:'Angle in degrees (0–360):', tooBig:'Image is larger than 10 MB.', recErr:'Video recording is not supported in this browser.' },
  tr: { catDrink:'Kupalar & Bardaklar', catCan:'Kutular', catAll:'Tüm modeller', aFront:'Ön', aRight:'Sağ', aBack:'Arka', aLeft:'Sol', aTop:'Üst', aCustom:'Özel…',
    layout:'Baskı yerleşimi', addImage:'+ Resim', addText:'+ Metin', dlLayout:'Yerleşimi indir', drop:'Resmi buraya bırak (JPG / PNG, en fazla 10 MB)',
    colors:'Renkler', rim:'Kenar', inner:'İç', handle:'Kulp', body:'Baskı zemini', bg:'Sahne', motion:'Hareket', animate:'Döndür', reverse:'Ters', speed:'Hız', grid:'Izgara',
    selected:'Seçili nesne', noSel:'Yerleşimde bir öğeye tıkla.', opacity:'Saydamlık', scale:'Ölçek', rotate:'Döndürme', front:'Öne getir', del:'Sil',
    snap:'PNG görüntü al', rec:'Video kaydet', stopRec:'Durdur ve indir', share:'Tasarımı paylaş', tag:'Kupa, bardak ve kutular için 3D mockup stüdyosu', terms:'Koşullar', privacy:'Gizlilik',
    copied:'Bağlantı panoya kopyalandı.', saved:'Kaydedildi.', angle:'Açı (0–360 derece):', tooBig:'Resim 10 MB’tan büyük.', recErr:'Bu tarayıcı video kaydını desteklemiyor.' },
  de: { catDrink:'Tassen & Becher', catCan:'Dosen', catAll:'Alle Modelle', aFront:'Vorne', aRight:'Rechts', aBack:'Hinten', aLeft:'Links', aTop:'Oben', aCustom:'Eigener…',
    layout:'Druck-Layout', addImage:'+ Bild', addText:'+ Text', dlLayout:'Layout laden', drop:'Bild hier ablegen (JPG / PNG, max. 10 MB)',
    colors:'Farben', rim:'Rand', inner:'Innen', handle:'Henkel', body:'Druckfläche', bg:'Szene', motion:'Bewegung', animate:'Drehen', reverse:'Umkehren', speed:'Tempo', grid:'Raster',
    selected:'Gewähltes Objekt', noSel:'Element im Layout anklicken.', opacity:'Deckkraft', scale:'Größe', rotate:'Drehung', front:'Nach vorne', del:'Löschen',
    snap:'PNG-Schnappschuss', rec:'Video aufnehmen', stopRec:'Stopp & Export', share:'Design teilen', tag:'3D-Mockup-Studio für Tassen, Becher und Dosen', terms:'Bedingungen', privacy:'Datenschutz',
    copied:'Link kopiert.', saved:'Gespeichert.', angle:'Winkel (0–360):', tooBig:'Bild größer als 10 MB.', recErr:'Videoaufnahme wird nicht unterstützt.' },
  es: { catDrink:'Tazas y vasos', catCan:'Latas', catAll:'Todos', aFront:'Frente', aRight:'Derecha', aBack:'Atrás', aLeft:'Izquierda', aTop:'Arriba', aCustom:'Otro…',
    layout:'Diseño de impresión', addImage:'+ Imagen', addText:'+ Texto', dlLayout:'Descargar diseño', drop:'Suelta una imagen aquí (JPG / PNG, máx. 10 MB)',
    colors:'Colores', rim:'Borde', inner:'Interior', handle:'Asa', body:'Base de impresión', bg:'Escena', motion:'Movimiento', animate:'Girar', reverse:'Invertir', speed:'Velocidad', grid:'Cuadrícula',
    selected:'Objeto seleccionado', noSel:'Haz clic en un elemento del diseño.', opacity:'Opacidad', scale:'Escala', rotate:'Rotar', front:'Al frente', del:'Eliminar',
    snap:'Captura PNG', rec:'Grabar vídeo', stopRec:'Parar y exportar', share:'Compartir diseño', tag:'Estudio de maquetas 3D para tazas, vasos y latas', terms:'Términos', privacy:'Privacidad',
    copied:'Enlace copiado.', saved:'Guardado.', angle:'Ángulo (0–360):', tooBig:'La imagen supera 10 MB.', recErr:'Tu navegador no admite grabación de vídeo.' }
};
Object.assign(I18N.en, { order:'Place order', orderTitle:'New order', oName:'Full name', oPhone:'Phone', oEmail:'Email', oAddr:'Delivery address', oQty:'Quantity', oNote:'Notes',
  oSend:'Send order', oCancel:'Cancel', oPrint:'Print area', orderOk:'Order received. Your order number:', orderErr:'Order could not be sent. Start the site with server.py.', oSending:'Sending…' });
Object.assign(I18N.tr, { order:'Sipariş ver', orderTitle:'Yeni sipariş', oName:'Ad soyad', oPhone:'Telefon', oEmail:'E-posta', oAddr:'Teslimat adresi', oQty:'Adet', oNote:'Notlar',
  oSend:'Siparişi gönder', oCancel:'Vazgeç', oPrint:'Baskı alanı', orderOk:'Siparişin alındı. Sipariş numaran:', orderErr:'Sipariş gönderilemedi. Siteyi server.py ile başlat.', oSending:'Gönderiliyor…' });
Object.assign(I18N.en, { admin:'Admin', aTitle:'Admin login', aPass:'Password', aLogin:'Log in', aWrong:'Wrong password.', aErr:'Could not log in.' });
Object.assign(I18N.tr, { admin:'Yönetim', aTitle:'Yönetici girişi', aPass:'Şifre', aLogin:'Giriş yap', aWrong:'Şifre yanlış.', aErr:'Giriş yapılamadı.' });
let lang = localStorage.getItem('ll-lang') || (navigator.language || 'en').slice(0, 2);
if (!I18N[lang]) lang = 'en';
const t = k => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $('lang').value = lang;
  if (recorder) $('rec').textContent = t('stopRec');
}
const $ = id => document.getElementById(id);

/* ---------- models ---------- */
const MODELS = [
  { id:1, name:'Classic mug', ml:330, cat:'drink', rT:4.1, rB:3.8, h:9.5, handle:'c' },
  { id:2, name:'Full print mug', ml:330, cat:'drink', rT:4.1, rB:3.9, h:9.5, handle:'c', full:true },
  { id:3, name:'Coffee cup', ml:170, cat:'drink', rT:3.4, rB:2.6, h:6.5, handle:'c', small:true },
  { id:4, name:'Big mug', ml:420, cat:'drink', rT:4.4, rB:4.1, h:11, handle:'c' },
  { id:5, name:'Enamel cup', ml:330, cat:'drink', rT:4.0, rB:3.6, h:8.5, handle:'c', enamel:true },
  { id:6, name:'Travel mug', ml:480, cat:'drink', rT:3.7, rB:3.2, h:15, handle:'none', lid:true },
  { id:7, name:'Jumbo mug', ml:450, cat:'drink', rT:4.3, rB:4.1, h:11.5, handle:'c' },
  { id:8, name:'Beer mug', ml:500, cat:'drink', rT:4.4, rB:4.0, h:15, handle:'c', big:true },
  { id:9, name:'Small mug', ml:270, cat:'drink', rT:3.7, rB:3.5, h:8, handle:'c' },
  { id:10, name:'Mug with spoon', ml:350, cat:'drink', rT:4.1, rB:3.8, h:9.8, handle:'c', spoon:true },
  { id:11, name:'Heart handle mug', ml:330, cat:'drink', rT:4.1, rB:3.8, h:9.5, handle:'heart' },
  { id:12, name:'Soda can', ml:473, cat:'can', rT:3.3, rB:3.3, h:16, handle:'none', can:true },
  { id:13, name:'Tin can', ml:330, cat:'can', rT:3.3, rB:3.3, h:11.5, handle:'none', can:true }
];
const SWATCHES = ['#ffffff','#ff4d6d','#ff9f1c','#ffd60a','#2ec4b6','#3a86ff','#7c5cff','#1b1b1f'];
const FONTS = ['Arial','Georgia','Impact','Courier New','Trebuchet MS','Verdana','Times New Roman','Comic Sans MS','Brush Script MT','Palatino'];

const state = { model: MODELS[0], cat: 'drink', anim: true, dir: 1, speed: 1 };

/* ---------- 3D scene ---------- */
const view = $('viewport');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
view.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#12141c');
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 8; controls.maxDistance = 60;

scene.add(new THREE.HemisphereLight(0xffffff, 0x303048, 1.1));
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(8, 16, 12); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left:-15, right:15, top:15, bottom:-15 });
scene.add(key);
const rimLight = new THREE.DirectionalLight(0x7c5cff, 1.4); rimLight.position.set(-10, 6, -8); scene.add(rimLight);
const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.ShadowMaterial({ opacity: 0.35 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const grid = new THREE.GridHelper(40, 40, 0x7c5cff, 0x2a3050); grid.visible = false; scene.add(grid);

const pivot = new THREE.Group(); scene.add(pivot);
const colors = { rim:'#ffffff', inner:'#ffffff', handle:'#ffffff', body:'#ffffff', bg:'#12141c' };
const bodyTex = new THREE.CanvasTexture(document.createElement('canvas'));
bodyTex.colorSpace = THREE.SRGBColorSpace; bodyTex.wrapS = THREE.RepeatWrapping; bodyTex.offset.x = 0.5;
bodyTex.anisotropy = 8;
const mats = {};
const mk = (c, r = 0.25, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
mats.body = new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.22 });
mats.rim = mk('#fff'); mats.inner = mk('#fff', 0.3); mats.inner.side = THREE.BackSide; mats.handle = mk('#fff');
mats.base = mk('#fff', 0.3);

function disposeGroup(g) {
  g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  g.clear();
}
function mesh(geo, mat, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; return m; }

function buildModel(m) {
  disposeGroup(pivot);
  const { rT, rB, h } = m;
  const ravg = (rT + rB) / 2;
  mats.rim.metalness = m.can || m.enamel ? 0.85 : 0; mats.rim.roughness = m.can ? 0.3 : 0.25;
  const body = mesh(new THREE.CylinderGeometry(rT, rB, h, 128, 1, true), mats.body);
  body.position.y = h / 2; pivot.add(body);
  const inner = mesh(new THREE.CylinderGeometry(rT - 0.12, rB - 0.12, h - 0.1, 64, 1, true), mats.inner, false);
  inner.position.y = h / 2 + 0.05; pivot.add(inner);
  const bottomIn = new THREE.Mesh(new THREE.CircleGeometry(rB - 0.12, 64), mats.inner);
  bottomIn.rotation.x = -Math.PI / 2; bottomIn.position.y = 0.4; bottomIn.material = mk(colors.inner, 0.3); bottomIn.userData.inner = true; pivot.add(bottomIn);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(rB, 64), mats.base);
  bottom.rotation.x = Math.PI / 2; pivot.add(bottom);
  const rim = mesh(new THREE.TorusGeometry(rT - 0.06, 0.06, 16, 96), mats.rim);
  rim.rotation.x = Math.PI / 2; rim.position.y = h; pivot.add(rim);
  if (m.can) {
    const top = mesh(new THREE.CylinderGeometry(rT - 0.25, rT - 0.1, 0.25, 64), mk('#c9ced8', 0.28, 0.9));
    top.position.y = h + 0.05; pivot.add(top);
    const tab = mesh(new THREE.BoxGeometry(1.1, 0.04, 0.6), mk('#a9aeba', 0.3, 0.9)); tab.position.set(0, h + 0.2, 0.2); pivot.add(tab);
    rim.visible = true;
  }
  if (m.lid) {
    const lid = mesh(new THREE.CylinderGeometry(rT + 0.1, rT, 0.7, 64), mk('#22252f', 0.4));
    lid.position.y = h + 0.3; pivot.add(lid);
    const sip = mesh(new THREE.TorusGeometry(0.9, 0.15, 12, 32), mk('#22252f', 0.4)); sip.rotation.x = Math.PI / 2; sip.position.set(0, h + 0.7, 0); pivot.add(sip);
  }
  if (m.spoon) {
    const sp = new THREE.Group();
    const stick = mesh(new THREE.CylinderGeometry(0.07, 0.07, h * 1.15, 12), mk('#d8dbe3', 0.2, 1)); stick.position.y = h * 0.52;
    const bowl = mesh(new THREE.SphereGeometry(0.4, 16, 12), mk('#d8dbe3', 0.2, 1)); bowl.scale.set(1, 0.4, 0.7); bowl.position.y = 0.55;
    sp.add(stick, bowl); sp.position.set(-rT * 0.45, 0.35, -0.2); sp.rotation.z = -0.28; pivot.add(sp);
  }
  if (m.handle !== 'none') {
    let curve, r = m.big ? 0.3 : m.small ? 0.16 : 0.22;
    const x0 = ravg - 0.1;
    if (m.handle === 'heart') {
      const s = 0.052, cx = ravg - 0.4 + 17 * s, pts = [];
      for (let i = 0; i < 64; i++) {
        const a = i / 64 * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(a), 3), hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        // rotate so the heart's tip points toward the body (-x)
        pts.push(new THREE.Vector3(cx + hy * s, -hx * s, 0));
      }
      curve = new THREE.CatmullRomCurve3(pts, true);
    } else {
      const hh = h * (m.big ? 0.36 : 0.32), out = m.big ? 1.5 : m.small ? 1.1 : 1.25;
      curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x0, hh, 0), new THREE.Vector3(x0 + out * 0.75, hh * 1.02, 0), new THREE.Vector3(x0 + out, hh * 0.35, 0),
        new THREE.Vector3(x0 + out, -hh * 0.35, 0), new THREE.Vector3(x0 + out * 0.75, -hh * 1.02, 0), new THREE.Vector3(x0, -hh, 0)
      ]);
    }
    const handle = mesh(new THREE.TubeGeometry(curve, 80, r, 16, !!(m.handle === 'heart')), mats.handle);
    handle.position.y = h * 0.52; pivot.add(handle);
  }
  // fit camera
  const dist = Math.max(h * 2.6, 22);
  camera.position.set(0, h * 0.5 + 3, dist);
  controls.target.set(0, h * 0.48, 0); controls.update();
  controls.minDistance = dist * 0.5; controls.maxDistance = dist * 2.2;
  key.target.position.set(0, h / 2, 0); scene.add(key.target);
  pivot.rotation.y = 0;
  applyColors();
}

function applyColors() {
  mats.rim.color.set(colors.rim);
  mats.inner.color.set(colors.inner);
  mats.handle.color.set(colors.handle);
  mats.base.color.set(colors.body);
  pivot.children.forEach(o => { if (o.userData.inner) o.material.color.set(colors.inner); });
  scene.background.set(colors.bg);
  renderer.domElement.style.background = colors.bg;
}

/* ---------- 2D layout editor ---------- */
const PX = 4; // px per mm
const view2d = $('layout');
const vctx = view2d.getContext('2d');
const tex = bodyTex.image; const tctx = tex.getContext('2d');
let items = []; let sel = null; let lw = 0, lh = 0; // lw/lh: print area in px
let ox = 0, oy = 0, printMM = { w: 200, h: 90 };    // print area offset inside the body texture

// Mugs and cups print on a 200 x 90 mm area (reduced only when the model is smaller);
// cans print around the whole body.
function printArea(m) {
  const circ = (m.rT + m.rB) * Math.PI * 10, H = m.h * 10;
  if (m.can) return { w: Math.round(circ), h: Math.round(H), circ, H };
  return { w: Math.round(Math.min(200, circ - 5)), h: Math.round(Math.min(90, H - 5)), circ, H };
}
function sizeLayout(m, keep) {
  const pa = printArea(m), nw = pa.w * PX, nh = pa.h * PX;
  if (keep && lw) items.forEach(it => { it.x *= nw / lw; it.y *= nh / lh; });
  lw = nw; lh = nh; printMM = { w: pa.w, h: pa.h };
  tex.width = Math.round(pa.circ * PX); tex.height = Math.round(pa.H * PX);
  ox = (tex.width - lw) / 2; oy = (tex.height - lh) / 2;
  view2d.width = lw; view2d.height = lh;
  $('layoutMM').textContent = `${pa.w} × ${pa.h} mm`;
  renderLayout();
}
// Clean print file (no guides) at k pixels per mm.
function exportLayout(k = 12) {
  const c = document.createElement('canvas'); c.width = Math.round(printMM.w * k); c.height = Math.round(printMM.h * k);
  const g = c.getContext('2d'); g.fillStyle = colors.body; g.fillRect(0, 0, c.width, c.height);
  g.scale(k / PX, k / PX); items.forEach(it => drawItem(g, it));
  return c;
}
function itemSize(it) {
  if (it.type === 'img') return { w: it.w, h: it.h };
  tctx.font = `${it.size}px "${it.font}"`;
  return { w: Math.max(20, tctx.measureText(it.text || ' ').width), h: it.size * 1.2 };
}
function drawItem(c, it) {
  c.save(); c.translate(it.x, it.y); c.rotate(it.rot * Math.PI / 180); c.scale(it.s, it.s); c.globalAlpha = it.op;
  if (it.type === 'img') c.drawImage(it.img, -it.w / 2, -it.h / 2, it.w, it.h);
  else { c.font = `${it.size}px "${it.font}"`; c.fillStyle = it.color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(it.text, 0, 0); }
  c.restore();
}
function renderLayout() {
  tctx.globalAlpha = 1; tctx.fillStyle = colors.body; tctx.fillRect(0, 0, tex.width, tex.height);
  tctx.save(); tctx.translate(ox, oy); tctx.beginPath(); tctx.rect(0, 0, lw, lh); tctx.clip();
  items.forEach(it => drawItem(tctx, it));
  tctx.restore();
  bodyTex.needsUpdate = true;
  vctx.globalAlpha = 1; vctx.fillStyle = colors.body; vctx.fillRect(0, 0, lw, lh);
  items.forEach(it => drawItem(vctx, it));
  vctx.save(); vctx.setLineDash([8, 8]); vctx.strokeStyle = '#7c5cff88'; vctx.lineWidth = 2;
  vctx.strokeRect(1, 1, lw - 2, lh - 2); vctx.restore();
  if (sel) {
    const { w, h } = itemSize(sel);
    vctx.save(); vctx.translate(sel.x, sel.y); vctx.rotate(sel.rot * Math.PI / 180); vctx.scale(sel.s, sel.s);
    vctx.strokeStyle = '#b6ff3c'; vctx.lineWidth = 3 / sel.s; vctx.setLineDash([10 / sel.s, 6 / sel.s]);
    vctx.strokeRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12); vctx.restore();
  }
}
function hit(px, py) {
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i], { w, h } = itemSize(it);
    const a = -it.rot * Math.PI / 180, dx = px - it.x, dy = py - it.y;
    const lx = (dx * Math.cos(a) - dy * Math.sin(a)) / it.s, ly = (dx * Math.sin(a) + dy * Math.cos(a)) / it.s;
    if (Math.abs(lx) <= w / 2 && Math.abs(ly) <= h / 2) return it;
  }
  return null;
}
function select(it) {
  sel = it;
  $('noSel').hidden = !!it; $('selTools').hidden = !it;
  if (it) {
    $('opacity').value = it.op; $('scale').value = it.s; $('rot').value = it.rot;
    $('textTools').hidden = it.type !== 'text';
    if (it.type === 'text') { $('txtValue').value = it.text; $('font').value = it.font; $('txtColor').value = it.color; }
  }
  renderLayout();
}
function pt(e) {
  const r = view2d.getBoundingClientRect();
  return { x: (e.clientX - r.left) * lw / r.width, y: (e.clientY - r.top) * lh / r.height };
}
let drag = null;
view2d.addEventListener('pointerdown', e => {
  const p = pt(e), it = hit(p.x, p.y);
  select(it);
  if (it) { drag = { dx: it.x - p.x, dy: it.y - p.y }; view2d.setPointerCapture(e.pointerId); view2d.style.cursor = 'grabbing'; }
});
view2d.addEventListener('pointermove', e => {
  if (!drag || !sel) return;
  const p = pt(e); sel.x = p.x + drag.dx; sel.y = p.y + drag.dy; renderLayout();
});
view2d.addEventListener('pointerup', () => { drag = null; view2d.style.cursor = 'grab'; });
view2d.addEventListener('wheel', e => {
  if (!sel) return; e.preventDefault();
  sel.s = Math.min(4, Math.max(0.1, sel.s * (e.deltaY < 0 ? 1.06 : 0.94))); $('scale').value = sel.s; renderLayout();
}, { passive: false });
addEventListener('keydown', e => {
  if (e.key === 'Delete' && sel && !/INPUT|SELECT/.test(document.activeElement.tagName)) removeSel();
});
function removeSel() { items = items.filter(i => i !== sel); select(null); }

function addImageFile(file) {
  if (!file || !/^image\/(png|jpeg)$/.test(file.type)) return;
  if (file.size > 10 * 1024 * 1024) return toast(t('tooBig'));
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const k = Math.min(1, lh * 0.8 / img.height, lw * 0.5 / img.width);
    const it = { type:'img', img, name: file.name, ow: img.width, oh: img.height, src: null, w: img.width * k, h: img.height * k, x: lw / 2, y: lh / 2, s: 1, rot: 0, op: 1 };
    items.push(it); select(it); URL.revokeObjectURL(url);
    const fr = new FileReader(); fr.onload = () => { it.src = fr.result; }; fr.readAsDataURL(file); // keep the original file for the order
  };
  img.src = url;
}
function addText(text = 'Your text') {
  const it = { type:'text', text, font:'Georgia', color:'#111111', size: Math.round(lh * 0.16), x: lw / 2, y: lh / 2, s: 1, rot: 0, op: 1 };
  items.push(it); select(it);
}
$('imgFile').addEventListener('change', e => { addImageFile(e.target.files[0]); e.target.value = ''; });
$('addText').onclick = () => addText();
const dz = $('dropzone');
['dragenter','dragover'].forEach(n => dz.addEventListener(n, e => { e.preventDefault(); dz.classList.add('over'); }));
['dragleave','drop'].forEach(n => dz.addEventListener(n, e => { e.preventDefault(); dz.classList.remove('over'); }));
dz.addEventListener('drop', e => addImageFile(e.dataTransfer.files[0]));

$('opacity').oninput = e => { if (sel) { sel.op = +e.target.value; renderLayout(); } };
$('scale').oninput = e => { if (sel) { sel.s = +e.target.value; renderLayout(); } };
$('rot').oninput = e => { if (sel) { sel.rot = +e.target.value; renderLayout(); } };
$('txtValue').oninput = e => { if (sel) { sel.text = e.target.value; renderLayout(); } };
$('font').oninput = e => { if (sel) { sel.font = e.target.value; renderLayout(); } };
$('txtColor').oninput = e => { if (sel) { sel.color = e.target.value; renderLayout(); } };
$('toFront').onclick = () => { if (sel) { items = items.filter(i => i !== sel); items.push(sel); renderLayout(); } };
$('del').onclick = removeSel;
FONTS.forEach(f => { const o = document.createElement('option'); o.value = o.textContent = f; o.style.fontFamily = f; $('font').appendChild(o); });

/* ---------- UI wiring ---------- */
function modelIcon(m) {
  const w = 14 + m.rT * 3, hgt = 10 + m.h * 1.6, x = 22 - w / 2, y = 40 - hgt;
  const hnd = m.handle === 'none' ? '' : m.handle === 'heart'
    ? `<path d="M${x + w} ${y + hgt * .35} q10 -6 6 3 q-4 8 -6 8 z" fill="#ff4d6d"/>`
    : `<path d="M${x + w} ${y + hgt * .25} q9 0 9 ${hgt * .22} t-9 ${hgt * .22}" fill="none" stroke="#8b94ad" stroke-width="3"/>`;
  return `<svg viewBox="0 0 44 44">${hnd}<rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="${m.can ? 2 : 4}" fill="${m.can ? '#9aa3b8' : '#e8ecf7'}"/></svg>`;
}
function renderModels() {
  const box = $('models'); box.innerHTML = '';
  MODELS.filter(m => state.cat === 'all' || m.cat === state.cat).forEach(m => {
    const b = document.createElement('button');
    b.className = 'model' + (m === state.model ? ' on' : '');
    b.innerHTML = `${modelIcon(m)}<span>${m.name}</span><small>${m.ml} ml</small>`;
    b.onclick = () => selectModel(m);
    box.appendChild(b);
  });
}
function selectModel(m, keepItems = true) {
  state.model = m;
  if (m.can && colors.rim === '#ffffff') colors.rim = '#c9ced8';
  $('modelName').textContent = m.name; $('modelVol').textContent = `${m.ml} ml`;
  buildModel(m); sizeLayout(m, keepItems);
  $('cRim').value = colors.rim; renderModels();
}
document.querySelectorAll('#cats button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#cats button').forEach(x => x.classList.toggle('on', x === b));
  state.cat = b.dataset.cat; renderModels();
});
[['cRim','rim'],['cInner','inner'],['cHandle','handle'],['cBody','body'],['cBg','bg']].forEach(([id, k]) => {
  $(id).oninput = e => { colors[k] = e.target.value; applyColors(); if (k === 'body') renderLayout(); };
});
SWATCHES.forEach(c => {
  const i = document.createElement('i'); i.style.background = c; i.title = c;
  i.onclick = () => { colors.rim = colors.inner = colors.handle = c; ['cRim','cInner','cHandle'].forEach(id => $(id).value = c); applyColors(); };
  $('swatches').appendChild(i);
});
$('btnAnim').onclick = () => { state.anim = !state.anim; $('btnAnim').classList.toggle('on', state.anim); };
$('btnRev').onclick = () => { state.dir *= -1; $('btnRev').classList.toggle('on', state.dir < 0); };
$('speed').oninput = e => state.speed = +e.target.value;
$('grid').onchange = e => grid.visible = e.target.checked;
$('lang').onchange = e => { lang = e.target.value; localStorage.setItem('ll-lang', lang); applyLang(); };
$('angles').onclick = e => {
  const a = e.target.dataset.a; if (a === undefined) return;
  state.anim = false; $('btnAnim').classList.remove('on');
  const h = state.model.h, dist = Math.max(h * 2.6, 22);
  if (a === 'top') { camera.position.set(0, dist, 0.01); }
  else {
    let deg = a;
    if (a === 'custom') { deg = parseFloat(prompt(t('angle'), '45')); if (isNaN(deg)) return; }
    camera.position.set(0, h * 0.5 + 3, dist); pivot.rotation.y = -deg * Math.PI / 180;
  }
  controls.update();
};
$('dlLayout').onclick = () => download(exportLayout().toDataURL('image/png'), `layout-${printMM.w}x${printMM.h}mm.png`);

/* ---------- export ---------- */
function download(url, name) { const a = document.createElement('a'); a.href = url; a.download = name; a.click(); }
let toastT; function toast(msg) { $('toast').textContent = msg; clearTimeout(toastT); toastT = setTimeout(() => $('toast').textContent = '', 3500); }
$('snap').onclick = () => { renderer.render(scene, camera); download(renderer.domElement.toDataURL('image/png'), 'mockup.png'); toast(t('saved')); };
let recorder = null, recSpin = 0;
$('rec').onclick = () => {
  if (recorder) { recorder.stop(); return; }
  if (!window.MediaRecorder || !renderer.domElement.captureStream) return toast(t('recErr'));
  const chunks = [];
  recorder = new MediaRecorder(renderer.domElement.captureStream(30), { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm' });
  recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
  recorder.onstop = () => { download(URL.createObjectURL(new Blob(chunks, { type: 'video/webm' })), 'mockup.webm'); recorder = null; $('rec').textContent = t('rec'); toast(t('saved')); };
  state.anim = true; $('btnAnim').classList.add('on'); recSpin = 0; recorder.start(); $('rec').textContent = t('stopRec');
};
$('share').onclick = async () => {
  const payload = btoa(JSON.stringify({ m: state.model.id, c: colors }));
  const url = location.origin + location.pathname + '#d=' + payload;
  history.replaceState(null, '', '#d=' + payload);
  try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch { prompt('Link', url); }
};
function loadHash() {
  const m = location.hash.match(/^#d=(.+)$/); if (!m) return;
  try {
    const d = JSON.parse(atob(m[1]));
    const mod = MODELS.find(x => x.id === d.m); if (mod) state.model = mod;
    Object.keys(colors).forEach(k => { if (/^#[0-9a-f]{6}$/i.test(d.c?.[k])) colors[k] = d.c[k]; });
    [['cRim','rim'],['cInner','inner'],['cHandle','handle'],['cBody','body'],['cBg','bg']].forEach(([id, k]) => $(id).value = colors[k]);
  } catch {}
}

/* ---------- orders ---------- */
const dlg = $('orderDlg');
$('orderBtn').onclick = () => {
  select(null);
  $('orderSummary').textContent = `${state.model.name} · ${state.model.ml} ml · ${t('oPrint')} ${printMM.w} × ${printMM.h} mm`;
  $('orderDone').hidden = true; $('orderForm').hidden = false;
  dlg.showModal();
};
$('orderCancel').onclick = () => dlg.close();
$('orderClose').onclick = () => dlg.close();
$('orderForm').onsubmit = async e => {
  e.preventDefault();
  const f = new FormData(e.target), btn = $('orderSend');
  renderer.render(scene, camera);
  const payload = {
    customer: { name: f.get('name'), phone: f.get('phone'), email: f.get('email'), address: f.get('address') },
    qty: Math.max(1, parseInt(f.get('qty')) || 1), note: f.get('note'),
    model: { id: state.model.id, name: state.model.name, ml: state.model.ml },
    printMM, colors: { ...colors },
    assets: [...new Map(items.filter(i => i.type === 'img' && i.src).map(i => [i.src, i])).values()].slice(0, 6)
      .map(i => ({ name: i.name, dataUrl: i.src, w: i.ow, h: i.oh })),
    layoutPng: exportLayout(12).toDataURL('image/png'),
    previewJpg: renderer.domElement.toDataURL('image/jpeg', 0.88)
  };
  btn.disabled = true; btn.textContent = t('oSending');
  try {
    const r = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.status);
    const { id } = await r.json();
    $('orderForm').hidden = true; $('orderDone').hidden = false; $('orderNo').textContent = id; e.target.reset();
  } catch (err) { toast(t('orderErr')); dlg.close(); }
  btn.disabled = false; btn.textContent = t('oSend');
};

/* ---------- admin entry ---------- */
$('adminBtn').onclick = () => { $('adminErr').textContent = ''; $('adminPw').value = ''; $('adminDlg').showModal(); $('adminPw').focus(); };
$('adminLink').onclick = e => { e.preventDefault(); $('adminBtn').click(); };
$('adminCancel').onclick = () => $('adminDlg').close();
$('adminForm').onsubmit = async e => {
  e.preventDefault();
  try {
    const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('adminPw').value }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(r.status === 401 ? 'wrong' : 'err');
    sessionStorage.setItem('ll-admin', d.token); location.href = 'admin.html';
  } catch (err) { $('adminErr').textContent = err.message === 'wrong' ? t('aWrong') : t('aErr'); }
};

/* ---------- loop ---------- */
function resize() {
  const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(view);
let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (state.anim) {
    const d = dt * 0.8 * state.speed * state.dir; pivot.rotation.y += d;
    if (recorder) { recSpin += Math.abs(d); if (recSpin >= Math.PI * 2) recorder.stop(); }
  }
  controls.update(); renderer.render(scene, camera);
});

/* ---------- init ---------- */
loadHash();
applyLang();
selectModel(state.model, false);
$('cBg').value = colors.bg;
addText('Lathe Lab');
resize();
window.__llStarted = true; // index.html shows a help message when this never gets set
