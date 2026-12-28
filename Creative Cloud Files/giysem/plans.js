// Store packages: what each plan includes per calendar month. The server enforces
// these (functions/api/[[path]].js): when a store's monthly quota is used up, no more
// paid calls go out for it until the next month or a bigger plan.
//
// photos: new model photos (OpenAI image edit, high quality). A photo is made once
//         per unique look and kept, so repeat views are free.
// ai:     Claude calls that aren't served from the saved answers (photo reading,
//         typed wishes, stylist notes).
//
// Prices and quotas come from the cost model in metinler/fiyatlandirma.md: even if a
// store uses every photo and AI call in its quota, each AI call at its ceiling (4,000 output
// tokens, retries counted), at least about 55% of the price is left after costs (VAT on our
// API credit and payment fees included).
export const PLANS = {
  demo: { name: 'Demo', photos: 150, ai: 300, price: null },
  boutique: { name: 'Boutique', photos: 250, ai: 420, price: '129 EUR' },
  growing: { name: 'Growing', photos: 700, ai: 810, price: '299 EUR' },
  traffic: { name: 'High traffic', photos: 1700, ai: 1500, price: '649 EUR' },
};

// Real cost of one 832x1248 high-quality photo of a look of five pieces, with the portrait of
// the shop's own model: measured 0.107 dollars on 2026-12-28 (before VAT), without the check.
export const PHOTO_COST_USD = 0.107;
