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
# What we keep, why and for how long (veltita.com/privacy).
cp privacy.html dist/
# The setup guide a store gets by link (veltita.com/setup#...).
cp setup.html dist/
mkdir -p dist/site && cp site/* dist/site/
# The 30-second film page (plays the story for a screen recording).
cp film.html dist/
# Its product photos (AI-generated studio shots of the made-up items).
[ -d demo_img ] && mkdir -p dist/demo_img && cp demo_img/*.jpg dist/demo_img/
# The look studio: AI-made worn photos of a few demo outfits.
[ -d demo_looks ] && mkdir -p dist/demo_looks && cp demo_looks/*.jpg dist/demo_looks/
# Sample photos for the demo's "add a new arrival" (AI-made, not in the catalog).
[ -d demo_new ] && mkdir -p dist/demo_new && cp demo_new/*.jpg dist/demo_new/
# Add new browser entry points and modules here explicitly.
while IFS= read -r f; do
  cp "$f" dist/
done <<'PUBLIC_FILES'
ai.js
app.js
colors.js
demo_features.js
demo_names.js
engine.js
engine_shop.js
errors.js
eval_data.js
feedback.js
i18n.js
icons.js
install.js
landmarks.js
outfit.js
outfit_catalog.js
outfit_i18n.js
outfit_text_ar.js
outfit_text_az.js
outfit_text_catalog.js
outfit_text_de.js
outfit_text_es.js
outfit_text_fr.js
outfit_text_hi.js
outfit_text_ja.js
outfit_text_keys.js
outfit_text_ko.js
outfit_text_more.js
outfit_text_pl.js
outfit_text_ru.js
outfit_text_zh.js
outfit_variants.js
pixel.js
plans.js
profile.js
render_city.js
render_header.js
render_lang_menu.js
render_onboarding.js
render_profile.js
render_today.js
render_wardrobe.js
render_week.js
sheet_swipe.js
signals.js
sky.js
sound.js
styles.css
sw.js
taste.js
visuals.js
wardrobe.js
wardrobe_gaps.js
weather.js
widget.js
worn.js
PUBLIC_FILES
# Images and files the page itself uses: link preview, icons and the install manifest.
for f in og-image.jpg apple-touch-icon.png favicon.png icon-192.png icon-512.png manifest.webmanifest; do
  [ -f "$f" ] && cp "$f" dist/
done
cp cloudflare/_headers dist/_headers
# A file that a published page or module asks for but that isn't in the list above would work on the
# laptop and be missing on the live site: stop here instead.
missing=$(grep -hoE "[\"'\`](\./|/)?[A-Za-z0-9_-]+\.(js|css)[?\"'\`]" dist/*.js dist/*.html \
  | sed -E 's/^.//; s/^\.?\///; s/.$//' | sort -u | while read -r f; do [ -f "dist/$f" ] || echo "$f"; done)
if [ -n "$missing" ]; then
  echo "Not in the list of public files, but used:" $missing >&2
  exit 1
fi
echo "Published files:" && ls dist
