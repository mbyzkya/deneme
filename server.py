#!/usr/bin/env python3
"""Lathe Lab server: serves the site, takes orders, and powers the admin panel.

Run:  python3 server.py            (http://127.0.0.1:8000, admin at /admin.html)
      python3 server.py --host 0.0.0.0 --port 8000   (reachable from your network)

Admin password: set ADMIN_PASSWORD, or one is generated on first run and saved
to data/admin_password.txt. Orders are stored in data/orders.json and designs
in data/designs/. Only the Python standard library is used.
"""
import argparse, base64, hmac, json, mimetypes, os, re, secrets, sys, threading, time
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs, unquote

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, 'data')
DESIGNS = os.path.join(DATA, 'designs')
ORDERS_FILE = os.path.join(DATA, 'orders.json')
STATIC_EXT = {'.html', '.css', '.js', '.png', '.ico', '.svg'}
MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
        '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml'}
STATUSES = ['new', 'confirmed', 'production', 'shipped', 'delivered', 'cancelled']
MAX_BODY = 90 * 1024 * 1024
LOCK = threading.Lock()
TOKENS = {}          # token -> expiry
HITS = {}            # ip -> [timestamps] for order / login throttling
HEX = re.compile(r'^#[0-9a-fA-F]{6}$')
ORDER_ID = re.compile(r'^LL-\d{4,}$')


def load_orders():
    try:
        with open(ORDERS_FILE, encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return []


def save_orders(orders):
    tmp = ORDERS_FILE + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(orders, f, ensure_ascii=False, indent=1)
    os.replace(tmp, ORDERS_FILE)


def admin_password():
    pw = os.environ.get('ADMIN_PASSWORD')
    if pw:
        return pw
    path = os.path.join(DATA, 'admin_password.txt')
    if os.path.exists(path):
        return open(path, encoding='utf-8').read().strip()
    pw = secrets.token_urlsafe(9)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(pw)
    os.chmod(path, 0o600)
    return pw


def throttle(ip, bucket, limit, window):
    now = time.time()
    key = (ip, bucket)
    HITS[key] = [t for t in HITS.get(key, []) if now - t < window]
    if len(HITS[key]) >= limit:
        return False
    HITS[key].append(now)
    return True


def clean(s, n):
    return str(s or '').strip()[:n]


def to_int(v):
    try:
        return max(0, min(100000, int(v)))
    except (TypeError, ValueError):
        return 0


def decode_image(data_url, kinds=('png', 'jpeg')):
    """Return (bytes, ext) for a base64 PNG/JPEG data URL, checking the real file signature."""
    m = re.match(r'^data:image/(png|jpeg);base64,([A-Za-z0-9+/=\s]+)$', data_url or '')
    if not m or m.group(1) not in kinds:
        raise ValueError('invalid image')
    raw = base64.b64decode(m.group(2), validate=False)
    if m.group(1) == 'png' and not raw.startswith(b'\x89PNG\r\n\x1a\n'):
        raise ValueError('invalid png')
    if m.group(1) == 'jpeg' and not raw.startswith(b'\xff\xd8\xff'):
        raise ValueError('invalid jpeg')
    return raw, 'png' if m.group(1) == 'png' else 'jpg'


def build_order(p, admin=False):
    c = p.get('customer') or {}
    name, phone, address = clean(c.get('name'), 120), clean(c.get('phone'), 40), clean(c.get('address'), 300)
    if not name or (not admin and (not phone or not address)):
        raise ValueError('name, phone and address are required')
    m = p.get('model') or {}
    pm = p.get('printMM') or {}
    try:
        qty = max(1, min(10000, int(p.get('qty') or 1)))
        pw, ph = int(pm.get('w', 200)), int(pm.get('h', 90))
        mid, ml = int(m.get('id', 0)), int(m.get('ml', 0))
    except (TypeError, ValueError):
        raise ValueError('bad numbers')
    if not (10 <= pw <= 1000 and 10 <= ph <= 1000):
        raise ValueError('bad print size')
    colors = {k: v for k, v in (p.get('colors') or {}).items()
              if k in ('rim', 'inner', 'handle', 'body', 'bg') and isinstance(v, str) and HEX.match(v)}
    return {
        'customer': {'name': name, 'phone': phone, 'email': clean(c.get('email'), 120), 'address': address},
        'qty': qty, 'note': clean(p.get('note'), 500),
        'model': {'id': mid, 'name': clean(m.get('name'), 80), 'ml': ml},
        'printMM': {'w': pw, 'h': ph}, 'colors': colors,
        'status': 'new', 'adminNote': '', 'source': 'admin' if admin else 'site',
    }


def create_order(p, admin=False):
    order = build_order(p, admin)
    if admin and p.get('status') in STATUSES:
        order['status'] = p['status']
    files = {}
    for key, field, kinds in (('layout', 'layoutPng', ('png', 'jpeg')), ('preview', 'previewJpg', ('jpeg', 'png'))):
        if p.get(field):
            files[key] = decode_image(p[field], kinds)
        elif key == 'layout' and not admin:
            raise ValueError('design is required')
    assets = []   # original images the customer uploaded, kept at their uploaded quality
    for a in (p.get('assets') or [])[:6]:
        raw, ext = decode_image((a or {}).get('dataUrl'))
        assets.append((raw, ext, clean(a.get('name'), 80) or 'image', to_int(a.get('w')), to_int(a.get('h'))))
    with LOCK:
        orders = load_orders()
        n = max([int(o['id'][3:]) for o in orders] + [0]) + 1
        order['id'] = f'LL-{n:04d}'
        order['createdAt'] = datetime.now(timezone.utc).isoformat(timespec='seconds')
        for key, (raw, ext) in files.items():
            fname = f"{order['id']}-{key}.{ext}"
            with open(os.path.join(DESIGNS, fname), 'wb') as f:
                f.write(raw)
            order[key + 'File'] = fname
        order['assets'] = []
        for i, (raw, ext, nm, w, h) in enumerate(assets, 1):
            fname = f"{order['id']}-asset{i}.{ext}"
            with open(os.path.join(DESIGNS, fname), 'wb') as f:
                f.write(raw)
            order['assets'].append({'file': fname, 'name': nm, 'w': w, 'h': h, 'bytes': len(raw)})
        orders.append(order)
        save_orders(orders)
    return order


class Handler(BaseHTTPRequestHandler):
    server_version = 'LatheLab'

    def log_message(self, fmt, *a):
        sys.stderr.write('%s %s\n' % (self.address_string(), fmt % a))

    # ---- helpers
    def send(self, code, body=b'', ctype='application/json', extra=None):
        if isinstance(body, (dict, list)):
            body = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cache-Control', 'no-store')
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def err(self, code, msg):
        self.send(code, {'error': msg})

    def body_json(self):
        n = int(self.headers.get('Content-Length') or 0)
        if n > MAX_BODY:
            raise ValueError('too large')
        return json.loads(self.rfile.read(n) or b'{}')

    def authed(self, query=None):
        tok = (self.headers.get('Authorization') or '').removeprefix('Bearer ').strip()
        if not tok and query:
            tok = (query.get('t') or [''])[0]
        exp = TOKENS.get(tok)
        if exp and exp > time.time():
            return True
        TOKENS.pop(tok, None)
        return False

    # ---- routing
    def do_GET(self):
        u = urlparse(self.path)
        q = parse_qs(u.query)
        path = unquote(u.path)
        if path == '/api/orders':
            if not self.authed():
                return self.err(401, 'login required')
            with LOCK:
                orders = load_orders()
            return self.send(200, list(reversed(orders)))
        m = re.match(r'^/api/orders/(LL-\d+)$', path)
        if m:
            if not self.authed():
                return self.err(401, 'login required')
            with LOCK:
                o = next((x for x in load_orders() if x['id'] == m.group(1)), None)
            return self.send(200, o) if o else self.err(404, 'not found')
        m = re.match(r'^/files/(LL-\d+-(?:layout|preview|asset\d)\.(?:png|jpg))$', path)
        if m:
            if not self.authed(q):
                return self.err(401, 'login required')
            fp = os.path.join(DESIGNS, m.group(1))
            if not os.path.isfile(fp):
                return self.err(404, 'not found')
            extra = {'Content-Disposition': f'attachment; filename="{m.group(1)}"'} if q.get('dl') else None
            with open(fp, 'rb') as f:
                return self.send(200, f.read(), mimetypes.guess_type(fp)[0] or 'application/octet-stream', extra)
        return self.static(path)

    def static(self, path):
        if path == '/':
            path = '/index.html'
        fp = os.path.realpath(os.path.join(ROOT, path.lstrip('/')))
        rel = os.path.relpath(fp, ROOT)
        top = rel.split(os.sep)[0]
        ok = (fp.startswith(ROOT + os.sep) and os.path.isfile(fp) and not rel.startswith('.')
              and top != 'data' and os.path.splitext(fp)[1].lower() in STATIC_EXT and not any(p.startswith('.') for p in rel.split(os.sep)))
        if not ok:
            return self.err(404, 'not found')
        ext = os.path.splitext(fp)[1].lower()
        # Fixed types: on some Windows PCs the registry maps .js to text/plain, which makes browsers refuse ES modules.
        ctype = MIME.get(ext) or mimetypes.guess_type(fp)[0] or 'application/octet-stream'
        with open(fp, 'rb') as f:
            self.send(200, f.read(), ctype)

    def do_POST(self):
        u = urlparse(self.path)
        ip = self.client_address[0]
        try:
            if u.path == '/api/login':
                if not throttle(ip, 'login', 8, 300):
                    return self.err(429, 'too many attempts')
                pw = str(self.body_json().get('password', ''))
                if not hmac.compare_digest(pw.encode(), PASSWORD.encode()):
                    return self.err(401, 'wrong password')
                tok = secrets.token_urlsafe(24)
                TOKENS[tok] = time.time() + 12 * 3600
                return self.send(200, {'token': tok})
            if u.path == '/api/orders':
                if not throttle(ip, 'order', 20, 3600):
                    return self.err(429, 'too many orders, try later')
                o = create_order(self.body_json())
                return self.send(201, {'id': o['id']})
            if u.path == '/api/admin/orders':
                if not self.authed():
                    return self.err(401, 'login required')
                o = create_order(self.body_json(), admin=True)
                return self.send(201, o)
        except (ValueError, json.JSONDecodeError) as e:
            return self.err(400, str(e))
        self.err(404, 'not found')

    def do_PATCH(self):
        m = re.match(r'^/api/orders/(LL-\d+)$', urlparse(self.path).path)
        if not m:
            return self.err(404, 'not found')
        if not self.authed():
            return self.err(401, 'login required')
        try:
            p = self.body_json()
        except (ValueError, json.JSONDecodeError) as e:
            return self.err(400, str(e))
        with LOCK:
            orders = load_orders()
            o = next((x for x in orders if x['id'] == m.group(1)), None)
            if not o:
                return self.err(404, 'not found')
            if 'status' in p:
                if p['status'] not in STATUSES:
                    return self.err(400, 'bad status')
                o['status'] = p['status']
            if 'adminNote' in p:
                o['adminNote'] = clean(p['adminNote'], 1000)
            save_orders(orders)
        self.send(200, o)

    def do_DELETE(self):
        m = re.match(r'^/api/orders/(LL-\d+)$', urlparse(self.path).path)
        if not m:
            return self.err(404, 'not found')
        if not self.authed():
            return self.err(401, 'login required')
        with LOCK:
            orders = load_orders()
            keep = [x for x in orders if x['id'] != m.group(1)]
            if len(keep) == len(orders):
                return self.err(404, 'not found')
            for fn in os.listdir(DESIGNS):
                if fn.startswith(m.group(1) + '-'):
                    os.remove(os.path.join(DESIGNS, fn))
            save_orders(keep)
        self.send(200, {'ok': True})


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--host', default='127.0.0.1')
    ap.add_argument('--port', type=int, default=8000)
    a = ap.parse_args()
    os.makedirs(DESIGNS, exist_ok=True)
    PASSWORD = admin_password()
    print(f'Lathe Lab: http://{a.host}:{a.port}/   admin: http://{a.host}:{a.port}/admin.html')
    print(f'Admin password: {PASSWORD}   (set ADMIN_PASSWORD to change it)')
    ThreadingHTTPServer((a.host, a.port), Handler).serve_forever()
