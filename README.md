# Lathe Lab

3D mockup studio for mugs, cups and cans (Three.js) with an order system and admin panel.

## Run

Easiest: double-click `start.bat` (Windows) or `start.command` (Mac). Without Python, the site opens in offline mode
(orders and the admin panel then work inside this browser only; admin password in offline mode: `1234`).

Or from a terminal:

```
python3 server.py
```

Open http://127.0.0.1:8000/ (shop) and http://127.0.0.1:8000/admin.html (admin).
Use `python3 server.py --host 0.0.0.0 --port 8000` to reach it from other devices on your network.

Admin password: set `ADMIN_PASSWORD`, or one is generated on first run and saved in `data/admin_password.txt`
(also printed in the terminal). Orders are stored in `data/orders.json`, designs in `data/designs/`.
Back up the `data/` folder to keep your orders.

## Features

- 13 parametric models, color controls, animation and angles, PNG snapshot, WEBM video, share link, 4 languages.
- Mugs and cups print on a 200 x 90 mm area (smaller models are reduced automatically); cans print around the body.
- "Place order" sends name, phone, address, quantity, the 3D preview and a print file (12 px/mm, 2400 x 1080 px for 200 x 90 mm).
- Admin: order list with design thumbnails, search and status filters; order detail with the print file (full-size viewer, 12 px/mm),
  the 3D preview and every image the customer uploaded at its original quality (download included); status and internal note,
  create orders by hand (with an uploaded design), delete orders.

Only the Python standard library is used. Do not expose the server to the internet without HTTPS in front of it.

The site is loaded from `app.bundle.js` (built from `app.js` + Three.js). After editing `app.js`, rebuild with:
`npx esbuild app.js --bundle --minify --format=iife --alias:three=./vendor/three.module.min.js --outfile=app.bundle.js`
