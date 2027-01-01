// Veltita store widget: one script tag on a Shopify store.
//
//   <script src="https://veltita.com/widget.js" data-city="Eindhoven"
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
//   3. our engine (engine_shop.js, same rules as the app) builds looks around the
//      product on the page, from pieces that are in stock right now.
// Sold-out pieces never reach the engine, so they leave the look by themselves.
//
// Options come from data- attributes on the script tag, or from
// window.SkyStyleConfig = { city, lat, lon, fit, lang, mount, exclude, weather, engine }.
//   fit: women | men | unisex (default: read from the product tags, else unisex)
//   mount: a CSS selector to put the block in (default: after the add to cart form)
//   exclude: product handles to keep out of looks (gift cards, samples ...)
//   pins: { product handle: [handles] }, a look of the shop's own that comes first on that page
//   ready: '1' for a shop with an agreement: the first look on its most viewed products has a photo
//          made beforehand, and stays first. Other looks have a photo button only when live drawing is open for the shop
//   notes: '1' for a sentence from the AI stylist above the look (paid per note, off for the first shops)
//   waitName: the name that slowly fills in while a model photo is being made (default: the shop's)
//   taste: 'off' to never learn from what a shopper looks at (default: only when the shop's
//          own cookie choice allows preferences)
//   weather: { feelsLike, wind, rain, sky } to pin the weather (previews, tests)
//   engine: the URL of engine_shop.js, for stores that host it themselves
(function () {
  'use strict';
  if (window.__skystyleWidget) return;
  window.__skystyleWidget = true;

  const script = document.currentScript;
  const data = (script && script.dataset) || {};
  const cfg = Object.assign({}, data, window.SkyStyleConfig || {});
  const BASE = cfg.base || (script && script.src ? new URL('.', script.src).href : 'https://veltita.com/');
  // The engine in one small file, made by build_engine.py (which also fills in this version).
  const ENGINE_BUILD = 'b6656ea0f8';
  const CATALOG_TTL = 20 * 60 * 1000; // after this the catalog is read again, behind the looks
  const CATALOG_OLD = 24 * 60 * 60 * 1000; // older than this it is no longer shown first
  const WEATHER_TTL = 6 * 60 * 60 * 1000;
  const MAX_PAGES = 12; // 250 products each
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
    en: { title: 'Complete the look', another: 'Another idea', swap: 'Swap', whole: n => `Whole look, ${n} pieces`, addAll: 'Add the look to cart', add: 'Add', size: 'Size', pick: 'Pick a size for each piece', added: 'Added to your cart', view: 'View cart', today: 'Styled for the weeks ahead', by: 'Looks by Veltita', error: 'Could not add it, please try again', model: 'See it on a model', modelWait: 'Your photo is on its way. Feel free to keep browsing.', modelReady: 'Your photo is ready', modelSee: 'See it', modelNote: 'Made with AI from the shop’s own product photos. Small details can differ.', modelFail: 'Couldn’t make it right now, try again in a bit', modelNear: n => `The details of ${n} are a little different here. The product photo shows the exact piece.`, modelNot: 'This photo wasn’t good enough to show. Try it with another look', stylist: 'Stylist’s note', setMine: 'Choose your size once', setWhy: 'No more picking a size for every piece', change: 'Change', ownOut: 'This piece is sold out in {m}. Pick another size above, or tap again to add it in {x}.', mine: 'My sizes', fitHint: 'Looks only use pieces in stock in your size. Saved on this device.', few: 'Not enough left in your sizes, so some pieces come in others.', gTop: 'Tops and jackets', gBottom: 'Trousers, skirts, dresses', gShoes: 'Shoes', done: 'Done', day: 'Everyday', smart: 'Dressed up', colour: 'With colour', less: 'Easy on the budget', wShoes: 'The shoes are water-resistant, ready for rainy days.', wCoat: 'The coat is water-resistant, ready for rainy days.', wWind: 'The coat keeps the wind out, good for breezy days.', wWarm: 'A thick coat that keeps you warm in the cold.', wLess: '{m} less than the first look.', wTaste: 'Picked with the colours you looked at.' },
    nl: { title: 'Maak de look compleet', another: 'Ander idee', swap: 'Wissel', whole: n => `Hele look, ${n} items`, addAll: 'Voeg de look toe', add: 'Voeg toe', size: 'Maat', pick: 'Kies een maat per item', added: 'Toegevoegd aan je winkelmand', view: 'Bekijk winkelmand', today: 'Gestyled voor de komende weken', by: 'Looks door Veltita', error: 'Toevoegen lukte niet, probeer het opnieuw', model: 'Bekijk het op een model', modelWait: 'Je foto is onderweg. Kijk gerust verder.', modelReady: 'Je foto is klaar', modelSee: 'Bekijk', modelNote: 'Met AI gemaakt van de eigen productfoto’s. Kleine details kunnen afwijken.', modelFail: 'Dat lukte nu niet, probeer het zo nog eens', modelNear: n => `De details van ${n} zijn hier net iets anders. Op de productfoto zie je het precieze item.`, modelNot: 'Deze foto was niet goed genoeg om te laten zien. Probeer het met een andere look', stylist: 'Tip van de stylist', setMine: 'Kies één keer je maat', setWhy: 'Dan hoef je dat niet meer per item te doen', change: 'Wijzig', ownOut: 'Dit item is uitverkocht in {m}. Kies hierboven een andere maat, of tik nog eens om {x} toe te voegen.', mine: 'Mijn maten', fitHint: 'Looks met alleen items die er in jouw maat zijn. Bewaard op dit apparaat.', few: 'Er is te weinig in jouw maten, dus sommige items zijn er alleen in een andere maat.', gTop: 'Tops en jassen', gBottom: 'Broeken, rokken, jurken', gShoes: 'Schoenen', done: 'Klaar', day: 'Voor elke dag', smart: 'Netjes', colour: 'Met kleur', less: 'Budgetvriendelijk', wShoes: 'De schoenen kunnen tegen water, klaar voor regen.', wCoat: 'De jas kan tegen water, klaar voor regen.', wWind: 'De jas houdt de wind tegen, fijn als het waait.', wWarm: 'Een dikke jas die je warm houdt in de kou.', wLess: '{m} minder dan de eerste look.', wTaste: 'Gekozen met de kleuren die je bekeek.' },
    de: { title: 'Komplettiere den Look', another: 'Andere Idee', swap: 'Tauschen', whole: n => `Ganzer Look, ${n} Teile`, addAll: 'Look in den Warenkorb', add: 'Hinzufügen', size: 'Größe', pick: 'Wähle für jedes Teil eine Größe', added: 'Im Warenkorb', view: 'Zum Warenkorb', today: 'Gestylt für die nächsten Wochen', by: 'Looks von Veltita', error: 'Hat nicht geklappt, bitte nochmal versuchen', model: 'Am Model ansehen', modelWait: 'Dein Foto ist unterwegs. Stöbere ruhig weiter.', modelReady: 'Dein Foto ist fertig', modelSee: 'Ansehen', modelNote: 'Mit KI aus den eigenen Produktfotos des Shops erstellt. Kleine Details können abweichen.', modelFail: 'Hat gerade nicht geklappt, bitte gleich nochmal versuchen', modelNear: n => `Die Details von ${n} sind hier etwas anders. Das genaue Teil zeigt das Produktfoto.`, modelNot: 'Dieses Foto war nicht gut genug. Versuch es mit einem anderen Look', stylist: 'Tipp der Stylistin', setMine: 'Wähle deine Größe einmal', setWhy: 'Dann musst du sie nicht bei jedem Teil wählen', change: 'Ändern', ownOut: 'Dieses Teil ist in {m} ausverkauft. Wähle oben eine andere Größe oder tippe nochmal, um {x} zu nehmen.', mine: 'Meine Größen', fitHint: 'Looks nur mit Teilen, die es in deiner Größe gibt. Auf diesem Gerät gespeichert.', few: 'In deinen Größen ist zu wenig da, einige Teile gibt es nur in anderen.', gTop: 'Oberteile und Jacken', gBottom: 'Hosen, Röcke, Kleider', gShoes: 'Schuhe', done: 'Fertig', day: 'Für jeden Tag', smart: 'Schick', colour: 'Mit Farbe', less: 'Preiswert', wShoes: 'Die Schuhe halten Wasser ab, bereit für Regentage.', wCoat: 'Die Jacke hält Wasser ab, bereit für Regentage.', wWind: 'Die Jacke hält den Wind ab, gut für windige Tage.', wWarm: 'Eine dicke Jacke, die in der Kälte warm hält.', wLess: '{m} weniger als der erste Look.', wTaste: 'Ausgewählt nach den Farben, die du dir angesehen hast.' },
    fr: { title: 'Complétez le look', another: 'Une autre idée', swap: 'Remplacer', whole: n => `Le look complet, ${n} pièces`, addAll: 'Ajouter le look au panier', add: 'Ajouter', size: 'Taille', pick: 'Choisissez une taille pour chaque pièce', added: 'Ajouté au panier', view: 'Voir le panier', today: 'Pensé pour les semaines à venir', by: 'Looks par Veltita', error: 'Ajout impossible, réessayez', model: 'Voir sur un mannequin', modelWait: 'Votre photo arrive. Vous pouvez continuer à regarder.', modelReady: 'Votre photo est prête', modelSee: 'Voir', modelNote: 'Créé par IA à partir des photos produits de la boutique. De petits détails peuvent varier.', modelFail: 'Impossible pour le moment, réessayez dans un instant', modelNear: n => `Les détails de ${n} sont un peu différents ici. La photo produit montre la pièce exacte.`, modelNot: 'Cette photo n’était pas assez réussie. Essayez avec un autre look', stylist: 'Le conseil de la styliste', setMine: 'Choisissez votre taille une fois', setWhy: 'Plus besoin de la choisir pour chaque pièce', change: 'Modifier', ownOut: 'Cette pièce est épuisée en {m}. Choisissez une autre taille plus haut, ou appuyez encore pour prendre {x}.', mine: 'Mes tailles', fitHint: 'Des looks avec seulement des pièces en stock dans votre taille. Enregistré sur cet appareil.', few: 'Il reste trop peu de pièces dans vos tailles, certaines n’existent que dans une autre.', gTop: 'Hauts et vestes', gBottom: 'Pantalons, jupes, robes', gShoes: 'Chaussures', done: 'OK', day: 'Pour tous les jours', smart: 'Habillé', colour: 'En couleur', less: 'Petit budget', wShoes: 'Les chaussures résistent à l’eau, prêtes pour la pluie.', wCoat: 'Le manteau résiste à l’eau, prêt pour la pluie.', wWind: 'Le manteau coupe le vent, bien pour les jours venteux.', wWarm: 'Un manteau épais qui tient chaud quand il fait froid.', wLess: '{m} de moins que le premier look.', wTaste: 'Choisi selon les couleurs que vous avez regardées.' },
    es: { title: 'Completa el look', another: 'Otra idea', swap: 'Otra opción', whole: n => `Look completo, ${n} prendas`, addAll: 'Añadir el look a la cesta', add: 'Añadir', size: 'Talla', pick: 'Elige una talla para cada prenda', added: 'Añadido a la cesta', view: 'Ver cesta', today: 'Pensado para las próximas semanas', by: 'Looks de Veltita', error: 'No se pudo añadir, inténtalo de nuevo', model: 'Verlo en una modelo', modelWait: 'Tu foto está en camino. Puedes seguir mirando.', modelReady: 'Tu foto está lista', modelSee: 'Ver', modelNote: 'Creado con IA a partir de las fotos de producto de la tienda. Pueden variar pequeños detalles.', modelFail: 'No se pudo ahora, inténtalo en un momento', modelNear: n => `Los detalles de ${n} son algo distintos aquí. La foto del producto muestra la prenda exacta.`, modelNot: 'Esta foto no salió lo bastante bien. Prueba con otro look', stylist: 'Nota de la estilista', setMine: 'Elige tu talla una sola vez', setWhy: 'Ya no tendrás que elegirla en cada prenda', change: 'Cambiar', ownOut: 'Esta prenda está agotada en {m}. Elige otra talla arriba o toca otra vez para añadirla en {x}.', mine: 'Mis tallas', fitHint: 'Looks solo con prendas disponibles en tu talla. Guardado en este dispositivo.', few: 'Queda poco en tus tallas, así que algunas prendas están en otra.', gTop: 'Tops y chaquetas', gBottom: 'Pantalones, faldas, vestidos', gShoes: 'Zapatos', done: 'Listo', day: 'Para cada día', smart: 'Arreglado', colour: 'Con color', less: 'Buen precio', wShoes: 'Los zapatos resisten el agua, listos para la lluvia.', wCoat: 'El abrigo resiste el agua, listo para la lluvia.', wWind: 'El abrigo corta el viento, bien para días ventosos.', wWarm: 'Un abrigo grueso que mantiene el calor cuando hace frío.', wLess: '{m} menos que el primer look.', wTaste: 'Elegido según los colores que has mirado.' },
    it: { title: 'Completa il look', another: 'Un’altra idea', swap: 'Sostituisci', whole: n => `Look completo, ${n} capi`, addAll: 'Aggiungi il look al carrello', add: 'Aggiungi', size: 'Taglia', pick: 'Scegli una taglia per ogni capo', added: 'Aggiunto al carrello', view: 'Vai al carrello', today: 'Pensato per le prossime settimane', by: 'Look di Veltita', error: 'Non è stato possibile aggiungerlo, riprova', model: 'Guardalo indossato', modelWait: 'La foto sta arrivando. Continua pure a guardare.', modelReady: 'La foto è pronta', modelSee: 'Guarda', modelNote: 'Creato con l’IA dalle foto prodotto del negozio. Piccoli dettagli possono variare.', modelFail: 'Non è stato possibile ora, riprova tra poco', modelNear: n => `I dettagli di ${n} qui sono un po’ diversi. La foto prodotto mostra il capo esatto.`, modelNot: 'Questa foto non è venuta abbastanza bene. Prova con un altro look', stylist: 'Il consiglio della stylist', setMine: 'Scegli la tua taglia una volta', setWhy: 'Non dovrai più sceglierla per ogni capo', change: 'Modifica', ownOut: 'Questo capo è esaurito in {m}. Scegli un’altra taglia sopra o tocca di nuovo per aggiungerlo in {x}.', mine: 'Le mie taglie', fitHint: 'Look solo con capi disponibili nella tua taglia. Salvato su questo dispositivo.', few: 'È rimasto poco nelle tue taglie, quindi alcuni capi ci sono solo in un’altra.', gTop: 'Top e giacche', gBottom: 'Pantaloni, gonne, abiti', gShoes: 'Scarpe', done: 'Fatto', day: 'Per tutti i giorni', smart: 'Elegante', colour: 'Con colore', less: 'A buon prezzo', wShoes: 'Le scarpe resistono all’acqua, pronte per la pioggia.', wCoat: 'Il cappotto resiste all’acqua, pronto per la pioggia.', wWind: 'Il cappotto ripara dal vento, bene nei giorni ventosi.', wWarm: 'Un cappotto pesante che tiene caldo quando fa freddo.', wLess: '{m} in meno del primo look.', wTaste: 'Scelto in base ai colori che hai guardato.' },
    pl: { title: 'Dopełnij stylizację', another: 'Inny pomysł', swap: 'Zamień', whole: n => `Cała stylizacja, ${n} rzeczy`, addAll: 'Dodaj stylizację do koszyka', add: 'Dodaj', size: 'Rozmiar', pick: 'Wybierz rozmiar dla każdej rzeczy', added: 'Dodano do koszyka', view: 'Zobacz koszyk', today: 'Na najbliższe tygodnie', by: 'Stylizacje Veltita', error: 'Nie udało się dodać, spróbuj ponownie', model: 'Zobacz na modelce', modelWait: 'Zdjęcie już powstaje. Możesz oglądać dalej.', modelReady: 'Zdjęcie jest gotowe', modelSee: 'Zobacz', modelNote: 'Stworzone przez AI ze zdjęć produktów sklepu. Drobne szczegóły mogą się różnić.', modelFail: 'Teraz się nie udało, spróbuj za chwilę', modelNear: n => `Szczegóły ${n} są tu trochę inne. Dokładny wygląd pokazuje zdjęcie produktu.`, modelNot: 'To zdjęcie nie wyszło wystarczająco dobrze. Spróbuj z inną stylizacją', stylist: 'Rada stylistki', setMine: 'Wybierz swój rozmiar raz', setWhy: 'Nie musisz go wybierać przy każdej rzeczy', change: 'Zmień', ownOut: 'Tej rzeczy nie ma w rozmiarze {m}. Wybierz inny rozmiar powyżej albo dotknij jeszcze raz, żeby dodać {x}.', mine: 'Moje rozmiary', fitHint: 'Stylizacje tylko z rzeczy dostępnych w twoim rozmiarze. Zapisane na tym urządzeniu.', few: 'W twoich rozmiarach zostało za mało, więc niektóre rzeczy są w innym.', gTop: 'Góry i kurtki', gBottom: 'Spodnie, spódnice, sukienki', gShoes: 'Buty', done: 'Gotowe', day: 'Na co dzień', smart: 'Elegancko', colour: 'Z kolorem', less: 'Na każdą kieszeń', wShoes: 'Buty są odporne na wodę, gotowe na deszcz.', wCoat: 'Kurtka jest odporna na wodę, gotowa na deszcz.', wWind: 'Kurtka chroni przed wiatrem, dobra na wietrzne dni.', wWarm: 'Grube okrycie, które grzeje w zimne dni.', wLess: '{m} mniej niż pierwsza stylizacja.', wTaste: 'Dobrane do kolorów, które oglądasz.' },
    tr: { title: 'Kombini tamamla', another: 'Başka bir fikir', swap: 'Başkası', whole: n => `Tüm kombin, ${n} parça`, addAll: 'Kombini sepete ekle', add: 'Ekle', size: 'Beden', pick: 'Her parça için beden seç', added: 'Sepetine eklendi', view: 'Sepete git', today: 'Önümüzdeki haftaların havasına göre', by: 'Kombinler Veltita', error: 'Eklenemedi, tekrar dene', model: 'Modelin üzerinde gör', modelWait: 'Fotoğrafın hazırlanıyor. Gezmeye devam edebilirsin.', modelReady: 'Fotoğrafın hazır', modelSee: 'Gör', modelNote: 'Mağazanın kendi ürün fotoğraflarından yapay zekâyla üretildi. Küçük ayrıntılar farklı olabilir.', modelFail: 'Şu an olmadı, birazdan tekrar dene', modelNear: n => `${n}: detayları bu fotoğrafta biraz farklı. Aslını ürün resminde görebilirsin.`, modelNot: 'Bu fotoğraf yeterince iyi çıkmadı. Başka bir kombinle dene', stylist: 'Stilistin notu', setMine: 'Bedenini bir kez seç', setWhy: 'Her parçada ayrı ayrı seçme', change: 'Değiştir', ownOut: 'Bu parçanın {m} bedeni tükendi. Yukarıdan başka beden seç veya {x} eklemek için bir daha dokun.', mine: 'Bedenlerim', fitHint: 'Kombinleri senin bedenindeki parçalarla yapıyoruz. Bedenlerin bu cihazda kalır.', few: 'Bedeninde az parça kaldı, şimdilik diğer bedenleri de gösteriyoruz.', gTop: 'Üst ve ceket', gBottom: 'Pantolon, etek, elbise', gShoes: 'Ayakkabı', done: 'Tamam', day: 'Günlük', smart: 'Şık', colour: 'Renkli', less: 'Bütçe dostu', wShoes: 'Ayakkabı suya dayanıklı, yağmurlu günlere hazır.', wCoat: 'Dış giyim suya dayanıklı, yağmurlu günlere hazır.', wWind: 'Dış giyim rüzgarı keser, rüzgarlı günlerde rahat.', wWarm: 'Kalın dış giyim soğukta sıcak tutar.', wLess: 'İlk kombinden {m} daha uygun.', wTaste: 'Baktığın renklere göre seçtik.' },
  };
  const lang = String(cfg.lang || document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  const T = COPY[lang] || COPY.en;

  // ---------- labelling a store product ----------
  // Rules run over the title and product type first (they name the garment),
  // then the description and tags for material, pattern and fit.
  const SKIP = /\b((?:beauty|make-?up|cosmetics?|toiletry|laundry|lunch) ?(?:bags?|cases?|pouch|pouches|tas|tasje)|toilettas(?:je)?|toiletry|trousse de (?:toilette|maquillage)|kulturtasche|kosmetiktasche|neceser|mystery box|cadeauverpakking|socks?|sokken|chaussettes|gift ?card|cadeaukaart|cards?|posters?|flowers?|candles?|necklaces?|earrings?|bracelets?|rings?|charms?|pendants?|jewel(le)?ry|sieraden|reading glasses|leesbril|kids|baby|gloves?|handschoenen|mittens?|wanten|headband|hair ?clip|scrunchie|keychain|sleutelhanger|mug|book|perfume|parfum|candle|lingerie|pyjamas?|pajamas?|bra|bralettes?|briefs?|underwear|bikini|swim|straps?|extra|gift ?wrap|gift ?box|vouchers?|samples?|hangers?|keyrings?|spray|care kit|stickers?|nails?|nail polish|tanning|sunscreen|lotion|shampoo|conditioner|serum|deodorant|mascara|lipstick|soap|diffuser|body (cream|wash|oil|butter|scrub|milk|mist))\b/i;
  // Shelves with no clothes on them, whatever a title there sounds like ("top coat", "Es Cap").
  const OTHER_SHELF = /\b(beauty|cosmetics?|make-?up|skin ?care|hair ?care|body ?care|nail \w+|home|living|interior|kitchen|garden|electronics?|stationery|food|toys?|verzorging|wonen)\b/i;
  // Shops without product types mark their hair and skin care in the tags.
  const CARE_TAG = /^(hair|skin|body) ?(care|products?)$|^(haar|huid)(producten|verzorging)$|^(shampoo|cosmetics|make-?up)$/i;
  const KINDS = [
    // [pattern, slot, kind]  first match wins, so specific words come first
    [/\b((?:mini|midi|maxi)?dress|jurk|robe|kleid|vestido|abito)\b/i, 'bottom', 'dress'],
    [/\b(jumpsuit|boiler ?suits?|waders|overalls?|salopette|dungarees?|playsuit|combinaison)\b/i, 'bottom', 'jumpsuit'],
    [/\b(skirt|skorts?|broekrok|rok|jupe|rock|falda|gonna)\b/i, 'bottom', 'skirt'],
    [/\b(jeans|denim pants?|spijkerbroek)\b/i, 'bottom', 'jeans'],
    [/\b(leggings?)\b/i, 'bottom', 'leggings'],
    [/\b(shorts|jorts|bermuda)\b/i, 'bottom', 'shorts'],
    [/\b(chinos?)\b/i, 'bottom', 'chinos'],
    [/\b(trousers?|pants?|broek|pantalon|hose|joggers?|sweat ?pants?|track ?pants?|culottes?)\b/i, 'bottom', 'trousers'],
    [/\b(trench ?coat|trench|rain ?coat|regenjas)\b/i, 'outer', 'trench'],
    [/\b(puffer|pufferja(s|ck)|down jacket|donsjas|doudoune|padded coat)\b/i, 'outer', 'puffer'],
    [/\b(parka)\b/i, 'outer', 'parka'],
    [/\b(wrap coat)\b/i, 'outer', 'wrapcoat'],
    [/\b(coat|overcoat|topcoat|peacoat|caban|mantel|manteau|\w*jas)\b/i, 'outer', 'coat'],
    [/\b(blazer|colbert)\b/i, 'outer', 'blazer'],
    [/\b(bomber)\b/i, 'outer', 'bomber'],
    [/\b(windbreaker|anorak)\b/i, 'outer', 'windbreaker'],
    [/\b(gilet|bodywarmer|body warmer|quilted vest|padded vest|puffer vest)\b/i, 'outer', 'vest'],
    [/\b(jacket|jack|\w*jasje|veste|blouson|shacket|overshirt)\b/i, 'outer', 'jacket'],
    [/\b(knitted vest|knit vest|spencer|waistcoat|slipover|sleeveless sweater)\b/i, 'mid', 'vest'],
    [/\b(cardigan|cardi|vest)\b/i, 'mid', 'cardigan'],
    [/\b(hoodie|hooded)\b/i, 'top', 'hoodie'],
    [/\b(sweaters?|jumper|pullover|knit|knitwear|trui|coltrui|turtleneck|rollneck|col roul[eé]|maglione)\b/i, 'top', 'sweater'],
    [/\b(sweatshirt|sweat|crew ?neck|crew)\b/i, 'top', 'sweatshirt'],
    [/\b(blouses?|bluse|blusa)\b/i, 'top', 'blouse'],
    [/\b(short[- ]sleeve(d)? shirt)\b/i, 'top', 'shortshirt'],
    [/(^|[^-\w]|\w\w-)(shirt|overhemd|chemise|hemd|camicia|camisa)\b/i, 'top', 'shirt'],
    [/\b(polo)\b/i, 'top', 'polo'],
    [/\b(bandeau|strapless top|tank ?tops?|tank|singlet|camisole|cami|hemdje)\b/i, 'top', 'tank'],
    [/\b(long ?sleeves?|longsleeve)\b/i, 'top', 'longsleeve'],
    [/\b(t-?shirts?|tee|tshirt)\b/i, 'top', 'tee'],
    [/\btops?\b|(^|[^-\w])body(suit)?\b/i, 'top', 'longsleeve'],
    [/\b(sneakers?|trainers?|baskets)\b/i, 'shoes', 'sneaker'],
    [/\b(chelsea)\b/i, 'shoes', 'chelsea'],
    [/\b(boots?|laarzen|laars|enkellaars|bottines?|stiefel\w*|botas?)\b/i, 'shoes', 'boot'],
    [/\b(loafers?|moccasins?|mocassins?)\b/i, 'shoes', 'loafer'],
    [/\b(ballerinas?|ballet flats?|flats|mary ?janes?)\b/i, 'shoes', 'flat'],
    [/\b(heels?|pumps?|slingbacks?|hakken|escarpins)\b/i, 'shoes', 'heel'],
    [/\b(espadrilles?)\b/i, 'shoes', 'espadrille'],
    [/\b(sandals?|sandalen)\b/i, 'shoes', 'sandal'],
    [/\b(clogs?|slides?|slippers?|mules?|slippers)\b/i, 'shoes', 'slide'],
    [/\b(umbrella|paraplu)\b/i, 'accessory', 'umbrella'],
    [/\b(tote|shopper)\b/i, 'accessory', 'tote'],
    [/\b(cross-?body|crossbody|schoudertas)\b/i, 'accessory', 'crossbody'],
    [/\b(bags?|tas|tasje|handbag|purse|clutch|pouch|sacoche|backpack|rucksack|rugzak|sac|tasche|bolso)\b/i, 'accessory', 'bag'],
    [/\b(scarf|scarves|sjaal|shawl|[eé]charpe|foulard|stole|bandana|schal)\b/i, 'accessory', 'scarf'],
    [/\b(beanie|toque|muts|bonnet|m[uü]tze)\b/i, 'accessory', 'beanie'],
    [/\b(bucket hat)\b/i, 'accessory', 'bucket'],
    [/\b(straw hat)\b/i, 'accessory', 'strawhat'],
    [/\b(cap|baseball cap|dad hat)\b/i, 'accessory', 'cap'],
    [/\b(sunglass(?:es)?(?! (?:cord|chain|case|strap|holder)s?\b)|zonnebril|lunettes de soleil)\b/i, 'accessory', 'sunglasses'],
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

  // The colour of a piece that is shown and sold: the first one in stock. When that one has no
  // photo of its own and the first photo is another colour's, it is the colour in the photo.
  const fileOf = u => String(u || '').split('?')[0].split('/').pop();
  const photoOf = v => (v.featured_image && v.featured_image.src) || '';
  function soldColor(p) {
    const i = (p.options || []).findIndex(o => COLOR_OPT.test(typeof o === 'string' ? o : o.name));
    if (i < 0) return null;
    const of = v => v[`option${i + 1}`], inStock = (p.variants || []).filter(v => v.available);
    const first = inStock.length ? of(inStock[0]) : null;
    if (first == null || inStock.some(v => of(v) === first && photoOf(v))) return first;
    const top = (p.images || [])[0], lead = fileOf(typeof top === 'string' ? top : top && top.src);
    const inLead = v => photoOf(v) && fileOf(photoOf(v)) === lead;
    if (!lead || !p.variants.some(inLead)) return first;
    const seen = inStock.find(inLead) || inStock.find(photoOf);
    return seen ? of(seen) : first;
  }

  // The shop sells it over the counter only: the cart would refuse it.
  const SHOP_ONLY = /^in[-_ ]?store[-_ ]?only$|^only[-_ ]?in[-_ ]?store$|^alleen in (de )?winkel$/i;

  const WARM_CLOTH = /\b(wool|wol|cashmere|merino|alpaca|mohair|teddy|shearling|sherpa|fleece|lined|gevoerd|padded|quilted|down|dons|thermal|chunky|thick|boiled)\b/i;
  const SPRING_TAG = /^(pre[- ]?|high[- ]?)?(spring|summer|voorjaar|lente|zomer|ss)([-\/ ]?(summer|zomer))?[- ']*(20)?(\d\d)?$/i;
  const COLD_TAG = /(^|[^\p{L}])(pre[- ]?)?(fall|autumn|winter|herfst|najaar|aw|fw)(?!\p{L})/iu;
  const NOT_CLOTH = /\b(combine|pair|wear|style|styling ?tip|layer|combineer|draag|stylingtip|over|under|onder|lining|voering)\b/i;
  const LIGHT_CLOTH = /\b(?:licht\s+|(?:light(?:weight)?|lichte|lichtgewicht|luchtige?)\s+(?:(?!(?:gr[ae]y|blue|brown|pink|green|beige|khaki|taupe|wash|grijze?|blauwe?|bruine?|roze|groene?|stretch\w*|elasti\w+|sheen|shiny|glan\w+)\b)[\w-]+\s+){0,2})[\w-]*(fabric|cloth|cotton|twill|nylon|polyester|viscose|lyocell|tencel|blend|poplin|stof|katoen|linnen)/i;
  // A shelf that only says "shoes", in the languages shops use, and what hangs next to them there.
  const SHOE_SHELF = /\b(shoes?|footwear|schoen(en)?|schuhe?|chaussures?|zapatos?|scarpe|calzature|buty|obuwie)\b/i;
  const SHOE_TAG = /^((wo)?men'?s|dames|heren|damen|herren|female|male)?[- ]*(shoes?|footwear|schoenen|schuhe|chaussures|zapatos|scarpe|calzature|buty|obuwie)$/i;
  const MEN = /(^|[^\p{L}])(men|mens|male|heren|mannen|hommes?|herren|hombres?|uom[oi](ni)?|m[eę][zż]czy[zź]n\p{L}*|m[eę]sk\p{L}+|erkek)(?!\p{L})|^man$/iu;
  const WOMEN = /(^|[^\p{L}])(women|womens|female(?![- ](founded|owned|led|run))|ladies|dames?|vrouw(en)?|femmes?|damen|mujer(es)?|donn[ae]|kobiet[ay]|damsk\p{L}+|kad[ıi]n)(?!\p{L})/iu;
  const NOT_WORN = /\b(blankets?|throw|sheets?|bed\w*|pillow\w*|cushions?|towels?|cords?|cases?|wallets?|aprons?|dogs?|pets|fabric|boxers?|tights|stockings?|onesie|romper|sets?|bow)\b|\b(accessor|hats?\b|hoed|hair|jewel)/i;
  const SHOE_CARE = /\b(care|laces|shoelaces?|veters?|polish|brush|cleaner|insoles?|trees?|horn|spray|protector|kit|bag|racks?|cabinets?|accessor\w*|accessoires?|pantoffels?|slof(fen|jes)?|hausschuhe?|pantoufles?|chaussons?|kapcie)\b/i;
  function label(p, shopFit) {
    // Dutch writes it as one word: "herenjas", "damesbroek".
    const title = String(p.title || '').replace(/\b(heren|dames)(?=[a-z]{3})/gi, '$1 ').replace(/\bT shirt/gi, 'T-shirt');
    const type = String(p.product_type || p.type || '').replace(/_/g, ' '); // SWEATSHIRTS_JERSEY
    const tags = (Array.isArray(p.tags) ? p.tags : String(p.tags || '').split(',')).map(t => String(t).trim());
    const head = `${title} ${type}`;
    const says = re => tags.concat(type, title.replace(/\bdonn[ae]\b/gi, '')).some(t => re.test(t));
    if (tags.some(t => SHOP_ONLY.test(t))) return null;
    // Flowers and spray paint are prints too, once the title names a garment; a strap top has
    // straps and baby alpaca is wool.
    const garment = KINDS.some(([re, at]) => at !== 'accessory' && (re.test(title.replace(/\bbody\b/gi, ' ')) || re.test(type))) || SHOE_SHELF.test(type);
    // Baby blue is a colour and a baby tee a fitted one, except on the shelf for babies.
    const small = /\b(baby|babies|kids?|newborn|toddlers?)\b/i.test(`${type} ${tags.join(' ')}`) && /\bbaby\b/i.test(title);
    if (small) return null;
    const calm = title.replace(/\blingerie (?=detail)|\bbaby (?=alpaca|cashmere|cotton|merino|cord|llama|blue|pink|yellow|green|lilac|(ringer )?tee|t\b)|\bextra (?=white|black)|\bstraps? (?=top|dress|salopette)/gi, ' ');
    if (tags.some(t => CARE_TAG.test(t)) || (p.options || []).some(o => ((o && o.values) || []).some(v => /^\d+ ?ml$/i.test(String(v).trim())))) return null;
    if (/\bwash ?bags?\b/i.test(title) && !/\b(stone|acid|enzyme|garment|vintage|light|mid|medium|dark|black|blue|grey|gr[ae]y)[- ]?wash ?bags?\b/i.test(title)) return null; // a stone wash bag is a bag
    if (SKIP.test(garment ? calm.replace(/\b(flowers?|spray|charms?|stickers?)\b/gi, ' ') : title) || OTHER_SHELF.test(type) || (SKIP.test(type) && !KINDS.some(([re]) => re.test(title)))) return null;
    // "Knit beanie", "sweater hat", "boot bag": the last word says what it is, and the
    // shop's own product type settles it when the two disagree.
    const plain = /\b(with|met|mit|avec|con|and|en|und|et|neck|neckline|collar|detail|details|hals|kraag|kragen|top)\b/i.test(title) ? title
      : title.replace(/\b(knit|knitwear|rib|sweater|boots?|coat|jacket|puffer|denim|jeans)\b(?=.*\b(beanie|muts|hats?|scarf|sjaal|shawl|bandana|bags?|tas|tote|sacoche|backpack|rugzak|pouch|clutch|purse)\b)/gi, ' ');
    // "Padded Jacket Navy Blazer": here navy blazer is the colour.
    // A high-top or a low top is a shoe, not a top.
    const named = (/\b(jacket|jack|jas|coat|bodywarmer)\b.*\bnavy blazer$/i.test(plain.trim()) ? plain.replace(/\bblazer\b/gi, ' ') : plain).replace(/\b(hi(gh)?|low|mid)[- ]tops?\b/gi, ' ')
      // A blouson sleeve is a sleeve, a scarf beanie a beanie, a crew t-shirt a t-shirt.
      .replace(/\bblouson sleeves?\b|\bscarf (?=beanie)/gi, ' ').replace(/\bcrew( ?neck)?\b(?=.*\b(t-?shirt|tee)\b)/gi, ' ')
      // "Broek ... rock grey", "broek dress blues": colours, once the title says trousers.
      .replace(/^(?=.*\b(broek|trousers?|pants?)\b).*$/i, m => m.replace(/\brock\b|\bdress blues\b/gi, ' '));
    // Peacoat is a coat, and also a navy: next to another garment it is the colour.
    const noPea = named.replace(/\b(peacoat|caban)\b/gi, ' ');
    const pea = noPea !== named && !/\b(with|met|mit|avec)\b/i.test(named) && KINDS.some(([re, at]) => at !== 'outer' && at !== 'accessory' && re.test(noPea.replace(/\bknit(ted)?\b/gi, ' ')));
    let hit = KINDS.find(([re]) => re.test(pea ? noPea : named)) || KINDS.find(([re]) => re.test(type));
    // "Knit short", "layered knit" on the skirt shelf: knit is only the cloth there.
    if (hit && hit[2] === 'sweater' && /\bknit\b/i.test(named) && /\b(bottoms?|shorts?|skirts?|pants|trousers|dresse?s?)\b/i.test(type) && !/[&\/,+>]|\b(and|en|und|et)\b/i.test(type) && !KINDS.some(([re, , k]) => k === 'sweater' && re.test(named.replace(/\bknit\b/gi, ' ')))) {
      hit = KINDS.find(k => k[1] === 'bottom' && k[0].test(type.replace(/(sse|\w)s\b/gi, '$1').replace(/sse\b/gi, 'ss'))) || (/\bshort\b/i.test(named) ? KINDS.find(k => k[2] === 'shorts') : KINDS.find(k => k[2] === 'trousers'));
    }
    if (!hit && /\bjean\b/i.test(named)) hit = KINDS.find(k => k[2] === 'jeans');
    // Shops name their types in the plural ("Coats", "Dresses"), and the title may be only
    // a name ("Ezra"). A type of two things ("Dresses & Skirts") doesn't say which it is.
    if (!hit) {
      const one = type.replace(/sses\b/gi, 'ss').replace(/(\w[^s\W])s\b/gi, '$1');
      const kinds = KINDS.filter(([re]) => re.test(one));
      if (kinds.length === 1 || !/[&\/,+>]|\b(and|en|und|et)\b/i.test(type)) hit = kinds[0];
      // "Coats & Jackets", or no type and only tags like "jas": outerwear for sure, and the
      // text knows which. Without a word there it is a coat.
      const sorts = type.trim() ? kinds : KINDS.filter(([re]) => re.test(tags.join(' ')));
      if (!hit && sorts.length && sorts.every(k => k[1] === 'outer')) hit = KINDS.find(k => k[1] === 'outer' && k[0].test(strip(p.body_html || p.description).slice(0, 200))) || KINDS.find(k => k[2] === 'coat');
      // Denim or a workwear twill is a jacket, whatever the text calls it.
      if (hit && hit[2] === 'coat' && !KINDS.some(([re]) => re.test(title)) && /\b(denim|jeans|twill|canvas)\b/i.test(title)) hit = KINDS.find(k => k[2] === 'jacket');
    }
    // What a title only hints at, when nothing else named it: "Steve denim", "Nolan short".
    if (!hit) {
      const as = k => KINDS.find(o => o[2] === k), low = /\b(bottoms?|pants|trousers|shorts)\b/i.test(type), at = w => new RegExp(`\\b${w}${low ? '\\b' : '$'}`, 'i').test(title.trim());
      if (/^pet(ten)?$/i.test(type) && /.\bpet(ten)?\b/i.test(title)) hit = as('cap'); // a Dutch cap; not "Pet bowl"
      else if (/\bbucket\b/i.test(title) && /\b(hats?|hoed(en)?)\b/i.test(type)) hit = as('bucket');
      else if (!NOT_WORN.test(head)) hit = at('short') ? as('shorts') : at('denim') ? as('jeans') : /\bjogging\b/i.test(title) ? as('trousers')
        : /\bfleece\b/i.test(title) ? as('jacket') : /\bflannel\b/i.test(title) ? as('shirt') : /\bhenley\b/i.test(title) ? as('longsleeve')
        : /\bzip[- ]?up\b/i.test(head) ? as('sweatshirt') : null;
    }
    // "Everyday shoes" on a shelf called "shoes": the text says which sort, else what they are for.
    // There "heel" is often a part and "slides" what a foot does, and snow white is a colour.
    const shelf = type.trim() ? SHOE_SHELF.test(type) || /\bshoes$/i.test(title.trim()) : /\bshoes$/i.test(title.trim()) || tags.some(t => SHOE_TAG.test(t));
    if (!hit && shelf && !/[&\/,+]|\b(and|en|und|et)\b/i.test(type) && !SHOE_CARE.test(`${title} ${type}`)) {
      const text = `${title}. ${strip(p.body_html || p.description).slice(0, 300)}`
        .replace(/\b(padded|cushioned|reinforced|low|flat|block|rubber|\d+([.,]\d+)? ?(cm|mm|inch)) heels?\b|\bheel (height|tab|counter|cup|collar|pad)\b|\bheel\b|\bslides? (on|in|into|off|easily)\b|\b(snow|winter) white\b/gi, ' ');
      const shoe = k => KINDS.find(o => o[1] === 'shoes' && o[2] === k), forHim = says(MEN) || (shopFit === 'men' && !says(WOMEN));
      hit = KINDS.find(k => k[1] === 'shoes' && k[0].test(text)) || shoe(/\b(hik(e|es|ing)|snow|winter|rainy?|rainproof)\b/i.test(text) ? 'boot'
        : /\b(elegant|formal|party|parties|evening|dress shoes?)\b/i.test(text) ? (forHim ? 'loafer' : 'heel')
        : /\b(boat|deck|penny|driving) shoes?\b/i.test(text) ? 'loafer' : 'sneaker');
    }
    // "Sneaker cleaner", "boot protector": for a shoe, not one.
    if (hit && hit[1] === 'shoes' && /\b(laces|polish|brush|cleaner|insoles?|protector|kit)\b|\bspray$/i.test(title)) return null;
    if (hit && hit[1] !== 'accessory' && !/[&\/,+>]|\b(and|en|und|et)\b/i.test(type)) hit = KINDS.filter(k => k[1] === 'accessory' && k[0].test(type) && !KINDS.some(o => o[1] !== 'accessory' && o[0].test(type)))[0] || hit;
    // A bandana print on a pair of shorts: the shop's own type says which it is.
    if (hit && hit[2] === 'scarf' && /\bbandana\b/i.test(title)) hit = KINDS.find(k => k[1] !== 'accessory' && k[0].test(type)) || hit;
    // The shop files it under accessories, but the title sounds like clothing ("Puffer Phone
    // Case"): then it is something we don't know, not a coat.
    if (hit && !['accessory', 'shoes'].includes(hit[1]) && /\baccessor|\baccessoires?\b/i.test(type) && !KINDS.some(o => o[1] !== 'accessory' && o[0].test(type))) hit = null;
    // A knitted hat reads as a beanie; other hats are left out.
    if (!hit && /\bhats?\b/i.test(head) && /\b(wool|lambswool|wol|knit|merino|cashmere|alpaca|mohair|shearling|rib)\b/i.test(`${head} ${p.body_html || p.description || ''}`)) hit = [null, 'accessory', 'beanie'];
    if (!hit) return null;
    let [, slot, kind] = hit;
    const body = strip(p.body_html || p.description).slice(0, 1500);
    const all = `${head} ${tags.join(' ')} ${body}`;
    // Who it is for, in the shop's own language. A bare "man" only counts as a whole tag.
    const forWomen = says(WOMEN);
    const forMen = says(MEN);
    const both = tags.some(t => /^female$/i.test(t)) && tags.some(t => /^male$/i.test(t)); // one shoe for everybody
    const fit = both ? 'unisex' : forWomen ? 'women' : forMen ? 'men' : (shopFit || 'unisex');
    const open = fit === 'unisex' && !shopFit && !both && !tags.concat(title, type).some(t => /\bunisex\b/i.test(t)); // the shop doesn't say
    // Women's cuts have their own drawings for a few kinds.
    if (fit === 'women' && kind === 'blazer') kind = 'blazerw';
    if (fit === 'women' && kind === 'puffer') kind = 'pufferw';
    if (kind === 'jacket' && /\bcropped\b/i.test(head)) kind = 'cropjacket';
    if (kind === 'longsleeve' && /\b(knit|wool|cashmere|merino|alpaca|mohair|gebreid|tricot)\b/i.test(all)) kind = 'sweater';
    if (kind === 'longsleeve' && /\b(sleeveless|mouwloos|straps?|spaghetti\w*|camisole|cami)\b/i.test(all) && !/\blong[- ]?sleeve[ds]?\b|\blang[aä]rm|\blange mouw|\bmanches longues\b|\bmangas? largas?\b|\bmaniche lunghe\b|uzun kol|dług\w* rękaw/i.test(all)) kind = 'tank';
    if (kind === 'longsleeve' && /\bshort sleeves?|korte mouw/i.test(all)) kind = 'tee';

    let warmth = BASE_WARMTH[kind] || 3;
    if (WARM_CLOTH.test(all) || (slot === 'outer' && /\b(fur|bont)\b/i.test(head))) warmth += 1;
    if (/\b(linen|linnen|lin|seersucker|mesh|sheer|crochet|gauze|voile)\b/i.test(all) || (kind !== 'scarf' && /\bsilk|zijde|satin\b/i.test(head))) warmth -= 1;
    if (kind === 'scarf' && /\b(silk|zijde|satin|cotton|katoen|bandana)\b/i.test(head)) warmth = 1;
    const openHeel = slot === 'shoes' && /\b(mules?|clogs?|slingbacks?|open[- ]?(heel|back|toe)|peep ?toe)\b/i.test(head);
    // An open heel is a mild-weather shoe, whatever the lining says.
    if (openHeel) warmth = Math.min(warmth, 2);
    // Bare arms: a gilet or sleeveless jacket keeps less warm than its fabric suggests.
    if (slot === 'outer' && (kind === 'vest' || /\b(sleeveless|mouwloos|sans manches|[aä]rmellos)\b/i.test(head))) { kind = 'vest'; warmth -= 1; }
    // The title only says "jacket": the text knows it is a short-sleeved summer one, or denim.
    const own = body.replace(/\b(over|under|with|met|and|or|and over)( een| a| an| your| je)? ([\w-]+ ){0,3}(tee|t-?shirt|top|shirt|jacket|jas|jasje|spijkerjas(je)?)\b/gi, ' ');
    if (slot === 'outer' && /\b(short|puffed short|short puffed|short puff|half) sleeves?\b|\bkorte mouw(en)?\b|\bmanches courtes\b|\bkurz[aä]rm/i.test(own)) { kind = 'vest'; warmth = Math.min(warmth, 2); }
    if (kind === 'jacket' && /\b(denim|jeans) jacket\b|\bspijkerjas(je)?\b/i.test(own)) kind = 'cropjacket';
    // A "coat" or "jas" of a light cloth, or from the shop's spring collection, is a spring
    // jacket. A light lining, a light colour ("light grey twill") and tips about what to
    // wear with it don't count.
    const light = ['coat', 'jacket'].includes(kind) && !WARM_CLOTH.test(all) && !/\b(fill(ed|ing)|gevuld|vulling|gewatteerde?|insulated|fur|bont\w*)\b/i.test(all)
      && ((tags.some(t => SPRING_TAG.test(t)) && !tags.some(t => COLD_TAG.test(t))) || body.split(/[.!?•\n]/).some(t => !NOT_CLOTH.test(t) && LIGHT_CLOTH.test(t)));
    if (light) warmth = Math.min(warmth, 3);
    warmth = Math.max(1, Math.min(5, warmth));
    // Bare arms again: a thick cotton or merino tee is still no jumper.
    if (['tee', 'polo', 'shortshirt'].includes(kind)) warmth = Math.min(warmth, 2);
    if (kind === 'tank') warmth = 1;
    if (slot === 'top' && /\b(short|half) sleeves?\b|\bkorte mouw(en)?\b|\bmanches courtes\b|\bkurz[aä]rm/i.test(`${title} . ${own}`)) warmth = Math.min(warmth, 2);

    let formality;
    if (RELAXED.has(kind) || /\b(jogg\w*|sweat ?pants?|track ?pants?|training)\b/i.test(head)) formality = 1;
    else if (SMART.has(kind) || /\b(tailored|pleated|satin|silk|suit)\b/i.test(head)) formality = 3;

    const pattern = /\b(stripes?|striped|pinstripe|streep|strepen|gestreepte?|rayures?|marini[eè]re|breton)\b/i.test(head) ? 'stripes'
      : /\b(checks?|checked|checkered|chequered|gingham|plaid|ruit|ruiten|geruite?|tartan|houndstooth|pied[- ]de[- ]poule|carreaux)\b/i.test(head) ? 'checks'
      : /\b(dots?|dotted|polka|stip|stippen|gestipte?|pois)\b/i.test(head) ? 'dots'
      : /\b(floral|flowers?|bloemen|fleurs?|fleuri)\b/i.test(head) ? 'floral'
      : /\b(print|printed|paisley|leopard|luipaard|animal|graphic|motif|zebra|snake|slang)\b/i.test(head) ? 'print' : 'solid';
    // Made for the gym or the rain, not for an everyday look: only worn with its own page, or when the shop has little else.
    const gym = (kind === 'leggings' && /\b(compressi\w+|sport\w*|yoga|gym|work-?outs?|running|training|fitness|hardloop\w*)\b/i.test(all))
      || (slot === 'bottom' && /\b(rain ?(pants|trousers)|regenbroek\w*|regenhose\w*|pantalon de pluie|ski ?(pants|broek|hose|trousers)|skibroek\w*|skihose\w*)\b/i.test(head))
      || (slot === 'top' && /\b(bh|sport-?bh|(sports? ?)?bras?)\b/i.test(type));
    const silhouette = /\b(barrel|balloon|wide|wijde|flared?|palazzo|large)\b/i.test(head) ? 'wide'
      : /\b(oversized?)\b/i.test(head) ? 'oversized'
      : /\b(relaxed|loose|baggy|slouchy)\b/i.test(head) ? 'relaxed'
      : /\b(slim|skinny|fitted)\b/i.test(head) ? 'slim'
      : /\bcropped\b/i.test(head) ? 'cropped' : undefined;

    const colorText = soldColor(p) || optionValue(p, COLOR_OPT);
    let colors = colorsIn(colorText);
    if (!colors.length) colors = colorsIn(title);
    if (!colors.length) colors = colorsIn(tags.join(' '));
    // Blue jeans read as denim, not as a flat blue.
    if ((kind === 'jeans' || /\bdenim\b/i.test(head)) && ['Blue', 'Navy'].includes(colors[0])) colors[0] = 'Denim';
    if (pattern === 'stripes' && colors.length < 2) colors = colors.concat(colorsIn(body).filter(c => !colors.includes(c))).slice(0, 2);

    return {
      id: String(p.handle), name: title, slot, kind, fit, open: open || undefined, warmth, openHeel, light: light || undefined, formality, pattern, silhouette,
      color: colors[0], color2: pattern !== 'solid' ? colors[1] : undefined,
      rainproof: /\b(waterproof|water-?repellent|waterdicht|waterafstotend|imperm[eé]able|rain ?proof)\b/i.test(all) && (slot === 'outer' || slot === 'shoes'),
      windproof: /\b(windproof|wind-?resistant|winddicht)\b/i.test(all) && slot === 'outer',
      gym: gym || undefined,
      whole: (kind === 'jumpsuit' && WHOLE.test(all) && !STRAPS.test(all)) || undefined,
      fussy: (slot === 'accessory' && ['bag', 'tote', 'crossbody'].includes(kind) && FUSSY.test(all)) || undefined,
    };
  }

  // Who the clothes are for that a shop doesn't mark. It may mark only its men's: then the rest is
  // for women. Or it marks nearly everything and forgot a few: those go with the side that has by
  // far the most, or stay out of looks ('skip') when there is much of both. Null: nothing to go by,
  // they are for everyone. A few pieces marked "women" don't make a shop's other clothes men's.
  function unmarkedFor(items) {
    const worn = items.filter(i => i.slot !== 'accessory'), n = f => worn.filter(i => i.fit === f).length;
    const men = n('men'), women = n('women'), open = worn.filter(i => i.open).length;
    if (men >= 8 && women <= men * 0.1 && open >= men * 2) return 'women';
    if (!open || Math.max(men, women) < 8 || open > (men + women) * 0.25) return null;
    return women >= men * 3 ? 'women' : men >= women * 3 ? 'men' : 'skip';
  }

  // A look a shopper takes in at a glance: the engine dresses for the weather in
  // full layers, but on a product page four or five pieces read better than seven.
  // With a coat on, the extra knit layer goes (unless it is the product), and one
  // accessory is enough (a bag first, since it finishes most looks).
  const BAGS = ['bag', 'tote', 'crossbody'];
  // `knit` keeps the knit layer instead: in place of the jacket on a mild day, else
  // under a roomy coat and in place of the bag.
  const ROOMY = ['coat', 'wrapcoat', 'parka', 'puffer', 'pufferw', 'trench'];
  function trimLook(items, selfId, knit) {
    const has = slot => items.some(x => x.slot === slot);
    if (knit) return items.filter(x => x.slot !== knit);
    let out = items.filter(x => x.id === selfId || x.slot !== 'mid' || !has('outer'));
    const self = items.find(x => x.id === selfId);
    const accs = out.filter(x => x.slot === 'accessory' && x.id !== selfId);
    const keep = self && self.slot === 'accessory' ? null : (accs.find(x => BAGS.includes(x.kind)) || accs[0]);
    return out.filter(x => x.slot !== 'accessory' || x.id === selfId || x === keep);
  }

  // Which slot makes room for the knit layer in this look, if it can have one.
  function knitSpot(items, selfId, w) {
    const at = slot => items.find(x => x.slot === slot);
    const outer = at('outer');
    if (!at('mid') || !outer || at('mid').id === selfId) return null;
    // The jacket only goes on a dry, calm day.
    if (w.feelsLike >= 12 && !(w.rain >= 40) && !(w.wind >= 30) && !['rain', 'snow', 'storm'].includes(w.sky) && outer.id !== selfId) return items.filter(x => x.slot === 'accessory').length < 2 ? 'outer' : null;
    return ROOMY.includes(outer.kind) && !items.some(x => x.slot === 'accessory' && x.id === selfId) ? 'accessory' : null;
  }

  // A summer blouse, tee or tank: in the cold it needs a knit between it and the coat
  // (a dress over it is that layer already).
  const isThin = i => i.slot === 'top' && (i.warmth <= 1 || (i.warmth <= 2 && ['tee', 'tank', 'shortshirt', 'polo'].includes(i.kind)));
  const bareTop = (items, w) => w.feelsLike <= 8 && items.some(isThin) && !items.some(i => i.kind === 'dress') && items.some(i => i.slot === 'mid');

  // A dress is a look of its own: no blouse or shirt with it, at most a jumper over a thin
  // one in the cold. Overalls are the exception, they need something underneath.
  // Some shops call a boilersuit with sleeves "overalls" (whole): a sweater over that one makes it look like trousers.
  const isDress = i => ['dress', 'jumpsuit'].includes(i.kind) && (i.whole || !/\b(overalls?|dungarees?|salopette|tuinbroek|latzhose|pinafore)\b/i.test(i.name || ''));
  function dressAlone(items, self, chilly) {
    const dress = items.find(isDress);
    const alone = dress && self.slot !== 'top';
    const rest = items.filter(i => i.slot !== 'top' || (i.kind === 'sweater' && dress && dress.kind === 'dress' && dress.warmth <= 2 && chilly));
    if (alone && rest.length >= 3) return rest;
    return items;
  }

  // A blazer, denim jacket or windbreaker is no winter coat, not even a wool blazer.
  const isLight = i => i.slot === 'outer' && (i.light || ['blazer', 'blazerw', 'cropjacket', 'windbreaker'].includes(i.kind) || (['jacket', 'coat'].includes(i.kind) && /\bspijker\w+|\bjeansja\w+|\bveste? en jean|\bdenim ?(jas|jasje|jack|jacke)\b/i.test(i.name || '')) || (i.kind === 'jacket' && /\b(denim|jeans?)\b/i.test(i.name || '')));

  // The engine compares everything with everything, so it gets a part of each shelf:
  // up to 50 pieces a slot, every kind in turn, a different part on every page. That
  // way a shop of 3,000 is as quick as one of 300 and all of its stock gets shown.
  const SHELF = 50;
  // Overalls with sleeves or a shirt front (WHOLE) are a boilersuit; with a bib and straps they need a top.
  const WHOLE = /\b(long sleeves?|lange mouw(en)?|(shirt )?collar|kraag|knoopsluiting|button(ed)?[- ](through|front))\b/i;
  const STRAPS = /\b((shoulder )?straps?|bib|dungarees?|salopette|bretels?|schouderband(en|jes)?|sleeveless|mouwloos|buckles?|gespen?|tr[aä]gern?|latz|bretelles?|bavette|tirantes|peto|szelk\w*)\b/i;
  // Studs, beads or fringe all over a bag: a model photo never gets them right.
  const FUSSY = /(^|[^\p{L}])(studs|studded|rivets|bead(s|ed)|fring(e|es|ed)|sequin\p{L}*|rhinestones?|crystals|embroider\p{L}*|nieten|kralen|franjes?|fransen|pailletten|perlen|geborduurd\p{L}*|bestickt\p{L}*|strass|clous|clouté\p{L}*|perles|franges|brodé\p{L}*|tachuelas|flecos|bordad\p{L}*|borchie|frange|perline|ricamat\p{L}*|ćwiek\p{L}*|cekin\p{L}*|haftowan\p{L}*|frędzl\p{L}*|zımba\p{L}*|boncuk\p{L}*|püskül\p{L}*)(?![\p{L}])/iu;
  function shelves(all, self, date, turn, chilly) {
    const mix = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
    const out = [self];
    for (const slot of ORDER) {
      let pool = all.filter(i => i.slot === slot && i.id !== self.id);
      // The first look is the one most photos are asked of: a plain bag there, when the shop has a few.
      if (slot === 'accessory' && !turn && pool.filter(i => ['bag', 'tote', 'crossbody'].includes(i.kind) && !i.fussy).length >= 2) pool = pool.filter(i => !i.fussy);
      // Rain, and hardly anything waterproof in the shop: that one parka would be on every
      // page. Two pages out of three look at the rest of the shelf first.
      const few = ['outer', 'shoes'].includes(slot) ? pool.filter(i => i.rainproof) : [];
      if (few.length && few.length < 4 && pool.length >= 10 && !turn && mix(`${date}|${slot}|${self.id}`) % 3) pool = pool.filter(i => !i.rainproof);
      // With few accessories the engine would finish every look in the shop with its same
      // favourite bag: each product page gets its own half of them.
      if (slot === 'accessory' && pool.length >= 4) {
        const mixed = pool.map(i => [mix(`${date}|${self.id}|${i.id}`), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
        // A bag always wins from a beanie or scarf, so in the cold every other look goes
        // without bags, when the shop has enough to keep warm with.
        const warm = chilly ? mixed.filter(i => ['beanie', 'scarf'].includes(i.kind) && i.warmth >= 3) : [];
        if (warm.length >= 4 && (mix(`${date}|${self.id}`) + turn) % 2) { out.push(...warm.slice(0, Math.max(3, Math.ceil(warm.length / 2)))); continue; }
        out.push(...mixed.slice(0, Math.min(SHELF, Math.max(3, Math.ceil(pool.length / 2)))));
        continue;
      }
      if (pool.length <= SHELF) { out.push(...pool); continue; }
      const kinds = {};
      pool.map(i => [mix(`${date}|${self.id}|${i.id}`) - (i.rainproof || i.windproof ? 2 ** 32 : 0), i]).sort((a, b) => a[0] - b[0]).forEach(([, i]) => (kinds[i.kind] = kinds[i.kind] || []).push(i));
      const rows = Object.values(kinds);
      for (let k = 0, n = 0; n < SHELF; k++) for (const row of rows) if (row[k] && n < SHELF) { out.push(row[k]); n++; }
    }
    return out;
  }

  // ---------- sizes ----------
  // What a piece's size texts mean: which system they are in and which sizes each fits
  // ("S/M" fits S and M). Systems are never converted into each other: a shopper who
  // wears M is asked once for a trouser size in numbers. No system: one size.
  function sizeInfo(texts) {
    const HALF = { '½': '.5', '⅓': '.3', '⅔': '.7', ' 1/2': '.5', ' 1/3': '.3', ' 2/3': '.7' };
    // Every way of writing it becomes XS, S, M, L, XXL ("2X-Large", "XX-L", "Extra Small").
    const clean = texts.map(t => String(t == null ? '' : t).toUpperCase()
      .replace(/(\d) ?([½⅓⅔])/g, (m, d, f) => d + HALF[f]).replace(/(\d)( 1\/2| 1\/3| 2\/3)(?!\d)/g, (m, d, f) => d + HALF[f]).replace(/(\d),(\d)(?!\d)/g, '$1.$2')
      .replace(/\bEXTRA[ -]?(?=EXTRA|X|S|L)/g, 'X').replace(/\bSMALL\b/g, 'S').replace(/\bMEDIUM\b/g, 'M').replace(/\bLARGE\b/g, 'L').replace(/\b(X+)SMALL\b/g, '$1S').replace(/\b(X+)LARGE\b/g, '$1L')
      .replace(/\b([1-5]) ?X[ -]?(SMALL|LARGE|S|L)\b/g, (m, n, x) => 'X'.repeat(n) + x[0]).replace(/\b(X+)[ -](S|L)\b/g, '$1$2'));
    const none = { sys: null, fits: clean.map(() => []) };
    if (clean.every(t => /\bO ?\/ ?S\b|^OS$|\bONE[ -]?SIZE\b/.test(t))) return none;
    const abc = clean.map(t => t.match(/\bX{0,5}[SL]\b(?!['’])|\bM\b(?!['’])/g) || []);
    if (!clean.some(t => /\bW ?\d\d/.test(t)) && abc.some(a => a.length)) return { sys: 'abc', fits: abc };
    const tag = ['EU', 'UK', 'US', 'IT', 'FR', 'DE'].find(k => clean.some(t => new RegExp(`\\b${k} ?\\d`).test(t)));
    const nums = clean.map(t => (tag ? (t.match(new RegExp(`\\b${tag} ?(\\d{1,2}(?:\\.\\d)?(?: ?[/-] ?\\d{1,2}(?:\\.\\d)?)?)`)) || [])[1] || '' : t).replace(/\bW ?(?=\d)/g, ' ').match(/\b\d{1,2}(?:\.\d)?\b/g) || []);
    const all = nums.flat().map(Number);
    if (!all.length) return none;
    const first = nums.filter(a => a.length).map(a => Number(a[0]));
    // Women's clothes start at 32 and go up in twos; anything below that is a jeans size.
    const waist = !tag && (clean.some(t => /\bW ?\d\d/.test(t)) || (first.some(n => n < 32 || n === 33) && first.every(n => n >= 22)));
    if (waist) return { sys: 'waist', fits: nums.map(a => a.slice(0, 1)) };
    // A brand's own 1, 2, 3 is not a US 2.
    if (!tag && all.every(n => n <= 5) && all.some(n => n % 2)) return { sys: 'nr', fits: nums };
    return { sys: tag ? tag.toLowerCase() : first.every(n => n >= 32) ? 'eu' : 'us', fits: nums };
  }
  const SIZE_GROUP = { top: 'top', mid: 'top', outer: 'top', bottom: 'bottom', shoes: 'shoes' };
  // Where the shopper's size for this piece is kept ("w:bottom:eu"), or null when it has none.
  const sizeKey = (c, item, who) => (c && c.sys && item && SIZE_GROUP[item.slot] ? `${who}:${SIZE_GROUP[item.slot]}:${c.sys}` : null);
  // Unknown sizes don't rule a piece out: the shopper is asked, as before.
  function inMySize(c, item, mine, who) {
    const want = mine[sizeKey(c, item, who)];
    if (!want) return true;
    return c.variants.some(v => v.fit.includes(want));
  }
  // Roughly where a clothing size sits, 1 (XS) to 5 (XL), whatever the system. Never used to
  // choose a size for anyone: only to keep a last XS coat and a last XL skirt apart.
  function sizeSpot(sys, size, who) {
    if (sys === 'abc') { const at = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'].indexOf(size); return at >= 0 ? at : /^X{3,}L$/.test(size) ? 7 : null; }
    const n = Number(size);
    if (!n) return null;
    if (sys === 'eu') return n > 60 ? null : (n - (who === 'm' ? 42 : 32)) / 2;
    if (sys === 'waist') return (n - (who === 'm' ? 26 : 22)) / 2;
    return sys === 'nr' ? n + 1 : null;
  }
  // The pieces one person could wear together. A slot with too little left in the middle
  // sizes gets the neighbouring ones, and stays whole when even those are gone.
  function oneBody(items, self, cards, mine, who) {
    const spots = i => { const c = cards[i.id]; return c && c.sys && SIZE_GROUP[i.slot] && i.slot !== 'shoes' ? c.variants.flatMap(v => v.fit).map(f => sizeSpot(c.sys, f, who)).filter(x => x !== null) : []; };
    const known = Object.entries(mine).filter(([k]) => k.startsWith(`${who}:top:`) || k.startsWith(`${who}:bottom:`)).map(([k, v]) => sizeSpot(k.split(':')[2], v, who)).filter(x => x !== null);
    const at = known.length ? known[0] : spots(self).sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3))[0];
    const want = at === undefined ? 3 : at, out = [];
    for (const slot of ORDER) {
      const pool = items.filter(i => i.slot === slot && i.id !== self.id), off = new Map(pool.map(i => { const x = spots(i); return [i, x.length ? Math.min(...x.map(y => Math.abs(y - want))) : 0]; }));
      const near = pool.filter(i => off.get(i) <= 0.5), next = pool.filter(i => off.get(i) <= 1);
      // The right size of a thin jacket is no help in winter: then rather any size of a coat.
      const warm = i => i.warmth >= 4 && !isLight(i), ok = list => list.length > 0 && (slot !== 'outer' || list.some(warm) || !pool.some(warm));
      out.push(...(near.length >= 3 && ok(near) ? near : ok(next) ? next : pool));
    }
    const keep = new Set(out);
    return items.filter(i => i.id === self.id || keep.has(i));
  }
  function myVariant(c, item, mine, who) {
    const want = mine[sizeKey(c, item, who)];
    if (!want) return null;
    return c.variants.find(v => v.fit.length === 1 && v.fit[0] === want) || c.variants.find(v => v.fit.includes(want)) || null;
  }

  // ---------- the characters of the looks ----------
  // Each look has its own idea, and only gets the name when its pieces live up to it:
  // everyday (day), dressed up (smart), with a colour (colour), for less (less).
  const NEUTRAL = ['Black', 'White', 'Grey', 'Navy', 'Beige', 'Brown', 'Denim'];
  const isSmart = i => (i.formality ? i.formality === 3 : ['shirt', 'blouse', 'trousers', 'dress', 'loafer', 'heel', 'chelsea', 'skirt'].includes(i.kind));
  const isEasy = i => i.formality === 1 || ['hoodie', 'sweatshirt', 'tank', 'leggings', 'shorts', 'slide', 'sneaker', 'jeans', 'tee'].includes(i.kind);
  const isColour = i => !!i.color && !NEUTRAL.includes(i.color);
  const body = i => ['top', 'bottom', 'shoes'].includes(i.slot);
  // A padded, denim or sleeveless jacket is fine on most days, but not in the dressed up look.
  const sporty = i => (i.slot === 'outer' && (/^(puffer|parka|vest|bomber|windbreaker)/.test(i.kind || '') || /\b(denim|jeans|quilted|padded|gilet|teddy|fleece)\b/i.test(i.name || ''))) || (i.slot === 'accessory' && ['beanie', 'cap', 'tote'].includes(i.kind));
  const costs = (items, selfId) => items.reduce((sum, i) => sum + (i.id === selfId ? 0 : i.price || 0), 0);
  const IS = {
    smart: items => items.filter(i => body(i) && isSmart(i)).length >= 2 && !items.some(i => (body(i) && isEasy(i)) || sporty(i)),
    colour: (items, self) => items.some(i => i.id !== self.id && i.slot !== 'accessory' && isColour(i)),
    less: (items, self, made) => { const c = costs(items, self.id); return c > 0 && made.every(m => c <= costs(m, self.id) * 0.85); },
  };
  IS.day = items => !IS.smart(items);

  // ---------- the shopper's taste ----------
  // What a shopper looked at in this shop says which colours they like, whether they
  // dress up or down, and what they like to spend. A view counts once, a piece put in
  // the cart three times. It takes three products to say anything, and only a clear
  // pattern counts: someone who looks at everything has no taste to follow.
  const TASTE_DAYS = 60, TASTE_KEEP = 40;
  // How dear a piece is among its own kind of piece: 0 is the cheapest, 1 the dearest.
  function priceRanks(all) {
    const by = {};
    for (const i of all) if (i.price > 0) (by[i.slot] = by[i.slot] || []).push(i.price);
    for (const k of Object.keys(by)) by[k].sort((a, b) => a - b);
    return i => {
      const a = by[i.slot];
      if (!a || a.length < 5 || !(i.price > 0)) return null;
      let lo = 0, hi = a.length;
      while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < i.price) lo = m + 1; else hi = m; }
      return Math.min(1, lo / (a.length - 1));
    };
  }
  const manner = i => (body(i) ? (isEasy(i) ? -1 : isSmart(i) ? 1 : 0) : 0);
  // What is kept about one product.
  function tasteNote(i, all) {
    const q = priceRanks(all)(i);
    return { h: i.id, c: i.color || null, m: manner(i), q: q == null ? null : Math.round(q * 100) / 100 };
  }
  // The pattern in it: { colors, manner, price }, or null when there is none.
  function tasteOf(seen, who, selfId) {
    const list = (Array.isArray(seen) ? seen : []).filter(x => x && typeof x.h === 'string' && x.h !== selfId && x.f === who
      && (x.w === 1 || x.w === 3) && Number.isFinite(x.t) && Date.now() - x.t < TASTE_DAYS * 864e5).slice(0, TASTE_KEEP);
    if (list.length < 3) return null;
    const total = list.reduce((a, x) => a + x.w, 0), by = {};
    for (const x of list) if (typeof x.c === 'string') { const c = by[x.c] = by[x.c] || { n: 0, w: 0 }; c.n++; c.w += x.w; }
    const colors = Object.entries(by).filter(([, c]) => c.n >= 2 && c.w >= total * 0.3).sort((a, b) => b[1].w - a[1].w).map(([c]) => c);
    const lean = (rows, at) => { // -1, 0 or 1: which side most of them are on
      const all = rows.reduce((a, x) => a + x.w, 0), on = side => rows.filter(x => at(x) === side).reduce((a, x) => a + x.w, 0);
      return rows.length < 3 ? 0 : on(1) >= all * 0.7 ? 1 : on(-1) >= all * 0.7 ? -1 : 0;
    };
    const style = lean(list.filter(x => x.m === 1 || x.m === -1), x => x.m);
    const price = lean(list.filter(x => typeof x.q === 'number'), x => (x.q <= 0.35 ? -1 : x.q >= 0.65 ? 1 : 0));
    return colors.length || style || price ? { colors, manner: style, price } : null;
  }

  // The pieces the weather asks for, as long as there are any.
  const some = (list, test) => { const x = list.filter(test); return x.length ? x : list; };
  const wanted = w => (w.feelsLike <= 0 ? 5 : w.feelsLike <= 8 ? 4 : w.feelsLike <= 15 ? 3 : w.feelsLike <= 21 ? 2 : 1);
  function inWeather(pool, slot, w) {
    const want = wanted(w);
    if (slot !== 'accessory') pool = some(pool, i => Math.abs(i.warmth - (slot === 'top' && want >= 4 ? want - 1 : want)) <= 1);
    if (slot === 'outer' && want >= 4) pool = some(pool, i => i.warmth >= want); // near freezing: a real coat, no blazer or thin jacket
    return pool;
  }
  // The slot that may bring the colour in: one piece, the rest stays quiet around it.
  const accentSlot = (all, self, w, test) => ['top', 'outer', 'bottom'].find(s => s !== self.slot && all.filter(i => i.slot === s && test(i) && Math.abs(i.warmth - wanted(w)) <= 1).length >= 2);

  // The part of the stock the first look is made from for this shopper: of what suits
  // the weather, the pieces closest to their taste. Enough stays for the engine to
  // make a good look with, and to show something else on the next page.
  function tasteStock(taste, all, self, w) {
    const rank = taste.price ? priceRanks(all) : null;
    const loved = i => isColour(i) && taste.colors.includes(i.color);
    const accent = loved(self) ? null : accentSlot(all, self, w, loved);
    // Four pieces are the least to choose from, or every page would show the same ones.
    const few = (list, test) => { const x = list.filter(test); return x.length > 3 ? x : list; };
    const out = [];
    for (const slot of ORDER) {
      if (slot === self.slot) continue;
      let pool = inWeather(all.filter(i => i.slot === slot), slot, w);
      // Pieces against the rain and the wind always stay in: how much they count is up to
      // the engine, as in every look.
      const guard = pool.filter(i => (w.rain >= 40 && i.rainproof && (slot === 'shoes' || slot === 'outer')) || (w.wind >= 20 && slot === 'outer' && i.windproof)).slice(0, 8);
      if (slot === accent) pool = some(pool, loved);
      else if (taste.colors.length && slot !== 'accessory') pool = some(pool, i => !isColour(i) || (!accent && loved(i)));
      if (taste.manner > 0) pool = few(pool, i => !sporty(i) && (!body(i) || !isEasy(i)));
      if (taste.manner && body({ slot })) pool = few(pool, i => manner(i) === taste.manner);
      const score = i => (taste.colors.includes(i.color) ? 0.5 : 0) + taste.manner * manner(i) + (rank ? taste.price * 2 * ((rank(i) ?? 0.5) - 0.5) : 0);
      out.push(...pool.map(i => [score(i), i]).sort((a, b) => b[0] - a[0]).slice(0, Math.max(8, Math.ceil(pool.length * 0.4))).map(([, i]) => i));
      for (const i of guard) if (!out.includes(i)) out.push(i);
    }
    return out;
  }

  // The pieces a character may use: for each slot the ones that suit it, as long as
  // they suit the weather too. What earlier looks showed steps back.
  function roleStock(role, all, self, w, used) {
    const want = wanted(w);
    const accent = role === 'colour' && accentSlot(all, self, w, isColour);
    const out = [];
    for (const slot of ORDER) {
      if (slot === self.slot) continue;
      let pool = inWeather(all.filter(i => i.slot === slot), slot, w);
      if (role === 'smart') pool = some(pool, i => !sporty(i));
      // With only one or two waterproof pieces in the shop, every second look would show them.
      if (w.rain >= 50 && (slot === 'shoes' || slot === 'outer') && pool.filter(i => i.rainproof).length >= 4) pool = some(pool, i => i.rainproof && (used.get(i.id) || 0) < 2);
      pool = some(pool, i => !used.has(i.id) || (i.rainproof && w.rain >= 50 && used.get(i.id) < 2));
      // The shop's only warm coat was in all four looks: unless it freezes, a later one may take a jacket over its knit.
      // Not in the rain, and with nothing but warm tops under it.
      if (slot === 'outer' && want >= 4 && w.feelsLike > 2 && w.rain < 50 && pool.length && pool.every(i => used.has(i.id))) {
        const jackets = all.filter(i => i.slot === 'outer' && !used.has(i.id) && i.warmth >= 3 && i.kind !== 'vest' && !isLight(i));
        const thin = i => i.slot === 'top' && i.warmth < 3, tops = out.filter(i => i.slot === 'top');
        if (jackets.length && (self.slot === 'top' ? !thin(self) : !tops.length || !tops.every(thin))) {
          pool = jackets;
          for (let k = out.length - 1; k >= 0; k--) if (thin(out[k])) out.splice(k, 1);
        }
      }
      if (role === 'smart' && slot === 'outer' && want < 4) pool = some(pool, isSmart);
      if (role === 'smart' && body({ slot })) pool = some(some(pool, i => !isEasy(i)), isSmart);
      if (role === 'day' && body({ slot })) pool = some(pool, i => !isSmart(i));
      if (role === 'colour') pool = slot === accent ? some(pool, isColour) : slot === 'accessory' ? pool : some(pool, i => !isColour(i));
      if (role === 'less') pool = pool.slice().sort((a, b) => (a.price || 0) - (b.price || 0)).slice(0, Math.max(4, Math.ceil(pool.length * 0.25)));
      out.push(...pool);
    }
    return out;
  }

  // The looks for one product. Runs on the shop's weather; a product that is out of
  // season (sandals in December, a wool coat in June) gets looks for the nearest
  // weather it is made for, instead of an empty page.
  // The first look is made at once; each call of more() makes one more, so the page
  // can show the first while the others are still being thought of.
  function startLooks(engine, all, self, weather, occasion, date, taste) {
    // In a shop for women and men, only this shopper's half (and what is for everyone)
    // counts as stock: the engine drops the rest, and a look would miss its coat.
    const forThem = i => i.id === self.id || !['women', 'men'].includes(self.fit) || !['women', 'men'].includes(i.fit) || i.fit === self.fit;
    all = all.filter(forThem);
    const temps = [0, 6, 13, 20, 26].sort((a, b) => Math.abs(a - weather.feelsLike) - Math.abs(b - weather.feelsLike));
    const tries = [weather].concat(temps.map(t => ({ feelsLike: t, wind: 10, rain: 20, sky: 'cloudy' })));
    for (const w of tries) {
      // Near freezing, nobody is shown a sleeveless jacket or summer shoes to go with it.
      const cold = i => w.feelsLike <= 6 && ((i.slot === 'outer' && i.kind === 'vest') || (i.slot === 'shoes' && (i.warmth <= 1 || i.openHeel)));
      // Nor a summer top under the coat, when the shop has enough warmer ones. When the
      // page is about that top, the coat has to have room for a knit.
      const chilly = w.feelsLike <= 8, noThin = chilly && self.slot !== 'mid' && all.filter(i => i.slot === 'top' && !isThin(i)).length >= 3;
      const roomy = chilly && isThin(self) && all.some(i => i.slot === 'outer' && ROOMY.includes(i.kind));
      // Nor a blazer or denim jacket instead of a coat, when the shop has one.
      const coats = w.feelsLike <= 6 && all.some(i => i.id !== self.id && i.slot === 'outer' && i.kind !== 'vest' && i.warmth >= 4 && !isLight(i));
      const out = i => cold(i) || (coats && isLight(i)) || (noThin && isThin(i)) || (roomy && i.slot === 'outer' && !ROOMY.includes(i.kind)) || (self.slot === 'top' && isDress(i));
      const others = (i, test) => all.filter(x => x.slot === i.slot && !test(x)).length >= 3, bare = i => ['shorts', 'minishorts'].includes(i.kind);
      const odd = i => (i.gym && !self.gym && others(i, x => x.gym)) || (chilly && bare(i) && others(i, x => bare(x) || x.gym));
      const stock = all.filter(i => i.id === self.id || !(out(i) || odd(i)));
      const byId = new Map(stock.map(i => [i.id, i]));
      const looks = [], made = [], used = new Map(), seen = new Set();
      let knit = 0;
      const wear = (catalog, include, count) => {
        // The engine cuts ids at 80 characters and some product addresses are longer.
        const short = new Map(), full = new Map();
        catalog.forEach((i, k) => { const s = i.id.length > 80 ? `~${k}` : i.id; short.set(i.id, s); full.set(s, i.id); });
        const res = engine.buildOutfits({
          // The engine keeps caps and sunglasses for sunny days, but people buy them all year:
          // on its own page a cap then counts as a hat, and sunglasses as any small extra.
          catalog: catalog.map(i => ({ ...i, ...(i.id !== self.id ? {} : chilly && i.kind === 'cap' ? { kind: 'beanie' } : w.sky !== 'clear' && i.kind === 'sunglasses' ? { kind: 'belt' } : {}), id: short.get(i.id), warmth: chilly && isThin(i) ? 1 : i.warmth })), weather: w, include: include.map(id => short.get(id)), rotate: true, count, date,
          customer: { fit: self.fit, style: 'casual', occasion: occasion || null },
        });
        return res.outfits.map(o => o.items.map(x => ({ ...x, id: full.get(x.id) })));
      };
      const ask = (pool, count, role) => {
        for (const items of wear(shelves(pool, self, date, looks.length, chilly), [self.id], count)) {
          // One of the four keeps its cardigan or knitted vest: elsewhere those give way to the coat.
          const spot = looks.length && !knit && self.slot !== 'mid' ? knitSpot(items, self.id, w) : null;
          const its = dressAlone(trimLook(items, self.id, bareTop(items.map(x => byId.get(x.id)).filter(Boolean), w) ? (self.slot === 'accessory' ? 'none' : 'accessory') : spot).map(x => byId.get(x.id)).filter(Boolean), self, chilly).sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot));
          const ids = its.map(i => i.id);
          if (ids.length < 3 || seen.has(ids.join('|'))) continue;
          if (spot) knit++;
          seen.add(ids.join('|'));
          ids.role = role ? (IS[role](its, self, made) ? role : null) : !looks.length ? (IS.smart(its) ? 'smart' : 'day') : null;
          looks.push(ids);
          made.push(its);
          ids.forEach(id => { if (id !== self.id) used.set(id, (used.get(id) || 0) + 1); });
          return true;
        }
        return false;
      };
      // A shopper whose taste is known gets the first look from the pieces closest to it.
      if (taste && ask(tasteStock(taste, stock, self, w).concat(self), 1)) looks[0].taste = made[0].some(i => i.id !== self.id && i.slot !== 'accessory' && taste.colors.includes(i.color));
      else if (!ask(stock, 1)) continue;
      const roles = [looks[0].role === 'smart' ? 'day' : 'smart', 'colour', 'less'];
      // ---- one piece for another, the rest of the look stays ----
      const off = i => Math.abs(i.warmth - wanted(w)), coat = i => i.warmth >= 4 && !isLight(i);
      const sort = i => (BAGS.includes(i.kind) ? 'bag' : ['beanie', 'scarf'].includes(i.kind) ? 'warm' : i.kind);
      // What could take the place of `old`: the same kind of place in the look, no worse for the
      // weather than what hangs there now, and nothing the rest of the look can't be worn with.
      const options = (items, old, pool) => {
        const knit = items.some(i => i.slot === 'mid'), gown = items.some(isDress);
        return pool.filter(i => i.slot === old.slot && !items.some(x => x.id === i.id) && forThem(i) && !out(i) && !odd(i) && isDress(i) === isDress(old)
          && (i.slot === 'accessory' ? sort(i) === sort(old) || (chilly && ['bag', 'warm'].includes(sort(i)) && ['bag', 'warm'].includes(sort(old))) : off(i) <= Math.max(1, off(old)))
          && !(i.slot === 'top' && gown && i.kind !== 'sweater') && !(chilly && isThin(i) && !knit && !gown)
          && !(i.slot === 'outer' && ((chilly && coat(old) && !coat(i)) || (knit && ROOMY.includes(old.kind) && !ROOMY.includes(i.kind)))));
      };
      // The look with another piece in the place of `old`, or null. `skip` was shown there already,
      // `role` is what the look is called, `first` the look a cheaper one is compared with.
      const swap = (items, old, pool, skip, role, first) => {
        const rest = items.filter(i => i !== old), mix = i => items.map(x => (x === old ? i : x));
        const is = its => (role === 'less' ? !first || costs(its, self.id) <= costs(first, self.id) * 0.85 : !!IS[role] && IS[role](its, self, []));
        let left = options(items, old, pool).filter(i => !skip.includes(i.id));
        if (!left.length) return null;
        left = some(left, i => sort(i) === sort(old) || i.slot !== 'accessory');
        if (role) left = some(left, i => is(mix(i)) && (role !== 'colour' || isColour(i) === isColour(old)));
        if (old.rainproof && w.rain >= 40) left = some(left, i => i.rainproof);
        left = some(left, i => !used.has(i.id)); // something no other look here shows
        const got = wear(shelves(rest.concat(left), self, date, 1, chilly), rest.map(i => i.id), 1)[0] || [];
        const ids = new Set(got.map(x => x.id)), its = mix(left.find(i => ids.has(i.id)) || left[0]);
        const look = its.map(i => i.id);
        look.role = role && is(its) ? role : null;
        look.taste = !!taste && its.some(i => i.id !== self.id && i.slot !== 'accessory' && taste.colors.includes(i.color));
        look.sure = its.some(i => ids.has(i.id) && !rest.includes(i)); // the engine itself chose it
        seen.add(look.join('|'));
        return look;
      };
      let plain = 0;
      return {
        looks, weather: w, inSeason: w === weather, options, swap,
        // Pieces that came in later (the rest of a big shop) join from here on.
        join(items) { for (const i of items) if (!byId.has(i.id) && forThem(i) && !out(i) && !odd(i)) { byId.set(i.id, i); stock.push(i); } },
        more() {
          if (looks.length >= 4) return false;
          const role = roles.shift();
          if (role) { ask(roleStock(role, stock, self, w, used).concat(self), 2, role); return true; }
          // Not every character worked out: the rest are simply other good looks.
          if (plain++ > 2) return false;
          // Coats and knits may come back in the cold: rather the same coat than none.
          const left = stock.filter(i => i.id === self.id || !used.has(i.id)), gone = ['outer', 'mid'].filter(s => chilly && !left.some(i => i.slot === s));
          ask(left.concat(stock.filter(i => i.id !== self.id && used.has(i.id) && gone.includes(i.slot))), 2) || ask(stock, 6);
          return true;
        },
      };
    }
    return { looks: [], weather, inSeason: true, join() {}, more: () => false, options: () => [], swap: () => null };
  }
  function pickLooks(...args) {
    const p = startLooks(...args);
    while (p.more());
    return p;
  }

  // Some shops keep the season in the brand field ("AW26CAP"): that is no name for a shopper.
  const SEASON = /^\s*(?:AW|SS|SP|FW|HS|SU|WI|PF|PS|[AS]\/[WS])[\s-]*(?:20)?\d{2}[A-Z]{0,5}\s*$/i;
  // What the block shows for a product: vendor, title without the vendor, price, picture, sizes.
  function card(p) {
    const vendor = SEASON.test(p.vendor) ? '' : String(p.vendor || '');
    let name = String(p.title || '');
    if (vendor && name.toLowerCase().startsWith(vendor.toLowerCase())) name = name.slice(vendor.length).replace(/^[\s|:·•,\-–—]+/, '').trim();
    // The same brand spelled another way ("GH Bass | Weejun" by G.H.Bass, "MKDT | ..." by MKDT Studio).
    const bar = name.match(/^([^|]{2,30}) \| (.{3,})$/), bare = t => t.toLowerCase().replace(/[^\p{L}\d]/gu, '');
    if (bar && bare(bar[1]).length > 1 && bare(vendor).startsWith(bare(bar[1]))) name = bar[2];
    // Style codes (JIT03AH26, VITO19EH26) mean something to the buyer, not the shopper.
    name = name.replace(/\b(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{5,}\b/g, '').replace(/\s{2,}/g, ' ').trim();
    const colorIdx = (p.options || []).findIndex(o => COLOR_OPT.test(typeof o === 'string' ? o : o.name));
    const sizeIdx = (p.options || []).findIndex(o => SIZE_OPT.test(typeof o === 'string' ? o : o.name));
    const firstColor = soldColor(p);
    const variants = (p.variants || []).filter(v => v.available && (colorIdx < 0 || v[`option${colorIdx + 1}`] === firstColor))
      .map(v => ({ id: v.id, size: sizeIdx >= 0 ? v[`option${sizeIdx + 1}`] : [1, 2, 3].filter(k => k !== colorIdx + 1).map(k => v[`option${k}`]).filter(Boolean).join(' / ') || v.title, price: Number(v.price) }));
    // Some shops put colour and size in one option ("chocolate / 37"): show only what differs.
    const lead = variants.length > 1 && (String(variants[0].size).match(/^.+ \/ /) || [])[0];
    if (lead && variants.every(v => String(v.size).startsWith(lead))) variants.forEach(v => { v.size = String(v.size).slice(lead.length); });
    // The system is read from every size the piece is made in, also the sold-out ones.
    const sized = (p.variants || []).map(v => (sizeIdx >= 0 ? v[`option${sizeIdx + 1}`] : v.title));
    const info = sizeInfo(sized);
    variants.forEach(v => { v.fit = info.fits[p.variants.findIndex(x => x.id === v.id)] || []; });
    const all = (p.images || []).map(i => (typeof i === 'string' ? i : i && i.src)).filter(Boolean);
    let imgs = all.slice(0, 6), at;
    // In several colours: only the photo of the colour that can be bought, not another one's.
    if (colorIdx >= 0 && new Set((p.variants || []).map(v => v[`option${colorIdx + 1}`])).size > 1) {
      const own = ((p.variants || []).find(v => v.available && v[`option${colorIdx + 1}`] === firstColor && photoOf(v)) || {}).featured_image;
      const spot = own ? all.findIndex(u => fileOf(u) === fileOf(own.src)) : -1;
      if (spot >= 0) { imgs = [all[spot]]; at = spot; }
    }
    const src = imgs[0];
    const cents = typeof (p.variants || [])[0]?.price === 'number' && !String(p.variants[0].price).includes('.');
    const prices = variants.map(v => v.price).filter(Number.isFinite);
    let price = prices.length ? Math.min(...prices) : 0;
    if (cents) { price /= 100; variants.forEach(v => { v.price /= 100; }); }
    return { handle: p.handle, vendor, name: name || p.title, price, img: src || '', imgs, at, variants, sys: info.sys, url: `${shopRoot()}products/${p.handle}` };
  }

  // Prices the way the store writes them: the theme's money format when it has
  // one ("€ {{amount_with_comma_separator}}"), else the browser's own format.
  // How the page itself writes a price ("89,00 zł", "€ 89,-"): read from this product's
  // own price on the page, so only an amount that is really its price counts.
  function pageMoney(product) {
    const prices = new Set((product && product.variants || []).map(v => (typeof v.price === 'number' ? v.price : Math.round(Number(v.price) * 100))));
    const AFFIX = /^(\p{Sc}|\p{L}{1,3}\.?|\p{L}{1,2}\p{Sc})$/u;
    const named = [...document.querySelectorAll('[class*="price" i], product-price, sale-price, [class*="money" i]')].slice(0, 80);
    // Themes made of small utility classes don't call it a price: any short text after those.
    const texts = [...(document.querySelector('main, #MainContent') || document.body).querySelectorAll('p, span, div, strong, b')].filter(e => !e.childElementCount && e.textContent.length < 24 && /\d/.test(e.textContent)).slice(0, 80);
    for (const el of named.concat(texts)) {
      if (el.closest('skystyle-look')) continue;
      // Without the label only a screen reader reads ("Sale price").
      let text = el.textContent;
      if (el.querySelector('.sr-only, .visually-hidden, .visuallyhidden')) { const c = el.cloneNode(true); c.querySelectorAll('.sr-only, .visually-hidden, .visuallyhidden').forEach(x => x.remove()); text = c.textContent; }
      const m = text.trim().match(/^([^\d]*?)(\s*)(\d[\d.,'’\s]*?)(,-|,–)?(\s*)([^\d\s,.–-][^\d]*)?$/);
      if (!m) continue;
      const pre = m[1].trim(), num = m[3].trim(), suf = (m[6] || '').trim(), dec = (num.match(/([.,])\d\d$/) || [])[1] || '';
      // One currency, before or after; "$39.00 USD" may have both. "From €39" is not a format.
      if (pre && suf ? !(/^\p{Sc}$/u.test(pre) && /^[A-Z]{3}$/.test(suf)) : !AFFIX.test(pre || suf)) continue;
      if (!prices.has(Number(num.replace(/\D/g, '')) * (dec ? 1 : 100))) continue;
      const lang = document.documentElement.lang || 'en';
      const parts = new Intl.NumberFormat(lang, { useGrouping: true }).formatToParts(12345.6), part = t => (parts.find(x => x.type === t) || {}).value;
      const point = dec || (m[4] ? ',' : part('decimal') || '.'), seen = (num.match(/\d([.,'’\s])\d{3}(?!\d)/) || [])[1];
      // The shop's own thousands sign when its price shows one, else the usual one for this currency.
      const th = seen || (point === '.' ? ',' : /^(zł|kč|kr|ft|pln|czk|sek|nok|dkk|huf|₴|лв)/i.test(pre || suf) ? '\u00a0' : '.');
      const gapA = m[2] ? '\u00a0' : '', gapB = m[5] ? '\u00a0' : '';
      return n => {
        const [i, f] = n.toFixed(2).split('.'), whole = f === '00';
        const text = i.replace(/\B(?=(\d{3})+(?!\d))/g, th) + (whole && m[4] ? m[4] : whole && !dec ? '' : point + f);
        return (pre ? pre + gapA : '') + text + (suf ? gapB + suf : '');
      };
    }
    return null;
  }
  function moneyFormatter(product) {
    const fmt = cfg.moneyFormat || (window.theme && window.theme.moneyFormat) || (window.Shopify && window.Shopify.money_format);
    // The page's own price comes first: some themes carry a money format nobody set right
    // (dollars, in a shop that sells in euros).
    const own = cfg.moneyFormat ? null : pageMoney(product);
    if (own) return own;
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
  async function getJSON(url, quiet) { // quiet: behind the shop's own files
    const r = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' }, ...(quiet ? { priority: 'low' } : {}) });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    return r.json();
  }

  // The store's catalog, labelled, and kept in this browser. Nobody waits for more of
  // it than the first look needs: { first, rest, old }.
  //   first: what the looks start from (the kept copy, else the first 750 products)
  //   rest: a promise of the complete, fresh catalog, or null when first is already that
  //   old: first is a kept copy from a while ago, so prices and stock may have moved
  async function openCatalog(shopFit) {
    const key = `skystyle:catalog4:${location.host}`; // the number goes up when label() reads products differently, or old readings stay
    // Names, links and prices belong to one language and market of the shop: a copy made
    // before the shopper switched is not used.
    const at = [shopRoot(), document.documentElement.lang, window.Shopify && window.Shopify.currency && window.Shopify.currency.active].join('|');
    const kept = store.get(key), cached = kept && kept.at === at ? kept : null;
    const age = cached ? Date.now() - cached.t : Infinity;
    if (age < CATALOG_TTL) return { first: cached, rest: null };
    const pageOf = async n => (await getJSON(`${shopRoot()}products.json?limit=250&page=${n}`, true)).products || [];
    const read = products => {
      const items = [], cards = {};
      for (const p of products) {
        if (!(p.variants || []).some(v => v.available && Number(v.price) > 0)) continue; // a price of nothing: not really for sale
        if (!(p.images || []).length) continue; // nobody buys a piece they can't see
        const l = label(p, shopFit);
        if (!l) continue;
        cards[l.id] = card(p);
        l.price = cards[l.id].price;
        items.push(l);
      }
      return { items, cards };
    };
    // Three pages at a time. If the shop refuses one, the looks are made from what is
    // there and the catalog is read again soon.
    const products = [], early = [];
    let more = true, partial = false, arrived = () => {};
    const group = async n => {
      const got = await Promise.all([n, n + 1, n + 2].map(k => pageOf(k).then(list => { if (n === 1) { early.push(...list); arrived(); } return list; }).catch(err => { if (k === 1) throw err; return null; })));
      for (const list of got) { if (!list) partial = true; else { products.push(...list); if (list.length < 250) more = false; } }
      if (partial) more = false;
    };
    const finish = async () => {
      for (let n = 4; more && n <= MAX_PAGES; n += 3) await group(n);
      if (partial && cached) return null; // the kept copy knows more
      const out = { at, t: Date.now() - (partial ? CATALOG_TTL - 2 * 60 * 1000 : 0), ...read(products) };
      const keep = () => {
        // Browsers give a site about 5 million characters, and the theme needs some too:
        // a big catalog is kept with fewer photos, a huge one is read again on each page.
        let text = JSON.stringify(out);
        if (text.length > 1.5e6) text = JSON.stringify({ ...out, cards: Object.fromEntries(Object.entries(out.cards).map(([h, c]) => [h, { ...c, imgs: c.imgs.slice(0, 2) }])) });
        try { ['catalog', 'catalog2', 'catalog3'].forEach(k => localStorage.removeItem(`skystyle:${k}:${location.host}`)); if (text.length > 2.4e6) localStorage.removeItem(key); else localStorage.setItem(key, text); } catch { /* full or blocked: fine */ }
      };
      keep();
      // Pieces whose colour has a name no word list knows ("Rocky Road"): read it from
      // the product photo instead. Nobody waits for that, it counts from the next look on.
      Promise.all(out.items.filter(i => !i.color).slice(0, 40).map(async i => {
        const pk = await packshot(out.cards[i.id]);
        if (pk && pk.color) i.color = pk.color;
      })).then(keep, () => {});
      return out;
    };
    if (age < CATALOG_OLD) return { first: cached, old: true, rest: group(1).then(finish).catch(() => null) };
    // One list of the three is sometimes slow. When the others already hold enough for
    // a complete look, it starts from those and the slow one joins later.
    const ready = new Promise(res => {
      arrived = () => setTimeout(() => {
        const got = read(early);
        // A shop with men's and women's clothes needs enough of both.
        const fits = ['women', 'men'].filter(f => got.items.some(i => i.fit === f));
        const has = slot => (fits.length ? fits : [null]).every(f => got.items.filter(i => i.slot === slot && (!f || !i.fit || i.fit === f || i.fit === 'unisex')).length >= 6);
        if (has('shoes') && has('top') && has('bottom') && has('outer') && has('accessory')) res(got);
      }, 120);
    });
    const whole = group(1);
    try {
      const soon = await Promise.race([whole, ready]);
      if (soon) return { first: soon, rest: whole.then(finish).catch(() => null) };
    } catch (err) {
      if (cached) return { first: cached, rest: null }; // rate limited or offline: an older copy still works
      throw err;
    }
    if (!more) return { first: await finish(), rest: null };
    return { first: read(products), rest: finish().catch(() => null) };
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
      // A slow weather service doesn't hold the looks up: the month's guess stands in.
      const late = new Promise((_, no) => setTimeout(() => no(new Error('weather is late')), 2000));
      const j = await Promise.race([late, getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
        + '&daily=apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max,weather_code&forecast_days=16&timezone=auto', true)]);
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
      // Yesterday's outlook for the next two weeks still says more than a guess.
      return cached && Date.now() - cached.t < 3 * 24 * 60 * 60 * 1000 ? cached.w : fallback;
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
    const still = mine.find(f => !floats(f));
    if (still) return still;
    // Only in a closed cart drawer or a bar: a form on the page that names no product yet is this product's own.
    const open = mine.length && seen.find(f => { const i = f.querySelector('[name=id]'); return !(i && i.value) && !floats(f); });
    const list = mine.length ? mine : seen;
    return open || list.find(f => !floats(f)) || list[0] || null;
  }

  // Some themes have no buy form on the page at all, only a button of their own that
  // opens a size window. Then the block goes under that button.
  function buyButton() {
    const WORDS = /add to (my )?(cart|bag|basket)|(select|choose|pick) (a |your )?size|in (de |mijn |den )?(winkel\w+|warenkorb|warenkob)|toevoegen|(kies|selecteer) (een |je |jouw )?maat|gr[oö][sß]e w[aä]hlen|ajouter au panier|(choisir|s[eé]lectionne\w*) (une |la |votre )?taille|a[ñn]adir (al|a la)|(elige|selecciona) (una |tu )?talla|aggiungi al|(scegli|seleziona) (una |la )?taglia|do koszyka|wybierz (sw[oó]j )?rozmiar|sepete ekle|beden se[cç]/i;
    return [...(document.querySelector('main, #MainContent') || document.body).querySelectorAll('button, [role=button]')].find(b => {
      const t = b.textContent.replace(/\s+/g, ' ').trim();
      if (!t || t.length > 45 || !WORDS.test(t) || b.offsetWidth < 160 || b.closest('dialog, [role=dialog], header, footer, a, li, [aria-hidden=true], [class*="card"], [class*="recommend"], skystyle-look')) return false;
      for (let e = b; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return false;
      return true;
    }) || null;
  }

  function findMount(product) {
    if (cfg.mount) { const m = document.querySelector(cfg.mount); if (m) return { el: m, inside: true }; }
    const marked = document.querySelector('[data-skystyle]');
    if (marked) return { el: marked, inside: true };
    const main = buyForm(product);
    if (!main) {
      const b = buyButton();
      if (!b) return null;
      let box = b;
      while (box.parentElement && box.parentElement.tagName !== 'MAIN' && box.parentElement.offsetHeight <= b.offsetHeight + 60) box = box.parentElement;
      return { el: box, inside: false };
    }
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
    const btn = form ? form.querySelector('button[name=add], [type=submit]') : buyButton();
    const title = document.querySelector('h1');
    const bs = btn ? getComputedStyle(btn) : null;
    const hs = title ? getComputedStyle(title) : null;
    const body = getComputedStyle(document.body);
    // Some themes give only the texts their font and leave the page itself on the browser's
    // Times: then the button's font is the shop's.
    const plain = /^"?(times( new roman)?|serif|-webkit-standard)"?$/i;
    const bare = plain.test(body.fontFamily.split(',')[0].trim());
    const shopFont = bare ? [bs, hs].map(x => x && x.fontFamily).find(f => f && !plain.test(f.split(',')[0].trim())) : null;
    const clear = c => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
    const look = {
      font: shopFont || body.fontFamily, heading: hs ? hs.fontFamily : shopFont || body.fontFamily, text: body.color,
      btnRadius: bs ? bs.borderRadius : '0px', btnCase: bs ? bs.textTransform : 'none', btnSpacing: bs ? bs.letterSpacing : 'normal',
      btnSize: bs ? bs.fontSize : '13px', btnWeight: bs ? bs.fontWeight : '400',
    };
    // The shop's button colours are used only if they can be read: some themes give an
    // outlined button the page's own colour, or draw its label in another layer.
    let page = '#fff';
    for (let e = form || btn && btn.parentElement || document.body; e; e = e.parentElement) {
      const c = getComputedStyle(e).backgroundColor;
      if (!clear(c)) { page = c; break; }
    }
    // Other themes paint the button with a gradient of one colour (for a hover effect).
    const painted = s => (/gradient/.test(s.backgroundImage) && s.backgroundImage.match(/(rgba?|color|oklch|oklab|lab|lch)\([^()]*\)/g) || []).find(c => !clear(c)) || '';
    const solid = bs ? (!clear(bs.backgroundColor) && bs.backgroundColor) || painted(bs) : '';
    let accent = solid || body.color;
    let accentText = solid ? bs.color : page;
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
    .again { all: unset; cursor: pointer; font-size: 13px; opacity: .7; white-space: nowrap; text-decoration: underline 1px color-mix(in srgb, currentColor 40%, transparent); text-underline-offset: 4px; }
    .again:hover, .again:focus-visible { opacity: 1; }
    .ctx { font-size: 12.5px; opacity: .6; margin: 6px 0 14px; }
    .mine { all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; min-height: 46px; padding: 9px 14px; margin: 0 0 14px; font-size: 13.5px; line-height: 1.3; border: 1px solid color-mix(in srgb, currentColor 35%, transparent); border-radius: min(${th.btnRadius}, 14px); }
    .mine[hidden] { display: none; }
    .mine b { font-weight: 600; }
    .mine small { display: block; font-size: 12px; opacity: .7; margin-top: 1px; }
    .mc { flex: none; font-size: 12.5px; }
    .mc[aria-hidden] { font-size: 20px; line-height: 1; }
    .mine:hover, .mine:focus-visible { border-color: currentColor; }
    .psz:is(button):hover, .psz:is(button):focus-visible { text-decoration-color: currentColor; }
    .fitbox { border: 1px solid color-mix(in srgb, currentColor 16%, transparent); border-radius: min(${th.btnRadius}, 14px); padding: 14px; margin: 0 0 14px; }
    .fg { font-size: 12.5px; margin: 0 0 6px; }
    .fr { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 12px; }
    .fs { all: unset; box-sizing: border-box; cursor: pointer; font-size: 12px; min-width: 38px; text-align: center; padding: 7px 8px; border: 1px solid color-mix(in srgb, currentColor 25%, transparent); border-radius: ${th.btnRadius}; }
    .fs:hover, .fs:focus-visible { border-color: currentColor; }
    .fs.on { border-color: currentColor; background: color-mix(in srgb, currentColor 10%, transparent); font-weight: 600; }
    .role { font-size: 13px; margin: 0 0 12px; display: flex; flex-wrap: wrap; gap: 2px 8px; align-items: baseline; }
    .role b { font-weight: 600; }
    .role span { opacity: .7; }
    .fh, .few { font-size: 12px; opacity: .65; margin: 0 0 12px; }
    .fitdone { all: unset; cursor: pointer; font-size: 13px; padding: 8px 14px; border: 1px solid currentColor; border-radius: ${th.btnRadius}; }
    .psz { all: unset; font-size: 12px; opacity: .8; }
    button.psz { cursor: pointer; text-decoration: underline 1px color-mix(in srgb, currentColor 40%, transparent); text-underline-offset: 4px; }
    .swap { all: unset; cursor: pointer; font-size: 12px; opacity: .8; white-space: nowrap; text-decoration: underline 1px color-mix(in srgb, currentColor 40%, transparent); text-underline-offset: 4px; }
    .swap:hover, .swap:focus-visible { opacity: 1; text-decoration-color: currentColor; }
    .opts { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 16px; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; transition: opacity .25s ease; }
    ul.fade { opacity: 0; }
    li { transition: opacity .2s ease; }
    li.fade { opacity: 0; }
    li { display: grid; grid-template-columns: 64px 1fr auto; gap: 14px; align-items: center; padding: 8px 0; }
    .pic { width: 64px; height: 80px; background: color-mix(in srgb, currentColor 5%, transparent); overflow: hidden; display: block; }
    .pic img { width: 100%; height: 100%; object-fit: cover; object-position: center 30%; display: block; }
    .pic.pk { background: #fff; }
    .pic.pk img { object-fit: contain; padding: 4px; }
    .txt { min-width: 0; }
    .ven { font-size: 11px; text-transform: lowercase; opacity: .6; margin: 0 0 2px; }
    .nm { font-size: 14px; line-height: 1.3; margin: 0; color: inherit; text-decoration: none; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; }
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
    @media (max-width: 749px), (pointer: coarse) { .add { padding: 11px 13px; } .sz { padding: 11px 12px; } .fs { padding: 11px 12px; } .fitdone { padding: 11px 16px; } button.psz, .swap { padding-top: 8px; padding-bottom: 8px; } .again { padding-top: 8px; padding-bottom: 8px; } .again, .swap { position: relative; } .again::after, .swap::after { content: ''; position: absolute; inset: -8px 0 -8px -8px; } button.psz { position: relative; z-index: 1; } .model { min-height: 44px; } }
    .toast { position: fixed; top: auto; right: auto; left: 50%; bottom: 24px; margin: 0; border: 0; height: auto; overflow: visible; transform: translateX(-50%); z-index: 2147483000; display: flex; align-items: center; gap: 16px; width: max-content; box-sizing: border-box; max-width: calc(100vw - 32px);
      padding: 14px 16px 14px 20px; background: #1c1b19; color: #fff; font-size: 14px; line-height: 1.35; border-radius: 6px; box-shadow: 0 8px 28px rgba(0,0,0,.28); }
    .toast button { border: 0; font: inherit; cursor: pointer; }
    .toast a, .toast button { color: #1c1b19; background: #fff; text-decoration: none; padding: 9px 14px; border-radius: 4px; white-space: nowrap; font-weight: 600; font-size: 13px; }
    .msg { font-size: 13px; margin: 10px 0 0; min-height: 1em; }
    .msg a { color: inherit; }
    .by { font-size: 11px; opacity: .45; margin: 12px 0 0; text-align: right; }
    .note { margin: -4px 0 14px; font-size: 14px; line-height: 1.45; font-style: italic; }
    .note b { display: block; font-style: normal; font-weight: 600; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; opacity: .55; margin-bottom: 2px; }
    .model { margin-top: 10px; width: 100%; padding: 11px 14px; background: transparent; color: inherit; border: 1px solid currentColor; border-radius: ${th.btnRadius}; font: inherit; font-size: 13px; cursor: pointer; }
    .model:disabled { opacity: .5; cursor: default; }
    .worn { margin-top: 12px; }
    .worn img { display: block; width: 100%; height: auto; background: #f3f1ee; border-radius: min(${th.btnRadius}, 16px); }
    /* While the photo is being made: the look's own pieces, far out of focus, drift into each other.
       Then the photo itself, out of focus while it is checked, and sharp when it is right. */
    .mk { position: relative; overflow: hidden; background: #f3f1ee; border-radius: min(${th.btnRadius}, 16px); }
    .mk::before { content: ''; display: block; padding-top: 150%; } /* 832 x 1248, also where aspect-ratio is unknown */
    .mk img { position: absolute; top: 0; left: 0; height: 100%; object-fit: cover; background: none; border-radius: 0; }
    .soft { filter: blur(26px); transform: scale(1.25); opacity: 0; animation: mksoft 4.5s ease-in-out infinite alternate; }
    .soft:first-child { opacity: 1; animation: none; }
    .shot.veil { filter: blur(13px); transform: scale(1.08); animation: mkin 1.4s ease both, mkclear 9s ease-out both; }
    .shot.now { animation: mksharp 1.1s ease both; }
    @keyframes mksoft { from { opacity: 0; } to { opacity: .85; } }
    @keyframes mkin { from { opacity: 0; } to { opacity: 1; } }
    @keyframes mkclear { from { filter: blur(24px); transform: scale(1.14); } to { filter: blur(13px); transform: scale(1.08); } }
    @keyframes mksharp { from { opacity: 0; filter: blur(13px); transform: scale(1.08); } 45% { opacity: 1; } to { opacity: 1; filter: blur(0px); transform: none; } }
    /* The shop's own name, in its own heading type, filling in as the photo comes nearer: half when the
       drawing arrives, nearly full when it is checked, and never quite there before the photo is. */
    .fill { position: absolute; left: 0; right: 0; top: min(50%, 250px); /* in sight also where the photo is taller than the screen */ transform: translateY(-50%); padding: 34px 0; text-align: center; color: #fff; font-family: ${th.heading}; line-height: 1.2; white-space: nowrap; pointer-events: none; transition: opacity .5s;
      background: radial-gradient(closest-side, rgba(0,0,0,.3), rgba(0,0,0,0)); }
    .fill span { position: relative; display: inline-block; }
    .fill i, .fill b { font: inherit; font-style: normal; }
    .fill i { opacity: .38; }
    .fill b { position: absolute; left: 0; top: 0; animation: mkfill 45s linear both; }
    .fill.gone { opacity: 0; }
    @keyframes mkfill { 0% { clip-path: inset(0 100% 0 0); } 18% { clip-path: inset(0 50% 0 0); } 36% { clip-path: inset(0 10% 0 0); } 100% { clip-path: inset(0 3% 0 0); } }
    @media (prefers-reduced-motion: reduce) { .mk img { animation: none !important; } }
    .worn p { font-size: 11.5px; opacity: .55; margin: 6px 0 0; }
    .worn p[role] { opacity: .85; }
    .worn p.near { font-size: 12.5px; opacity: .9; }
    .by a { color: inherit; text-decoration: none; }
  `;

  // ---------- the block ----------
  // While an update is going out, the old engine can arrive under the new address, and the
  // browser would keep it there for a year. Then it is asked for again under another one
  // (new every hour, so that can't go stale either). An old engine still beats no looks.
  async function getEngine() {
    if (cfg.engine) return import(cfg.engine);
    const url = `${BASE}engine_shop.js?v=${ENGINE_BUILD}`, m = await import(url);
    if (m.BUILD === ENGINE_BUILD) return m;
    return import(`${url}&h=${Math.floor(Date.now() / 36e5)}`).catch(() => m);
  }
  // Everything the block needs is asked for as soon as the script runs, quietly behind
  // the shop's own files, so it is there when the page is ready for the block.
  // The look whose photo was made beforehand for this product, or null. Asked only where the
  // shop's tag says ready, and nothing waits long for it.
  async function loadReady(handle) {
    if (!cfg.shop || !cfg.ready) return null;
    try {
      const late = new Promise(res => setTimeout(() => res(null), 1500));
      const x = await Promise.race([late, getJSON(new URL(`api/ready/${encodeURIComponent(cfg.shop)}/${handle}`, BASE).href, true)]);
      return x && x.image && Array.isArray(x.items) && Array.isArray(x.images) ? x : null;
    } catch { return null; }
  }
  // Is this shop still with us? When the owner has closed it there is no block, also when our line
  // is still in the theme. Nobody waits long for the answer: a late "closed" takes the block away,
  // and without an answer the block simply works.
  let closed = false;
  // A shop may show only the photos its owner has approved (data-ready): then a look without one has no button. Until the answer is there, and without one, that is what a tagged shop gets.
  let onlyReady = !!cfg.ready;
  const power = cfg.shop ? getJSON(new URL(`api/shop/${encodeURIComponent(cfg.shop)}`, BASE).href, true).then(x => {
    closed = !!x && x.on === false;
    onlyReady = !!x && x.prepared === true;
    if (closed && live) { live.off(); live.host.remove(); live = null; }
    if (live && live.button) live.button();
  }, () => {}) : Promise.resolve();
  function gather() {
    const handle = (location.pathname.match(/\/products\/([^/?#]+)/) || [])[1];
    if (!handle) return null;
    const all = Promise.all([
      getJSON(`${shopRoot()}products/${handle}.js`, true),
      getEngine(),
      openCatalog(cfg.fit || null),
      loadWeather(),
      loadReady(handle),
      Promise.race([power, new Promise(res => setTimeout(res, 1500))]),
    ]);
    all.catch(() => {}); // run() hears about it
    return all;
  }
  // A theme may let its product column stick to the screen beside a long gallery. When the column is
  // taller than the screen its lower part would only come into view at the very end of the
  // gallery. Then it sticks by its bottom instead: it scrolls along until its end is on screen.
  const stuckIn = el => { for (let e = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'sticky') return e; return null; };
  function fitColumn(host) {
    const col = stuckIn(host.parentElement);
    if (!col || !window.ResizeObserver) return () => {};
    const had = [col.style.getPropertyValue('top'), col.style.getPropertyPriority('top')];
    const reset = () => { if (had[0]) col.style.setProperty('top', ...had); else col.style.removeProperty('top'); };
    const fit = () => {
      reset();
      const top = parseFloat(getComputedStyle(col).top), h = col.offsetHeight;
      if (getComputedStyle(col).position === 'sticky' && Number.isFinite(top) && top >= 0 && top + h > innerHeight) col.style.setProperty('top', `${Math.round(innerHeight - h - 16)}px`, 'important');
    };
    const ro = new ResizeObserver(fit);
    ro.observe(col);
    window.addEventListener('resize', fit);
    return () => { ro.disconnect(); window.removeEventListener('resize', fit); reset(); };
  }
  // Scrolls to a place in the block, also when its column is stuck: where it would be if it weren't.
  function bring(el) {
    const col = stuckIn(el.getRootNode().host), had = col && [col.style.getPropertyValue('position'), col.style.getPropertyPriority('position')];
    if (col) col.style.setProperty('position', 'static', 'important');
    const b = el.getBoundingClientRect(), y = scrollY + b.top - Math.max(20, (innerHeight - b.height) / 2);
    if (col) { if (had[0]) col.style.setProperty('position', ...had); else col.style.removeProperty('position'); }
    window.scrollTo({ top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  let gathered = null;
  let live = null; // the block on the page now: { host, back }
  const handleNow = () => (location.pathname.match(/\/products\/([^/?#]+)/) || [])[1] || null;

  async function run() {
    const need = gathered || gather();
    gathered = null;
    if (!need || !findMount()) return;
    const exclude = new Set([].concat(cfg.exclude || []).flatMap(x => String(x).split(',')).map(x => x.trim()).filter(Boolean));
    const asked = handleNow();
    const [current, engine, source, weather, early] = await need;
    if (closed || handleNow() !== asked) return; // the shop is closed, or the shopper is on another product by now
    const shopFit = cfg.fit || null;

    // The product on the page is read fresh (its stock may have changed since the catalog was cached).
    const self = label(current, shopFit);
    if (!self || !current.available) return;
    const mount = findMount(current);
    if (!mount) return;
    const ownCard = card({ ...current, images: current.images });
    self.price = ownCard.price;
    const pks = store.get(`skystyle:pk:${location.host}`) || {};
    let cards = {}, catalog = [], itemOf = new Map();
    function useCatalog(cat) {
      cards = { ...cat.cards, [self.id]: ownCard };
      // A kept photo of a colour that sold out since doesn't count.
      for (const [h, pk] of Object.entries(pks)) if (cards[h] && cards[h].pk === undefined && (cards[h].at == null || !pk || cards[h].imgs.includes(pk.src))) cards[h].pk = pk;
      const side = unmarkedFor(cat.items), blank = i => side && i.open && i.slot !== 'accessory';
      if (blank(self) && side !== 'skip') self.fit = side;
      catalog = [self].concat(cat.items.filter(i => i.id !== self.id && !exclude.has(i.id) && cards[i.id] && !(side === 'skip' && blank(i)))).map(i => ({ ...i, fit: blank(i) && side !== 'skip' ? side : i.fit || self.fit }));
      itemOf = new Map(catalog.map(i => [i.id, i]));
    }
    useCatalog(source.first);

    // The shopper's own sizes, kept in this browser only.
    const mineKey = `skystyle:size:${location.host}`;
    const who = self.fit === 'men' ? 'm' : 'w';
    const mine = Object.fromEntries(Object.entries(store.get(mineKey) || {}).filter(([, v]) => typeof v === 'string' && /^[A-Z0-9.]{1,6}$/.test(v)));
    const fits = i => i.id === self.id || inMySize(cards[i.id], i, mine, who);
    const day = new Date().toISOString().slice(0, 10);

    // What this shopper looked at in this shop, kept in this browser only and never sent
    // anywhere. It is kept only while the shop's own cookie choice allows preferences.
    const tasteKey = `skystyle:taste:${location.host}`;
    const allowed = () => { // true, false, or null while nobody has said
      if (cfg.taste === 'off') return false;
      try { const c = window.Shopify && window.Shopify.customerPrivacy; return c && typeof c.preferencesProcessingAllowed === 'function' ? !!c.preferencesProcessingAllowed() : null; } catch { return null; }
    };
    const forget = () => { try { localStorage.removeItem(tasteKey); } catch { /* blocked: nothing is kept anyway */ } };
    if (allowed() === false) forget();
    const taste = tasteOf((store.get(tasteKey) || {}).s, who, self.id);
    let notedNow = [];
    function remember(ids, w) {
      const now = Date.now();
      notedNow.push(...ids.map(id => (id === self.id ? self : itemOf.get(id))).filter(Boolean).map(i => ({ ...tasteNote(i, catalog), f: who, w, t: now })));
      saveTaste();
    }
    function saveTaste() {
      const ok = allowed();
      if (ok === false) forget();
      if (!ok || !notedNow.length) return;
      const by = new Map();
      // The newest first; what was once put in the cart keeps its weight.
      for (const x of notedNow.slice().reverse().concat((store.get(tasteKey) || {}).s || [])) {
        if (!x || typeof x.h !== 'string') continue;
        const had = by.get(x.h);
        if (had) had.w = Math.max(had.w, x.w === 3 ? 3 : 1); else by.set(x.h, { ...x });
      }
      store.set(tasteKey, { s: [...by.values()].slice(0, TASTE_KEEP) });
      notedNow = [];
    }
    function startTaste() {
      if (cfg.taste === 'off') return;
      document.addEventListener('visitorConsentCollected', saveTaste);
      remember([self.id], 1);
      const S = window.Shopify;
      if (allowed() === null && S && typeof S.loadFeatures === 'function') {
        try { S.loadFeatures([{ name: 'consent-tracking-api', version: '1.0' }], err => { if (!err) saveTaste(); }); } catch { /* then nothing is kept */ }
      }
    }
    // For the shop's real sales: which pieces a look put in the cart. The shop's order code
    // (pixel.js) compares it with a finished order. It stays in this browser, is kept only
    // while the shop's own cookie choice allows analytics, and goes after 30 days.
    const addedKey = 'skystyle:added'; // no host in it: the order code reads it at the checkout
    const counted = () => { // true, false, or null while nobody has said
      try { const c = window.Shopify && window.Shopify.customerPrivacy; return c && typeof c.analyticsProcessingAllowed === 'function' ? !!c.analyticsProcessingAllowed() : null; } catch { return null; }
    };
    let toNote = [];
    function saveAdded() {
      const ok = counted();
      if (ok === false) { try { localStorage.removeItem(addedKey); } catch { /* blocked: nothing is kept anyway */ } }
      if (!ok || !toNote.length) return;
      const now = Date.now(), had = store.get(addedKey) || {};
      const items = Object.fromEntries(Object.entries(had.shop === cfg.shop && had.items || {}).filter(([, x]) => x && x.n > 0 && Array.isArray(x.v) && now - x.t < 30 * 864e5));
      for (const [id, v] of toNote) {
        const x = Object.hasOwn(items, id) ? items[id] : { n: 0, v: [] };
        delete items[id]; // the newest go last, and the oldest leave first
        // Added again after it was taken out of the cart: still one piece.
        items[id] = { n: x.v.includes(v) ? x.n : x.n + 1, v: [...new Set([...x.v, v])].slice(-5), t: now };
      }
      toNote = [];
      store.set(addedKey, { shop: cfg.shop, items: Object.fromEntries(Object.entries(items).slice(-60)) });
    }
    function startAdded() {
      if (!cfg.shop) return;
      document.addEventListener('visitorConsentCollected', saveAdded);
      saveAdded();
      const S = window.Shopify;
      if (counted() === null && S && typeof S.loadFeatures === 'function') {
        try { S.loadFeatures([{ name: 'consent-tracking-api', version: '1.0' }], err => { if (!err) saveAdded(); }); } catch { /* then nothing is kept */ }
      }
    }
    const make = stock => startLooks(engine, stock, self, weather, cfg.occasion, day, taste);
    let few = false;
    const together = items => oneBody(items, self, cards, mine, who);
    // The shop can put a look of its own first on a product's page. It only shows while
    // every piece of it is in stock, and in the shopper's size unless pinsAnySize is set.
    const own = [].concat((cfg.pins && typeof cfg.pins === 'object' && cfg.pins[self.id]) || []);
    let made = !own.length && early && early.items.includes(self.id) ? early : null; // the look with a photo made beforehand
    const pin = made ? made.items : own;
    // And the look a shopper added from is the one they find when they come back from the
    // cart, that same day, until they change their sizes. Kept in this browser only.
    const keptKey = `skystyle:look:${location.host}`;
    const keptAll = () => { const k = store.get(keptKey); return k && k.day === day && k.looks && typeof k.looks === 'object' ? k.looks : {}; };
    let kept = keptAll()[self.id];
    if (!Array.isArray(kept)) kept = [];
    function keepLook(ids) {
      const look = [looks[n], ...looks].find(l => l && ids.every(id => l.includes(id)));
      if (!look) return;
      kept = [...look];
      store.set(keptKey, { day, looks: Object.fromEntries([...Object.entries(keptAll()).filter(([h]) => h !== self.id).slice(-19), [self.id, kept]]) });
    }
    function first(p, handles, anySize) {
      const its = [self.id, ...handles].filter((id, i, a) => a.indexOf(id) === i).map(id => itemOf.get(id));
      if (its.length < 3 || its.some(i => !i || !cards[i.id] || !cards[i.id].variants.length || (!anySize && !fits(i)))) return p;
      const ids = its.sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot)).map(i => i.id), key = ids.join('|');
      const same = p.looks.findIndex(l => l.join('|') === key);
      if (same >= 0) p.looks.unshift(p.looks.splice(same, 1)[0]); else p.looks.unshift(ids);
      return p;
    }
    function plan() { return first(first(plan0(), pin, cfg.pinsAnySize), kept, true); }
    function plan0() {
      const fitting = catalog.filter(fits);
      few = false;
      const p0 = make(together(fitting));
      if (p0.looks.length && p0.inSeason) return p0;
      const p = make(fitting);
      if (fitting.length === catalog.length || (p.looks.length && p.inSeason)) return p;
      // Too little left in these sizes: then the whole stock, and the block says so.
      const q = make(catalog);
      few = q.looks.length > p.looks.length || (q.inSeason && !p.inSeason);
      return few ? q : p;
    }
    let rest = source.rest;
    // The first visit to a big shop: the pieces of the shop's own look may still be on their way.
    if (rest && [...pin, ...kept].some(id => !itemOf.has(id))) {
      const cat = await Promise.race([rest, new Promise(res => setTimeout(res, 2500))]);
      if (cat) { rest = null; useCatalog(cat); }
    }
    const t0 = performance.now();
    let picked = plan();
    if (!picked.looks.length && rest) {
      const cat = await rest;
      rest = null;
      if (cat) { useCatalog(cat); picked = plan(); }
    }
    const ms = Math.round(performance.now() - t0);
    let looks = picked.looks;
    if (!looks.length) return;

    // Its own tag, not a div: many themes hide empty divs (div:empty), and from
    // outside a shadow root always looks empty.
    const host = document.createElement('skystyle-look');
    host.className = 'skystyle-look';
    host.style.setProperty('display', 'block', 'important');
    // Themes that lay their column out in an order of their own (often another one on
    // a phone) get the block at the same place in that order as the piece it belongs to,
    // and in a column box as wide as that piece: over all the columns when it is.
    let beside = null;
    const inOrder = () => { if (beside && beside.isConnected) { const s = getComputedStyle(beside); host.style.order = s.order; host.style.gridColumn = `${s.gridColumnStart} / ${s.gridColumnEnd}`; } };
    window.addEventListener('resize', inOrder);
    const place = m => { if (m.inside) m.el.appendChild(host); else if (m.before) m.el.before(host); else m.el.after(host); beside = m.inside ? null : m.el; inOrder(); };
    place(mount);
    const root = host.attachShadow({ mode: 'open' });
    const th = theme(buyForm(current));
    const money = moneyFormatter(current);
    const ctx = !picked.inSeason ? '' : weather.guess || weather.pinned || !cfg.city ? T.today : `${T.today}, ${esc(cfg.city)}`;

    const sized = (src, w) => { if (!src) return ''; try { const u = new URL(src, location.href); u.searchParams.set('width', w * 2); return u.href; } catch { return src; } };
    let n = 0;
    const chosen = {}; // handle -> variant id
    const auto = new Set(); // pieces whose size came from the shopper's saved sizes
    const picks = {}; // handle -> the variant last chosen, also after it was added
    const notes = {}; // look -> the stylist's note
    const WORN_KEPT = `skystyle:worn2:${location.host}`; // the number goes up with the server's recipe (hashOf), or old photos stay
    const wornUrls = store.get(WORN_KEPT) || {};
    try { localStorage.removeItem(`skystyle:worn:${location.host}`); } catch { /* blocked: fine */ }
    root.innerHTML = `<style>${CSS(th)}</style>
      <section class="box" aria-label="${esc(T.title)}">
        <div class="head"><h3>${esc(T.title)}</h3><button class="again" type="button">${esc(T.another)} ↻</button></div>
        ${ctx ? `<p class="ctx">${ctx}</p>` : ''}
        <button class="mine" type="button" aria-expanded="false" hidden></button>
        <div class="fitbox" hidden></div>
        <p class="few" hidden>${esc(T.few)}</p>
        <p class="role" hidden></p>
        <p class="note" hidden></p>
        <ul></ul>
        <div class="foot"><p class="sum"><span class="cnt"></span><span class="tot"></span></p>
          <button class="all" type="button">${esc(T.addAll)}</button><p class="msg" role="status"></p>
          ${cfg.shop ? `<button class="model" type="button">${esc(T.model)}</button><div class="worn" hidden></div>` : ''}</div>
        <p class="by"><a href="https://veltita.com/" target="_blank" rel="noopener">${esc(T.by)}</a></p>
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
    // ---------- one piece for another ----------
    // What was shown in a place of a look: after six pieces, or when there are no more, they come
    // round again in the same order. The look keeps the name it was made with.
    const been = new WeakMap(), SWAPS = 6;
    const itemsOf = look => look.map(id => itemOf.get(id));
    const stockFor = () => { const mineOnly = together(catalog.filter(fits)); return few ? [mineOnly, catalog] : [mineOnly]; };
    let swapStock = null; // read once for each time the list is drawn
    function canSwap(id) {
      const its = itemsOf(looks[n]), old = itemOf.get(id);
      return its.every(Boolean) && swapStock.some(pool => picked.options(its, old, pool).length);
    }
    function swapPiece(id) {
      const look = looks[n], at = look.indexOf(id), its = itemsOf(look), old = itemOf.get(id), had = been.get(look) || { role: look.role, taste: look.taste };
      const shown = had.at === at ? had.shown : [id], pools = stockFor(), first = look === looks[0] ? null : itemsOf(looks[0]).filter(Boolean);
      const go = (pool, skip) => picked.swap(its, old, pool, skip, had.role, first);
      // A piece that would make this the same look as one of the others is left out.
      const twins = looks.filter(l => l !== look && l.length === look.length && l.every((x, k) => k === at || x === look[k])).map(l => l[at]);
      let next = null;
      if (shown.length < SWAPS) for (const pool of pools) next = next || go(pool, shown.concat(twins));
      if (next) shown.push(next[at]);
      else for (let k = 1; k < shown.length && !next; k++) {
        const back = shown[(shown.indexOf(id) + k) % shown.length];
        for (const pool of pools) next = next || go(pool.filter(i => i.id === back), twins);
      }
      // In a very small shop that twin is all there is: better that than a button that does nothing.
      for (const pool of pools) next = next || go(pool, [id]);
      if (!next) return false;
      next.taste = had.taste && next.taste;
      been.set(next, { role: had.role, taste: had.taste, at, shown });
      looks[n] = next;
      // Its size may have sold out since it was here before.
      const c = chosen[next[at]];
      if (c && c !== 'added' && !cards[next[at]].variants.some(v => v.id === c)) { delete chosen[next[at]]; delete picks[next[at]]; auto.delete(next[at]); }
      return true;
    }
    let afterDraw = () => {}; // set once the cart part below is ready
    function others() { return looks[n].filter(id => id !== self.id); }
    function draw() {
      const ids = others();
      for (const id of ids) {
        const v = !chosen[id] && cards[id].variants.length > 1 && myVariant(cards[id], itemOf.get(id), mine, who);
        if (v) { chosen[id] = v.id; picks[id] = v.id; auto.add(id); }
      }
      $('.again').hidden = looks.length < 2;
      $('.few').hidden = !few;
      const why = reason();
      const role = looks[n].role === 'less' && n && cost(looks[n]) >= cost(looks[0]) ? null : looks[n].role;
      $('.role').hidden = !role && !why;
      $('.role').innerHTML = (role ? `<b>${esc(T[role])}</b>` : '') + (why ? `<span>${esc(why)}</span>` : '');
      swapStock = stockFor();
      $('ul').innerHTML = ids.map(id => {
        const c = cards[id];
        const one = c.variants.length === 1;
        // The size that will go into the cart is always on the row, also when it is the last one left.
        const sz = one ? (sizeKey(c, itemOf.get(id), who) ? c.variants[0] : null) : c.variants.find(v => v.id === picks[id]);
        const szText = sz ? `${esc(T.size)} ${esc(sz.size)}` : '';
        return `<li data-h="${esc(id)}">
          <a class="pic${c.pk ? ' pk' : ''}" href="${esc(c.url)}"><img src="${esc(sized(c.pk ? c.pk.src : c.img, 160))}" alt="" loading="lazy"></a>
          <div class="txt"><p class="ven">${esc(c.vendor)}</p><a class="nm" href="${esc(c.url)}">${esc(c.name)}</a><p class="pr">${esc(money(c.price))}</p><div class="opts">${!sz ? '' : one || chosen[id] === 'added' ? `<span class="psz">${szText}</span>` : `<button class="psz" type="button">${szText}</button>`}${chosen[id] !== 'added' && canSwap(id) ? `<button class="swap" type="button" aria-label="${esc(T.swap)}: ${esc(c.name)}">${esc(T.swap)} ↻</button>` : ''}</div></div>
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
    const cost = ids => ids.reduce((sum, id) => sum + (cards[id] ? cards[id].price : 0), 0);
    // One short reason, and only one the shop's own product data stands behind.
    function reason() {
      const its = looks[n].map(id => itemOf.get(id)).filter(Boolean), at = slot => its.find(i => i.slot === slot && i.id !== self.id);
      if (looks[n].role === 'less' && n) {
        const saved = Math.floor(cost(looks[0]) - cost(looks[n]));
        if (saved > 0) return T.wLess.replace('{m}', () => money(saved));
      }
      if (looks[n].taste) return T.wTaste;
      const w = picked.weather;
      if (!picked.inSeason || w.guess) return '';
      const wet = w.rain >= 40 || w.sky === 'rain', shoes = at('shoes'), coat = at('outer');
      if (wet && shoes && shoes.rainproof) return T.wShoes;
      if (wet && coat && coat.rainproof) return T.wCoat;
      if (w.wind >= 20 && coat && coat.windproof) return T.wWind;
      if (w.feelsLike <= 6 && coat && coat.warmth >= 5) return T.wWarm;
      return '';
    }

    // The other looks are made one by one while the shopper sees the first, with a
    // breath in between so the page never sticks.
    const breath = ms => new Promise(res => setTimeout(res, ms));
    let round = 0;
    async function makeRest() {
      const mineRound = ++round, p = picked;
      // The rest of a big shop is usually a moment away: these looks may use it.
      if (rest && !source.old) {
        const cat = await Promise.race([rest, breath(2500)]);
        if (mineRound !== round) return;
        if (cat) { rest = null; useCatalog(cat); p.join(few ? catalog : together(catalog.filter(fits))); drawMine(); syncCart(); }
      }
      do { await breath(15); if (mineRound !== round) return; } while (p.more());
      if (looks.length < 2 && !few && catalog.some(i => !fits(i))) {
        const q = make(catalog);
        while (q.more()) { await breath(15); if (mineRound !== round) return; }
        q.looks.forEach(l => { if (looks.length < 4 && !looks.some(x => x.join('|') === l.join('|'))) { few = true; l.role = null; looks.push(l); } });
      }
      $('.again').hidden = looks.length < 2;
      $('.few').hidden = !few;
    }
    // The looks came from a kept copy and the shop's stock has been read again since:
    // new prices show, and a piece that sold out leaves.
    async function freshen(cat) {
      while (busy) await breath(200);
      const before = cards, items = itemOf, shown = [...new Set(looks.flat())].filter(id => id !== self.id);
      const face = c => (c ? `${c.price}|${c.variants.map(v => v.id)}` : '');
      useCatalog(cat);
      const moved = shown.filter(id => face(before[id]) !== face(cards[id]));
      for (const id of moved) {
        if (chosen[id] === 'added') { if (!cards[id]) { cards[id] = before[id]; itemOf.set(id, items.get(id)); } continue; } // in the cart: it stays
        if (cards[id] && cards[id].variants.some(v => v.id === chosen[id])) continue;
        delete chosen[id]; delete picks[id]; auto.delete(id);
      }
      drawMine();
      if (!moved.length) return;
      if (shown.some(id => !cards[id] || (!fits(itemOf.get(id) || self) && !few))) {
        const now = looks[n];
        const whole = looks.filter(l => l.every(id => cards[id]));
        if (whole.includes(now)) { looks = whole; n = whole.indexOf(now); } else { const p = plan(); if (p.looks.length) { picked = p; looks = p.looks; } else if (whole.length) looks = whole; else return; n = 0; waiting = false; await makeRestNow(); }
      }
      draw();
      upgradePhotos();
    }
    const makeRestNow = () => { draw(); return makeRest(); };

    // ---------- my sizes ----------
    const LETTERS = ['XXXS', 'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'XXXXL', 'XXXXXL'];
    const RANK = v => (LETTERS.includes(v) ? LETTERS.indexOf(v) : Number(v));
    // The sizes this shop has, for the systems it really uses.
    // A size the shopper has saved is always there, so it can be taken off again.
    function sizeRows() {
      const g = {};
      for (const [k, v] of Object.entries(mine)) if (k.startsWith(`${who}:`)) g[k] = { n: 0, sizes: new Set([v]) };
      for (const i of catalog) {
        // Men's shoe sizes have no place on a women's page.
        if (['women', 'men'].includes(self.fit) && ['women', 'men'].includes(i.fit) && i.fit !== self.fit) continue;
        const k = sizeKey(cards[i.id], i, who);
        if (!k) continue;
        g[k] = g[k] || { n: 0, sizes: new Set() };
        g[k].n++;
        cards[i.id].variants.forEach(v => v.fit.forEach(x => g[k].sizes.add(x)));
      }
      return ['top', 'bottom', 'shoes'].map(name => {
        const rows = Object.entries(g).filter(([k]) => k.split(':')[1] === name);
        const total = rows.reduce((a, [, x]) => a + x.n, 0);
        return [name, rows.filter(([k, x]) => mine[k] || (x.n >= 3 && x.n >= total * 0.12)).sort((a, b) => (mine[b[0]] ? 1 : 0) - (mine[a[0]] ? 1 : 0) || b[1].n - a[1].n).slice(0, Math.max(3, rows.filter(([k]) => mine[k]).length)).sort((a, b) => b[1].n - a[1].n)
          .map(([k, x]) => [k, [...x.sizes].sort((a, b) => RANK(a) - RANK(b)).slice(0, 40)])];
      }).filter(([, rows]) => rows.length);
    }
    function drawMine() {
      const groups = sizeRows();
      const set = groups.flatMap(([, rows]) => rows.map(([k]) => mine[k]).filter(Boolean));
      $('.mine').hidden = !groups.length;
      // Says what it is for: people saw "Shop in my sizes" and didn't know what it did.
      $('.mine').innerHTML = set.length ? `<span><b>${esc(T.mine)}: ${esc([...new Set(set)].join(' · '))}</b></span><span class="mc">${esc(T.change)}</span>`
        : `<span><b>${esc(T.setMine)}</b><small>${esc(T.setWhy)}</small></span><span class="mc" aria-hidden="true">+</span>`;
      const names = { top: T.gTop, bottom: T.gBottom, shoes: T.gShoes };
      $('.fitbox').innerHTML = groups.map(([name, rows]) => `<p class="fg">${esc(names[name])}</p>${rows.map(([k, sizes]) => `<div class="fr">${sizes.map(v => `<button class="fs${mine[k] === v ? ' on' : ''}" type="button" data-g="${esc(k)}" aria-pressed="${mine[k] === v}">${esc(v)}</button>`).join('')}</div>`).join('')}`).join('')
        + `<p class="fh">${esc(T.fitHint)}</p><button class="fitdone" type="button">${esc(T.done)}</button>`;
    }
    // A size picked on a row counts for the next pieces too (a range like S/M says too little).
    function learn(id, variantId) {
      const v = cards[id].variants.find(x => x.id === variantId);
      const k = sizeKey(cards[id], itemOf.get(id), who);
      if (!k || !v || v.fit.length !== 1 || mine[k]) return; // a saved size only changes in the panel
      mine[k] = v.fit[0];
      store.set(mineKey, mine);
      drawMine();
    }
    function setMine(k, v) {
      if (mine[k] === v) delete mine[k]; else mine[k] = v;
      store.set(mineKey, mine);
      // Also a row picked by hand follows the new size, unless it is in the cart already.
      for (const id of Object.keys(picks)) if (chosen[id] !== 'added' && (auto.has(id) || sizeKey(cards[id], itemOf.get(id), who) === k)) { delete chosen[id]; delete picks[id]; auto.delete(id); }
      kept = [];
      store.set(keptKey, { day, looks: Object.fromEntries(Object.entries(keptAll()).filter(([h]) => h !== self.id)) });
      const p = plan();
      if (p.looks.length) { picked = p; looks = p.looks; n = 0; }
      waiting = false;
      $('.msg').textContent = '';
      drawMine();
      draw();
      upgradePhotos();
      makeRest();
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
    function countAdd(ids, variantOf, whole) {
      if (!ids.length) return;
      if (cfg.shop) { toNote.push(...ids.map(id => [id, Number(variantOf(id))])); saveAdded(); }
      keepLook(ids.filter(id => id !== self.id));
      remember(whole ? [self.id, ...ids] : ids, 3);
      count({ t: 'add', h: ids, value: Math.round(ids.reduce((s, id) => s + cards[id].price, 0) * 100) / 100, whole: !!whole, first: !addedOnce });
      addedOnce = true;
    }
    async function askStylist() {
      try {
        const list = looks, shown = [...looks]; // a look can still get another piece while we wait
        const outs = shown.map(ids => ({ items: ids.map(id => { const i = catalog.find(x => x.id === id); return { slot: i.slot, id, name: cards[id] ? cards[id].name : i.name, kind: i.kind, color: i.color ? String(i.color).toLowerCase() : null }; }) }));
        const body = { shop: cfg.shop, lang, store: true, occasion: cfg.occasion || null, recent: [],
          weather: (({ feelsLike, wind, rain, uv, sky }) => ({ feelsLike, wind, rain, uv, sky }))(picked.weather),
          person: { gender: self.fit === 'men' ? 'erkek' : 'kadin', styleVibe: 'casual', comfort: 'normal', learned: '', taste: '' },
          candidates: engine.stylistCandidates(outs) };
        const r = await fetch(api('stylist'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (!r.ok) return;
        const j = await r.json();
        const pick = Number(j.pick);
        if (!shown[pick] || !j.note) return;
        notes[shown[pick].join('|')] = String(j.note).slice(0, 300);
        // The stylist's pick goes first, unless the shopper has already moved on.
        if (looks !== list) draw(); // the shopper set their sizes meanwhile
        else if (n === 0 && pick !== 0 && !pin.length && !kept.length && looks[0] === shown[0] && looks[pick] === shown[pick]) { looks.unshift(looks.splice(pick, 1)[0]); draw(); upgradePhotos(); } else if (looks[n] === shown[pick]) draw();
      } catch { /* no note: the looks still show */ }
    }
    let noModel = false; // the shop's photos for this month are used up: no button, the looks go on
    const gone = new Set(); // looks whose photo the shop took away in its panel: no button there
    const copies = {}; // look -> its photo as it came with the answer, while its address doesn't open yet
    const making = new Map(); // looks whose photo is being made: look -> its preview, or null before that
    const since = {}; // look -> when it was asked for, so the name goes on filling where it was
    const waitName = String(cfg.waitName || (document.querySelector('meta[property="og:site_name"]') || {}).content || '').trim();
    const here = key => looks[n].join('|') === key;
    // The pieces that only look alike in the photo: the server names them after the # of its address.
    const nearNote = url => {
      const names = (String(url).split('#near=')[1] || '').split(',').map(id => (cards[id] || catalog.find(x => x.id === id) || {}).name).filter(Boolean);
      return names.length ? `<p class="near">${esc(T.modelNear(names.map(x => `“${x}”`).join(', ')))}</p>` : '';
    };
    function forgetWorn(key) {
      delete copies[key];
      delete wornUrls[key];
      store.set(WORN_KEPT, wornUrls);
      if (here(key)) showWorn(false);
    }
    // The photo made beforehand, when this is its look and every piece still shows the same colour.
    const madeFor = key => made && [...made.items].sort().join('|') === key.split('|').sort().join('|')
      && made.items.every((id, i) => !cards[id] || cards[id].at == null || cards[id].at === made.images[i]);
    const modelButton = () => { const key = looks[n].join('|'); if ($('.worn').hidden) $('.model').hidden = noModel || gone.has(key) || (onlyReady && !madeFor(key)); };
    function showWorn(make) {
      const key = looks[n].join('|');
      if (make && !wornUrls[key] && madeFor(key)) { wornUrls[key] = made.image; made = null; }
      const box = $('.worn'), btn = $('.model');
      const url = copies[key] || wornUrls[key];
      if (url) {
        box.hidden = false; btn.hidden = true;
        box.innerHTML = `<div class="mk"><img class="shot" src="${esc(url)}" alt="${esc(T.model)}"></div><p>${esc(T.modelNote)}</p>${nearNote(wornUrls[key] || url)}`;
        // The server no longer has this photo: forget the link, so it can be asked for again.
        box.querySelector('img').onerror = () => forgetWorn(key);
        return;
      }
      if (make && !making.has(key)) { making.set(key, null); since[key] = Date.now(); $('.msg').textContent = ''; makeWorn(key); }
      if (making.has(key)) {
        box.hidden = false; btn.hidden = true;
        const pieces = key.split('|').map(id => cards[id]).filter(Boolean).slice(0, 5);
        box.innerHTML = `<div class="mk" aria-busy="true">${pieces.map((c, i) => `<img class="soft" style="animation-delay:${i * 1.6}s" src="${esc(sized(c.pk ? c.pk.src : c.img, 160))}" alt="">`).join('')}${waitName && waitName.length <= 30 ? `<div class="fill" aria-hidden="true" style="font-size:${Math.max(13, Math.min(34, Math.round(460 / waitName.length)))}px"><span><i>${esc(waitName)}</i><b style="animation-delay:${since[key] - Date.now()}ms">${esc(waitName)}</b></span></div>` : ''}</div><p role="status">${esc(T.modelWait)}</p>`;
        showPreview(key);
        return;
      }
      box.hidden = true; box.innerHTML = ''; btn.textContent = T.model; modelButton();
    }
    function showPreview(key) {
      const mk = $('.mk'), src = making.get(key);
      if (!src || !here(key) || !mk || mk.querySelector('.shot')) return;
      const im = new Image();
      im.className = 'shot veil'; im.alt = ''; im.src = src;
      mk.insertBefore(im, mk.querySelector('.fill'));
    }
    // The finished photo comes in over its own preview; the page doesn't move.
    async function reveal(key, url, same) {
      const seen = making.get(key), load = async (src = url) => { const im = new Image(); im.className = 'shot now'; im.alt = T.model; im.src = src; await im.decode(); return im; };
      let im;
      try { im = await load(); } catch {
        // Just stored: another corner of the network may need a moment to know it.
        // (same: the preview is that very photo, so its copy here will do.)
        if (seen) { await breath(1500); im = await load().catch(() => (same ? load(seen).then(x => { copies[key] = seen; return x; }, () => null) : null)); }
      }
      making.delete(key);
      if (!im) { if (seen && here(key)) $('.msg').textContent = T.modelFail; forgetWorn(key); return; }
      wornUrls[key] = url;
      store.set(WORN_KEPT, wornUrls);
      window.dispatchEvent(new CustomEvent('skystyle:model', { detail: { look: key.split('|') } }));
      const mk = $('.mk');
      if (!here(key) || !mk) { if (here(key)) showWorn(false); tellReady(key); return; }
      const name = mk.querySelector('.fill');
      mk.insertBefore(im, name);
      if (name) name.classList.add('gone');
      mk.removeAttribute('aria-busy');
      $('.worn p').textContent = T.modelNote;
      $('.worn p').removeAttribute('role');
      $('.worn').insertAdjacentHTML('beforeend', nearNote(url));
      setTimeout(() => { for (const x of mk.querySelectorAll('img, .fill')) if (x !== im) x.remove(); }, 1200);
      const b = mk.getBoundingClientRect();
      if (b.bottom < 80 || b.top > innerHeight - 80) tellReady(key);
    }
    // The shopper went on looking around: one quiet line, and a way back to the photo.
    function tellReady(key) {
      if (!looks.some(l => l.join('|') === key)) return;
      const el = $('.toast');
      el.innerHTML = `<span>${esc(T.modelReady)}</span><button class="see" type="button">${esc(T.modelSee)}</button>`;
      showToast(12000);
      el.querySelector('.see').onclick = () => {
        hideToast();
        const at = looks.findIndex(l => l.join('|') === key);
        if (at < 0 || busy || swapping) return;
        if (at !== n) { n = at; waiting = false; $('.msg').textContent = ''; draw(); upgradePhotos(); }
        const mk = $('.mk');
        if (mk) bring(mk);
      };
    }
    // The answer comes as lines of JSON (or as one, when there was nothing to wait for).
    async function wornAnswer(r, key) {
      if (!/ndjson/.test(r.headers.get('Content-Type') || '') || !r.body) return { ...(await r.json().catch(() => ({}))), status: r.status };
      const reader = r.body.getReader(), text = new TextDecoder();
      let rest = '', last = {};
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return last;
        rest += text.decode(value, { stream: true });
        const lines = rest.split('\n');
        rest = lines.pop();
        for (const l of lines) {
          const x = JSON.parse(l);
          if (x.preview) { making.set(key, x.preview); showPreview(key); } else last = x;
        }
      }
    }
    const piecesOf = key => key.split('|').map(id => {
      const i = catalog.find(x => x.id === id) || {};
      const c = cards[id] || {};
      const idx = c.at != null ? c.at : c.pk && c.imgs ? Math.max(0, c.imgs.indexOf(c.pk.src)) : 0;
      return { handle: id, image: idx, slot: i.slot, kind: i.kind, silhouette: i.silhouette };
    });
    async function makeWorn(key) {
      const stop = new AbortController(), limit = setTimeout(() => stop.abort(), 120000);
      try {
        const pieces = piecesOf(key);
        let j;
        do {
          if (j) await breath(Math.min(8000, Number(j.again) || 4000)); // somebody else is having this look made
          j = await wornAnswer(await fetch(api('worn'), { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ shop: cfg.shop, fit: self.fit, live: 1, pieces }) }), key);
        } while (j.busy && !stop.signal.aborted);
        if (j.status === 402) noModel = true;
        // Our own check kept it back, or the shop had taken it away. Whoever waited for it hears so.
        else if (j.status === 410) { gone.add(key); if ((making.get(key) || Date.now() - since[key] > 1500) && here(key)) $('.msg').textContent = T.modelNot; }
        else if (j.status !== 200 || !j.image) throw new Error(j.error || j.status);
        else { await reveal(key, j.image, j.same); return; }
        making.delete(key);
      } catch {
        making.delete(key);
        if (here(key)) $('.msg').textContent = T.modelFail;
      } finally { clearTimeout(limit); }
      if (here(key)) showWorn(false);
    }

    drawMine();
    draw();
    upgradePhotos();
    if (cfg.shop) {
      window.addEventListener('pagehide', sendCounts);
      // For a shop with an agreement: which look comes first here for a shopper we know nothing
      // about, so its photo can be made beforehand.
      const firstLook = async () => {
        if (!cfg.ready || own.length || kept.length || few || taste || Object.keys(mine).length || n) return null;
        const key = looks[0].join('|');
        await Promise.race([upgradePhotos(), breath(3000)]); // with the photos the drawing will use
        return { product: self.id, fit: self.fit, pieces: piecesOf(key) };
      };
      // A look counts as seen once half of its list has been on screen for a second.
      let seenTimer = 0;
      const io = new IntersectionObserver(es => {
        clearTimeout(seenTimer);
        if (es[es.length - 1].isIntersecting) seenTimer = setTimeout(async () => { io.disconnect(); count({ t: 'seen' }); const look = await firstLook(); if (look) count({ t: 'first', look }); }, 1000);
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
    let busy = false, turns = 0; // turns: how often adding began or ended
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
    // On the browser's top layer: a theme that moves the product column with a transform would
    // otherwise place this message at the bottom of that column, far off the screen.
    function showToast(ms) {
      const el = $('.toast');
      el.hidden = false;
      try { el.popover = 'manual'; if (el.showPopover && !el.matches(':popover-open')) el.showPopover(); } catch { el.removeAttribute('popover'); }
      clearTimeout(toastTimer);
      toastTimer = setTimeout(hideToast, ms);
    }
    function hideToast() {
      const el = $('.toast');
      clearTimeout(toastTimer);
      try { if (el.hidePopover && el.matches(':popover-open')) el.hidePopover(); } catch { /* it was never there */ }
      el.hidden = true;
    }
    function toast(text, link) {
      const el = $('.toast');
      el.innerHTML = `<span>${esc(text)}</span>${link ? `<a href="${esc(cartUrl)}">${esc(T.view)}</a>` : ''}`;
      showToast(8000);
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

    // What is in the cart already, from an earlier page or another tab: those pieces are
    // ticked off, and what was taken out of the cart can be added again.
    async function syncCart() {
      const turn = turns, cart = await getJSON(`${cartUrl}.js`).catch(() => null);
      // Something was added while the answer was on its way: then the answer is old.
      if (!cart || !Array.isArray(cart.items) || busy || turn !== turns || !host.isConnected) return;
      const inCart = new Set(cart.items.map(x => Number(x.variant_id || x.id)));
      let changed = false;
      for (const [id, c] of Object.entries(cards)) {
        if (id === self.id) continue;
        const v = c.variants.find(x => inCart.has(x.id));
        if (v && chosen[id] !== 'added') { chosen[id] = 'added'; picks[id] = v.id; auto.delete(id); changed = true; } else if (!v && chosen[id] === 'added') { delete chosen[id]; delete picks[id]; auto.delete(id); changed = true; }
      }
      const own = (current.variants || []).some(v => inCart.has(Number(v.id)));
      if (own !== ownAdded) { ownAdded = own; changed = true; }
      if (changed) { $('.msg').textContent = ''; draw(); upgradePhotos(); }
    }
    // The back button may bring a page back exactly as it was left.
    window.addEventListener('pageshow', e => { if (e.persisted) syncCart(); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncCart(); });
    // A shopper can take a piece out in the theme's own cart drawer, without leaving the page.
    // Themes don't say so, but the browser lists the requests a page makes.
    const CART_CALL = /\/cart\/(add|change|update|clear)(\.js)?(\?|$)/;
    let cartTimer = 0, cartReads = 0; // an app that keeps changing the cart can't keep us asking
    const cartSoon = () => { clearTimeout(cartTimer); cartTimer = setTimeout(() => { if (busy) cartSoon(); else if (cartReads++ < 30) syncCart(); }, 400); };
    try {
      const seen = new PerformanceObserver(list => {
        if (!host.isConnected && (!live || live.host !== host)) { seen.disconnect(); return; } // the page went on to another product
        if (list.getEntries().some(x => CART_CALL.test(x.name))) cartSoon();
      });
      seen.observe({ type: 'resource' });
    } catch { /* an old browser: the cart is read again on the next page */ }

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
      busy = true; turns++;
      drawAll();
      try {
        await addToCart([variant]);
        countAdd([id], () => variant);
        chosen[id] = 'added';
        const li = rowOf(id);
        if (li) {
          const b = li.querySelector('.add');
          b.classList.add('done');
          b.textContent = '✓';
          const s = li.querySelector('.sizes');
          if (s) s.hidden = true;
          const sw = li.querySelector('.swap');
          if (sw) sw.remove(); // what is in the cart stays as it is
        }
      } catch (err) {
        // Refused because it is already in the cart: then it counts as added.
        const there = (await cartIds()).has(Number(variant));
        if (there) { chosen[id] = 'added'; cartChanged = true; refreshCart(); draw(); upgradePhotos(); } else {
          delete chosen[id];
          delete picks[id];
          const li = rowOf(id);
          if (li) li.querySelectorAll('.sz').forEach(b => b.classList.remove('on'));
        }
        say(failText(err), there);
      }
      busy = false; turns++;
      drawAll();
    }

    // The variant of the product on the page. Pages open on the first size, so that one
    // says nothing: a shopper who saved a size gets it, unless they chose on the page.
    const sizeAt = (() => { const o = (current.options || []).map(x => String(typeof x === 'string' ? x : x.name)); const i = o.findIndex(x => SIZE_OPT.test(x)); return i >= 0 ? i : -1; })();
    const sizeOf = v => (sizeAt >= 0 && v ? String(v[`option${sizeAt + 1}`]) : '');
    const ownFits = sizeAt >= 0 ? sizeInfo(current.variants.map(sizeOf)) : null;
    const pageIds = () => {
      const form = buyForm(current);
      const own = form && form.querySelector('[name=id]');
      return [own && Number(own.value), Number(new URLSearchParams(location.search).get('variant'))];
    };
    const pageReads = () => pageIds().some(id => current.variants.some(v => v.id === id));
    function pageVariant() {
      // Only ever a variant of this product: the form found may sell something else.
      // Without a readable choice it is the one themes start on, the first in stock.
      const byId = id => current.variants.find(v => v.id === id);
      return pageIds().map(byId).find(Boolean) || current.variants.find(v => v.available);
    }
    const startSize = sizeOf(pageVariant()), sizeTexts = new Set(current.variants.map(sizeOf).filter(Boolean));
    let sizeTouched = false, toldOut = '';
    if (sizeAt >= 0) for (const ev of ['click', 'change']) document.addEventListener(ev, e => {
      const x = e.target && e.target.closest && !host.contains(e.target) && e.target.closest('label, input, select, button, a, li, [role=radio], [data-value]');
      if (x && x.name !== 'quantity' && [x.value, x.dataset.value, x.textContent].some(t => t != null && sizeTexts.has(String(t).trim()))) sizeTouched = true;
    }, true);
    function ownPick() {
      const v = pageVariant(), id = v && v.id;
      const want = ownFits && mine[sizeKey(ownFits, self, who)];
      if (!v || !want || sizeTouched || sizeOf(v) !== startSize) return { id };
      const fit = x => ownFits.fits[current.variants.indexOf(x)] || [];
      if (fit(v).includes(want)) return { id };
      const same = current.variants.filter(x => x.available && fit(x).includes(want) && [1, 2, 3].every(k => k === sizeAt + 1 || x[`option${k}`] === v[`option${k}`]));
      const best = same.find(x => fit(x).length === 1) || same[0];
      return best ? { id: best.id } : { id, out: { m: want, x: sizeOf(v) } };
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
      // Nothing on the page says which size: ask once, instead of quietly taking the smallest.
      if (!pageReads() && !ownAdded && sizeTexts.size > 1 && toldOut !== 'size' && !mine[sizeKey(ownFits, self, who)]) {
        toldOut = 'size';
        drawAll();
        say(T.pick);
        if (!$('.mine').hidden) { $('.fitbox').hidden = false; $('.mine').setAttribute('aria-expanded', 'true'); }
        return;
      }
      const { id: ownId, out } = ownPick();
      if (out && !ownAdded && toldOut !== out.m + out.x) {
        toldOut = out.m + out.x;
        drawAll();
        say(T.ownOut.replace('{m}', out.m).replace('{x}', out.x));
        return;
      }
      busy = true; turns++;
      drawAll();
      // Whatever is already in the cart is left out: asking for a second one of the
      // last piece in stock would make the shop refuse the whole look.
      const before = await cartIds();
      const pick = id => Number(chosen[id] || cards[id].variants[0].id);
      const fresh = ids.filter(id => !before.has(pick(id)));
      const variants = fresh.map(pick);
      if (ownId && !ownAdded && !before.has(ownId)) variants.unshift(ownId);
      try {
        if (variants.length) {
          await addToCart(variants);
          countAdd(fresh, pick, true);
        } else say(T.added, true);
        ids.forEach(id => { chosen[id] = 'added'; });
        ownAdded = true;
      } catch (err) {
        // The shop may have added some of the pieces before it ran into one it can't
        // sell. The cart itself says which, so the block shows what is really in it.
        const now = await cartIds();
        const got = ids.filter(id => now.has(pick(id)));
        countAdd(got.filter(id => fresh.includes(id)), pick);
        got.forEach(id => { chosen[id] = 'added'; });
        if (!ownId || now.has(ownId)) ownAdded = true;
        if (variants.some(v => now.has(v))) { cartChanged = true; refreshCart(); }
        say(failText(err), now.size > 0);
      }
      draw();
      upgradePhotos();
      busy = false; turns++;
      drawAll();
    }

    // A photo that doesn't load: the piece's next photo, or an empty place, never a broken icon.
    root.addEventListener('error', e => {
      const im = e.target, li = im.tagName === 'IMG' && im.closest('li');
      if (!li) return;
      const next = ((cards[li.dataset.h] || {}).imgs || [])[(im.tries = (im.tries || 0) + 1)];
      if (next && im.tries < 3) im.src = sized(next, 160); else im.style.visibility = 'hidden';
    }, true);

    let swapping = false; // the next look is chosen but not drawn yet: nothing may be added
    root.addEventListener('click', e => {
      if (swapping) return;
      if (e.target.closest('.model')) { count({ t: 'model' }); showWorn(true); return; }
      if (e.target.closest('.pic, .nm')) { count({ t: 'click' }); return; }
      if (e.target.closest('.again')) {
        if (busy) return;
        n = (n + 1) % looks.length;
        waiting = false;
        count({ t: 'another' });
        $('ul').classList.add('fade');
        swapping = true;
        setTimeout(() => { swapping = false; draw(); upgradePhotos(); $('ul').classList.remove('fade'); }, 220);
        $('.msg').textContent = '';
        return;
      }
      if (e.target.closest('.mine, .fitdone')) {
        const box = $('.fitbox');
        box.hidden = !box.hidden;
        $('.mine').setAttribute('aria-expanded', String(!box.hidden));
        return;
      }
      const fs = e.target.closest('.fs');
      if (fs) { if (!busy) setMine(fs.dataset.g, fs.textContent); return; }
      const psz = e.target.closest('button.psz');
      if (psz) {
        const li = psz.closest('li');
        if (chosen[li.dataset.h] === 'added') return; // what is in the cart stays as it is
        const s = li.querySelector('.sizes');
        s.hidden = !s.hidden;
        li.dataset.change = s.hidden ? '' : '1';
        return;
      }
      const sw = e.target.closest('.swap');
      if (sw) {
        const li = sw.closest('li'), k = [...li.parentNode.children].indexOf(li);
        if (busy || chosen[li.dataset.h] === 'added' || !swapPiece(li.dataset.h)) return;
        // With a piece of it in the cart already, this is the look to find again after the cart.
        const inCart = others().filter(id => chosen[id] === 'added');
        if (inCart.length) keepLook(inCart);
        const byKey = root.activeElement === sw;
        waiting = false;
        $('.msg').textContent = '';
        li.classList.add('fade');
        swapping = true;
        setTimeout(() => {
          swapping = false;
          // The other rows keep the photo they have: nothing blinks but the piece that changes.
          const pics = new Map([...root.querySelectorAll('li')].map(x => [x.dataset.h, x.querySelector('.pic')]));
          draw();
          root.querySelectorAll('li').forEach(x => { const had = pics.get(x.dataset.h); if (had) x.querySelector('.pic').replaceWith(had); });
          upgradePhotos();
          const b = root.querySelectorAll('li')[k] && root.querySelectorAll('li')[k].querySelector('.swap');
          if (byKey && b) b.focus({ preventScroll: true });
        }, 200);
        return;
      }
      const add = e.target.closest('[data-add]');
      if (add && !add.classList.contains('done')) {
        const id = add.dataset.add;
        if (cards[id].variants.length === 1) addPiece(id, cards[id].variants[0].id);
        else if (chosen[id]) addPiece(id, chosen[id]);
        else { const s = rowOf(id).querySelector('.sizes'); s.hidden = !s.hidden; }
        return;
      }
      const sz = e.target.closest('.sz');
      if (sz) {
        if (busy) return;
        const li = sz.closest('li');
        const id = li.dataset.h;
        if (chosen[id] === 'added') return;
        li.querySelectorAll('.sz').forEach(b => b.classList.toggle('on', b === sz));
        chosen[id] = Number(sz.dataset.v);
        picks[id] = chosen[id];
        auto.delete(id);
        learn(id, chosen[id]);
        // Opened from the size on the row: this changes the size, it doesn't add the piece.
        if (li.dataset.change) { draw(); upgradePhotos(); return; }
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

    // A theme may rebuild its product column, while it starts up or when a colour is
    // picked: then the block goes back in (see the watch below).
    const back = () => { if (host.isConnected) return; const m = findMount(current); if (m) place(m); };
    live = { host, back, off: fitColumn(host), button: cfg.shop ? modelButton : null };
    if (cfg.shop) modelButton(); // the answer may have come while the block was drawn
    if (closed) { live.off(); host.remove(); live = null; return; }
    if (document.readyState !== 'complete') window.addEventListener('load', () => setTimeout(back, 300), { once: true });
    syncCart(); // what is in the cart already
    await makeRest();
    const fresh = source.old && rest ? rest.then(cat => cat && freshen(cat)).catch(() => {}) : null;
    window.dispatchEvent(new CustomEvent('skystyle:shown', { detail: { product: self.id, looks: looks.length, ms } }));
    startTaste();
    startAdded();
    if (cfg.shop && cfg.notes) { await fresh; askStylist(); } // it is asked once, about looks that will stay
  }

  // The look is a nice-to-have: wait for the page to settle and never break it.
  const start = () => run().catch(err => { if (cfg.debug) console.warn('[Veltita]', err); });
  window.SkyStyleWidget = { label, card, start };
  if (cfg.manual) return;
  // Some themes swap the page's content without loading a new page. The block then comes
  // back when it was wiped, and starts again when the page is about another product.
  let seenHandle = handleNow(), tries = 0, starting = false;
  setInterval(() => {
    const h = handleNow();
    if (h !== seenHandle) {
      seenHandle = h;
      if (live) { live.off(); live.host.remove(); }
      live = null;
      tries = h ? 10 : 0;
    }
    if (live) {
      if (!live.host.isConnected) live.back();
    } else if (tries > 0 && !starting && !closed) {
      tries--;
      starting = true;
      start().then(() => { starting = false; });
    }
  }, 700);
  gathered = gather();
  if (!gathered) return;
  if (document.readyState === 'complete') setTimeout(start, 0);
  else {
    // As soon as the product form stands, without waiting for the last photo and tracker.
    let begun = false;
    const go = last => { if (begun || (!last && !findMount())) return; begun = true; start(); };
    window.addEventListener('load', () => setTimeout(() => go(true), 0), { once: true });
    const ready = () => setTimeout(go, 500);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true }); else ready();
  }
})();
