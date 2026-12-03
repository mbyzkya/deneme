#!/bin/bash
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 was not found. Opening the site in offline mode instead."
  open index.html
  exit 0
fi
(sleep 1.5; open http://127.0.0.1:8000/) &
python3 server.py
