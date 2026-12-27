// SkyStyle order code: counts the orders that hold a piece from a look.
//
// It is pasted once in the Shopify admin: Settings > Customer events > Add custom pixel
// (see WIDGET.md), with the permission set to "Required" and "Analytics" ticked. Shopify
// then only runs it for shoppers who allow that.
//
// While a shopper allows analytics, the widget notes in their own browser which pieces a
// look put in the cart. When an order is finished this code compares the order with that
// note. What it sends: the shop's id, the pieces that came from a look, what was paid for
// them and the currency. No name, e-mail, address, order number or visitor id.
analytics.subscribe('checkout_completed', async event => {
  const KEY = 'skystyle:added', DAYS = 30;
  try {
    const kept = JSON.parse((await browser.localStorage.getItem(KEY)) || 'null');
    if (!kept || !kept.shop || !kept.items) return;
    const checkout = event.data.checkout;
    const fresh = Object.entries(kept.items).filter(([, x]) => x && x.n > 0 && Date.now() - x.t < DAYS * 864e5);
    const left = Object.fromEntries(fresh.map(([handle, x]) => [handle, { ...x }]));
    const bought = {};
    let value = 0;
    for (const line of checkout.lineItems || []) {
      if (!line || !line.variant || !(line.quantity > 0)) continue;
      // By the product's address, so a size changed in the cart still counts; else by the variant.
      const m = /\/products\/([^/?#]+)/.exec((line.variant.product && line.variant.product.url) || '');
      const id = String(line.variant.id || '').split('/').pop();
      const byUrl = m && decodeURIComponent(m[1]);
      const handle = byUrl && Object.hasOwn(left, byUrl) ? byUrl : Object.keys(left).find(h => (left[h].v || []).map(String).includes(id));
      if (!handle || !left[handle].n) continue;
      const n = Math.min(line.quantity, left[handle].n);
      // What was paid for the line. A code over the whole order may only stand in the
      // line's share of the discounts, so the lower of the two is the real one.
      const full = Number(line.variant.price && line.variant.price.amount) * line.quantity;
      const off = (line.discountAllocations || []).reduce((s, d) => s + (Number(d && d.amount && d.amount.amount) || 0), 0);
      const paid = [line.finalLinePrice ? Number(line.finalLinePrice.amount) : NaN, full - off].filter(Number.isFinite);
      if (!paid.length) continue;
      value += (Math.max(0, Math.min(...paid)) / line.quantity) * n;
      left[handle].n -= n;
      bought[handle] = (bought[handle] || 0) + n;
    }
    const items = Object.entries(bought).slice(0, 30);
    if (!items.length) return;
    fetch('https://skystyle.pages.dev/api/widget-event', {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ shop: kept.shop, events: [{ t: 'order', cur: checkout.currencyCode, items, value: Math.round(value * 100) / 100 }] }),
    }).catch(() => {});
    // What was bought is settled: the next order doesn't count it again.
    const rest = Object.fromEntries(Object.entries(left).filter(([, x]) => x.n > 0));
    if (Object.keys(rest).length) await browser.localStorage.setItem(KEY, JSON.stringify({ ...kept, items: rest }));
    else await browser.localStorage.removeItem(KEY);
  } catch { /* counting never gets in the way of an order */ }
});
