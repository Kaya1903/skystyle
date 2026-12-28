#!/bin/sh
# Cloudflare Pages build: publish only the app's own front-end files
# (index.html, the top-level .css/.js files and a few images), like server.py does.
# Everything else (server.py, marketing/, this folder, dotfiles) stays private.
set -e
cd "$(dirname "$0")/.."
rm -rf dist
mkdir dist
cp index.html dist/
# The private stats page (it shows nothing without the STATS_KEY secret).
cp stats.html dist/
# The shop owner's panel (empty without the private link's key).
cp panel.html dist/
# The outfit review page (engine output from the sample boutique catalogs, no AI, nothing sent).
cp review.html dist/
# The boutique demo page (sample store, outfits from the engine).
cp demo.html dist/
# The page for shops (veltita.com) with its film, catalogue and pictures.
cp veltita.html dist/
mkdir -p dist/site && cp site/* dist/site/
# The 30-second film page (plays the story for a screen recording).
cp film.html dist/
# Its product photos (AI-generated studio shots of the made-up items).
[ -d demo_img ] && mkdir -p dist/demo_img && cp demo_img/*.jpg dist/demo_img/
# The look studio: AI-made worn photos of a few demo outfits.
[ -d demo_looks ] && mkdir -p dist/demo_looks && cp demo_looks/*.jpg dist/demo_looks/
# Sample photos for the demo's "add a new arrival" (AI-made, not in the catalog).
[ -d demo_new ] && mkdir -p dist/demo_new && cp demo_new/*.jpg dist/demo_new/
for f in *.css *.js; do
  case "$f" in
    *[!A-Za-z0-9_.-]*) continue ;;  # same naming rule as server.py's allowlist
  esac
  cp "$f" dist/
done
# Images and files the page itself uses: link preview, icons and the install manifest.
for f in og-image.jpg apple-touch-icon.png favicon.png icon-192.png icon-512.png manifest.webmanifest; do
  [ -f "$f" ] && cp "$f" dist/
done
cp cloudflare/_headers dist/_headers
echo "Published files:" && ls dist
