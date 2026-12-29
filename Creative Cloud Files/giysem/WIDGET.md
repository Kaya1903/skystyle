# Veltita store widget: install guide

One script tag adds a "Complete the look" block to every product page of a Shopify
store. The store's site stays exactly as it is. The block sits under the add to cart
button, takes the theme's fonts and colours, and builds looks for the weather of the coming weeks
from pieces that are in stock.

## Install (about two minutes)

1. In Shopify admin open **Online Store > Themes > ... > Edit code**.
2. Open `layout/theme.liquid`.
3. Paste this just before `</body>`, with the shop's own city:

```html
<script src="https://skystyle.pages.dev/widget.js"
        data-city="Eindhoven" data-lat="51.44" data-lon="5.48" defer></script>
```

4. Save and open any product page.

Nothing else is needed: no app install, no product feed, no tagging. The widget reads
the shop's public catalog and labels it by itself.

## Options

Set them as `data-` attributes on the tag, or before the tag as
`window.SkyStyleConfig = { ... }`.

| Option | What it does |
| --- | --- |
| `city`, `lat`, `lon` | Where the weather comes from (the shop's city). |
| `fit` | `women`, `men` or `unisex`. Default: read from product tags. |
| `lang` | Text language (en, nl, de, fr, es, it, pl, tr). Default: the page's language. |
| `mount` | A CSS selector to place the block somewhere else. |
| `exclude` | Product handles to keep out of looks, comma separated (gift cards, samples). |
| `taste` | `off` to never learn from what a shopper looks at. |
| `occasion` | Bias the looks toward an occasion (for example `work`). |
| `shop` | The shop's Veltita id. Turns on "See it on a model" (counted against the monthly quota) and lets us close the shop from our side. Always set it. |
| `notes` | `1` turns on the stylist's note (paid per note, off by default). |

To place the block by hand inside a theme section, add an empty
`<div data-skystyle></div>` where it should go.

## What the shopper sees

* Up to four looks built around the product on the page, with "Another idea" to cycle.
* Each piece with its photo, brand, price and an Add button (sizes open inline).
* Each look has its own character: everyday, dressed up, with colour, easy on the budget. A look only
  gets the name when its pieces live up to it (the budget one is at least 15% cheaper than the looks before it).
* It learns what a shopper likes: after three products it knows the colours, the style (dressed up or
  easy) and the price level they look at, and makes the first look from the pieces closest to that. What goes
  into the cart counts more. It stays in the shopper's own browser for up to 60 days, is never sent anywhere, and
  is only kept while the shop's own cookie choice (Shopify's Customer Privacy API) allows preferences.
  Take that away and it is deleted. No answer, nothing is kept.
* A short reason when the shop's own product data backs it ("The shoes are water-resistant, ready
  for rainy days", "€ 60 less than the first look"). No data, no reason.
* Quick: everything is asked for while the page loads, behind the shop's own files. The first look
  shows at once and the other three follow. On later pages it opens from a copy in the browser; when
  that is over 20 minutes old, stock and prices are read again and corrected on the page.
* "Add the look to cart" adds every piece, plus the product on the page, in one go.
* When a piece sells out it simply leaves the next look. Nothing to update.
* Looks stay short: four or five pieces, one accessory.
* "Choose your size once": a shopper picks their sizes once, and from then on looks use pieces in stock
  in those sizes, already selected. The sizes stay in the shopper's own browser and are never sent anywhere.
* The whole stock takes part, up to 3,000 products, a different part of it on every page.
* With `notes`: a one or two sentence note from the AI stylist on its favourite look, and a
  "See it on a model" button that dresses a model in the look from the shop's own product photos.
  Every photo is first compared with the shop's product photos, and one that doesn't match isn't shown. Each look's photo is made once (40 to 90 seconds) and then opens at once for every shopper.

## Setting up a paid shop

On the stats page, add the shop with its id, plan and site address (for example `shop.com`).
The stylist note and model photos only work from that address, and stop for the month when
the plan's quota is used up (the looks keep working without them).

## The shop owner's panel

On the stats page, "Mağaza paneli linki yap" makes a private link to `panel.html` for a shop
that has a site address. The owner sees how many looks were seen, how many led to an add, how many
pieces and what value went into the cart, the most added products and this month's plan usage
(English, Dutch or Turkish, by browser language or `?lang=nl` before the `#`).

* The link is shown once. Making a new one turns the old one off.
* Counts need the `shop` id on the tag and only come from the shop's own site.
* Totals only: no cookie, no visitor id, no IP address is stored. For an order only the day, the pieces and the amount.
* A look counts as seen when half of its list has been on screen for a second. The value is
  what went into the cart (without the product on the page). Paid orders have their own part, see below.
* Past 200 records a day a shop's counts are sampled one in ten and scaled up.

## Counting real orders

The theme's scripts don't run at the Shopify checkout, so orders need one more piece of code, once:

1. In Shopify admin open **Settings > Customer events > Add custom pixel** and name it Veltita.
2. Under customer privacy choose **Required** with only **Analytics** ticked (Shopify ticks Marketing too: untick it),
   and under data sale **Data collected does not qualify as data sale**.
3. Replace the code with all of [pixel.js](pixel.js) (also at `https://skystyle.pages.dev/pixel.js`),
   save, and press **Connect**.

While a shopper allows analytics, the widget notes in their own browser which pieces a look put in the
cart (30 days at most). When an order is finished the code compares the two and sends the pieces that
came from a look, what was paid for them and the currency. No name, e-mail, address, order number or visitor id.

* The tag needs the `shop` id, and the shop its site address on the stats page.
* A size changed in the cart still counts. A piece bought twice counts as often as a look added it.
* Discounts are taken off, shipping isn't in the amount. Returns and cancelled orders are not taken off.
* Shoppers who don't allow analytics are not counted, so the real number can be higher.

## Events for analytics

The widget fires `skystyle:shown` (looks shown) and `skystyle:added` (variants added)
and `skystyle:model` (a model photo made) on `window`, so the shop's analytics can count them.

## Tested on

* A custom Shopify theme (boutique with about 460 products).
* Dawn and themes built on it (the cart count in the header updates after adding).
