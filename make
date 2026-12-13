#!/bin/sh
# Build the wiki into site/.
#   ./make          release notes from GitHub, then zensical build
#   ./make serve    same, then a live preview on http://127.0.0.1:8000
set -e
cd "$(dirname "$0")"

# Use the repo's venv; create it and install requirements.txt when
# zensical is missing or requirements.txt changed since the last install.
if [ ! -x venv/bin/python ]; then
  python3 -m venv venv
fi
if [ ! -x venv/bin/zensical ] || [ requirements.txt -nt venv/.requirements-installed ]; then
  venv/bin/pip install -q --upgrade pip
  venv/bin/pip install -q -r requirements.txt
  touch venv/.requirements-installed
fi

venv/bin/python scripts/build_releases.py

if [ "$1" = "serve" ]; then
  exec venv/bin/zensical serve
fi
venv/bin/zensical build
