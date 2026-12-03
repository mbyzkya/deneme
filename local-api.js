/* Offline mode. When server.py is not running (for example the page was opened by double-clicking the file),
   orders and the admin panel work from this browser's storage instead. With server.py running, the real server is used. */
(function () {
  'use strict';
  var KEY = 'll-local-v1', PASSWORD = '1234', TOKEN = 'local-token';
  var realFetch = window.fetch.bind(window);
  var mem = null, db = null, bannerShown = false;

  function read() {
    try { var s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) {}
    return mem;
  }
  function write(d) { mem = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { window.llStorageFull = true; } }
  function load() { if (!db) db = read() || { orders: [], files: {} }; return db; }
  function save() { write(db); }

  var json = function (d, status) { return new Response(JSON.stringify(d), { status: status || 200, headers: { 'Content-Type': 'application/json' } }); };
  var bad = function (m, s) { return json({ error: m }, s || 400); };
  var STAT = ['new', 'confirmed', 'production', 'shipped', 'delivered', 'cancelled'];
  var authed = function (h) { return new Headers(h || {}).get('Authorization') === 'Bearer ' + TOKEN; };
  var nextId = function () {
    var n = 0; load().orders.forEach(function (o) { n = Math.max(n, +o.id.slice(3)); });
    return 'LL-' + String(n + 1).padStart(4, '0');
  };

  function make(p, admin) {
    load();
    var c = p.customer || {};
    if (!String(c.name || '').trim() || (!admin && (!c.phone || !c.address))) throw new Error('name, phone and address are required');
    var id = nextId();
    var o = {
      id: id, createdAt: new Date().toISOString(), status: admin && STAT.indexOf(p.status) >= 0 ? p.status : 'new', adminNote: '', source: admin ? 'admin' : 'site',
      customer: { name: String(c.name).slice(0, 120), phone: String(c.phone || '').slice(0, 40), email: String(c.email || '').slice(0, 120), address: String(c.address || '').slice(0, 300) },
      qty: Math.max(1, Math.min(10000, parseInt(p.qty) || 1)), note: String(p.note || '').slice(0, 500),
      model: { id: +p.model.id, name: String(p.model.name).slice(0, 80), ml: +p.model.ml },
      printMM: { w: +p.printMM.w || 200, h: +p.printMM.h || 90 }, colors: p.colors || {}
    };
    if (p.layoutPng) { o.layoutFile = id + '-layout'; db.files[o.layoutFile] = p.layoutPng; }
    if (p.previewJpg) { o.previewFile = id + '-preview'; db.files[o.previewFile] = p.previewJpg; }
    o.assets = (p.assets || []).slice(0, 6).map(function (a, i) {
      var file = id + '-asset' + (i + 1); db.files[file] = a.dataUrl;
      return { file: file, name: String(a.name || 'image').slice(0, 80), w: +a.w || 0, h: +a.h || 0, bytes: Math.round(String(a.dataUrl).length * 0.75) };
    });
    db.orders.push(o); save();
    return o;
  }

  window.llFileUrl = function (name) { return db && db.files[name] ? db.files[name] : ''; };

  function banner() {
    if (bannerShown) return; bannerShown = true;
    addEventListener('DOMContentLoaded', function () {});
    var b = document.createElement('div');
    b.style.cssText = 'position:fixed;left:50%;bottom:10px;transform:translateX(-50%);background:#7c5cff;color:#fff;padding:6px 14px;border-radius:999px;font:12px system-ui;z-index:99;box-shadow:0 4px 20px #0008;pointer-events:none;max-width:92vw;text-align:center';
    b.textContent = 'Offline mode: orders are saved in this browser only. Start server.py to save them on disk.';
    (document.body || document.documentElement).appendChild(b);
  }

  function local(path, m, opts) {
    banner();
    var body = {}; try { body = opts.body ? JSON.parse(opts.body) : {}; } catch (e) {}
    try {
      load();
      if (path === '/api/login') return body.password === PASSWORD ? json({ token: TOKEN }) : bad('wrong password', 401);
      if (path === '/api/orders' && m === 'POST') return json({ id: make(body, false).id }, 201);
      if (!authed(opts.headers)) return bad('login required', 401);
      if (path === '/api/admin/orders' && m === 'POST') return json(make(body, true), 201);
      if (path === '/api/orders' && m === 'GET') return json(db.orders.slice().reverse());
      var hit = path.match(/^\/api\/orders\/(LL-\d+)$/);
      if (hit) {
        var o = db.orders.filter(function (x) { return x.id === hit[1]; })[0];
        if (!o) return bad('not found', 404);
        if (m === 'GET') return json(o);
        if (m === 'PATCH') {
          if ('status' in body) { if (STAT.indexOf(body.status) < 0) return bad('bad status'); o.status = body.status; }
          if ('adminNote' in body) o.adminNote = String(body.adminNote).slice(0, 1000);
          save(); return json(o);
        }
        if (m === 'DELETE') {
          db.orders = db.orders.filter(function (x) { return x !== o; });
          delete db.files[o.layoutFile]; delete db.files[o.previewFile];
          (o.assets || []).forEach(function (a) { delete db.files[a.file]; });
          save(); return json({ ok: true });
        }
      }
      return bad('not found', 404);
    } catch (e) { return bad(e.message); }
  }

  window.fetch = function (url, opts) {
    opts = opts || {};
    var path = String(url).split('?')[0], m = (opts.method || 'GET').toUpperCase();
    if (path.indexOf('/api/') !== 0) return realFetch(url, opts);
    if (location.protocol === 'file:') return Promise.resolve(local(path, m, opts));
    return realFetch(url, opts).then(function (r) {
      // the real server always answers with JSON; anything else (404 page of a plain file server) means no server
      var t = r.headers.get('Content-Type') || '';
      return t.indexOf('application/json') >= 0 ? r : local(path, m, opts);
    }, function () { return local(path, m, opts); });
  };
})();
