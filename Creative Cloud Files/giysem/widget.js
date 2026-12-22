// SkyStyle store widget: one script tag on a Shopify store.
//
//   <script src="https://skystyle.pages.dev/widget.js" data-city="Eindhoven"
//           data-lat="51.44" data-lon="5.48" defer></script>
//
// On a product page it adds a "Complete the look" block under the add to cart
// form. The store's own site stays as it is: the block takes the page's fonts,
// text colour and button colour, and lives in a shadow root so neither side's
// CSS leaks into the other.
//
// Everything runs in the shopper's browser and costs nothing per view:
//   1. the store's public catalog (/products.json) is read and labelled with
//      simple word rules (slot, kind, colour, warmth, formality, pattern),
//   2. the next two weeks' weather for the store's city comes from Open-Meteo,
//   3. the SkyStyle engine (engine.js, same as the app) builds looks around the
//      product on the page, from pieces that are in stock right now.
// Sold-out pieces never reach the engine, so they leave the look by themselves.
//
// Options come from data- attributes on the script tag, or from
// window.SkyStyleConfig = { city, lat, lon, fit, lang, mount, exclude, weather, engine }.
//   fit: women | men | unisex (default: read from the product tags, else unisex)
//   mount: a CSS selector to put the block in (default: after the add to cart form)
//   exclude: product handles to keep out of looks (gift cards, samples ...)
//   weather: { feelsLike, wind, rain, sky } to pin the weather (previews, tests)
//   engine: the URL of engine.js, for stores that host it themselves
(function () {
  'use strict';
  if (window.__skystyleWidget) return;
  window.__skystyleWidget = true;

  const script = document.currentScript;
  const data = (script && script.dataset) || {};
  const cfg = Object.assign({}, data, window.SkyStyleConfig || {});
  const BASE = cfg.base || (script && script.src ? new URL('.', script.src).href : 'https://skystyle.pages.dev/');
  const CATALOG_TTL = 20 * 60 * 1000;
  const WEATHER_TTL = 6 * 60 * 60 * 1000;
  const MAX_PAGES = 3;
  const ORDER = ['top', 'mid', 'outer', 'bottom', 'shoes', 'accessory'];

  // ---------- small helpers ----------
  const store = {
    get(k) { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : null; } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full or blocked: fine */ } },
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const strip = html => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
  const shopRoot = () => (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';

  // ---------- copy ----------
  const COPY = {
    en: { title: 'Complete the look', another: 'Another idea', whole: n => `Whole look, ${n} pieces`, addAll: 'Add the look to cart', add: 'Add', size: 'Size', pick: 'Pick a size for each piece', added: 'Added to your cart', view: 'View cart', today: 'Styled for the weeks ahead', by: 'Looks by SkyStyle', error: 'Could not add it, please try again', model: 'See it on a model', modelWait: 'Dressing the model, about {s} seconds', modelNote: 'Made with AI from the shop’s own product photos. Small details can differ.', modelFail: 'Couldn’t make it right now, try again in a bit', stylist: 'Stylist’s note' },
    nl: { title: 'Maak de look compleet', another: 'Ander idee', whole: n => `Hele look, ${n} items`, addAll: 'Voeg de look toe', add: 'Voeg toe', size: 'Maat', pick: 'Kies een maat per item', added: 'Toegevoegd aan je winkelmand', view: 'Bekijk winkelmand', today: 'Gestyled voor de komende weken', by: 'Looks door SkyStyle', error: 'Toevoegen lukte niet, probeer het opnieuw', model: 'Bekijk het op een model', modelWait: 'Het model wordt aangekleed, nog zo’n {s} seconden', modelNote: 'Met AI gemaakt van de eigen productfoto’s. Kleine details kunnen afwijken.', modelFail: 'Dat lukte nu niet, probeer het zo nog eens', stylist: 'Tip van de stylist' },
    de: { title: 'Komplettiere den Look', another: 'Andere Idee', whole: n => `Ganzer Look, ${n} Teile`, addAll: 'Look in den Warenkorb', add: 'Hinzufügen', size: 'Größe', pick: 'Wähle für jedes Teil eine Größe', added: 'Im Warenkorb', view: 'Zum Warenkorb', today: 'Gestylt für die nächsten Wochen', by: 'Looks von SkyStyle', error: 'Hat nicht geklappt, bitte nochmal versuchen', model: 'Am Model ansehen', modelWait: 'Das Model wird angezogen, noch etwa {s} Sekunden', modelNote: 'Mit KI aus den eigenen Produktfotos des Shops erstellt. Kleine Details können abweichen.', modelFail: 'Hat gerade nicht geklappt, bitte gleich nochmal versuchen', stylist: 'Tipp der Stylistin' },
    fr: { title: 'Complétez le look', another: 'Une autre idée', whole: n => `Le look complet, ${n} pièces`, addAll: 'Ajouter le look au panier', add: 'Ajouter', size: 'Taille', pick: 'Choisissez une taille pour chaque pièce', added: 'Ajouté au panier', view: 'Voir le panier', today: 'Pensé pour les semaines à venir', by: 'Looks par SkyStyle', error: 'Ajout impossible, réessayez', model: 'Voir sur un mannequin', modelWait: 'On habille le mannequin, encore environ {s} secondes', modelNote: 'Créé par IA à partir des photos produits de la boutique. De petits détails peuvent varier.', modelFail: 'Impossible pour le moment, réessayez dans un instant', stylist: 'Le conseil de la styliste' },
    es: { title: 'Completa el look', another: 'Otra idea', whole: n => `Look completo, ${n} prendas`, addAll: 'Añadir el look a la cesta', add: 'Añadir', size: 'Talla', pick: 'Elige una talla para cada prenda', added: 'Añadido a la cesta', view: 'Ver cesta', today: 'Pensado para las próximas semanas', by: 'Looks de SkyStyle', error: 'No se pudo añadir, inténtalo de nuevo', model: 'Verlo en una modelo', modelWait: 'Vistiendo a la modelo, unos {s} segundos', modelNote: 'Creado con IA a partir de las fotos de producto de la tienda. Pueden variar pequeños detalles.', modelFail: 'No se pudo ahora, inténtalo en un momento', stylist: 'Nota de la estilista' },
    it: { title: 'Completa il look', another: 'Un’altra idea', whole: n => `Look completo, ${n} capi`, addAll: 'Aggiungi il look al carrello', add: 'Aggiungi', size: 'Taglia', pick: 'Scegli una taglia per ogni capo', added: 'Aggiunto al carrello', view: 'Vai al carrello', today: 'Pensato per le prossime settimane', by: 'Look di SkyStyle', error: 'Non è stato possibile aggiungerlo, riprova', model: 'Guardalo indossato', modelWait: 'Stiamo vestendo la modella, circa {s} secondi', modelNote: 'Creato con l’IA dalle foto prodotto del negozio. Piccoli dettagli possono variare.', modelFail: 'Non è stato possibile ora, riprova tra poco', stylist: 'Il consiglio della stylist' },
    pl: { title: 'Dopełnij stylizację', another: 'Inny pomysł', whole: n => `Cała stylizacja, ${n} rzeczy`, addAll: 'Dodaj stylizację do koszyka', add: 'Dodaj', size: 'Rozmiar', pick: 'Wybierz rozmiar dla każdej rzeczy', added: 'Dodano do koszyka', view: 'Zobacz koszyk', today: 'Na najbliższe tygodnie', by: 'Stylizacje SkyStyle', error: 'Nie udało się dodać, spróbuj ponownie', model: 'Zobacz na modelce', modelWait: 'Ubieramy modelkę, jeszcze około {s} sekund', modelNote: 'Stworzone przez AI ze zdjęć produktów sklepu. Drobne szczegóły mogą się różnić.', modelFail: 'Teraz się nie udało, spróbuj za chwilę', stylist: 'Rada stylistki' },
    tr: { title: 'Kombini tamamla', another: 'Başka bir fikir', whole: n => `Tüm kombin, ${n} parça`, addAll: 'Kombini sepete ekle', add: 'Ekle', size: 'Beden', pick: 'Her parça için beden seç', added: 'Sepetine eklendi', view: 'Sepete git', today: 'Önümüzdeki haftaların havasına göre', by: 'Kombinler SkyStyle', error: 'Eklenemedi, tekrar dene', model: 'Modelin üzerinde gör', modelWait: 'Model giydiriliyor, yaklaşık {s} saniye', modelNote: 'Mağazanın kendi ürün fotoğraflarından yapay zekâyla üretildi. Küçük ayrıntılar farklı olabilir.', modelFail: 'Şu an olmadı, birazdan tekrar dene', stylist: 'Stilistin notu' },
  };
  const lang = String(cfg.lang || document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  const T = COPY[lang] || COPY.en;

  // ---------- labelling a store product ----------
  // Rules run over the title and product type first (they name the garment),
  // then the description and tags for material, pattern and fit.
  const SKIP = /\b(socks?|sokken|chaussettes|gift ?card|cadeaukaart|cards?|posters?|flowers?|candles?|necklaces?|earrings?|bracelets?|rings?|charms?|pendants?|jewel(le)?ry|sieraden|reading glasses|leesbril|kids|baby|gloves?|handschoenen|mittens?|wanten|headband|hair ?clip|scrunchie|keychain|sleutelhanger|mug|book|perfume|parfum|candle|lingerie|bra|briefs?|underwear|bikini|swim|straps?|extra|gift ?wrap|gift ?box|vouchers?|samples?|hangers?|keyrings?|spray|care kit)\b/i;
  const KINDS = [
    // [pattern, slot, kind]  first match wins, so specific words come first
    [/\b(dress|jurk|robe|kleid|vestido|abito)\b/i, 'bottom', 'dress'],
    [/\b(jumpsuit|overall|playsuit|combinaison)\b/i, 'bottom', 'jumpsuit'],
    [/\b(skirt|rok|jupe|rock|falda|gonna)\b/i, 'bottom', 'skirt'],
    [/\b(jeans|denim pants|spijkerbroek)\b/i, 'bottom', 'jeans'],
    [/\b(leggings?)\b/i, 'bottom', 'leggings'],
    [/\b(shorts|bermuda)\b/i, 'bottom', 'shorts'],
    [/\b(chinos?)\b/i, 'bottom', 'chinos'],
    [/\b(trousers?|pants|broek|pantalon|hose|joggers?|culottes?)\b/i, 'bottom', 'trousers'],
    [/\b(trench ?coat|trench)\b/i, 'outer', 'trench'],
    [/\b(puffer|down jacket|donsjas|doudoune|padded coat)\b/i, 'outer', 'puffer'],
    [/\b(parka)\b/i, 'outer', 'parka'],
    [/\b(wrap coat)\b/i, 'outer', 'wrapcoat'],
    [/\b(coat|mantel|manteau|jas)\b/i, 'outer', 'coat'],
    [/\b(blazer|colbert)\b/i, 'outer', 'blazer'],
    [/\b(bomber)\b/i, 'outer', 'bomber'],
    [/\b(windbreaker|anorak)\b/i, 'outer', 'windbreaker'],
    [/\b(gilet|bodywarmer|body warmer|quilted vest|padded vest|puffer vest)\b/i, 'outer', 'vest'],
    [/\b(jacket|jack|jasje|veste|blouson|shacket|overshirt)\b/i, 'outer', 'jacket'],
    [/\b(knitted vest|knit vest|spencer|waistcoat|slipover|sleeveless sweater)\b/i, 'mid', 'vest'],
    [/\b(cardigan|cardi|vest)\b/i, 'mid', 'cardigan'],
    [/\b(hoodie|hooded)\b/i, 'top', 'hoodie'],
    [/\b(sweaters?|jumper|pullover|knit|knitwear|trui|turtleneck|rollneck|col roul[eé]|maglione)\b/i, 'top', 'sweater'],
    [/\b(sweatshirt|sweat|crew ?neck|crew)\b/i, 'top', 'sweatshirt'],
    [/\b(blouses?|bluse|blusa)\b/i, 'top', 'blouse'],
    [/\b(short[- ]sleeve(d)? shirt)\b/i, 'top', 'shortshirt'],
    [/(?<!t-?)\b(shirt|overhemd|chemise|hemd|camicia|camisa)\b/i, 'top', 'shirt'],
    [/\b(polo)\b/i, 'top', 'polo'],
    [/\b(tank|singlet|camisole|cami|hemdje)\b/i, 'top', 'tank'],
    [/\b(long ?sleeves?|longsleeve)\b/i, 'top', 'longsleeve'],
    [/\b(t-?shirts?|tee|tshirt)\b/i, 'top', 'tee'],
    [/\b(tops?|body)\b/i, 'top', 'longsleeve'],
    [/\b(sneakers?|trainers?|baskets)\b/i, 'shoes', 'sneaker'],
    [/\b(chelsea)\b/i, 'shoes', 'chelsea'],
    [/\b(boots?|laarzen|laars|enkellaars|bottines?|stiefel\w*|botas?)\b/i, 'shoes', 'boot'],
    [/\b(loafers?|moccasins?|mocassins?)\b/i, 'shoes', 'loafer'],
    [/\b(ballerinas?|ballet flats?|flats|mary ?janes?)\b/i, 'shoes', 'flat'],
    [/\b(heels?|pumps?|slingbacks?|hakken|escarpins)\b/i, 'shoes', 'heel'],
    [/\b(espadrilles?)\b/i, 'shoes', 'espadrille'],
    [/\b(sandals?|sandalen)\b/i, 'shoes', 'sandal'],
    [/\b(slides?|slippers?|mules?|slippers)\b/i, 'shoes', 'slide'],
    [/\b(umbrella|paraplu)\b/i, 'accessory', 'umbrella'],
    [/\b(tote|shopper)\b/i, 'accessory', 'tote'],
    [/\b(cross-?body|crossbody|schoudertas)\b/i, 'accessory', 'crossbody'],
    [/\b(bags?|tas|tasje|handbag|purse|clutch|pouch|sac|tasche|bolso)\b/i, 'accessory', 'bag'],
    [/\b(scarf|scarves|sjaal|shawl|[eé]charpe|foulard|stole|bandana|schal)\b/i, 'accessory', 'scarf'],
    [/\b(beanie|muts|bonnet|m[uü]tze)\b/i, 'accessory', 'beanie'],
    [/\b(bucket hat)\b/i, 'accessory', 'bucket'],
    [/\b(straw hat)\b/i, 'accessory', 'strawhat'],
    [/\b(cap|baseball cap)\b/i, 'accessory', 'cap'],
    [/\b(sunglasses|zonnebril|lunettes de soleil)\b/i, 'accessory', 'sunglasses'],
    [/\b(belts?|riem|ceinture|g[uü]rtel|cintur[oó]n)\b/i, 'accessory', 'belt'],
    [/\b(watch|horloge|montre)\b/i, 'accessory', 'watch'],
  ];
  // Shop colour words in the languages stores use, to the engine's palette.
  const COLORS = [
    ['Burgundy', /\b(burgundy|bordeaux|bordo|wine|lie de vin|vin|merlot|eggplant|aubergine|plum|cherry|oxblood|carmin)\b/i],
    ['Navy', /\b(navy|marine|midnight|dark ?blue|donkerblauw|bleu fonc[eé])\b/i],
    ['Denim', /\b(denim|indigo|raw blue|washed blue|mid blue|stone ?wash)\b/i],
    ['Khaki', /\b(khaki|kaki|oliv\w*|army|moss\w*)\b/i],
    ['Green', /\b(green|groen|vert|verde|sage|mint|forest|emerald|gr[uü]n|lime|teal|pistachio|bottle)\b/i],
    ['White', /\b(white|wit|blanc|blanche|wei[sß]|bianco|blanco|off ?white|ivory|cream|cr[eè]me|ecru|[eé]cru|milk|optical|almond|oyster|pearl|bone|vanilla|chalk|snow|porcelain|coquille|sib[eé]rie)\b/i],
    ['Beige', /\b(beige|sand|camel|taupe|stone|nude|oat(meal)?|latte|tan|biscuit|mushroom|greige|sable|kamel|toffee|honey|wheat|fawn|desert|dune|champagne|gr[eè]s)\b/i],
    ['Brown', /\b(brown|bruin|marron\w*|noyer|expresso|braun|chocolate|choco|cacao|cocoa|coffee|espresso|mocc?a|mocha|chestnut|cognac|caramel|mud|walnut|tobacco)\b/i],
    ['Grey', /\b(grey|gray|grijs|gris|grau|grigio|anthracite|antraciet|charcoal|silver|steel|acier|ash|smoke|slate|pewter|heather|brumeux|grisaille)\b/i],
    ['Black', /\b(black|zwart|noir|schwarz|nero|negro|jet|onyx|ink|tenebr\w*|obscurit[eé])\b/i],
    ['Blue', /\b(blue|blauw|bleu|blau|azul|sky|ciel|cobalt|azure|iris)\b/i],
    ['Red', /\b(red|rood|rouge|rot|rosso|rojo|scarlet)\b/i],
    ['Pink', /\b(pink|roze|rose|rosa|blush|fuchsia|magenta|coral|salmon|peach)\b/i],
    ['Purple', /\b(purple|lilac|lila|lavender|violet|paars|mauve|grape|parme)\b/i],
    ['Yellow', /\b(yellow|geel|jaune|gelb|giallo|mustard|lemon|butter|citron\w*)\b/i],
    ['Orange', /\b(orange|oranje|rust|terracotta|brick|roest)\b/i],
  ];
  // Colours in the order they appear in the text: the first is the main one.
  function colorsIn(s) {
    const hits = [];
    for (const [name, re] of COLORS) {
      const m = re.exec(s);
      if (m) hits.push([m.index, name]);
    }
    return hits.sort((a, b) => a[0] - b[0]).map(h => h[1]).filter((c, i, a) => a.indexOf(c) === i);
  }
  const BASE_WARMTH = {
    tank: 1, tee: 2, shortshirt: 1, polo: 2, longsleeve: 2, shirt: 2, blouse: 2, sweatshirt: 3, hoodie: 3, sweater: 3,
    cardigan: 3, vest: 3, fleece: 3, jacket: 3, blazer: 3, blazerw: 3, bomber: 3, trench: 3, windbreaker: 2, cropjacket: 3,
    coat: 4, wrapcoat: 4, parka: 5, puffer: 5, pufferw: 5, trousers: 3, chinos: 3, jeans: 3, leggings: 3, skirt: 2, dress: 2,
    jumpsuit: 2, shorts: 1, minishorts: 1, boot: 4, chelsea: 4, loafer: 3, sneaker: 3, flat: 2, heel: 2, sandal: 1, slide: 1,
    espadrille: 1, scarf: 3, beanie: 4,
  };
  const RELAXED = new Set(['tee', 'tank', 'hoodie', 'sweatshirt', 'sneaker', 'leggings', 'shorts', 'minishorts', 'slide', 'cap', 'beanie', 'tote', 'windbreaker', 'puffer', 'pufferw', 'parka']);
  const SMART = new Set(['blazer', 'blazerw', 'heel', 'wrapcoat']);

  function optionValue(p, re) {
    const i = (p.options || []).findIndex(o => re.test(typeof o === 'string' ? o : o.name));
    if (i < 0) return '';
    const o = p.options[i];
    const vals = typeof o === 'string' ? [] : (o.values || []);
    return vals[0] || ((p.variants || [])[0] || {})[`option${i + 1}`] || '';
  }
  const COLOR_OPT = /^(colou?r|kleur|farbe|couleur|colore|kolor|renk)$/i;
  const SIZE_OPT = /^(size|maat|gr[oö][sß]e|taille|talla|taglia|rozmiar|beden)$/i;

  function label(p, shopFit) {
    const title = String(p.title || '');
    const type = String(p.product_type || p.type || '');
    const tags = (Array.isArray(p.tags) ? p.tags : String(p.tags || '').split(',')).map(t => String(t).trim());
    const head = `${title} ${type}`;
    if (SKIP.test(title) || (SKIP.test(type) && !KINDS.some(([re]) => re.test(title)))) return null;
    // "Knit beanie", "sweater hat", "boot bag": the last word says what it is, and the
    // shop's own product type settles it when the two disagree.
    const plain = /\b(with|met|mit|avec|con|and|en|und|et|neck|neckline|collar|detail|details|hals|kraag|kragen|top)\b/i.test(title) ? title
      : title.replace(/\b(knit|knitwear|rib|sweater|boots?|coat|jacket)\b(?=.*\b(beanie|muts|hats?|scarf|sjaal|shawl|bags?|tas|tote)\b)/gi, ' ');
    let hit = KINDS.find(([re]) => re.test(plain)) || KINDS.find(([re]) => re.test(type));
    if (hit && hit[1] !== 'accessory' && !/[&\/,+>]|\b(and|en|und|et)\b/i.test(type)) hit = KINDS.filter(k => k[1] === 'accessory' && k[0].test(type) && !KINDS.some(o => o[1] !== 'accessory' && o[0].test(type)))[0] || hit;
    // A knitted hat reads as a beanie; other hats are left out.
    if (!hit && /\bhats?\b/i.test(head) && /\b(wool|wol|knit|merino|cashmere|alpaca|mohair|rib)\b/i.test(`${head} ${p.body_html || p.description || ''}`)) hit = [null, 'accessory', 'beanie'];
    if (!hit) return null;
    let [, slot, kind] = hit;
    const body = strip(p.body_html || p.description).slice(0, 1500);
    const all = `${head} ${tags.join(' ')} ${body}`;
    const fit = /\bmen\b|\bheren\b|\bhommes?\b/i.test(tags.join(' ')) && !/\bwomen\b|\bdames\b/i.test(tags.join(' ')) ? 'men'
      : /\bwomen\b|\bdames\b|\bfemmes?\b|\bdamen\b/i.test(tags.join(' ')) ? 'women' : (shopFit || 'unisex');
    // Women's cuts have their own drawings for a few kinds.
    if (fit === 'women' && kind === 'blazer') kind = 'blazerw';
    if (fit === 'women' && kind === 'puffer') kind = 'pufferw';
    if (kind === 'jacket' && /\bcropped\b/i.test(head)) kind = 'cropjacket';
    if (kind === 'longsleeve' && /\b(knit|wool|cashmere|merino|alpaca|mohair|gebreid|tricot)\b/i.test(all)) kind = 'sweater';
    if (kind === 'longsleeve' && /\b(sleeveless|mouwloos|strap)\b/i.test(all)) kind = 'tank';
    if (kind === 'longsleeve' && /\bshort sleeves?|korte mouw/i.test(all)) kind = 'tee';

    let warmth = BASE_WARMTH[kind] || 3;
    if (/\b(wool|wol|cashmere|merino|alpaca|mohair|teddy|shearling|sherpa|fleece|lined|gevoerd|padded|quilted|down|dons|thermal|chunky|thick|boiled)\b/i.test(all)) warmth += 1;
    if (/\b(linen|linnen|lin|seersucker|mesh|sheer|crochet|gauze|voile)\b/i.test(all) || (kind !== 'scarf' && /\bsilk|zijde|satin\b/i.test(head))) warmth -= 1;
    if (kind === 'scarf' && /\b(silk|zijde|satin|cotton|katoen|bandana)\b/i.test(head)) warmth = 1;
    const openHeel = slot === 'shoes' && /\b(mules?|clogs?|slingbacks?|open[- ]?(heel|back|toe)|peep ?toe)\b/i.test(head);
    // An open heel is a mild-weather shoe, whatever the lining says.
    if (openHeel) warmth = Math.min(warmth, 2);
    // Bare arms: a gilet or sleeveless jacket keeps less warm than its fabric suggests.
    if (slot === 'outer' && (kind === 'vest' || /\b(sleeveless|mouwloos|sans manches|[aä]rmellos)\b/i.test(head))) { kind = 'vest'; warmth -= 1; }
    warmth = Math.max(1, Math.min(5, warmth));

    let formality;
    if (RELAXED.has(kind) || /\b(jogg\w*|sweat ?pants?|track ?pants?|training)\b/i.test(head)) formality = 1;
    else if (SMART.has(kind) || /\b(tailored|pleated|satin|silk|suit)\b/i.test(head)) formality = 3;

    const pattern = /\b(stripes?|striped|streep|gestreept|rayures?|marini[eè]re|breton)\b/i.test(head) ? 'stripes'
      : /\b(check|checked|plaid|ruit|geruit|tartan|houndstooth|pied[- ]de[- ]poule|carreaux)\b/i.test(head) ? 'checks'
      : /\b(dots?|polka|stip|stippen|pois)\b/i.test(head) ? 'dots'
      : /\b(floral|flowers?|bloemen|fleurs?|fleuri)\b/i.test(head) ? 'floral'
      : /\b(print|printed|paisley|leopard|luipaard|animal|graphic|motif|zebra|snake|slang)\b/i.test(head) ? 'print' : 'solid';
    const silhouette = /\b(barrel|balloon|wide|wijde|flared?|palazzo|large)\b/i.test(head) ? 'wide'
      : /\b(oversized?)\b/i.test(head) ? 'oversized'
      : /\b(relaxed|loose|baggy|slouchy)\b/i.test(head) ? 'relaxed'
      : /\b(slim|skinny|fitted)\b/i.test(head) ? 'slim'
      : /\bcropped\b/i.test(head) ? 'cropped' : undefined;

    const colorText = optionValue(p, COLOR_OPT);
    let colors = colorsIn(colorText);
    if (!colors.length) colors = colorsIn(title);
    if (!colors.length) colors = colorsIn(tags.join(' '));
    // Blue jeans read as denim, not as a flat blue.
    if ((kind === 'jeans' || /\bdenim\b/i.test(head)) && ['Blue', 'Navy'].includes(colors[0])) colors[0] = 'Denim';
    if (pattern === 'stripes' && colors.length < 2) colors = colors.concat(colorsIn(body).filter(c => !colors.includes(c))).slice(0, 2);

    return {
      id: String(p.handle), name: title, slot, kind, fit, warmth, openHeel, formality, pattern, silhouette,
      color: colors[0], color2: pattern !== 'solid' ? colors[1] : undefined,
      rainproof: /\b(waterproof|water-?repellent|waterdicht|waterafstotend|imperm[eé]able|rain ?proof)\b/i.test(all) && (slot === 'outer' || slot === 'shoes'),
      windproof: /\b(windproof|wind-?resistant|winddicht)\b/i.test(all) && slot === 'outer',
    };
  }

  // A look a shopper takes in at a glance: the engine dresses for the weather in
  // full layers, but on a product page four or five pieces read better than seven.
  // With a coat on, the extra knit layer goes (unless it is the product), and one
  // accessory is enough (a bag first, since it finishes most looks).
  const BAGS = ['bag', 'tote', 'crossbody'];
  function trimLook(items, selfId) {
    const has = slot => items.some(x => x.slot === slot);
    let out = items.filter(x => x.id === selfId || x.slot !== 'mid' || !has('outer'));
    const self = items.find(x => x.id === selfId);
    const accs = out.filter(x => x.slot === 'accessory' && x.id !== selfId);
    const keep = self && self.slot === 'accessory' ? null : (accs.find(x => BAGS.includes(x.kind)) || accs[0]);
    return out.filter(x => x.slot !== 'accessory' || x.id === selfId || x === keep);
  }

  // The looks for one product. Runs on the shop's weather; a product that is out of
  // season (sandals in December, a wool coat in June) gets looks for the nearest
  // weather it is made for, instead of an empty page.
  function pickLooks(engine, all, self, weather, occasion, date) {
    const temps = [0, 6, 13, 20, 26].sort((a, b) => Math.abs(a - weather.feelsLike) - Math.abs(b - weather.feelsLike));
    const tries = [weather].concat(temps.map(t => ({ feelsLike: t, wind: 10, rain: 20, sky: 'cloudy' })));
    for (const w of tries) {
      // Near freezing, nobody is shown a sleeveless jacket or summer shoes to go with it.
      const cold = i => w.feelsLike <= 6 && ((i.slot === 'outer' && i.kind === 'vest') || (i.slot === 'shoes' && (i.warmth <= 1 || i.openHeel)));
      const catalog = all.filter(i => i.id === self.id || !cold(i));
      const slotOf = id => (catalog.find(i => i.id === id) || {}).slot;
      // The engine cuts ids at 80 characters and some product addresses are longer.
      const short = new Map(), full = new Map();
      catalog.forEach((i, k) => { const s = i.id.length > 80 ? `~${k}` : i.id; short.set(i.id, s); full.set(s, i.id); });
      const res = engine.buildOutfits({
        catalog: catalog.map(i => ({ ...i, id: short.get(i.id) })), weather: w, include: [short.get(self.id)], rotate: true, count: 6, date,
        customer: { fit: self.fit, style: 'casual', occasion: occasion || null },
      });
      const seen = new Set();
      const looks = res.outfits
        .map(o => trimLook(o.items.map(x => ({ ...x, id: full.get(x.id) })), self.id).map(x => x.id).filter(Boolean).sort((a, b) => ORDER.indexOf(slotOf(a)) - ORDER.indexOf(slotOf(b))))
        .filter(ids => ids.length >= 3 && !seen.has(ids.join('|')) && seen.add(ids.join('|')))
        .slice(0, 4);
      if (looks.length) return { looks, weather: w, inSeason: w === weather };
    }
    return { looks: [], weather, inSeason: true };
  }

  // What the block shows for a product: vendor, title without the vendor, price, picture, sizes.
  function card(p) {
    const vendor = String(p.vendor || '');
    let name = String(p.title || '');
    if (vendor && name.toLowerCase().startsWith(vendor.toLowerCase())) name = name.slice(vendor.length).trim();
    // Style codes (JIT03AH26, VITO19EH26) mean something to the buyer, not the shopper.
    name = name.replace(/\b(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{5,}\b/g, '').replace(/\s{2,}/g, ' ').trim();
    const colorIdx = (p.options || []).findIndex(o => COLOR_OPT.test(typeof o === 'string' ? o : o.name));
    const sizeIdx = (p.options || []).findIndex(o => SIZE_OPT.test(typeof o === 'string' ? o : o.name));
    const firstColor = colorIdx >= 0 ? ((p.variants || []).find(v => v.available) || {})[`option${colorIdx + 1}`] : null;
    const variants = (p.variants || []).filter(v => v.available && (colorIdx < 0 || v[`option${colorIdx + 1}`] === firstColor))
      .map(v => ({ id: v.id, size: sizeIdx >= 0 ? v[`option${sizeIdx + 1}`] : [1, 2, 3].filter(k => k !== colorIdx + 1).map(k => v[`option${k}`]).filter(Boolean).join(' / ') || v.title, price: Number(v.price) }));
    // Some shops put colour and size in one option ("chocolate / 37"): show only what differs.
    const lead = variants.length > 1 && (String(variants[0].size).match(/^.+ \/ /) || [])[0];
    if (lead && variants.every(v => String(v.size).startsWith(lead))) variants.forEach(v => { v.size = String(v.size).slice(lead.length); });
    const imgs = (p.images || []).slice(0, 6).map(i => (typeof i === 'string' ? i : i && i.src)).filter(Boolean);
    const src = imgs[0];
    const cents = typeof (p.variants || [])[0]?.price === 'number' && !String(p.variants[0].price).includes('.');
    const prices = variants.map(v => v.price).filter(Number.isFinite);
    let price = prices.length ? Math.min(...prices) : 0;
    if (cents) { price /= 100; variants.forEach(v => { v.price /= 100; }); }
    return { handle: p.handle, vendor, name: name || p.title, price, img: src || '', imgs, variants, url: `${shopRoot()}products/${p.handle}` };
  }

  // Prices the way the store writes them: the theme's money format when it has
  // one ("€ {{amount_with_comma_separator}}"), else the browser's own format.
  function moneyFormatter() {
    const fmt = (window.theme && window.theme.moneyFormat) || (window.Shopify && window.Shopify.money_format) || cfg.moneyFormat;
    const dashes = [...document.querySelectorAll('[class*="price"]')].slice(0, 30).some(e => /\d,-/.test(e.textContent));
    if (!fmt || !/\{\{\s*amount/.test(fmt)) {
      const cur = (window.Shopify && window.Shopify.currency && window.Shopify.currency.active) || 'EUR';
      return n => new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'currency', currency: cur }).format(n);
    }
    const group = (n, dec, th, sep) => {
      const [i, f] = n.toFixed(dec).split('.');
      return i.replace(/\B(?=(\d{3})+(?!\d))/g, th) + (f ? sep + f : '');
    };
    return n => fmt.replace(/\{\{\s*(\w+)\s*\}\}/, (m, k) => {
      if (k === 'amount_no_decimals') return group(n, 0, ',', '.');
      if (k === 'amount_with_comma_separator') { const s = group(n, 2, '.', ','); return dashes ? s.replace(/,00$/, ',-') : s; }
      if (k === 'amount_no_decimals_with_comma_separator') return group(n, 0, '.', ',');
      if (k === 'amount_with_apostrophe_separator') return group(n, 2, "'", '.');
      return group(n, 2, ',', '.');
    }).replace(/<[^>]*>/g, '');
  }

  // ---------- product photos ----------
  // Shops mix model shots and packshots. The block reads best with packshots
  // (one piece on a plain light background), so each tile looks for one among
  // the product's first photos by checking how plain and light the corners are.
  // The same small sample gives the piece's colour when its name has none.
  const PALETTE = {
    Black: [28, 28, 28], White: [244, 242, 236], Grey: [150, 150, 152], Navy: [34, 42, 78], Beige: [212, 194, 168],
    Brown: [108, 74, 52], Denim: [82, 108, 146], Khaki: [118, 114, 72], Green: [62, 116, 72], Blue: [72, 118, 196],
    Red: [188, 44, 44], Burgundy: [104, 32, 46], Pink: [228, 162, 178], Purple: [118, 82, 148], Yellow: [232, 204, 76], Orange: [218, 122, 54],
  };
  function nearest(rgb) {
    let best = null, d0 = Infinity;
    for (const [name, c] of Object.entries(PALETTE)) {
      const d = (rgb[0] - c[0]) ** 2 * 0.3 + (rgb[1] - c[1]) ** 2 * 0.59 + (rgb[2] - c[2]) ** 2 * 0.11;
      if (d < d0) { d0 = d; best = name; }
    }
    return best;
  }
  function sample(url) {
    return new Promise(res => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => {
        try {
          const W = 24, H = 30;
          const c = document.createElement('canvas'); c.width = W; c.height = H;
          const g = c.getContext('2d', { willReadFrequently: true });
          g.drawImage(im, 0, 0, W, H);
          const d = g.getImageData(0, 0, W, H).data;
          const px = (x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
          const corners = [];
          for (const [x0, y0] of [[0, 0], [W - 3, 0], [0, H - 3], [W - 3, H - 3]]) {
            for (let y = y0; y < y0 + 3; y++) for (let x = x0; x < x0 + 3; x++) corners.push(px(x, y));
          }
          const lum = corners.map(([r, g2, b]) => (r + g2 + b) / 3);
          const mean = lum.reduce((a, b) => a + b, 0) / lum.length;
          const spread = Math.sqrt(lum.reduce((a, b) => a + (b - mean) ** 2, 0) / lum.length);
          // The piece itself: the middle of the photo, minus background-coloured pixels.
          const bg = corners.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0]).map(v => v / corners.length);
          const mid = [];
          for (let y = Math.round(H * 0.25); y < Math.round(H * 0.75); y++) {
            for (let x = Math.round(W * 0.25); x < Math.round(W * 0.75); x++) {
              const p = px(x, y);
              if (Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2]) > 36) mid.push(p);
            }
          }
          mid.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
          const med = mid.length ? mid[Math.floor(mid.length / 2)] : null;
          res({ plain: mean > 225 && spread < 10, center: med });
        } catch { res(null); }
      };
      im.onerror = () => res(null);
      try { const u = new URL(url, location.href); u.searchParams.set('width', '48'); im.src = u.href; } catch { res(null); }
    });
  }
  async function packshot(c) {
    if (!c) return null;
    if (c.pk !== undefined) return c.pk;
    let found = null;
    for (const src of (c.imgs || [c.img]).slice(0, 5)) {
      const s = await sample(src);
      if (s && s.plain) { found = { src, color: s.center ? nearest(s.center) : null }; break; }
    }
    c.pk = found;
    return found;
  }


  // ---------- data ----------
  async function getJSON(url) {
    const r = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    return r.json();
  }

  // The store's catalog, labelled. Kept for a few minutes so a shopper moving
  // between product pages doesn't fetch it again.
  async function loadCatalog(shopFit) {
    const key = `skystyle:catalog:${location.host}`;
    const cached = store.get(key);
    if (cached && Date.now() - cached.t < CATALOG_TTL) return cached;
    try {
      const products = [];
      for (let page = 1; page <= MAX_PAGES; page++) {
        const j = await getJSON(`${shopRoot()}products.json?limit=250&page=${page}`);
        products.push(...(j.products || []));
        if (!j.products || j.products.length < 250) break;
      }
      const items = [];
      const cards = {};
      for (const p of products) {
        if (!(p.variants || []).some(v => v.available)) continue;
        const l = label(p, shopFit);
        if (!l) continue;
        items.push(l);
        cards[l.id] = card(p);
      }
      // Pieces whose colour has a name no word list knows ("Rocky Road"):
      // read it from the product photo instead.
      await Promise.all(items.filter(i => !i.color).slice(0, 40).map(async i => {
        const pk = await packshot(cards[i.id]);
        if (pk && pk.color) i.color = pk.color;
      }));
      const out = { t: Date.now(), items, cards };
      store.set(key, out);
      return out;
    } catch (e) {
      if (cached) return cached; // rate limited or offline: an older copy still works
      throw e;
    }
  }

  function skyOf(code) {
    if (code >= 95) return 'storm';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
    if (code === 45 || code === 48) return 'fog';
    if (code === 3) return 'cloudy';
    if (code === 2) return 'partly';
    return 'clear';
  }
  // A month-by-month guess for when no city is set or the weather can't load
  // (a mild northern European day).
  const MONTH_FEELS = [1, 2, 5, 9, 13, 17, 19, 19, 15, 11, 6, 2];

  async function loadWeather() {
    if (cfg.weather && Number.isFinite(Number(cfg.weather.feelsLike))) return { ...cfg.weather, pinned: true };
    const lat = Number(cfg.lat), lon = Number(cfg.lon);
    const fallback = { feelsLike: MONTH_FEELS[new Date().getMonth()], wind: 12, rain: 20, sky: 'cloudy', guess: true };
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return fallback;
    const key = `skystyle:weather2:${lat.toFixed(2)},${lon.toFixed(2)}`;
    const cached = store.get(key);
    if (cached && Date.now() - cached.t < WEATHER_TTL) return cached.w;
    try {
      // A shopper gets the order days later and wears it for weeks, so the looks
      // follow the next two weeks in the shop's city, not this afternoon.
      const j = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
        + '&daily=apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max,weather_code&forecast_days=16&timezone=auto');
      const d = j.daily;
      const avg = a => { const v = (a || []).filter(Number.isFinite); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : NaN; };
      const feels = (avg(d.apparent_temperature_max) * 2 + avg(d.apparent_temperature_min)) / 3;
      if (!Number.isFinite(feels)) return fallback;
      const skies = (d.weather_code || []).map(skyOf);
      const count = k => skies.filter(x => x === k).length;
      const w = {
        feelsLike: Math.round(feels), wind: Math.round(avg(d.wind_speed_10m_max) * 0.7) || 12,
        rain: Math.round(avg(d.precipitation_probability_max)) || 0, uv: Math.round(avg(d.uv_index_max)) || null,
        sky: count('snow') >= 4 ? 'snow' : count('rain') + count('storm') >= 6 ? 'rain' : 'cloudy',
      };
      store.set(key, { t: Date.now(), w });
      return w;
    } catch {
      return fallback;
    }
  }

  // ---------- where the block goes and how it looks ----------
  // The buy form of the product on this page. Pages often hold more of them: cards
  // that sell something else, and a bar that stays on screen while scrolling.
  function buyForm(product) {
    const ids = new Set(((product && product.variants) || []).map(v => String(v.id)));
    const floats = f => { for (let e = f; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true; return false; };
    const seen = [...document.querySelectorAll('form[action*="/cart/add"]')].filter(f => f.offsetWidth > 0 && f.querySelector('[type=submit], button[name=add]'));
    const mine = seen.filter(f => { const i = f.querySelector('[name=id]'); return i && ids.has(String(i.value)); });
    const list = mine.length ? mine : seen;
    return list.find(f => !floats(f)) || list[0] || null;
  }

  function findMount(product) {
    if (cfg.mount) { const m = document.querySelector(cfg.mount); if (m) return { el: m, inside: true }; }
    const marked = document.querySelector('[data-skystyle]');
    if (marked) return { el: marked, inside: true };
    const main = buyForm(product);
    if (!main) return null;
    // Best spot: under the buy button and its small print (price notes, pickup),
    // before the description, accordions or app blocks start.
    const btn = main.querySelector('button[name=add], [type=submit]');
    let row = btn;
    while (row.parentElement && row.parentElement !== document.body && row.parentElement.children.length < 4) row = row.parentElement;
    for (let e = row.nextElementSibling; e; e = e.nextElementSibling) {
      const sig = `${e.tagName} ${e.className}`;
      if (/description|accordion|collaps|details|tabs?\b|app-block|share|sku|complementary|recommend/i.test(sig) && e.offsetHeight >= 0) {
        return { el: e, inside: false, before: true };
      }
    }
    return { el: main, inside: false };
  }

  // How far apart two CSS colours are, 1 (the same) to 21 (black on white).
  function contrast(a, b) {
    const lum = c => {
      const x = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      x.canvas.width = x.canvas.height = 1;
      x.fillStyle = '#fff'; x.fillRect(0, 0, 1, 1);
      x.fillStyle = c; x.fillRect(0, 0, 1, 1);
      const [r, g, bl] = [...x.getImageData(0, 0, 1, 1).data].map(v => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    };
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }

  function theme(form) {
    const btn = form && (form.querySelector('button[name=add], [type=submit]'));
    const title = document.querySelector('h1');
    const bs = btn ? getComputedStyle(btn) : null;
    const hs = title ? getComputedStyle(title) : null;
    const body = getComputedStyle(document.body);
    const clear = c => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
    const look = {
      font: body.fontFamily, heading: hs ? hs.fontFamily : body.fontFamily, text: body.color,
      btnRadius: bs ? bs.borderRadius : '0px', btnCase: bs ? bs.textTransform : 'none', btnSpacing: bs ? bs.letterSpacing : 'normal',
      btnSize: bs ? bs.fontSize : '13px', btnWeight: bs ? bs.fontWeight : '400',
    };
    // The shop's button colours are used only if they can be read: some themes give an
    // outlined button the page's own colour, or draw its label in another layer.
    let page = '#fff';
    for (let e = form || document.body; e; e = e.parentElement) {
      const c = getComputedStyle(e).backgroundColor;
      if (!clear(c)) { page = c; break; }
    }
    let accent = bs && !clear(bs.backgroundColor) ? bs.backgroundColor : body.color;
    let accentText = bs && !clear(bs.backgroundColor) ? bs.color : page;
    // Some browsers hide canvas pixels: then nothing can be measured, and the shop's colours stay.
    const blind = contrast('#000', '#fff') < 15;
    if (blind) return { ...look, accent, accentText };
    if (contrast(accent, page) < 1.1) { accent = body.color; accentText = page; }
    if (clear(accentText) || contrast(accent, accentText) < 1.8) accentText = contrast(accent, '#fff') >= 3 ? '#fff' : '#111';
    return { ...look, accent, accentText };
  }

  const CSS = th => `
    :host { all: initial; display: block; font-family: ${th.font}; color: ${th.text}; margin: 28px 0 8px; }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    .box { border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent); padding-top: 22px; }
    .head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
    h3 { font-family: ${th.heading}; font-weight: 400; font-size: 21px; line-height: 1.2; margin: 0; letter-spacing: 0; }
    .again { all: unset; cursor: pointer; font-size: 13px; opacity: .7; white-space: nowrap; border-bottom: 1px solid color-mix(in srgb, currentColor 35%, transparent); }
    .again:hover, .again:focus-visible { opacity: 1; }
    .ctx { font-size: 12.5px; opacity: .6; margin: 6px 0 14px; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; transition: opacity .25s ease; }
    ul.fade { opacity: 0; }
    li { display: grid; grid-template-columns: 64px 1fr auto; gap: 14px; align-items: center; padding: 8px 0; }
    .pic { width: 64px; height: 80px; background: color-mix(in srgb, currentColor 5%, transparent); overflow: hidden; display: block; }
    .pic img { width: 100%; height: 100%; object-fit: cover; object-position: center 30%; display: block; }
    .pic.pk { background: #fff; }
    .pic.pk img { object-fit: contain; padding: 4px; }
    .txt { min-width: 0; }
    .ven { font-size: 11px; text-transform: lowercase; opacity: .6; margin: 0 0 2px; }
    .nm { font-size: 14px; line-height: 1.3; margin: 0; color: inherit; text-decoration: none; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .nm:hover { text-decoration: underline; }
    .pr { font-size: 13px; opacity: .8; margin: 3px 0 0; }
    .add { all: unset; cursor: pointer; font-size: 12px; padding: 7px 12px; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: ${th.btnRadius}; }
    .add:hover, .add:focus-visible { border-color: currentColor; }
    .add.done { border-color: transparent; opacity: .7; cursor: default; }
    .sizes { grid-column: 2 / -1; display: flex; flex-wrap: wrap; gap: 6px; margin-top: -2px; }
    .sz { all: unset; cursor: pointer; font-size: 12px; min-width: 34px; text-align: center; padding: 6px 8px; border: 1px solid color-mix(in srgb, currentColor 25%, transparent); border-radius: ${th.btnRadius}; }
    li.need .sizes::before { content: attr(data-l); font-size: 12px; font-weight: 600; align-self: center; margin-right: 2px; }
    li.need .sz { border-color: currentColor; }
    .sz.on { border-color: currentColor; background: color-mix(in srgb, currentColor 8%, transparent); }
    .foot { border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent); margin-top: 10px; padding-top: 14px; }
    .sum { display: flex; justify-content: space-between; font-size: 14px; margin: 0 0 12px; }
    .all { all: unset; box-sizing: border-box; cursor: pointer; display: block; width: 100%; text-align: center; padding: 15px 16px;
      background: ${th.accent}; color: ${th.accentText}; border-radius: ${th.btnRadius}; text-transform: ${th.btnCase};
      letter-spacing: ${th.btnSpacing}; font-size: ${th.btnSize}; font-weight: ${th.btnWeight}; }
    .all:hover, .all:focus-visible { filter: brightness(.95); }
    .all:disabled { opacity: .6; cursor: default; }
    @media (max-width: 749px), (pointer: coarse) { .add { padding: 11px 13px; } .sz { padding: 11px 12px; } .again { padding-top: 8px; padding-bottom: 8px; } }
    .toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 2147483000; display: flex; align-items: center; gap: 16px; width: max-content; box-sizing: border-box; max-width: calc(100vw - 32px);
      padding: 14px 16px 14px 20px; background: #1c1b19; color: #fff; font-size: 14px; line-height: 1.35; border-radius: 6px; box-shadow: 0 8px 28px rgba(0,0,0,.28); }
    .toast a { color: #1c1b19; background: #fff; text-decoration: none; padding: 9px 14px; border-radius: 4px; white-space: nowrap; font-weight: 600; font-size: 13px; }
    .msg { font-size: 13px; margin: 10px 0 0; min-height: 1em; }
    .msg a { color: inherit; }
    .by { font-size: 11px; opacity: .45; margin: 12px 0 0; text-align: right; }
    .note { margin: -4px 0 14px; font-size: 14px; line-height: 1.45; font-style: italic; }
    .note b { display: block; font-style: normal; font-weight: 600; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; opacity: .55; margin-bottom: 2px; }
    .model { margin-top: 10px; width: 100%; padding: 11px 14px; background: transparent; color: inherit; border: 1px solid currentColor; border-radius: ${th.btnRadius}; font: inherit; font-size: 13px; cursor: pointer; }
    .model:disabled { opacity: .5; cursor: default; }
    .worn { margin-top: 12px; }
    .worn img { display: block; width: 100%; height: auto; background: #f3f1ee; border-radius: ${th.btnRadius}; }
    .worn p { font-size: 11.5px; opacity: .55; margin: 6px 0 0; }
    .by a { color: inherit; text-decoration: none; }
  `;

  // ---------- the block ----------
  async function run() {
    const handle = (location.pathname.match(/\/products\/([^/?#]+)/) || [])[1];
    if (!handle) return;
    if (!findMount()) return;

    const exclude = new Set([].concat(cfg.exclude || []).flatMap(x => String(x).split(',')).map(x => x.trim()).filter(Boolean));
    const [current, engine] = await Promise.all([
      getJSON(`${shopRoot()}products/${handle}.js`),
      import(cfg.engine || `${BASE}engine.js`),
    ]);
    const shopFit = cfg.fit || null;
    const [cat, weather] = await Promise.all([loadCatalog(shopFit), loadWeather()]);

    // The product on the page is read fresh (its stock may have changed since the catalog was cached).
    const self = label(current, shopFit);
    if (!self || !current.available) return;
    const mount = findMount(current);
    if (!mount) return;
    const cards = { ...cat.cards, [self.id]: card({ ...current, images: current.images }) };
    // It goes first: the engine reads up to 600 pieces, and in a bigger shop the last ones are left out.
    const catalog = [self].concat(cat.items.filter(i => i.id !== self.id && !exclude.has(i.id))).map(i => ({ ...i, fit: i.fit || self.fit }));

    const t0 = performance.now();
    const picked = pickLooks(engine, catalog.filter(i => cards[i.id]), self, weather, cfg.occasion, new Date().toISOString().slice(0, 10));
    const ms = Math.round(performance.now() - t0);
    const looks = picked.looks;
    if (!looks.length) return;

    // Its own tag, not a div: many themes hide empty divs (div:empty), and from
    // outside a shadow root always looks empty.
    const host = document.createElement('skystyle-look');
    host.className = 'skystyle-look';
    host.style.setProperty('display', 'block', 'important');
    if (mount.inside) mount.el.appendChild(host); else if (mount.before) mount.el.before(host); else mount.el.after(host);
    const root = host.attachShadow({ mode: 'open' });
    const th = theme(buyForm(current));
    const money = moneyFormatter();
    const ctx = !picked.inSeason ? '' : weather.guess || weather.pinned || !cfg.city ? T.today : `${T.today}, ${esc(cfg.city)}`;

    const pks = store.get(`skystyle:pk:${location.host}`) || {};
    for (const [h, pk] of Object.entries(pks)) if (cards[h] && cards[h].pk === undefined) cards[h].pk = pk;
    const sized = (src, w) => { if (!src) return ''; try { const u = new URL(src, location.href); u.searchParams.set('width', w * 2); return u.href; } catch { return src; } };
    let n = 0;
    const chosen = {}; // handle -> variant id
    const notes = {}; // look -> the stylist's note
    const wornUrls = store.get(`skystyle:worn:${location.host}`) || {};
    root.innerHTML = `<style>${CSS(th)}</style>
      <section class="box" aria-label="${esc(T.title)}">
        <div class="head"><h3>${esc(T.title)}</h3>${looks.length > 1 ? `<button class="again" type="button">${esc(T.another)} ↻</button>` : ''}</div>
        ${ctx ? `<p class="ctx">${ctx}</p>` : ''}
        <p class="note" hidden></p>
        <ul></ul>
        <div class="foot"><p class="sum"><span class="cnt"></span><span class="tot"></span></p>
          <button class="all" type="button">${esc(T.addAll)}</button><p class="msg" role="status"></p>
          ${cfg.shop ? `<button class="model" type="button">${esc(T.model)}</button><div class="worn" hidden></div>` : ''}</div>
        <p class="by"><a href="https://skystyle.pages.dev/demo" target="_blank" rel="noopener">${esc(T.by)}</a></p>
      </section><div class="toast" role="status" hidden></div>`;
    const $ = s => root.querySelector(s);
    host.dataset.ms = ms;

    // Swap model shots for packshots once they're found (and remember them).
    async function upgradePhotos() {
      for (const li of root.querySelectorAll('li')) {
        const c = cards[li.dataset.h];
        if (!c || c.pk !== undefined) continue;
        const pk = await packshot(c);
        const img = li.querySelector('.pic img');
        if (pk && img && li.isConnected) { img.src = sized(pk.src, 160); li.querySelector('.pic').classList.add('pk'); }
      }
      store.set(`skystyle:pk:${location.host}`, Object.fromEntries(Object.entries(cards).filter(([, c]) => c.pk !== undefined).map(([h, c]) => [h, c.pk])));
    }
    let afterDraw = () => {}; // set once the cart part below is ready
    function others() { return looks[n].filter(id => id !== self.id); }
    function draw() {
      const ids = others();
      $('ul').innerHTML = ids.map(id => {
        const c = cards[id];
        const one = c.variants.length === 1;
        return `<li data-h="${esc(id)}">
          <a class="pic${c.pk ? ' pk' : ''}" href="${esc(c.url)}"><img src="${esc(sized(c.pk ? c.pk.src : c.img, 160))}" alt="" loading="lazy"></a>
          <div class="txt"><p class="ven">${esc(c.vendor)}</p><a class="nm" href="${esc(c.url)}">${esc(c.name)}</a><p class="pr">${esc(money(c.price))}</p></div>
          <button class="add${chosen[id] === 'added' ? ' done' : ''}" type="button" data-add="${esc(id)}">${chosen[id] === 'added' ? '✓' : esc(T.add)}</button>
          ${one ? '' : `<div class="sizes" data-l="${esc(T.size)}" hidden>${c.variants.map(v => `<button class="sz${chosen[id] === v.id ? ' on' : ''}" type="button" data-v="${v.id}">${esc(v.size)}</button>`).join('')}</div>`}
        </li>`;
      }).join('');
      const total = [self.id, ...ids].reduce((s, id) => s + (cards[id] ? cards[id].price : 0), 0);
      $('.cnt').textContent = T.whole(ids.length + 1);
      $('.tot').textContent = money(total);
      const note = notes[looks[n].join('|')];
      $('.note').hidden = !note;
      if (note) $('.note').innerHTML = `<b>${esc(T.stylist)}</b>“${esc(note)}”`;
      if (cfg.shop) showWorn(false);
      afterDraw();
    }
    // ---------- the paid extras (only for a registered shop: data-shop) ----------
    const api = path => new URL(`api/${path}`, BASE).href;
    // Anonymous counts for the shop's own panel (how often looks are seen, what is
    // added from them): no cookie, no visitor id. Sent together, a moment later or
    // when the page is left; plain text, so the browser needs no extra request first.
    let queue = [], sendTimer = 0, addedOnce = false;
    function count(ev) {
      if (!cfg.shop) return;
      queue.push(ev);
      clearTimeout(sendTimer);
      sendTimer = setTimeout(sendCounts, 4000);
    }
    function sendCounts() {
      if (!queue.length) return;
      const cur = window.Shopify && window.Shopify.currency && window.Shopify.currency.active;
      const body = JSON.stringify({ shop: cfg.shop, cur, events: queue.splice(0, 20) });
      try { fetch(api('widget-event'), { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {}); } catch { /* counting never gets in the way */ }
    }
    function countAdd(ids, whole) {
      if (!ids.length) return;
      count({ t: 'add', h: ids, value: Math.round(ids.reduce((s, id) => s + cards[id].price, 0) * 100) / 100, whole: !!whole, first: !addedOnce });
      addedOnce = true;
    }
    async function askStylist() {
      try {
        const outs = looks.map(ids => ({ items: ids.map(id => { const i = catalog.find(x => x.id === id); return { slot: i.slot, id, name: cards[id] ? cards[id].name : i.name, kind: i.kind, color: i.color ? String(i.color).toLowerCase() : null }; }) }));
        const body = { shop: cfg.shop, lang, store: true, occasion: cfg.occasion || null, recent: [],
          weather: (({ feelsLike, wind, rain, uv, sky }) => ({ feelsLike, wind, rain, uv, sky }))(picked.weather),
          person: { gender: self.fit === 'men' ? 'erkek' : 'kadin', styleVibe: 'casual', comfort: 'normal', learned: '', taste: '' },
          candidates: engine.stylistCandidates(outs) };
        const r = await fetch(api('stylist'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (!r.ok) return;
        const j = await r.json();
        const pick = Number(j.pick);
        if (!looks[pick] || !j.note) return;
        notes[looks[pick].join('|')] = String(j.note).slice(0, 300);
        // The stylist's pick goes first, unless the shopper has already moved on.
        if (n === 0 && pick !== 0) { looks.unshift(looks.splice(pick, 1)[0]); draw(); upgradePhotos(); } else if (looks[n] === looks[pick]) draw();
      } catch { /* no note: the looks still show */ }
    }
    function showWorn(make) {
      const key = looks[n].join('|');
      const box = $('.worn'), btn = $('.model');
      const url = wornUrls[key];
      if (url) {
        box.hidden = false; btn.hidden = true;
        box.innerHTML = `<img src="${esc(url)}" alt="${esc(T.model)}"><p>${esc(T.modelNote)}</p>`;
        return;
      }
      box.hidden = true; box.innerHTML = ''; btn.hidden = false; btn.disabled = false; btn.textContent = T.model;
      if (make) makeWorn(key);
    }
    async function makeWorn(key) {
      const btn = $('.model');
      btn.disabled = true;
      let left = 35;
      btn.textContent = T.modelWait.replace('{s}', left);
      const tick = setInterval(() => { left = Math.max(3, left - 1); if (looks[n].join('|') === key) btn.textContent = T.modelWait.replace('{s}', left); }, 1000);
      try {
        const pieces = key.split('|').map(id => {
          const i = catalog.find(x => x.id === id) || {};
          const c = cards[id] || {};
          const idx = c.pk && c.imgs ? Math.max(0, c.imgs.indexOf(c.pk.src)) : 0;
          return { handle: id, image: idx, slot: i.slot, kind: i.kind, silhouette: i.silhouette };
        });
        const r = await fetch(api('worn'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ shop: cfg.shop, fit: self.fit, pieces }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.image) throw new Error(j.error || r.status);
        wornUrls[key] = j.image;
        store.set(`skystyle:worn:${location.host}`, wornUrls);
        window.dispatchEvent(new CustomEvent('skystyle:model', { detail: { look: key.split('|') } }));
      } catch (e) {
        if (looks[n].join('|') === key) { $('.msg').textContent = T.modelFail; }
      } finally {
        clearInterval(tick);
        if (looks[n].join('|') === key) showWorn(false);
      }
    }

    draw();
    upgradePhotos();
    if (cfg.shop) askStylist();
    if (cfg.shop) {
      window.addEventListener('pagehide', sendCounts);
      // A look counts as seen once half of its list has been on screen for a second.
      let seenTimer = 0;
      const io = new IntersectionObserver(es => {
        clearTimeout(seenTimer);
        if (es[es.length - 1].isIntersecting) seenTimer = setTimeout(() => { io.disconnect(); count({ t: 'seen' }); }, 1000);
      }, { threshold: 0.5 });
      io.observe($('ul'));
    }

    // ---------- the cart ----------
    // Each theme draws its cart its own way and most give no way to say "it changed".
    // So after an add: the header count is set from the real cart, a clear message
    // with a link to the cart shows on screen, and until the next page load the cart
    // icon opens the cart page itself, since the theme's own drawer may still show
    // the cart as it was before.
    const cartUrl = `${shopRoot()}cart`;
    let cartChanged = false;
    let ownAdded = false;
    let busy = false;
    let waiting = false; // "add the look" was pressed and some sizes are still to be picked
    document.addEventListener('click', e => {
      if (!cartChanged || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname.replace(/\/$/, '') !== cartUrl) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      location.assign(cartUrl);
    }, true);

    async function refreshCart() {
      let cart = null;
      try { cart = await getJSON(`${cartUrl}.js`); } catch { return; }
      const dawn = document.getElementById('cart-icon-bubble');
      if (dawn) {
        try {
          const html = (await getJSON(`${shopRoot()}?sections=cart-icon-bubble`))['cart-icon-bubble'];
          const doc = html && new DOMParser().parseFromString(html, 'text/html');
          if (doc) { dawn.innerHTML = (doc.querySelector('.shopify-section') || doc.body).innerHTML; return; }
        } catch { /* fall through to the plain count */ }
      }
      // Other themes: the small number or dot by the cart icon.
      const MARK = /count|indicator|bubble|badge|dot\b/i;
      const links = [...document.querySelectorAll('a[href]')].filter(a => a.origin === location.origin && a.pathname.replace(/\/$/, '') === cartUrl);
      const spots = new Set(document.querySelectorAll('[data-cart-count], cart-count, [class*="cart" i][class*="count" i], [class*="cart" i] [class*="count" i], [class*="cart" i][class*="indicator" i], [class*="cart" i] [class*="indicator" i]'));
      links.forEach(a => a.querySelectorAll('*').forEach(e => { if (MARK.test(e.getAttribute('class') || '') || /^\(?\d+\)?$/.test(e.textContent.trim())) spots.add(e); }));
      for (const el of spots) {
        const text = el.textContent.trim();
        // Only elements that hold nothing but a number (or nothing at all).
        if (el instanceof SVGElement || el.children.length || !/^\(?\d*\)?$/.test(text) || el.closest('[class*="quantity" i], [class*="qty" i], form')) continue;
        const inLink = links.some(a => a.contains(el));
        // An empty one may be a plain dot: it gets shown, not filled.
        if (text) el.textContent = /\(/.test(text) ? `(${cart.item_count})` : cart.item_count;
        else if (!inLink) continue;
        for (let p = el, k = 0; p && k < 3; p = p.parentElement, k++) {
          const cls = p.getAttribute('class') || '';
          if (!MARK.test(cls)) break;
          p.classList.remove('hidden', 'hide', 'is-hidden', 'visually-hidden', 'opacity-0');
          // "is-visible" and "name--visible" are how themes switch a dot on.
          if (!text) cls.split(/\s+/).filter(c => MARK.test(c) && !c.includes('--')).forEach(c => p.classList.add('is-visible', `${c}--visible`));
          p.hidden = false;
        }
      }
    }

    let toastTimer = 0;
    function toast(text, link) {
      const el = $('.toast');
      el.innerHTML = `<span>${esc(text)}</span>${link ? `<a href="${esc(cartUrl)}">${esc(T.view)}</a>` : ''}`;
      el.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { el.hidden = true; }, 8000);
    }
    const failText = err => (err && err.shop) || T.error;

    async function addToCart(variantIds) {
      const res = await fetch(`${cartUrl}/add.js`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items: variantIds.map(id => ({ id, quantity: 1 })) }),
      });
      if (!res.ok) {
        // The shop says why in its own words ("only 1 left, already in your cart").
        const j = await res.json().catch(() => ({}));
        throw Object.assign(new Error('cart'), { shop: typeof j.description === 'string' ? j.description.slice(0, 160) : '' });
      }
      cartChanged = true;
      // Themes listen for different events; these cover the common ones.
      for (const ev of ['cart:refresh', 'cart:updated', 'theme:cart:refresh']) document.dispatchEvent(new CustomEvent(ev, { bubbles: true }));
      window.dispatchEvent(new CustomEvent('skystyle:added', { detail: { variants: variantIds } }));
      refreshCart();
      say(T.added, true);
    }
    function say(text, link) {
      $('.msg').innerHTML = esc(text) + (link ? ` · <a href="${esc(cartUrl)}">${esc(T.view)}</a>` : '');
      toast(text, link);
    }
    async function cartIds() {
      const cart = await getJSON(`${cartUrl}.js`).catch(() => null);
      return new Set(((cart && cart.items) || []).map(x => Number(x.variant_id || x.id)));
    }

    const missing = () => others().filter(id => !chosen[id] && cards[id].variants.length > 1);
    const rowOf = id => [...root.querySelectorAll('li')].find(li => li.dataset.h === id);
    // The big button says what happens next: add the look, pick the sizes, or go to the cart.
    function drawAll() {
      const done = ownAdded && others().every(id => chosen[id] === 'added');
      $('.all').textContent = done ? T.view : waiting ? T.pick : T.addAll;
      $('.all').disabled = busy;
      const open = waiting ? missing() : [];
      root.querySelectorAll('li').forEach(li => {
        const need = open.includes(li.dataset.h);
        li.classList.toggle('need', need);
        if (need) li.querySelector('.sizes').hidden = false;
      });
    }
    afterDraw = drawAll;
    function showMissing() {
      const row = rowOf(missing()[0]);
      const box = row && row.getBoundingClientRect();
      if (box && (box.top < 110 || box.bottom > innerHeight - 90)) row.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }

    async function addPiece(id, variant) {
      if (busy) return;
      busy = true;
      drawAll();
      try {
        await addToCart([variant]);
        countAdd([id]);
        chosen[id] = 'added';
        const li = rowOf(id);
        if (li) {
          const b = li.querySelector('.add');
          b.classList.add('done');
          b.textContent = '✓';
          const s = li.querySelector('.sizes');
          if (s) s.hidden = true;
        }
      } catch (err) {
        // Refused because it is already in the cart: then it counts as added.
        const there = (await cartIds()).has(Number(variant));
        if (there) { chosen[id] = 'added'; cartChanged = true; refreshCart(); draw(); upgradePhotos(); } else {
          delete chosen[id];
          const li = rowOf(id);
          if (li) li.querySelectorAll('.sz').forEach(b => b.classList.remove('on'));
        }
        say(failText(err), there);
      }
      busy = false;
      drawAll();
    }

    async function addLook() {
      if (busy) return;
      const ids = others().filter(id => chosen[id] !== 'added');
      if (missing().length) {
        waiting = true;
        $('.msg').textContent = '';
        drawAll();
        showMissing();
        return;
      }
      waiting = false;
      busy = true;
      drawAll();
      // Whatever is already in the cart is left out: asking for a second one of the
      // last piece in stock would make the shop refuse the whole look.
      const before = await cartIds();
      const pick = id => Number(chosen[id] || cards[id].variants[0].id);
      const fresh = ids.filter(id => !before.has(pick(id)));
      const variants = fresh.map(pick);
      // The page's own size choice counts for the product on the page.
      const form = buyForm(current);
      const own = form && form.querySelector('[name=id]');
      // Only ever a variant of this product: the form found may sell something else.
      // Without a readable choice it is the one themes start on, the first in stock.
      const sells = id => current.variants.some(v => v.id === id);
      const ownId = [own && Number(own.value), Number(new URLSearchParams(location.search).get('variant'))].find(sells)
        || (current.variants.find(v => v.available) || {}).id;
      if (ownId && !ownAdded && !before.has(ownId)) variants.unshift(ownId);
      try {
        if (variants.length) {
          await addToCart(variants);
          countAdd(fresh, true);
        } else say(T.added, true);
        ids.forEach(id => { chosen[id] = 'added'; });
        ownAdded = true;
      } catch (err) {
        // The shop may have added some of the pieces before it ran into one it can't
        // sell. The cart itself says which, so the block shows what is really in it.
        const now = await cartIds();
        const got = ids.filter(id => now.has(pick(id)));
        countAdd(got.filter(id => fresh.includes(id)));
        got.forEach(id => { chosen[id] = 'added'; });
        if (!ownId || now.has(ownId)) ownAdded = true;
        if (variants.some(v => now.has(v))) { cartChanged = true; refreshCart(); }
        say(failText(err), now.size > 0);
      }
      draw();
      upgradePhotos();
      busy = false;
      drawAll();
    }

    root.addEventListener('click', e => {
      if (e.target.closest('.model')) { count({ t: 'model' }); showWorn(true); return; }
      if (e.target.closest('.pic, .nm')) { count({ t: 'click' }); return; }
      if (e.target.closest('.again')) {
        if (busy) return;
        n = (n + 1) % looks.length;
        waiting = false;
        count({ t: 'another' });
        $('ul').classList.add('fade');
        setTimeout(() => { draw(); upgradePhotos(); $('ul').classList.remove('fade'); }, 220);
        $('.msg').textContent = '';
        return;
      }
      const add = e.target.closest('[data-add]');
      if (add && !add.classList.contains('done')) {
        const id = add.dataset.add;
        if (cards[id].variants.length === 1) addPiece(id, cards[id].variants[0].id);
        else { const s = rowOf(id).querySelector('.sizes'); s.hidden = !s.hidden; }
        return;
      }
      const sz = e.target.closest('.sz');
      if (sz) {
        if (busy) return;
        const li = sz.closest('li');
        const id = li.dataset.h;
        li.querySelectorAll('.sz').forEach(b => b.classList.toggle('on', b === sz));
        chosen[id] = Number(sz.dataset.v);
        // While the whole look is waiting for sizes, the last one picked adds it all.
        if (!waiting) addPiece(id, chosen[id]);
        else if (missing().length) { drawAll(); showMissing(); } else addLook();
        return;
      }
      if (e.target.closest('.all')) {
        if (ownAdded && others().every(id => chosen[id] === 'added')) location.assign(cartUrl);
        else addLook();
      }
    });

    window.dispatchEvent(new CustomEvent('skystyle:shown', { detail: { product: self.id, looks: looks.length, ms } }));
  }

  // The look is a nice-to-have: wait for the page to settle and never break it.
  const start = () => run().catch(err => { if (cfg.debug) console.warn('[SkyStyle]', err); });
  window.SkyStyleWidget = { label, card, start };
  if (cfg.manual) return;
  if (document.readyState === 'complete') setTimeout(start, 0);
  else window.addEventListener('load', () => setTimeout(start, 0), { once: true });
})();
