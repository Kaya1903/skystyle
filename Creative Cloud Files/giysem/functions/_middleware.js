// Cloudflare Pages: optional password for the whole site (same as SITE_PASSWORD
// in server.py). Leave SITE_PASSWORD unset to keep the site open. Also: what veltita.com shows.

function sameText(a, b) {
  // Compare in constant time so the password can't be guessed from response timing.
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

function passwordFrom(request) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Basic ')) return null;
  try {
    const bytes = Uint8Array.from(atob(auth.slice(6)), c => c.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    return decoded.slice(decoded.indexOf(':') + 1);
  } catch {
    return null;
  }
}

// The pages with buttons of ours (the shop page, the owner's page, a shop's panel) can't be shown inside
// another site, where a visitor could be made to press one unseen. Only for these pages: shops load the
// widget and the API from here, and those stay open to every site.
function shut(asset, httpsOnly) {
  const response = new Response(asset.body, asset), h = response.headers;
  h.append('Content-Security-Policy', "base-uri 'none'; object-src 'none'; frame-ancestors 'self'");
  h.set('X-Frame-Options', 'SAMEORIGIN');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  // Short first rollout, without subdomains or preload.
  if (httpsOnly) h.set('Strict-Transport-Security', 'max-age=300');
  return response;
}

// What veltita.com says for an address it doesn't have: Pages would answer with the weather app.
const OURS = /^\/(veltita|panel|stats|demo|film|privacy|setup)(\.html)?\/?$/;
const LOST = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · Veltita</title><link rel="icon" href="/site/icon.svg" type="image/svg+xml">
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:18px;padding:24px;background:#ff7ac6;color:#111;font:18px/1.45 -apple-system,"Segoe UI",Helvetica,Arial,sans-serif}h1{margin:0;font-size:clamp(34px,8vw,72px);line-height:1;letter-spacing:-.02em}p{margin:0}a{justify-self:start;background:#111;color:#fff;padding:14px 20px;border-radius:6px;text-decoration:none;font-weight:600}a:focus-visible{outline:3px solid #fff;outline-offset:3px}</style>
<h1>This page isn’t here.</h1><p>The address may have a typo in it.</p><a href="/">Go to Veltita</a></html>`;

export async function onRequest({ request, env, next }) {
  const password = env.SITE_PASSWORD;
  if (password) {
    const given = passwordFrom(request);
    if (given === null || !sameText(given, password)) {
      return new Response('Password required.', {
        status: 401,
        headers: { 'WWW-Authenticate': 'Basic realm="SkyStyle"', 'Content-Type': 'text/plain' },
      });
    }
  }
  // veltita.com is the page for shops; the weather app stays on its own address.
  const url = new URL(request.url);
  if (url.hostname === 'www.veltita.com') return Response.redirect(`https://veltita.com${url.pathname}${url.search}`, 301);
  if (url.hostname === 'veltita.com') {
    if (url.pathname === '/') return shut(await env.ASSETS.fetch(new Request(new URL('/veltita', url), request)), true);
    if (url.pathname === '/sw.js') return new Response('', { status: 404 }); // the app's offline copy must never sit in front of this page
    if (!OURS.test(url.pathname) && !url.pathname.startsWith('/api/')) {
      const r = await next();
      return r.status === 200 && /text\/html/.test(r.headers.get('Content-Type') || '') ? new Response(LOST, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }) : r;
    }
  }
  if (/^\/(stats|panel|veltita)(\.html)?\/?$/.test(url.pathname)) return shut(await next(), url.hostname === 'veltita.com');
  return next();
}
