// Ya Saadet Partisi İktidar Olsaydı? — yumurta kafa stiliyle 7 sahnelik animasyon.
// Sahneler (x kayık): HOME 0, STREET 100, SUNRISE 200, FACTORY 300, JUSTICE 400, FUTURE 500, FINAL 600.
// Her olay bir kelimeye bağlı: W('kelime', n) = n. eşleşmenin başlangıcı (voice/words.json).
import * as THREE from 'three';
import { stoneTex, woodTex, carpetTex, painted, flat, rng } from '/engine/src/paint.js';
import { Toon, PLUM, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { Smoke, glow, beam } from '/engine/src/fx.js';

export const NAME = 'saadet';
export const FPS = 24;
export let DUR = 95;
export const CUES = [];

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerpN = (a, b, k) => a + (b - a) * k;
const V = (...a) => new THREE.Vector3(...a);
const HDR = (r, g, b) => new THREE.Color().setRGB(r, g, b);
let C, W; const dyn = {}, cast = {}, sets = {};
const norm = s => s.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]/gu, '');
function wordTimes(words) {
  return (w, n = 1) => { let k = 0; for (const x of words) if (norm(x.word) === norm(w) && ++k === n) return x.start; throw new Error('word not found: ' + w); };
}
function shadows(g) {
  g.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return;
    if (o.material.isMeshLambertMaterial) o.receiveShadow = true;
    if (/Box|Cylinder|Extrude|Lathe|Torus/.test(o.geometry.type) && !o.userData.noShadow) o.castShadow = true;
  });
}
function keySpot(color, intensity, pos, target, angle, { size = 2048, near = 1, far = 80, penumbra = .4 } = {}) {
  const l = new THREE.SpotLight(color, intensity, 0, angle, penumbra, 0);
  l.position.set(...pos); l.target.position.set(...target); l.castShadow = true;
  l.shadow.mapSize.set(size, size); l.shadow.camera.near = near; l.shadow.camera.far = far; l.shadow.bias = -.0006; l.shadow.normalBias = .03; l.shadow.radius = 3;
  return l;
}
const box = (g, w, h, d, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
const cyl = (g, r0, r1, h, mat, x, y, z, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat); m.position.set(x, y, z); g.add(m); return m; };
const plane = (g, w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); return m; };
function canvasCard(scene, w, h, draw, pw = 512, { unlit = true } = {}) {
  const c = document.createElement('canvas'); c.width = pw; c.height = Math.round(pw * h / w); draw(c.getContext('2d'), c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.layers.set(1); m.renderOrder = 20; scene.add(m); return m;
}
// Türkiye (sadeleştirilmiş), 0..1 kutusunda
function drawMap(c, w, h, fill = '#3f9b6f', line = '#173b2f') {
  const pts = [[.02, .55], [.1, .43], [.2, .45], [.27, .3], [.38, .33], [.47, .18], [.58, .22], [.66, .1], [.78, .16], [.86, .3], [.95, .33], [.98, .5], [.92, .62], [.82, .64], [.76, .78], [.64, .72], [.55, .86], [.45, .76], [.34, .82], [.24, .7], [.14, .78], [.07, .66]];
  c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x * w, y * h) : c.moveTo(x * w, y * h)); c.closePath();
  c.fillStyle = fill; c.fill(); c.lineWidth = w * .02; c.strokeStyle = line; c.stroke();
}
function ground(g, size, color, rep = [10, 10], x = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), flat(color)); m.rotation.x = -Math.PI / 2; m.position.set(x, 0, z); g.add(m); return m;
}

// ---------------------------------------------------------------- SAHNELER
function buildHome(scene) {
  const g = new THREE.Group(); scene.add(g); const X = 0;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), painted(woodTex({ base: '#a88458', rep: [4, 4] }))); floor.rotation.x = -Math.PI / 2; g.add(floor);
  plane(g, 14, 6, painted(stoneTex({ base: '#b4bccb', rep: [4, 2] })), X, 3, -3.2);
  plane(g, 8, 6, painted(stoneTex({ base: '#a5afc2', rep: [3, 2] })), X - 4.2, 3, 0, 0, Math.PI / 2);
  // pencere: soğuk sabah ışığı
  box(g, 2.3, 2.1, .12, flat('#e8e2d2'), X - 1.5, 2.1, -3.12);
  plane(g, 2.0, 1.8, new THREE.MeshBasicMaterial({ color: HDR(1.3, 1.6, 2.1) }), X - 1.5, 2.1, -3.04).userData.noShadow = true;
  box(g, .06, 1.8, .08, flat('#e8e2d2'), X - 1.5, 2.1, -3.0); box(g, 2.0, .06, .08, flat('#e8e2d2'), X - 1.5, 2.1, -3.0);
  // masa, faturalar, cüzdan, çalar saat
  const wood = painted(woodTex({ base: '#8a5a3a' }));
  box(g, 2.2, .1, 1.1, wood, X + .6, .75, -1.6); for (const [x, z] of [[-.4, -2.05], [1.6, -2.05], [-.4, -1.15], [1.6, -1.15]]) box(g, .09, .75, .09, wood, X + x, .37, z);
  dyn.bills = [];
  for (let i = 0; i < 6; i++) { const b = box(g, .42, .01, .3, flat(i % 2 ? '#f4efe0' : '#efe9d6'), X + .1 + i * .16, .81 + i * .004, -1.55 + (i % 3) * .1, (i - 3) * .18); b.userData.noShadow = true; dyn.bills.push(b); }
  box(g, .26, .05, .17, flat('#4a3a30'), X + 1.35, .83, -1.5, .3);
  dyn.clock = new THREE.Group(); dyn.clock.position.set(X - .1, .9, -1.9); g.add(dyn.clock);
  cyl(dyn.clock, .1, .1, .06, flat('#c04b3c'), 0, 0, 0).rotation.x = Math.PI / 2; box(dyn.clock, .02, .08, .02, flat('#222'), 0, .02, .04);
  box(g, .8, .5, .4, flat('#6a5a8a'), X + 3, .25, -2.7); // sandık
  const L = new THREE.Group(); L.add(new THREE.HemisphereLight('#dde3f0', '#7a6f82', 1.7));
  const sun = keySpot('#d4e0f8', 4.6, [X - 1.5, 3.6, 2.5], [X + .5, .8, -1.6], .75, { far: 30 }); L.add(sun, sun.target);
  scene.add(L); sets.home = { g, L }; shadows(g);
}
function buildStreet(scene) {
  const g = new THREE.Group(); scene.add(g); const X = 100;
  ground(g, 60, '#8e8a96', 1, X, 0);
  plane(g, 40, 8, painted(stoneTex({ base: '#c9a98a', bw: 160, bh: 70, rep: [8, 2] })), X, 4, -5);
  // dükkân: reyonlar
  for (let i = 0; i < 4; i++) {
    const sx = X - 6 + i * 4; box(g, 3.2, .1, 1, flat('#7a5a3a'), sx, 1.0, -4.3); box(g, 3.2, 1.0, .9, flat('#6a4a2c'), sx, .5, -4.3);
    for (let k = 0; k < 6; k++) box(g, .38, .38, .38, flat(['#d9533b', '#e8b23e', '#4a9a5a', '#4f7fcf', '#c15b9b', '#f1e3b3'][k]), sx - 1.2 + k * .48, 1.25, -4.3);
    box(g, 3.4, .12, 1.3, flat(i % 2 ? '#d9533b' : '#2f74c0'), sx, 3.0, -4.2);
    for (const s of [-1, 1]) box(g, .08, 2.0, .08, flat('#5a4634'), sx + s * 1.6, 2.0, -3.7);
  }
  dyn.tags = [];
  const labels = ['₺ 89,90', '₺ 142,50', '₺ 215,00', '₺ 389,00'];
  labels.forEach((t, i) => {
    const c = canvasCard(scene, 1.0, .5, (cx, w, h) => { cx.fillStyle = '#f4efe0'; cx.strokeStyle = PLUM; cx.lineWidth = 14; cx.beginPath(); cx.roundRect(7, 7, w - 14, h - 14, 26); cx.fill(); cx.stroke(); cx.fillStyle = '#9c1f2a'; cx.font = '900 ' + h * .46 + 'px Georgia'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(t, w / 2, h / 2); }, 384);
    c.position.set(X - 1.9 + i * 1.25, 2.1, -3.0); c.userData.s = 1.0; dyn.tags.push(c);
  });
  const L = new THREE.Group(); L.add(new THREE.HemisphereLight('#d2dcf0', '#6e6676', 1.5));
  const sun = keySpot('#ffe0b0', 4.2, [X + 8, 9, 7], [X, 0, -1], .9, { far: 60, size: 2048 }); L.add(sun, sun.target);
  scene.add(L); sets.street = { g, L }; shadows(g);
}
function buildSunrise(scene) {
  const g = new THREE.Group(); scene.add(g); const X = 200;
  ground(g, 120, '#3c8a5e', 1, X, -10);
  for (const [x, z, r] of [[-14, -22, 7], [12, -26, 9], [-4, -30, 11], [24, -20, 6]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), flat('#2d7350')); m.position.set(X + x, -.4, z); g.add(m); }
  dyn.sun = new THREE.Mesh(new THREE.CircleGeometry(4.4, 48), new THREE.MeshBasicMaterial({ color: HDR(3.6, 2.6, .9) })); dyn.sun.position.set(X, -2, -34); dyn.sun.layers.set(1); scene.add(dyn.sun);
  dyn.sunHalo = glow(scene, [X, 1, -33], '#ffb15a', 24, .7);
  dyn.map = canvasCard(scene, 5.2, 2.7, (c, w, h) => drawMap(c, w, h), 1024); dyn.map.position.set(X, 1.7, -4); dyn.map.visible = false;
  const L = new THREE.Group(); L.add(new THREE.HemisphereLight('#ffd7a8', '#5a6aa0', 2.1));
  const sun = keySpot('#ffb050', 5, [X + 1, 4, -26], [X, 0, 0], .9, { far: 80 }); L.add(sun, sun.target);
  scene.add(L); sets.sunrise = { g, L }; shadows(g);
}
function buildFactory(scene) {
  const g = new THREE.Group(); scene.add(g); const X = 300;
  ground(g, 80, '#6fa850', 1, X, 0);
  const path = box(g, 40, .02, 3, flat('#b9a77a'), X, .01, 1.6);
  // fabrika
  box(g, 9, 4.2, 4, flat('#8a93a6'), X + 3.5, 2.1, -5); box(g, 9.4, .3, 4.4, flat('#5d6676'), X + 3.5, 4.35, -5);
  for (let i = 0; i < 4; i++) { box(g, 1.2, 1.1, .1, new THREE.MeshBasicMaterial({ color: HDR(1.0, .9, .55) }), X + 0.6 + i * 2.1, 2.6, -2.95).userData.noShadow = true; }
  box(g, 1.6, 2.2, .12, flat('#4a5361'), X + 3.5, 1.1, -2.94);
  cyl(g, .55, .7, 5, flat('#6b7482'), X + 6.5, 6.6, -5.5); cyl(g, .5, .5, .5, flat('#c04b3c'), X + 6.5, 9.3, -5.5); cyl(g, .45, .55, 4, flat('#6b7482'), X + 1, 6.3, -5.8);
  // buğday tarlası
  const wheat = new THREE.InstancedMesh(new THREE.BoxGeometry(.04, .9, .04), flat('#d9b43c'), 900); const R = rng(5), m4 = new THREE.Matrix4();
  for (let i = 0; i < 900; i++) { m4.makeTranslation(X - 12 + R() * 11, .45, -2 + R() * 6); wheat.setMatrixAt(i, m4); } g.add(wheat);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 6, 5), flat('#f0cf59'), 900);
  for (let i = 0; i < 900; i++) { wheat.getMatrixAt(i, m4); const p = V().setFromMatrixPosition(m4); m4.makeTranslation(p.x, .95, p.z); heads.setMatrixAt(i, m4); } g.add(heads);
  // dişliler ve paralar
  dyn.gears = [];
  for (const [x, y, z, r] of [[X - 1.5, 3.4, -3.2, .8], [X - .1, 3.9, -3.2, .5]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .12, 6, 12), flat('#d9a441')); t.position.set(x, y, z); g.add(t); dyn.gears.push(t); }
  dyn.coins = []; for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .04, 18), new THREE.MeshBasicMaterial({ color: HDR(2.4, 1.7, .4) })); c.rotation.x = Math.PI / 2; c.layers.set(1); scene.add(c); dyn.coins.push(c); }
  const L = new THREE.Group(); L.add(new THREE.HemisphereLight('#cfe9ff', '#7a8a5a', 1.5));
  const sun = keySpot('#ffe6b0', 5, [X - 8, 14, 8], [X + 1, 0, -1], .8, { far: 70 }); L.add(sun, sun.target);
  scene.add(L); sets.factory = { g, L }; shadows(g);
  dyn.smoke = new Smoke(scene, { color: '#d6d3de', maxPoints: 1500, H: C.H });
  for (const [cx, cz, top] of [[X + 6.5, -5.5, 9.6], [X + 1, -5.8, 8.4]]) dyn.smoke.wisps.push({ n: 70, size: .7, alpha: .35, speed: .12, on: t => t >= W('Üretimi') && t < W('Adaletin'),
    path: (u, t) => [cx + Math.sin(u * 6 + t) * .3 * u + u * 1.5, top + u * 3.5, cz + Math.cos(u * 5) * .2] });
}
function buildJustice(scene) {
  const g = new THREE.Group(); scene.add(g); const X = 400;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), painted(stoneTex({ base: '#d9d2c4', bw: 200, bh: 200, rep: [8, 8] }))); floor.rotation.x = -Math.PI / 2; floor.position.x = X; g.add(floor);
  plane(g, 30, 10, painted(stoneTex({ base: '#c2cde0', rep: [6, 2] })), X, 5, -7);
  for (const x of [-7, -3.8, 3.8, 7]) { cyl(g, .5, .55, 8, flat('#efe6d0'), X + x, 4, -5.5, 24); box(g, 1.4, .3, 1.4, flat('#e0d3b2'), X + x, .15, -5.5); box(g, 1.4, .3, 1.4, flat('#e0d3b2'), X + x, 8.1, -5.5); }
  box(g, 18, .5, 1.6, flat('#d4c7a6'), X, 8.5, -5.5);
  cyl(g, .08, .11, 3.6, flat('#d9a441'), X, 1.8, -3); box(g, 1.6, .16, .9, flat('#d9a441'), X, .08, -3);
  dyn.beam = new THREE.Group(); dyn.beam.position.set(X, 3.6, -3); g.add(dyn.beam);
  box(dyn.beam, 3.4, .12, .14, flat('#e0a526'), 0, 0, 0); dyn.pans = [];
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(s * 1.6, 0, 0); dyn.beam.add(p);
    for (const k of [-1, 1]) { const rope = box(p, .025, 1.1, .025, flat('#e0a526'), k * .4, -.55, 0); rope.rotation.z = -k * .34; rope.userData.noShadow = true; }
    cyl(p, .5, .08, .12, flat('#e0a526'), 0, -1.1, 0); dyn.pans.push(p);
  }
  const L = new THREE.Group(); L.add(new THREE.HemisphereLight('#cfd8f0', '#6c6280', 1.5));
  const sun = keySpot('#ffd9a0', 5.5, [X - 7, 12, 7], [X, 0, -2], .8, { far: 60 }); L.add(sun, sun.target);
  scene.add(L); sets.justice = { g, L }; shadows(g);
}
function buildFuture(scene) {
  const g = new THREE.Group(); scene.add(g); const X = 500;
  ground(g, 90, '#6bb25a', 1, X, 0); box(g, 22, .02, 1.4, flat('#d9c9a0'), X, .01, 2.5);
  box(g, 6, 3.4, 3, flat('#d9805f'), X - 6.5, 1.7, -6); box(g, 6.6, .5, 3.4, flat('#a85a3f'), X - 6.5, 3.6, -6);
  for (let i = 0; i < 3; i++) box(g, .9, .9, .1, new THREE.MeshBasicMaterial({ color: HDR(1.3, 1.5, 1.7) }), X - 8 + i * 1.6, 2.0, -4.45).userData.noShadow = true;
  box(g, 1, 1.9, .1, flat('#6b4a35'), X - 6.5, .95, -4.45);
  // salıncak ve bank
  for (const s of [-1, 1]) box(g, .12, 3, .12, flat('#6b4a35'), X + 3 + s * 1.5, 1.5, -3); box(g, 3.3, .12, .12, flat('#6b4a35'), X + 3, 3, -3);
  dyn.swing = new THREE.Group(); dyn.swing.position.set(X + 3, 3, -3); g.add(dyn.swing);
  box(dyn.swing, .03, 1.9, .03, flat('#555'), -.35, -.95, 0); box(dyn.swing, .03, 1.9, .03, flat('#555'), .35, -.95, 0); box(dyn.swing, .9, .08, .3, flat('#d9805f'), 0, -1.9, 0);
  box(g, 3, .12, .6, flat('#6b4a35'), X + 8, .55, 0); box(g, 3, .5, .08, flat('#6b4a35'), X + 8, .9, -.3);
  for (const [x, z] of [[-1, -9], [6, -10], [12, -8]]) { cyl(g, .25, .3, 2.4, flat('#6b4a35'), X + x, 1.2, z); const t = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 10), flat('#3f9a4f')); t.position.set(X + x, 3.4, z); g.add(t); }
  dyn.sun6 = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshBasicMaterial({ color: HDR(2.6, 2.3, 1.1) })); dyn.sun6.position.set(X + 7, 12, -30); dyn.sun6.layers.set(1); scene.add(dyn.sun6);
  const L = new THREE.Group(); L.add(new THREE.HemisphereLight('#cde8ff', '#8ab060', 1.7));
  const sun = keySpot('#fff0c0', 5.5, [X + 7, 14, -2], [X, 0, 0], 1.0, { far: 70 }); L.add(sun, sun.target);
  scene.add(L); sets.future = { g, L }; shadows(g);
}
function buildFinal(scene) {
  const g = new THREE.Group(); scene.add(g); const X = 600;
  ground(g, 120, '#2e6a4a', 1, X, -10);
  for (const [x, z, r] of [[-16, -20, 8], [10, -26, 10], [20, -16, 6]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), flat('#265a40')); m.position.set(X + x, -.4, z); g.add(m); }
  const sun = new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshBasicMaterial({ color: HDR(3.4, 2.4, .8) })); sun.position.set(X, 5, -34); sun.layers.set(1); scene.add(sun);
  glow(scene, [X, 5, -33], '#ffb15a', 30, .7);
  dyn.map7 = canvasCard(scene, 4.2, 2.2, (c, w, h) => drawMap(c, w, h), 1024); dyn.map7.position.set(X, 3.4, -5);
  dyn.title = canvasCard(scene, 3.4, 2.4, (c, w, h) => {
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const lines = [['YA SAADET', .26, '#ffffff'], ['PARTİSİ', .26, '#ffffff'], ['İKTİDAR', .22, '#ffe29a'], ['OLSAYDI?', .22, '#ffe29a']];
    lines.forEach(([t, k, col], i) => { const y = h * (.14 + i * .24); c.font = `900 ${h * k}px Georgia`; c.lineWidth = h * .06; c.strokeStyle = '#140c1c'; c.strokeText(t, w / 2, y); c.fillStyle = col; c.fillText(t, w / 2, y); });
  }, 1024); dyn.title.position.set(X, 4.4, -3); dyn.title.visible = false;
  const L = new THREE.Group(); L.add(new THREE.HemisphereLight('#ffc99a', '#3a4a86', 1.4));
  const key = keySpot('#ffb050', 5, [X + 2, 5, -26], [X, 0, 0], .9, { far: 80 }); L.add(key, key.target);
  scene.add(L); sets.final = { g, L }; shadows(g);
}

// ---------------------------------------------------------------- KARAKTERLER
export const LOOK = {
  baba: { hat: 'kulah', hatColor: '#3d5a8a', cloth: '#7d8a99', mustache: true, hair: '#2b2118', height: 1.74, buttons: '#d0d6e0' },
  es: { cloth: '#a05d6e', hair: '#3a2418', height: 1.62, hat: 'sarik', trim: '#e0aa3e', headW: 252 },
  emekli: { hat: 'sarik', cloth: '#8a7a6a', beard: '#e4ded6', mustache: '#cfc6bc', height: 1.6, pocket: true },
  anne: { cloth: '#8a4f8a', hair: '#4a2d1e', height: 1.6, apron: true },
  genc: { cloth: '#5d7c9d', hair: '#2b2118', height: 1.72, pocket: true },
  isci: { hat: 'kulah', hatColor: '#e0b43a', cloth: '#d9822b', pattern: 'stripes', mustache: true, hair: '#3a2a24', height: 1.7 },
  ciftci: { hat: 'kulah', hatColor: '#c9a15a', cloth: '#6a8f3a', mustache: true, hair: '#555', height: 1.66, apron: true },
  muh: { hat: 'cook', cloth: '#ffffff', hair: '#2b2118', height: 1.7, buttons: '#2d6cab' },
  hakim: { hat: 'sarik', cloth: '#2a2a3a', beard: '#d8d2c8', height: 1.74, trim: '#e0aa3e', body: 'robe' },
  cocuk: { cloth: '#e0a526', hair: '#2b2118', height: 1.0 },
};
const CROWD = [['baba', 0], ['anne', 1], ['emekli', 2], ['isci', 3], ['ciftci', 4], ['muh', 5], ['genc', 6], ['es', 7], ['cocuk', 8], ['hakim', 9]];

// ---------------------------------------------------------------- KAMERA
const SETX = { home: 0, street: 100, sunrise: 200, factory: 300, justice: 400, future: 500, final: 600 };
let B;   // sahne sınırları
function cameraPath() {
  const t = W, b = B;
  const wh = (set, n) => ({ move: 'whip', dur: .32 });
  const keys = [
    { t: 0, pos: [.7, 1.35, 3.6], look: [.65, 1.1, -1.4], fov: 50, creep: .28 },
    { t: b.street - .6, dur: 3.5, pos: [.7, 1.5, 4.8], look: [.65, 1.1, -1.3], fov: 54, creep: .22 },
    // sokak
    { t: b.street + .15, move: 'whip', dur: .32, pos: [99.0, 1.4, 5.0], look: [99.6, 1.3, -1.5], fov: 52, creep: .25, drift: .08 },
    { t: t('Bir', 1) + 6.5, dur: 3.2, pos: [100.4, 1.4, 4.4], look: [100.2, 1.3, -1.5], fov: 48, creep: .25, drift: .08 },
    // gün doğumu
    { t: b.sunrise + .15, move: 'whip', dur: .32, pos: [200, 1.0, 6.0], look: [200, 1.5, -12], fov: 54, creep: .2 },
    { t: b.sunrise + 5, dur: 4.2, pos: [200, 1.1, 4.0], look: [200, 1.6, -4], fov: 46, creep: .24 },
    // fabrika / tarla
    { t: b.factory + .15, move: 'whip', dur: .32, pos: [302.2, 1.5, 5.8], look: [302.6, 1.6, -1.2], fov: 52, creep: .26 },
    { t: t('çiftçisini') - .2, dur: 1.2, pos: [296.9, 1.3, 4.0], look: [296.6, 1.1, -.5], fov: 48, creep: .26 },
    { t: t('Gençlerin') - .3, dur: 1.3, pos: [302.9, 1.6, 5.6], look: [302.9, 2.0, -3.5], fov: 54, creep: .2 },
    { t: t('Kaynakların') - .2, dur: 1.2, pos: [300.2, 2.6, 5.5], look: [301.0, 3.8, -3.4], fov: 48, creep: .26 },
    // adalet
    { t: b.justice + .15, move: 'whip', dur: .32, pos: [400, 1.7, 5.6], look: [400, 2.1, -2], fov: 50, creep: .22 },
    { t: t('Liyakatın') - .2, dur: 1.4, pos: [399.4, 1.6, 4.2], look: [400.0, 1.5, -1.6], fov: 52, creep: .25, drift: .1 },
    // gelecek
    { t: b.future + .15, move: 'whip', dur: .32, pos: [501.6, 1.3, 5.6], look: [501.8, 1.2, -.5], fov: 54, creep: .25 },
    { t: t('Emeklinin') - .2, dur: 1.4, pos: [506.9, 1.2, 4.8], look: [507.4, 1.1, -.2], fov: 52, creep: .26 },
    // final
    { t: b.final + .15, move: 'whip', dur: .32, pos: [600, 1.4, 8.0], look: [600, 1.9, 0], fov: 52, creep: .25 },
    { t: t('Mesele,') - .4, dur: 1.6, pos: [600, 2.0, 8.0], look: [600, 2.6, -2], fov: 52, creep: .12 },
    { t: t('Saadet', 2) - .5, dur: 2.2, pos: [600, 3.0, 8.4], look: [600, 3.6, -3], fov: 52, creep: .18 },
  ];
  const cp = new CamPath(keys, { fps: FPS });
  cp.kick(b.street + .3, .8); cp.kick(b.factory + .3, .8); cp.kick(t('Saadet', 3) - .05, .6);
  return cp;
}

// ---------------------------------------------------------------- SETUP
let cp;
export async function setup(ctx) {
  C = ctx; W = wordTimes(ctx.words);
  DUR = Math.ceil((ctx.words[ctx.words.length - 1].end + 1.1) * FPS) / FPS;
  const { scene } = ctx; scene.background = new THREE.Color('#1a1f3a');
  B = { home: 0, street: W('Bir', 1) - .25, sunrise: W("Türkiye'de") - .25, factory: W('Üretimi') - .25, justice: W('Adaletin') - .25, future: W('Çocukların') - .25, final: W('Bunlar') - .25 };
  buildHome(scene); buildStreet(scene); buildSunrise(scene); buildFactory(scene); buildJustice(scene); buildFuture(scene); buildFinal(scene);
  for (const [k, l] of Object.entries(LOOK)) cast[k] = new Toon(l, scene);
  cast.kid2 = new Toon(LOOK.cocuk, scene); cast.kid3 = new Toon({ ...LOOK.cocuk, cloth: '#c25d7a' }, scene); cast.kid4 = new Toon({ ...LOOK.cocuk, cloth: '#4a8f6f' }, scene);
  cast.crowd = CROWD.map(([k], i) => i < 10 ? new Toon({ ...LOOK[k], height: LOOK[k].height * (.96 + (i % 3) * .03) }, scene) : null).filter(Boolean);
  cast.eng2 = new Toon({ ...LOOK.genc, cloth: '#4a8f6f' }, scene);
  cp = cameraPath();
}

const whereAt = t => t < B.street ? 'home' : t < B.sunrise ? 'street' : t < B.factory ? 'sunrise' : t < B.justice ? 'factory' : t < B.future ? 'justice' : t < B.final ? 'future' : 'final';
const BG = { home: '#273248', street: '#aab6d6', sunrise: '#f0a458', factory: '#9ed1ec', justice: '#35405a', future: '#9fd8f2', final: '#e8a05a' };
const GRADE = { home: [.96, .98, 1.06], street: [1, 1, 1], sunrise: [1.04, 1, .94], factory: [1, 1, 1], justice: [1, 1, 1.02], future: [1.02, 1.02, .98], final: [1.04, 1, .94] };
const MOOD = { home: { sat: .9, lift: [.1, .1, .16] }, street: { sat: 1.0, lift: [.1, .095, .15] }, sunrise: { sat: 1.3, lift: [.1, .09, .16] }, factory: { sat: 1.3, lift: [.095, .09, .15] }, justice: { sat: 1.1, lift: [.105, .1, .16] }, future: { sat: 1.4, lift: [.09, .09, .14] }, final: { sat: 1.3, lift: [.1, .09, .16] } };

// ---------------------------------------------------------------- KARE
export function frame(t, ctx) {
  const { cam, scene, env } = ctx; const T = W;
  const where = whereAt(t);
  cp.apply(cam, t);
  scene.background.set(BG[where]);
  for (const [k, s] of Object.entries(sets)) { s.g.visible = k === where; s.L.visible = k === where; }
  const A = (w, n = 1) => T(w, n) - 2 / FPS;
  const bl = (seed, ...swaps) => blinkAt(t, seed, swaps, FPS);
  const talk = (a, b) => t >= a && t < b ? flap(env, t) : 0;
  const tint = [1, 1, 1];
  for (const c of Object.values(cast)) Array.isArray(c) ? c.forEach(x => x.hide()) : c.hide();
  dyn.map.visible = false; dyn.map7.visible = false; dyn.title.visible = false; dyn.tags.forEach(c => c.visible = false);
  dyn.sun.visible = where === 'sunrise'; dyn.sunHalo.visible = where === 'sunrise'; dyn.sun6.visible = where === 'future';
  dyn.smoke.update(t);
  const say = (c, a, b) => talk(a, b);
  const idle = { armL: [18, 8], armR: [18, 8] };

  if (where === 'home') {
    const wake = ramp(t, A('Her'), A('uyanıyoruz.') + .5);
    dyn.clock.rotation.z = t < A('uyanıyoruz.') ? Math.sin(t * 60) * .12 : 0;
    cast.baba.show(); cast.baba.place(.05, 0, -.75, cam, tint);
    const worry = t > A('faturaları') - .1;
    cast.baba.draw({ expr: worry ? 'worried' : 'neutral', look: .7, lookY: worry ? -.6 : -.1, sweat: worry && t < T('Peki') ? .8 : 0, blink: bl(1, A('faturaları')), armL: [30, 20], armR: [70, 30], tilt: lerpN(8, 0, wake) });
    cast.es.show(); cast.es.place(1.35, 0, -1.0, cam, tint);
    cast.es.draw({ expr: t > A('Peki') ? 'surprised' : 'neutral', look: -.5, blink: bl(2, A('Peki')), armL: [20, 12], armR: [60, 25], propR: 'spoon' });
    cast.baba.castFrom(V(-1.5, 3.6, 2.5)); cast.es.castFrom(V(-1.5, 3.6, 2.5));
  } else if (where === 'street') {
    const X = 100;
    dyn.tags.forEach((c, i) => { const on = t > T('Bir', 1) + .5 + i * .9; c.visible = on; if (on) c.scale.setScalar(c.userData.s * (.4 + .6 * Math.min(1, (t - (T('Bir', 1) + .5 + i * .9)) * 5))); });
    const slots = [['anne', -1.9], ['emekli', -.65], ['genc', .6], ['baba', 1.85]];
    const exprs = { anne: 'worried', emekli: 'worried', genc: 'neutral', baba: 'worried' };
    slots.forEach(([k, dx], i) => {
      cast[k].show(); cast[k].place(X + dx, 0, -1.8, cam, tint);
      cast[k].draw({ expr: exprs[k], look: i < 2 ? .5 : -.4, lookY: .35, blink: bl(10 + i, A('değişmelidir.') - .3), armL: [20, 10], armR: k === 'anne' ? [70, 25] : [18, 8], propR: k === 'anne' ? 'spoon' : undefined, sweat: k === 'baba' && t > A('değişmelidir.') - 1.6 ? .5 : 0 });
      cast[k].castFrom(V(X + 8, 9, 7));
    });
  } else if (where === 'sunrise') {
    const X = 200, rise = ramp(t, B.sunrise, B.sunrise + 4.5);
    dyn.sun.position.y = lerpN(-2.4, 6.2, rise); dyn.sunHalo.position.y = lerpN(-1.4, 6.8, rise);
    const m = ramp(t, A('Ya', 3) - .2, A('Ya', 3) + .8); dyn.map.visible = m > .01; dyn.map.scale.setScalar(.4 + .6 * m); dyn.map.position.set(X, lerpN(.4, 1.8, m), -4);
    cast.baba.show(); cast.baba.place(X - .75, 0, -.8, cam, tint);
    cast.baba.draw({ expr: rise > .5 ? 'smile' : 'neutral', look: .6, lookY: .5, blink: bl(20, A('Ya', 3)), armL: [20, 10], armR: [rise > .5 ? 120 : 20, 20] });
    cast.es.show(); cast.es.place(X + .75, 0, -.8, cam, tint);
    cast.es.draw({ expr: 'smile', look: -.6, lookY: .5, blink: bl(21, A('Ya', 3)), armL: [20, 10], armR: [20, 10] });
    cast.baba.castFrom(V(X + 1, 4, -26)); cast.es.castFrom(V(X + 1, 4, -26));
  } else if (where === 'factory') {
    const X = 300;
    cast.isci.show(); cast.isci.place(X + 1.9, 0, -1.0, cam, tint);
    cast.isci.draw({ expr: t < T('Gençlerin') ? 'proud' : 'smile', look: .4, blink: bl(30, A('çiftçisini')), armL: [20, 10], armR: [70 + Math.sin(t * 6) * 18, 30], propR: 'trowel' });
    cast.ciftci.show(); cast.ciftci.place(X - 3.6, 0, -.6, cam, tint);
    cast.ciftci.draw({ expr: 'smile', look: .5, blink: bl(31, A('çiftçisini')), armL: [20, 10], armR: [14, 8], propR: 'scroll' });
    cast.muh.show(); cast.muh.place(X + 3.7, 0, -1.2, cam, tint);
    cast.muh.draw({ expr: t > A('Gençlerin') ? 'proud' : 'neutral', look: -.5, blink: bl(32, A('Gençlerin')), armL: [20, 10], armR: [40, 40], propR: 'scroll' });
    cast.eng2.show(); cast.eng2.place(X + 2.8, 0, -.4, cam, tint);
    cast.eng2.draw({ expr: 'smile', look: .1, blink: bl(33, A('Gençlerin')), armL: [20, 10], armR: [20, 10] });
    for (const c of ['isci', 'ciftci', 'muh', 'eng2']) cast[c].castFrom(V(X - 8, 14, 8));
    dyn.gears.forEach((g, i) => g.rotation.z = t * (i ? -1.5 : 1));
    const cu = ramp(t, A('Kaynakların'), A('Kaynakların') + 3);
    dyn.coins.forEach((c, i) => { const u = (cu * 1.4 + i * .1) % 1; c.visible = cu > 0; c.position.set(X - 1.4 + i * .3, .6 + u * 3.2, 2.4 - u * 4.8); c.rotation.y = t * 4 + i; });
  } else if (where === 'justice') {
    const X = 400, bal = ramp(t, A('Adaletin') + 1, A('Liyakatın'));
    dyn.beam.rotation.z = Math.sin(t * 2.2) * .18 * (1 - bal) * Math.exp(-(t - B.justice) * .15) + Math.sin(t * 1.3) * .012;
    dyn.pans.forEach(p => p.rotation.z = -dyn.beam.rotation.z);
    cast.hakim.show(); cast.hakim.place(X, 0, -1.6, cam, tint);
    cast.hakim.draw({ expr: 'proud', look: 0, lookY: .2, blink: bl(40, A('Liyakatın')), armL: [20, 10], armR: [90, 25], propR: 'scroll' });
    cast.baba.show(); cast.baba.place(X - 1.7, 0, -1.2, cam, tint);
    cast.baba.draw({ expr: t > A('Liyakatın') ? 'smile' : 'neutral', look: .6, blink: bl(41, A('Liyakatın')), armL: [18, 8], armR: [18, 8] });
    cast.anne.show(); cast.anne.place(X + 1.7, 0, -1.2, cam, tint);
    cast.anne.draw({ expr: t > A('Liyakatın') ? 'smile' : 'neutral', look: -.6, blink: bl(42, A('Liyakatın')), armL: [18, 8], armR: [18, 8] });
    for (const c of ['hakim', 'baba', 'anne']) cast[c].castFrom(V(X - 7, 12, 7));
  } else if (where === 'future') {
    const X = 500;
    dyn.swing.rotation.z = Math.sin(t * 2.6) * .35;
    const kids = [['cocuk', X + .6, .9], ['kid2', X - .6, .8], ['kid3', X + 1.8, 1.1]];
    kids.forEach(([k, x, s], i) => { cast[k].show(); cast[k].place(x, 0, -.2 + (i % 2) * .5, cam, tint, 1); cast[k].draw({ expr: 'laugh', mouth: .5 + .5 * Math.abs(Math.sin(t * 9 + i)), look: .3, bob: Math.abs(Math.sin(t * 7 + i)) * -14, laughMarks: .8, blink: bl(50 + i), armL: [120 + Math.sin(t * 8 + i) * 30, 20], armR: [120 - Math.sin(t * 8 + i) * 30, 20] }); cast[k].castFrom(V(X + 7, 14, -2)); });
    cast.kid4.show(); cast.kid4.place(X + 3, 0, -2.4, cam, tint); cast.kid4.draw({ expr: 'grin', look: .3, blink: bl(54), armL: [20, 10], armR: [20, 10] }); cast.kid4.castFrom(V(X + 7, 14, -2));
    const eP = t > A('Emeklinin') - .1;
    cast.emekli.show(); cast.emekli.place(X + 7.4, .5, -.2, cam, tint, 1, 0); cast.emekli.draw({ expr: eP ? 'smile' : 'neutral', look: -.6, blink: bl(55, A('Emeklinin')), armL: [18, 8], armR: [20, 10], lit: 1 });
    cast.anne.show(); cast.anne.place(X + 8.7, .5, -.2, cam, tint); cast.anne.draw({ expr: 'smile', look: -.4, blink: bl(56), armL: [18, 8], armR: [20, 10] });
    cast.baba.show(); cast.baba.place(X + 6.2, .5, -.2, cam, tint); cast.baba.draw({ expr: 'smile', look: .5, blink: bl(57), armL: [18, 8], armR: [20, 10] });
    for (const c of ['emekli', 'anne', 'baba']) cast[c].castFrom(V(X + 7, 14, -2));
  } else {
    const X = 600, m7 = ramp(t, A('Çünkü'), A('Çünkü') + 1.2); dyn.map7.visible = true; dyn.map7.scale.setScalar(.7 + .3 * m7);
    const tt = ramp(t, A('Saadet', 2) - .3, A('Saadet', 2) + .4); dyn.title.visible = tt > .01; dyn.title.scale.setScalar(.6 + .4 * tt);
    const n = cast.crowd.length;
    cast.crowd.forEach((c, i) => {
      const a = (i / (n - 1) - .5) * 2.0, x = X + a * 1.75 + (i % 2 ? .12 : -.12), z = 2.4 - (i % 2) * 1.1;
      c.show(); c.place(x, 0, z, cam, tint);
      const cheer = t > A('Önce', 4) - .1;
      c.draw({ expr: cheer ? 'laugh' : 'smile', mouth: cheer ? .5 + .5 * Math.abs(Math.sin(t * 8 + i)) : 0, look: -a * .4, lookY: .3, blink: bl(60 + i, A('Önce', 4)), armL: cheer ? [140 + Math.sin(t * 9 + i) * 20, 20] : [18, 8], armR: cheer ? [140 - Math.sin(t * 9 + i) * 20, 20] : [18, 8], bob: cheer ? Math.abs(Math.sin(t * 7 + i)) * -10 : 0 });
      c.castFrom(V(X + 2, 5, -26));
    });
  }
  // ---- lens / grade
  const fo = (p, coc, range) => ({ focus: cam.position.distanceTo(p), coc, range });
  const Xc = SETX[where];
  const look = { ...fo(V(Xc, 1.3, -1), 5, 6), ...MOOD[where], bloom: .8, vignette: .22 };
  look.tint = GRADE[where];
  look.blur = cp.at(t).moving > .15 ? 16 : 0;
  return look;
}
