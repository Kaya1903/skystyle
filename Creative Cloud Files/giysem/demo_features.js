// The feature showcase on the marketing page (demo.html): one small live widget per
// feature. Each widget plays a short scripted demo by itself when it scrolls into view
// (a pointer "clicks" for the visitor), and stops as soon as the visitor touches it,
// so they can try it themselves. Every look in it is built by the real engine in the
// browser at that moment; the example AI answers (photo reading, typed wishes) are the
// real answers the live API gave for those examples, kept so the autoplay costs nothing.
import { buildOutfits } from '/engine.js';
import { STORES } from '/eval_data.js';
import { colorName } from '/colors.js';
import { NAME_TR } from '/demo_names.js';
import { styleLabel } from '/visuals.js';

const SLOT = { ust: 'top', ustune: 'mid', dis: 'outer', alt: 'bottom', ayak: 'shoes', yanina: 'accessory' };
const SEASON = {
  summer: { feelsLike: 28, wind: 8, rain: 0, uv: 8, sky: 'clear' },
  spring: { feelsLike: 19, wind: 10, rain: 5, uv: 5, sky: 'partly' },
  autumn: { feelsLike: 12, wind: 18, rain: 10, uv: 2, sky: 'partly' },
  rain: { feelsLike: 9, wind: 18, rain: 85, uv: 1, sky: 'rain' },
  winter: { feelsLike: 2, wind: 14, rain: 10, uv: 1, sky: 'cloudy' },
  snow: { feelsLike: -4, wind: 15, rain: 70, uv: 1, sky: 'snow' },
};
const COLORS = ['siyah', 'beyaz', 'gri', 'lacivert', 'bej', 'kahve', 'denim', 'haki', 'yesil', 'mavi', 'kirmizi', 'bordo', 'pembe', 'mor', 'sari', 'turuncu'];
const KINDS = {
  ust: ['tee', 'longsleeve', 'sweater', 'sweatshirt', 'hoodie', 'shirt', 'shortshirt', 'blouse', 'polo', 'tank'],
  ustune: ['cardigan', 'sweater', 'fleece', 'hoodie', 'sweatshirt', 'vest', 'shirt'],
  dis: ['jacket', 'puffer', 'coat', 'trench', 'windbreaker', 'bomber', 'blazer', 'vest', 'parka', 'wrapcoat', 'pufferw', 'cropjacket', 'blazerw'],
  alt: ['trousers', 'chinos', 'jeans', 'leggings', 'shorts', 'minishorts', 'skirt', 'dress', 'jumpsuit'],
  ayak: ['sneaker', 'boot', 'chelsea', 'sandal', 'slide', 'espadrille', 'loafer', 'flat', 'heel'],
  yanina: ['umbrella', 'bag', 'tote', 'crossbody', 'beanie', 'cap', 'bucket', 'strawhat', 'scarf', 'sunglasses', 'catglasses', 'belt', 'watch'],
};

// What the live API answered for the example photos and wishes (asked once, 2026-11-29).
const READ = {
  new_w: {
    en: { name: 'Olive button-up cropped jacket', category: 'dis', style: 'cropjacket', color: 'haki', warmth: 2, formality: 3 },
    tr: { name: 'Haki yeşil düğmeli kısa ceket', category: 'dis', style: 'cropjacket', color: 'haki', warmth: 2, formality: 2 },
  },
  new_m: {
    en: { name: 'Rust orange corduroy overshirt', category: 'dis', style: 'jacket', color: 'turuncu', color2: 'kahve', warmth: 3, formality: 2 },
    tr: { name: 'Turuncu kadife gömlek ceket', category: 'ustune', style: 'shirt', color: 'turuncu', warmth: 3, formality: 2 },
  },
};
const WISHES = {
  en: [
    ['No boots, something lighter', { warmth: -1, vibe: null, change: ['ayak'], avoid: ['boot', 'chelsea'], want: [], reply: "I made the outfit lighter and the shoes will change, so you won't be in boots today." }],
    ['Make it more elegant', { warmth: 0, vibe: 'elegant', change: [], avoid: [], want: [], reply: "I'll make the outfit more elegant while keeping it warm and easy." }],
    ['I want sneakers', { warmth: 0, vibe: null, change: ['ayak'], avoid: [], want: ['sneaker'], reply: "I'll swap the shoes for sneakers." }],
  ],
  tr: [
    ['Bot olmasın, daha ince bir şey', { warmth: -1, vibe: null, change: ['ayak'], avoid: ['boot', 'chelsea'], want: [], reply: 'Kombini daha ince ve hafif yapıyorum, ayakkabılar da bot olmayan bir modelle değişecek.' }],
    ['Biraz daha şık olsun', { warmth: 0, vibe: 'elegant', change: [], avoid: [], want: [], reply: 'Kombini biraz daha şık ve rafine bir yöne çektim, yine rahat kalacaksın.' }],
    ['Spor ayakkabı istiyorum', { warmth: 0, vibe: null, change: ['ayak'], avoid: [], want: ['sneaker'], reply: 'Ayakkabıyı spor ayakkabıya değiştiriyorum.' }],
  ],
};
// Model photos made in advance from these exact product photos (demo_looks/, OpenAI).
const WORN = [
  { id: 'h_leopard', items: ['wb4', 'wb10', 'wb18', 'wb40', 'wb29', 'wb36', 'wb35'] },
  { id: 'h_bomber', items: ['mn46', 'mn37', 'mn25', 'mn29', 'mn32', 'mn52'] },
  { id: 'h_trench', items: ['wb3', 'wb10', 'wb15', 'wb43', 'wb29', 'wb36', 'wb35'] },
  { id: 'h_shearling', items: ['mn6', 'mn12', 'mn41', 'mn25', 'mn30', 'mn32', 'mn36'] },
];

const W_TEXT = {
  en: {
    replay: 'Replay', yourTurn: 'Your turn: try it yourself', built: 'Built in <b>{ms} ms</b> from {n} pieces in stock.',
    liked: 'Liked', likeHint: 'Tap ♥ on any piece', likeStatus: '♥ {name}. A full look is ready. {b}',
    bagAdd: '+ Bag', bagEmpty: 'Add pieces to the bag', bag: 'Bag', bagTotal: 'Bag', withLook: 'With the look', addRest: 'Add the rest', bagStatus: 'The look keeps all {n} bag pieces. {b}', bagDone: 'Bag complete: {p}',
    sold: 'Sold out', restock: 'Restock all', soldStatus: '{name} sold out. Rebuilt without it in <b>{ms} ms</b>.', soldStart: 'Tap “Sold out” on any piece',
    swap: '↻ Swap', swapStatus: 'Only the {slot} changed, in <b>{ms} ms</b>. The rest stays.', swapNone: 'Nothing else in stock fits there, so the {slot} is left out.', swapStart: 'Tap “Swap” on the piece you don\'t like',
    localReply: 'Here is the look with your wish applied.', localNone: 'Try a wish like: no boots, something darker, more elegant.',
    askPh: 'Type a wish', ask: 'Ask', understood: 'Understood', asking: 'Reading the wish...', askFail: "Couldn't reach the AI right now. Try one of the examples.",
    u_lighter: 'lighter', u_warmer: 'warmer', u_avoid: 'no {k}', u_want: 'wants {k}', u_vibe: 'style: {k}', u_change: 'change the {k}', u_tone_dark: 'dark tones', u_tone_light: 'light tones', u_tone_bright: 'bright colours',
    readManual: "The AI can't read photos right now. Pick what it is and it still goes into a look.", addManual: 'Put it in a look', ownName: 'Their own piece', newName: 'New arrival',
    readBtn: 'Upload your own photo', reading: 'The AI is reading the photo...', readDone: 'Read from the photo', inStock: 'In stock and already in a look. {b}', readFail: "The AI couldn't read that photo right now.",
    f_type: 'Type', f_kind: 'Kind', f_color: 'Colour', f_warmth: 'Warmth', newTag: 'New', ownTag: 'Yours', ownStatus: 'A look around their own piece. {b}', toBuy: 'They buy only <b>{p}</b>',
    sample: 'Sample photo', own: 'Their own piece',
    board: 'Product photos', dressing: 'Dressing the model...', wornCap: 'Made with AI from these product photos', makeNew: 'Make a new one now (about 30 s)', making: 'Building a new look and dressing the model. About half a minute...', makeFail: "Couldn't make a model photo right now. Try again in a bit.",
    seasonStatus: 'Same piece, {season}, {plan}. {b}',
    gapsH: 'Gaps for {season}', gapsNone: 'Stock covers {season} well.', topH: 'Most styled pieces',
    slots: { top: 'top', mid: 'layer', outer: 'jacket', bottom: 'bottom', shoes: 'shoes', accessory: 'accessory' },
    seasons: { summer: 'summer', spring: 'spring', autumn: 'autumn', rain: 'rainy day', winter: 'winter', snow: 'snow' },
    plans: { null: 'everyday', work: 'work', date: 'date night', walk: 'weekend', event: 'event' },
    vibes: { casual: 'casual', elegant: 'elegant', sporty: 'sporty', minimal: 'minimal', bold: 'bold' },
    gaps: {
      add_layer: 'A warm layer over thin tops', add_coat: 'A coat warm enough for the cold', add_mid: 'A warm knit to go under a coat',
      thin_top: 'A thick top for the cold', thin_bottom: 'A warmer bottom', no_bottom: 'A bottom for the season', no_shoe: 'Shoes for the season',
      thin_shoe: 'Warm closed shoes or boots', open_shoe: 'Closed shoes for the cold', too_warm: 'Lighter pieces for warm days', wet_shoe: 'Rain-proof shoes',
      wind: 'A wind-blocking jacket', umbrella: 'An umbrella', cold_acc: 'A beanie, scarf or gloves',
    },
  },
  tr: {
    replay: 'Tekrar oynat', yourTurn: 'Sıra sende: kendin dene', built: 'Stoktaki {n} parçadan <b>{ms} ms</b> içinde kuruldu.',
    liked: 'Beğenildi', likeHint: 'Bir parçada ♥\'ye dokun', likeStatus: '♥ {name}. Tam bir görünüm hazır. {b}',
    bagAdd: '+ Sepet', bagEmpty: 'Sepete parça ekle', bag: 'Sepet', bagTotal: 'Sepet', withLook: 'Görünümle', addRest: 'Eksikleri ekle', bagStatus: 'Görünüm sepetteki {n} parçanın hepsini içeriyor. {b}', bagDone: 'Sepet tamam: {p}',
    sold: 'Tükendi', restock: 'Hepsini stoğa koy', soldStatus: '{name} tükendi. Onsuz <b>{ms} ms</b> içinde yeniden kuruldu.', soldStart: 'Bir parçada "Tükendi"ye dokun',
    swap: '↻ Değiştir', swapStatus: 'Sadece {slot} değişti, <b>{ms} ms</b> içinde. Gerisi aynı kaldı.', swapNone: 'Stokta oraya uyan başka parça yok, {slot} çıkarıldı.', swapStart: 'Beğenmediğin parçada "Değiştir"e dokun',
    localReply: 'İsteğine göre görünümü yeniden kurdum.', localNone: 'Şöyle bir şey dene: bot olmasın, daha koyu, biraz daha şık.',
    askPh: 'Bir istek yaz', ask: 'Sor', understood: 'Anlaşılan', asking: 'İstek okunuyor...', askFail: 'Şu an yapay zekâya ulaşılamadı. Örneklerden birini dene.',
    u_lighter: 'daha ince', u_warmer: 'daha sıcak', u_avoid: '{k} olmasın', u_want: '{k} istiyor', u_vibe: 'tarz: {k}', u_change: '{k} değişsin', u_tone_dark: 'koyu tonlar', u_tone_light: 'açık tonlar', u_tone_bright: 'canlı renkler',
    readManual: 'Yapay zekâ şu an fotoğraf okuyamıyor. Ne olduğunu seç, yine kombine girsin.', addManual: 'Kombine ekle', ownName: 'Müşterinin parçası', newName: 'Yeni ürün',
    readBtn: 'Kendi fotoğrafını yükle', reading: 'Yapay zekâ fotoğrafı okuyor...', readDone: 'Fotoğraftan okunanlar', inStock: 'Stokta ve şimdiden bir görünümde. {b}', readFail: 'Yapay zekâ bu fotoğrafı şu an okuyamadı.',
    f_type: 'Tür', f_kind: 'Çeşit', f_color: 'Renk', f_warmth: 'Kalınlık', newTag: 'Yeni', ownTag: 'Onun', ownStatus: 'Onun parçasının etrafında bir görünüm. {b}', toBuy: 'Sadece <b>{p}</b> tutarında alır',
    sample: 'Örnek fotoğraf', own: 'Müşterinin kendi parçası',
    board: 'Ürün fotoğrafları', dressing: 'Model giydiriliyor...', wornCap: 'Bu ürün fotoğraflarından yapay zekâyla üretildi', makeNew: 'Şimdi yenisini üret (30 sn kadar)', making: 'Yeni bir görünüm kuruluyor ve model giydiriliyor. Yarım dakika kadar...', makeFail: 'Şu an model görseli üretilemedi. Biraz sonra tekrar dene.',
    seasonStatus: 'Aynı parça, {season}, {plan}. {b}',
    gapsH: '{season} için eksikler', gapsNone: 'Stok {season} için yeterli.', topH: 'En çok kombinlenen ürünler',
    slots: { top: 'üst', mid: 'ara katman', outer: 'ceket', bottom: 'alt', shoes: 'ayakkabı', accessory: 'aksesuar' },
    seasons: { summer: 'yaz', spring: 'ilkbahar', autumn: 'sonbahar', rain: 'yağmurlu gün', winter: 'kış', snow: 'kar' },
    plans: { null: 'günlük', work: 'iş', date: 'akşam yemeği', walk: 'hafta sonu', event: 'davet' },
    vibes: { casual: 'rahat', elegant: 'şık', sporty: 'sportif', minimal: 'sade', bold: 'iddialı' },
    gaps: {
      add_layer: 'İnce üstlerin üstüne sıcak bir katman', add_coat: 'Soğuk için yeterince sıcak bir mont', add_mid: 'Montun altına sıcak bir triko',
      thin_top: 'Soğuk için kalın bir üst', thin_bottom: 'Daha sıcak bir alt', no_bottom: 'Mevsime uygun bir alt', no_shoe: 'Mevsime uygun ayakkabı',
      thin_shoe: 'Sıcak, kapalı ayakkabı ya da bot', open_shoe: 'Soğuk için kapalı ayakkabı', too_warm: 'Sıcak günler için ince parçalar', wet_shoe: 'Yağmura dayanıklı ayakkabı',
      wind: 'Rüzgârı kesen bir ceket', umbrella: 'Şemsiye', cold_acc: 'Bere, atkı ya da eldiven',
    },
  },
};

export function mountFeatures(ctx) {
  const lang = () => ctx.lang();
  const tx = (k, v = {}) => String(W_TEXT[lang()][k] ?? W_TEXT.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => (v[x] ?? ''));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const extra = [];
  const all = () => STORES.womens.items.concat(STORES.mens.items, extra);
  const byId = id => all().find(i => i.id === id);
  const nameOf = it => (it.custom ? it.name : (lang() === 'tr' ? NAME_TR[it.id] || it.name : it.name));
  const price = it => ctx.price(it);
  const money = n => ctx.money(n);
  const img = it => `<img src="${esc(it.photo || `/demo_img/${it.id}.jpg`)}" alt="${esc(nameOf(it))}" loading="lazy">`;
  const fitOf = s => (s === 'womens' ? 'women' : 'men');
  const storeOf = it => (String(it.id).startsWith('mn') || it.store === 'mens' ? 'mens' : 'womens');

  function catalog(store, o = {}) {
    const sold = o.sold || new Set();
    const avoid = o.avoid || [];
    // A new arrival or a shopper's own piece only joins the looks of the widget that added it.
    return STORES[store].items.concat(extra.filter(x => x.store === store && (o.include || []).includes(x.id)))
      .filter(i => !sold.has(i.id) && (!avoid.includes(i.art) || (o.include || []).includes(i.id)))
      .filter(i => !o.colors || o.colors.includes(i.color) || (o.include || []).includes(i.id))
      .map(i => ({ id: i.id, name: i.name, slot: SLOT[i.category], kind: i.art, color: colorName(i.color, 'en'), color2: i.color2 ? colorName(i.color2, 'en') : undefined,
        warmth: i.warmth, formality: i.formality, fit: fitOf(store), rainproof: i.rainOk, windproof: i.windproof, pattern: i.patternType, silhouette: i.silhouette }));
  }
  function build(store, o = {}) {
    const w = { ...SEASON[o.season || 'autumn'] };
    if (o.warmShift) w.feelsLike += o.warmShift;
    const include = o.include || [];
    const cat = catalog(store, o);
    const t0 = performance.now();
    const res = buildOutfits({ catalog: cat, weather: { ...w, evening: o.plan === 'date' }, include,
      customer: { fit: fitOf(store), style: o.style || (o.plan === 'work' || o.plan === 'event' ? 'elegant' : 'casual'), occasion: o.plan || null },
      count: o.count || 1, date: o.date });
    return { res, ms: Math.max(1, Math.round(performance.now() - t0)), n: cat.length, look: res.outfits[0] ? res.outfits[0].items.map(x => x.id) : [] };
  }
  const builtText = r => tx('built', { ms: r.ms, n: r.n });

  // A row of product tiles for a look. opts: badge(id), action ('sold' | 'swap'), keep (ids without a button), changed (ids to ring), priceOf.
  function strip(ids, opts = {}) {
    const keep = new Set(opts.keep || []);
    const changed = new Set(opts.changed || []);
    return `<div class="fstrip" style="--n:${ids.length}">${ids.map((id, k) => {
      const it = byId(id);
      if (!it) return '';
      const b = opts.badge ? opts.badge(id) : '';
      const act = opts.action && !keep.has(id) ? `<button class="fact" data-${opts.action}="${id}">${esc(tx(opts.action))}</button>` : '';
      const pr = opts.priceOf ? opts.priceOf(it) : money(price(it));
      return `<div class="ft ${changed.has(id) ? 'chg' : ''}" data-tile="${id}" style="--i:${k}"><div class="im">${img(it)}${b ? `<span class="fb">${esc(b)}</span>` : ''}${act}</div><div class="nm">${esc(nameOf(it))}</div><div class="pr">${pr}</div></div>`;
    }).join('')}</div>`;
  }
  const status = (el, html) => { el.innerHTML = `<span class="dot"></span><span>${html}</span>`; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); };

  // ---------- The autoplay frame ----------
  // Redraws reuse the images already on screen, so nothing flashes white or reloads.
  function setHTML(el, html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    const old = new Map();
    el.querySelectorAll('img').forEach(im => { const k = im.getAttribute('src'); if (!old.has(k)) old.set(k, []); old.get(k).push(im); });
    tpl.content.querySelectorAll('img').forEach(im => {
      const list = old.get(im.getAttribute('src'));
      if (!list || !list.length) return;
      const o = list.shift();
      for (const a of im.attributes) o.setAttribute(a.name, a.value);
      im.replaceWith(o);
    });
    el.replaceChildren(tpl.content);
  }
  const STOP = Symbol('stop');
  class Widget {
    constructor(el, def) {
      this.el = el; this.def = def; this.manual = false; this.visible = false; this.running = false; this.gen = 0;
      el.innerHTML = `<div class="w-inner"></div><div class="cur"></div><div class="w-foot"><span class="w-hint"></span><button class="replay">${esc(tx('replay'))}</button></div>`;
      this.box = el.querySelector('.w-inner');
      this.cur = el.querySelector('.cur');
      el.querySelector('.replay').addEventListener('click', e => { e.stopPropagation(); this.replay(); });
      el.addEventListener('pointerdown', e => { if (e.isTrusted && !e.target.closest('.replay')) this.takeOver(); }, true);
      this.reset();
      // The widget only grows while it plays: a shorter state never pulls the page up.
      this.maxH = 0;
      new ResizeObserver(() => {
        const h = this.box.offsetHeight;
        if (h > this.maxH) { this.maxH = h; this.box.style.minHeight = `${h}px`; }
      }).observe(this.box);
    }
    reset() { this.def.reset(this); this.el.querySelector('.replay').textContent = tx('replay'); this.hint(''); }
    hint(s) { this.el.querySelector('.w-hint').textContent = s; }
    takeOver() {
      if (this.manual) return;
      this.manual = true; this.gen++; this.cur.classList.remove('on');
      if (this.def.settle) this.def.settle(this);
      this.el.classList.add('manual');
      this.hint(tx('yourTurn'));
    }
    replay() { this.manual = false; this.played = false; this.el.classList.remove('manual'); this.gen++; this.reset(); this.run(); }
    async wait(ms, gen) {
      const end = Date.now() + ms;
      while (Date.now() < end || !this.visible) {
        if (gen !== this.gen || this.manual) throw STOP;
        await new Promise(r => setTimeout(r, 80));
      }
      if (gen !== this.gen || this.manual) throw STOP;
    }
    async point(sel, gen) {
      const t = typeof sel === 'string' ? this.el.querySelector(sel) : sel;
      if (!t) return null;
      const a = this.el.getBoundingClientRect(), b = t.getBoundingClientRect();
      this.cur.classList.add('on');
      this.cur.style.transform = `translate(${b.left - a.left + b.width / 2 - 11}px, ${b.top - a.top + b.height / 2 - 11}px)`;
      await this.wait(650, gen);
      this.cur.classList.add('tap');
      await this.wait(180, gen);
      this.cur.classList.remove('tap');
      return t;
    }
    async run() {
      if (this.running) return;
      this.running = true;
      const gen = this.gen;
      // One run, then it waits for the visitor (Replay plays it again).
      try {
        await this.def.play(this, gen);
        this.played = true;
        this.hint(tx('yourTurn'));
      } catch (e) { if (e !== STOP) console.error(e); } finally { this.running = false; this.cur.classList.remove('on'); }
    }
  }

  // ---------- 1. A like turns into a look ----------
  const LIKE = ['wb40', 'wb13', 'wb1', 'wb17', 'wb42'];
  const likeDef = {
    reset(w) { w.s = { liked: null }; this.draw(w); },
    draw(w) {
      const s = w.s;
      setHTML(w.box, `<div class="prow">${LIKE.map(id => { const it = byId(id); return `<div class="pc ${s.liked === id ? 'on' : ''}"><div class="im">${img(it)}<button class="heart ${s.liked === id ? 'on' : ''}" data-like="${id}">${s.liked === id ? '♥' : '♡'}</button></div><div class="nm">${esc(nameOf(it))}</div></div>`; }).join('')}</div>
        <div class="fstatus">${s.html || `<span class="muted">${esc(tx('likeHint'))}</span>`}</div><div class="fbody">${s.look ? strip(s.look, { badge: id => (id === s.liked ? tx('liked') : '') }) : ''}</div>`);
    },
    like(w, id) {
      const r = build('womens', { include: [id] });
      w.s = { liked: id, look: r.look, html: `<span class="dot"></span><span>${tx('likeStatus', { name: esc(nameOf(byId(id))), b: builtText(r) })}</span>` };
      this.draw(w);
    },
    async play(w, gen) {
      for (const id of ['wb40', 'wb1', 'wb13']) {
        await w.point(`[data-like="${id}"]`, gen);
        this.like(w, id);
        await w.wait(2800, gen);
      }
    },
    click(w, b) { if (b.dataset.like) this.like(w, b.dataset.like); },
  };

  // ---------- 2. The bag completes itself ----------
  const BAGP = ['wb1', 'wb40', 'wb13', 'wb29'];
  const bagDef = {
    reset(w) { w.s = { bag: [] }; this.draw(w); },
    draw(w) {
      const s = w.s;
      const r = s.bag.length ? build('womens', { include: s.bag }) : null;
      const bagSum = s.bag.reduce((x, id) => x + price(byId(id)), 0);
      const lookSum = r && r.look.length ? r.look.reduce((x, id) => x + price(byId(id)), 0) : 0;
      setHTML(w.box, `<div class="prow">${BAGP.map(id => { const it = byId(id); const inb = s.bag.includes(id); return `<div class="pc ${inb ? 'on' : ''}"><div class="im">${img(it)}</div><div class="nm">${esc(nameOf(it))}</div><button class="mini-btn" data-bag="${id}" ${inb ? 'disabled' : ''}>${inb ? '✓' : esc(tx('bagAdd'))}</button></div>`; }).join('')}</div>
        <div class="fstatus">${r && r.look.length ? `<span class="dot"></span><span>${tx('bagStatus', { n: s.bag.length, b: builtText(r) })}</span>` : `<span class="muted">${esc(tx('bagEmpty'))}</span>`}</div>
        <div class="fbody">${r && r.look.length ? strip(r.look, { badge: id => (s.bag.includes(id) ? tx('bag') : '') }) : ''}
        ${r && r.look.length ? `<div class="uplift"><div><span class="muted">${esc(tx('bagTotal'))}</span><b>${money(bagSum)}</b></div><div class="arr">→</div><div><span class="muted">${esc(tx('withLook'))}</span><b class="up">${money(lookSum)}</b></div><div class="pct">+${Math.round(((lookSum - bagSum) / Math.max(1, bagSum)) * 100)}%</div><button class="mini-btn dark" data-rest="1">${esc(tx('addRest'))}</button></div>` : ''}
        ${s.done ? `<div class="fnote">${esc(tx('bagDone', { p: money(lookSum) }))}</div>` : ''}</div>`);
      w.s.look = r ? r.look : [];
    },
    add(w, id) { if (!w.s.bag.includes(id)) w.s.bag.push(id); w.s.done = false; this.draw(w); },
    async play(w, gen) {
      await w.point('[data-bag="wb1"]', gen); this.add(w, 'wb1'); await w.wait(2600, gen);
      await w.point('[data-bag="wb40"]', gen); this.add(w, 'wb40'); await w.wait(2600, gen);
      await w.point('[data-rest]', gen); w.s.done = true; this.draw(w); await w.wait(1800, gen);
    },
    click(w, b) {
      if (b.dataset.bag) this.add(w, b.dataset.bag);
      else if (b.dataset.rest) { w.s.done = true; this.draw(w); }
    },
  };

  // ---------- 3. Sold out leaves every look ----------
  const soldDef = {
    reset(w) { w.s = { sold: new Set() }; const r = build('womens', { include: ['wb1'] }); w.s.look = r.look; w.s.html = `<span class="muted">${esc(tx('soldStart'))}</span>`; w.s.changed = []; this.draw(w); },
    draw(w) {
      const s = w.s;
      setHTML(w.box, `<div class="fstatus">${s.html}</div><div class="fbody">${strip(s.look, { action: 'sold', keep: ['wb1'], changed: s.changed, badge: id => (s.gone === id ? tx('sold') : '') })}</div>
        <div class="frow"><span class="muted">${esc(lang() === 'tr' ? `Tükenen: ${s.sold.size}` : `Sold out: ${s.sold.size}`)}</span><button class="mini-btn" data-restock="1">${esc(tx('restock'))}</button></div>`);
      if (s.gone) w.el.querySelector(`[data-tile="${s.gone}"]`)?.classList.add('gone');
    },
    async sell(w, id) {
      const s = w.s;
      s.gone = id; this.draw(w);
      await new Promise(r => setTimeout(r, 650));
      s.sold.add(id); s.gone = null;
      const before = s.look;
      const r = build('womens', { include: ['wb1'], sold: s.sold });
      s.look = r.look; s.changed = r.look.filter(x => !before.includes(x));
      s.html = `<span class="dot"></span><span>${tx('soldStatus', { name: esc(nameOf(byId(id))), ms: r.ms })}</span>`;
      this.draw(w);
    },
    async play(w, gen) {
      for (const slot of ['outer', 'shoes']) {
        const id = w.s.look.find(x => SLOT[byId(x).category] === slot);
        if (!id) continue;
        await w.point(`[data-sold="${id}"]`, gen);
        await this.sell(w, id);
        await w.wait(2600, gen);
      }
    },
    click(w, b) { if (b.dataset.sold) this.sell(w, b.dataset.sold); else if (b.dataset.restock) this.reset(w); },
  };

  // ---------- 4. Swap just one piece ----------
  const swapDef = {
    reset(w) { const r = build('womens', { include: ['wb40'] }); w.s = { look: r.look, rejected: new Set(), changed: [], html: `<span class="muted">${esc(tx('swapStart'))}</span>` }; this.draw(w); },
    draw(w) { setHTML(w.box, `<div class="fstatus">${w.s.html}</div><div class="fbody">${strip(w.s.look, { action: 'swap', keep: ['wb40'], changed: w.s.changed })}</div>`); },
    swap(w, id) {
      const s = w.s;
      s.rejected.add(id);
      const others = s.look.filter(x => x !== id);
      const it = byId(id);
      const slot = SLOT[it.category];
      // Several candidates with the rest of the look fixed: take the first that fills the same slot.
      const r = build('womens', { include: others, sold: s.rejected, count: 6 });
      const pick = r.res.outfits.find(o => o.items.some(x => !others.includes(x.id) && SLOT[byId(x.id).category] === slot));
      if (pick) r.look = pick.items.map(x => x.id);
      const slotName = esc(W_TEXT[lang()].slots[SLOT[it.category]]);
      if (!r.look.length) { s.html = `<span class="muted">${esc(tx('swapNone', { slot: slotName }))}</span>`; s.changed = []; this.draw(w); return; }
      s.look = r.look; s.changed = r.look.filter(x => !others.includes(x));
      if (!s.changed.length) { s.html = `<span class="dot"></span><span>${esc(tx('swapNone', { slot: slotName }))}</span>`; this.draw(w); return; }
      s.html = `<span class="dot"></span><span>${tx('swapStatus', { slot: esc(W_TEXT[lang()].slots[SLOT[it.category]]), ms: r.ms })}</span>`;
      this.draw(w);
    },
    async play(w, gen) {
      for (const slot of ['shoes', 'accessory', 'outer']) {
        const id = w.s.look.find(x => SLOT[byId(x).category] === slot);
        if (!id) continue;
        await w.point(`[data-swap="${id}"]`, gen);
        this.swap(w, id);
        await w.wait(2600, gen);
      }
    },
    click(w, b) { if (b.dataset.swap) this.swap(w, b.dataset.swap); },
  };

  // ---------- 5. Shoppers say what they want ----------
  const cache = {};
  // A colour wish keeps the rest of the look to those tones (the liked piece stays as it is).
  const TONES = { dark: ['siyah', 'lacivert', 'bordo', 'kahve'], light: ['beyaz', 'bej', 'gri', 'pembe', 'denim', 'mavi'], bright: ['kirmizi', 'sari', 'turuncu', 'yesil', 'mavi', 'pembe', 'mor', 'beyaz', 'denim'] };
  // Common wishes in English and Turkish, read without the AI (used when it can't be reached).
  function localWish(text) {
    const q = ` ${text.toLocaleLowerCase(lang() === 'tr' ? 'tr' : 'en')} `;
    const no = /olmas[ıi]n|istemiyorum|hari[çc]|yok\b|\bno\b|without|\bnot\b|don't|dont/.test(q);
    const j = { warmth: 0, tone: null, vibe: null, change: [], avoid: [], want: [], reply: '' };
    const item = (re, kinds, slot) => { if (re.test(q)) { if (no) j.avoid.push(...kinds); else j.want.push(kinds[0]); if (slot) j.change.push(slot); } };
    item(/\bbot|boot|çizme|cizme/, ['boot', 'chelsea'], 'ayak');
    item(/spor ayakkab|sneaker|trainer/, ['sneaker'], 'ayak');
    item(/topuk|heel/, ['heel'], 'ayak');
    item(/çanta|canta|\bbag/, ['bag', 'tote', 'crossbody'], null);
    item(/atk[ıi]|scarf/, ['scarf'], null);
    if (/ince|hafif|light(er)?\b|thinner|cooler/.test(q) && !/açık renk|light colou?r/.test(q)) j.warmth = -1;
    if (/kal[ıi]n|s[ıi]cak|warm(er)?|thicker/.test(q)) j.warmth = 1;
    if (/ş[ıi]k|elegant|smart|dressy|formal/.test(q)) j.vibe = 'elegant';
    else if (/rahat|casual|relaxed/.test(q)) j.vibe = 'casual';
    if (/koyu|siyah|dark|black/.test(q)) j.tone = 'dark';
    else if (/canl[ıi]|renkli|bright|colou?rful/.test(q)) j.tone = 'bright';
    else if (/açık renk|beyaz|light colou?r|white/.test(q)) j.tone = 'light';
    const any = j.warmth || j.tone || j.vibe || j.avoid.length || j.want.length;
    j.reply = any ? tx('localReply') : tx('localNone');
    return j;
  }
  const askDef = {
    reset(w) { const r = build('womens', { include: ['wb40'] }); w.s = { look: r.look, changed: [], html: '', reply: '', chips: [] }; this.draw(w); },
    draw(w) {
      const s = w.s;
      setHTML(w.box, `<form class="askf"><input class="ask-in" placeholder="${esc(tx('askPh'))}" maxlength="120" value="${esc(s.text || '')}"><button class="mini-btn dark" type="submit">${esc(tx('ask'))}</button></form>
        <div class="exs">${WISHES[lang()].map(([q], k) => `<button class="ex" data-ex="${k}">${esc(q)}</button>`).join('')}</div>
        <div class="und" style="visibility:${s.chips.length ? 'visible' : 'hidden'}"><span class="caps muted">${esc(tx('understood'))}</span>${s.chips.map(c => `<span class="uchip">${esc(c)}</span>`).join('')}</div>
        <p class="freply">${s.reply ? `“${esc(s.reply)}”` : ''}</p>
        <div class="fstatus">${s.html}</div><div class="fbody">${strip(s.look, { keep: ['wb40'], changed: s.changed })}</div>`);
      w.box.querySelector('.askf').addEventListener('submit', e => { e.preventDefault(); const v = w.box.querySelector('.ask-in').value.trim(); if (v) this.ask(w, v); });
    },
    apply(w, j) {
      const s = w.s;
      const kindTr = k => styleLabel(k, lang()).toLowerCase();
      const chips = [];
      if (j.warmth === -1) chips.push(tx('u_lighter'));
      if (j.warmth === 1) chips.push(tx('u_warmer'));
      for (const k of j.avoid || []) chips.push(tx('u_avoid', { k: kindTr(k) }));
      for (const k of j.want || []) chips.push(tx('u_want', { k: kindTr(k) }));
      if (j.vibe) chips.push(tx('u_vibe', { k: W_TEXT[lang()].vibes[j.vibe] || j.vibe }));
      const colors = TONES[j.tone] || null;
      if (colors) chips.push(tx('u_tone_' + j.tone));
      const before = s.look;
      const dropSlots = new Set((j.change || []).map(c => SLOT[c]));
      const sold = new Set(before.filter(id => dropSlots.has(SLOT[byId(id).category])));
      const want = (j.want || []).map(k => STORES.womens.items.find(i => i.art === k && !sold.has(i.id))).filter(Boolean).map(i => i.id);
      // Only some slots to change: keep the rest of the look as it is.
      const keepRest = dropSlots.size && !j.vibe && !j.warmth && !colors;
      const base = keepRest ? before.filter(id => !dropSlots.has(SLOT[byId(id).category])) : ['wb40'];
      const opts = { sold, colors, avoid: j.avoid || [], style: j.vibe || undefined, warmShift: j.warmth === -1 ? 7 : j.warmth === 1 ? -7 : 0 };
      let r = build('womens', { ...opts, include: [...new Set([...base, ...want])] });
      if (!r.look.length) r = build('womens', { ...opts, include: ['wb40', ...want] });
      if (!r.look.length && colors) r = build('womens', { ...opts, colors: null, include: ['wb40', ...want] });
      if (r.look.length) { s.look = r.look; s.changed = r.look.filter(x => !before.includes(x)); }
      s.chips = chips; s.reply = j.reply || '';
      s.html = `<span class="dot"></span><span>${builtText(r)}</span>`;
      this.draw(w);
    },
    async ask(w, text) {
      const s = w.s;
      s.text = text;
      const ex = WISHES[lang()].find(([q]) => q === text);
      if (ex) { this.apply(w, ex[1]); return; }
      const key = lang() + '|' + text;
      s.html = `<span class="muted">${esc(tx('asking'))}</span>`; s.chips = []; s.reply = ''; this.draw(w);
      try {
        if (!cache[key]) {
          const rows = s.look.map(id => { const it = byId(id); return { slot: it.category, item: it.name, kind: it.art }; });
          const r = await fetch('/api/adjust-outfit', { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ shop: 'demo', text, lang: lang(), feelsLike: 12, wind: 18, rain: 10, gender: 'kadin', styleVibe: 'casual', rows }) });
          const j = await r.json();
          if (!r.ok || j.error) throw new Error('no answer');
          cache[key] = j;
        }
        this.apply(w, cache[key]);
      } catch { this.apply(w, localWish(text)); }
    },
    async play(w, gen) {
      for (const k of [0, 2]) {
        const [q] = WISHES[lang()][k];
        await w.point('.ask-in', gen);
        const input = w.box.querySelector('.ask-in');
        for (let i = 1; i <= q.length; i++) { input.value = q.slice(0, i); await w.wait(38, gen); }
        await w.point('.askf .mini-btn', gen);
        await this.ask(w, q);
        await w.wait(3400, gen);
      }
    },
    click(w, b) { if (b.dataset.ex !== undefined) { const [q] = WISHES[lang()][Number(b.dataset.ex)]; this.ask(w, q); } },
  };

  // ---------- 6 and 7. A photo read by AI: a new arrival, or the shopper's own piece ----------
  let nextId = 0;
  function photoDef(kind) {
    const store = kind === 'new' ? 'womens' : 'mens';
    const sample = kind === 'new' ? 'new_w' : 'new_m';
    return {
      reset(w) { if (w.s && w.s.item) { const k = extra.indexOf(w.s.item); if (k >= 0) extra.splice(k, 1); } w.s = { photo: `/demo_new/${sample}.jpg`, step: 0 }; this.draw(w); },
      settle(w) { if (!w.s.live && !w.s.item) { w.s.read = READ[sample][lang()]; w.s.step = 2; this.place(w, w.s.read); } },
      draw(w) {
        const s = w.s;
        const f = s.read;
        const rows = f ? [[tx('f_type'), W_TEXT[lang()].slots[SLOT[f.category]]], [tx('f_kind'), styleLabel(f.style, lang())], [tx('f_color'), colorName(f.color, lang())], [tx('f_warmth'), '●'.repeat(f.warmth) + '○'.repeat(5 - f.warmth)]] : [];
        const own = kind === 'own';
        const toBuy = s.look ? s.look.filter(id => id !== s.item.id).reduce((x, id) => x + price(byId(id)), 0) : 0;
        setHTML(w.box, `<div class="pread">
          <div class="pphoto ${s.step === 1 ? 'scan' : ''}"><img src="${esc(s.photo)}" alt=""><span class="fb">${esc(own ? tx('own') : tx('sample'))}</span></div>
          <div class="pfields">
            ${s.step === 1 ? `<div class="muted">${esc(tx('reading'))}</div>` : ''}
            ${s.fail ? `<div class="muted">${esc(tx('readManual'))}</div>
              <div class="mform">
                <label>${esc(tx('f_type'))}<select data-m="category">${Object.keys(KINDS).map(c => `<option value="${c}" ${s.m.category === c ? 'selected' : ''}>${esc(W_TEXT[lang()].slots[SLOT[c]])}</option>`).join('')}</select></label>
                <label>${esc(tx('f_kind'))}<select data-m="style">${KINDS[s.m.category].map(k => `<option value="${k}" ${s.m.style === k ? 'selected' : ''}>${esc(styleLabel(k, lang()))}</option>`).join('')}</select></label>
                <label>${esc(tx('f_color'))}<select data-m="color">${COLORS.map(c => `<option value="${c}" ${s.m.color === c ? 'selected' : ''}>${esc(colorName(c, lang()))}</option>`).join('')}</select></label>
                <label>${esc(tx('f_warmth'))}<select data-m="warmth">${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${s.m.warmth === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
              </div>
              <button class="mini-btn dark" data-manual="1">${esc(tx('addManual'))}</button>` : ''}
            ${f && s.step >= 2 ? `<div class="caps muted">${esc(tx('readDone'))}</div><div class="pname">${esc(f.name)}</div>${rows.map(([k, v], i) => `<div class="prow2" style="--i:${i}"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}` : ''}
            <button class="mini-btn" data-upload="1">${esc(tx('readBtn'))}</button>
          </div></div>
          <div class="fstatus">${s.html || ''}</div>
          <div class="fbody">${s.look ? strip(s.look, { badge: id => (id === s.item.id ? (own ? tx('ownTag') : tx('newTag')) : ''), changed: [s.item.id], priceOf: it => (own && it.id === s.item.id ? '—' : money(price(it))) }) : ''}
          ${s.look && own ? `<div class="fnote">${tx('toBuy', { p: money(toBuy) })}</div>` : ''}</div>`);
      },
      place(w, f) {
        const s = w.s;
        const id = `${kind}${++nextId}`;
        const cat = KINDS[f.category] ? f.category : 'ust';
        s.item = { id, store, custom: true, photo: s.photo, name: f.name, category: cat, art: KINDS[cat].includes(f.style) ? f.style : KINDS[cat][0],
          color: COLORS.includes(f.color) ? f.color : 'siyah', color2: COLORS.includes(f.color2) ? f.color2 : undefined, warmth: Math.min(5, Math.max(1, Number(f.warmth) || 3)),
          formality: [1, 2, 3].includes(f.formality) ? f.formality : 2, patternType: 'solid', pattern: 'duz', details: {}, rainOk: false, windproof: false, gender: store === 'womens' ? 'kadin' : 'erkek' };
        extra.push(s.item);
        let r = build(store, { include: [id] });
        if (!r.look.length) r = build(store, { include: [id], season: 'spring' });
        s.look = r.look.length ? r.look : null;
        s.html = r.look.length ? `<span class="dot"></span><span>${kind === 'own' ? tx('ownStatus', { b: builtText(r) }) : tx('inStock', { b: builtText(r) })}</span>` : '';
        this.draw(w);
      },
      async read(w, gen, live) {
        const s = w.s;
        s.step = 1; s.read = null; s.look = null; s.fail = false; s.html = ''; s.live = live; this.draw(w);
        let f = null;
        if (live) {
          try {
            const r = await fetch('/api/analyze-photo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ shop: 'demo', image: s.photo, lang: lang() }) });
            const j = await r.json();
            if (!r.ok || !j.category) throw new Error('no answer');
            f = j;
          } catch {
            s.step = 0; s.fail = true;
            s.m = { category: kind === 'own' ? 'ust' : 'dis', style: kind === 'own' ? 'shirt' : 'jacket', color: 'siyah', warmth: 3 };
            this.draw(w); return;
          }
        } else {
          await w.wait(1800, gen);
          f = READ[sample][lang()];
        }
        s.read = f; s.step = 2; this.draw(w);
        if (!live) await w.wait(1500, gen);
        this.place(w, f);
      },
      async play(w, gen) { await this.read(w, gen, false); await w.wait(3600, gen); },
      change(w, el) {
        if (!el.dataset.m || !w.s.m) return;
        const v = el.dataset.m === 'warmth' ? Number(el.value) : el.value;
        w.s.m[el.dataset.m] = v;
        if (el.dataset.m === 'category') w.s.m.style = KINDS[v][0];
        this.draw(w);
      },
      click(w, b) {
        if (b.dataset.manual) {
          const m = w.s.m;
          w.s.fail = false; w.s.step = 2;
          w.s.read = { name: kind === 'own' ? tx('ownName') : tx('newName'), category: m.category, style: m.style, color: m.color, warmth: m.warmth, formality: 2 };
          this.place(w, w.s.read);
          return;
        }
        if (!b.dataset.upload) return;
        ctx.pickPhoto(async src => {
          if (w.s.item) { const k = extra.indexOf(w.s.item); if (k >= 0) extra.splice(k, 1); }
          w.s = { photo: src, step: 0 };
          await this.read(w, w.gen, true);
        });
      },
    };
  }

  // ---------- 8. On a model ----------
  const wornDef = {
    reset(w) { w.s = { k: 0, phase: 0 }; this.draw(w); },
    settle(w) { if (w.s.phase !== 2) { w.s.phase = 2; this.draw(w); } },
    draw(w) {
      const s = w.s;
      const look = s.custom || WORN[s.k];
      const pieces = look.items.map(byId).filter(Boolean);
      setHTML(w.box, `<div class="wgrid">
          <div><div class="caps muted">${esc(tx('board'))}</div><div class="board ${s.phase === 0 ? 'enter' : ''}">${pieces.map((it, i) => `<div class="bt" style="--i:${i}">${img(it)}</div>`).join('')}</div></div>
          <div class="wph ${s.phase === 1 ? 'busy' : ''}">${s.phase === 2 ? `<img src="${esc(look.src || `/demo_looks/${look.id}.jpg`)}" alt="">` : `<div class="wwait">${esc(s.phase === 1 ? (s.custom ? tx('making') : tx('dressing')) : '')}</div>`}</div>
        </div>
        <div class="frow"><span class="muted" style="font-size:12px">${s.phase === 2 ? esc(tx('wornCap')) : ''}</span><span class="looks-pick">${WORN.map((l, k) => `<button data-look="${k}" class="${s.k === k ? 'on' : ''}"><img src="/demo_looks/${l.id}.jpg" alt=""></button>`).join('')}</span></div>`);
    },
    async play(w, gen) {
      for (let k = 0; k < WORN.length; k++) {
        w.s = { k, phase: 0 }; this.draw(w); await w.wait(1200, gen);
        w.s.phase = 1; this.draw(w); await w.wait(1400, gen);
        w.s.phase = 2; this.draw(w); await w.wait(3200, gen);
      }
    },
    click(w, b) { if (b.dataset.look !== undefined) { w.s = { k: Number(b.dataset.look), phase: 2 }; this.draw(w); } },
  };

  // ---------- 9. Season and occasion ----------
  const SEQ = [['spring', 'walk'], ['rain', null], ['winter', 'work'], ['autumn', 'date'], ['summer', 'walk']];
  const seasonDef = {
    reset(w) { w.s = { k: 0, piece: 'wb43' }; this.show(w, 'autumn', null, true); },
    show(w, season, plan, quiet) {
      const s = w.s;
      s.season = season; s.plan = plan;
      const before = s.look || [];
      const r = build('womens', { include: [s.piece], season, plan });
      s.look = r.look; s.changed = quiet ? [] : r.look.filter(x => !before.includes(x));
      s.html = r.look.length ? `<span class="dot"></span><span>${tx('seasonStatus', { season: esc(W_TEXT[lang()].seasons[season]), plan: esc(W_TEXT[lang()].plans[plan]), b: builtText(r) })}</span>` : '';
      this.draw(w);
    },
    draw(w) {
      const s = w.s;
      setHTML(w.box, `<div class="ftabs">${Object.keys(SEASON).map(k => `<button data-season="${k}" class="${s.season === k ? 'on' : ''}">${esc(W_TEXT[lang()].seasons[k])}</button>`).join('')}</div>
        <div class="ftabs">${[null, 'work', 'date', 'walk', 'event'].map(k => `<button data-plan="${k || ''}" class="${s.plan === k ? 'on' : ''}">${esc(W_TEXT[lang()].plans[k])}</button>`).join('')}</div>
        <div class="fstatus">${s.html}</div><div class="fbody">${s.look.length ? strip(s.look, { keep: [s.piece], changed: s.changed, badge: id => (id === s.piece ? (lang() === 'tr' ? 'Bu ürün' : 'This piece') : '') }) : ''}</div>`);
    },
    async play(w, gen) {
      for (const [season, plan] of SEQ) {
        await w.point(`[data-season="${season}"]`, gen);
        this.show(w, season, plan);
        await w.wait(2600, gen);
      }
    },
    click(w, b) {
      if (b.dataset.season) this.show(w, b.dataset.season, w.s.plan);
      else if (b.dataset.plan !== undefined) this.show(w, w.s.season, b.dataset.plan || null);
    },
  };

  // ---------- 10. What the stock is missing ----------
  const ownerDef = {
    reset(w) { this.show(w, 'autumn'); },
    show(w, season) {
      const gaps = new Map();
      const used = new Map();
      for (const plan of [null, 'work', 'date', 'walk', 'event']) {
        const r = build('mens', { season, plan, count: 4 });
        for (const o of r.res.outfits) {
          for (const g of o.gaps) gaps.set(g.code, (gaps.get(g.code) || 0) + 1);
          for (const x of o.items) used.set(x.id, (used.get(x.id) || 0) + 1);
        }
      }
      const list = [...gaps.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
      const max = Math.max(1, ...list.map(x => x[1]));
      const top = [...used.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => byId(id));
      const sn = W_TEXT[lang()].seasons[season];
      w.s = { season };
      setHTML(w.box, `<div class="ftabs">${Object.keys(SEASON).map(k => `<button data-season="${k}" class="${season === k ? 'on' : ''}">${esc(W_TEXT[lang()].seasons[k])}</button>`).join('')}</div>
        <div class="ogrid"><div><div class="caps muted">${esc(tx('gapsH', { season: sn }))}</div>
          ${list.length ? list.map(([c, n], i) => `<div class="gbar" style="--i:${i}"><span>${esc(W_TEXT[lang()].gaps[c] || c)}</span><i style="--w:${Math.round((n / max) * 100)}%"></i></div>`).join('') : `<p class="muted">${esc(tx('gapsNone', { season: sn }))}</p>`}</div>
          <div><div class="caps muted">${esc(tx('topH'))}</div><div class="tops">${top.map((it, i) => `<div class="bt" style="--i:${i}">${img(it)}</div>`).join('')}</div></div></div>`);
    },
    async play(w, gen) {
      for (const season of ['summer', 'rain', 'snow', 'spring']) {
        await w.point(`[data-season="${season}"]`, gen);
        this.show(w, season);
        await w.wait(2600, gen);
      }
    },
    click(w, b) { if (b.dataset.season) this.show(w, b.dataset.season); },
  };

  const DEFS = { like: likeDef, bag: bagDef, sold: soldDef, swap: swapDef, ask: askDef, new: photoDef('new'), own: photoDef('own'), worn: wornDef, season: seasonDef, owner: ownerDef };
  const widgets = [];
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const w = widgets.find(x => x.el === e.target);
      if (!w) continue;
      w.visible = e.isIntersecting;
      if (w.visible && !w.manual && !w.played) w.run();
    }
  }, { threshold: 0.45 });
  document.querySelectorAll('[data-feat]').forEach(el => {
    const def = DEFS[el.dataset.feat];
    if (!def) return;
    const w = new Widget(el, def);
    widgets.push(w);
    el.addEventListener('change', e => { if (def.change) def.change(w, e.target); });
    el.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.classList.contains('replay') || !e.isTrusted) return;
      def.click(w, b);
    });
    io.observe(el);
  });
  return {
    refresh() { for (const w of widgets) { w.gen++; w.running = false; w.reset(); if (w.played) w.hint(tx('yourTurn')); } },
  };
}
