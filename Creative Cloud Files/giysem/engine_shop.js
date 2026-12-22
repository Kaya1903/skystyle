// Made by build_engine.py from the engine modules. Do not edit: change those and run it again.
export const BUILD = 'b6656ea0f8';
const t = (lang, key) => key;
const tx = (lang, s) => s;
const fillTemplate = (s, ctx) => (typeof s !== 'string' ? s : s.replaceAll('{t}', ctx.feelsLike).replaceAll('{w}', ctx.wind).replaceAll('{r}', ctx.rainMax));
const { COLORS, colorName, isValidColor, outfitColorScore, pairScore } = (() => {
const COLORS = {
  siyah:    { hex: '#1f1f1f', neutral: true },
  beyaz:    { hex: '#f7f5f0', neutral: true },
  gri:      { hex: '#9a9a96', neutral: true },
  lacivert: { hex: '#22314f', neutral: true },
  bej:      { hex: '#d9c7a7', neutral: true },
  kahve:    { hex: '#6b4a32', neutral: true },
  denim:    { hex: '#5277a3', neutral: true },
  haki:     { hex: '#7a7a4f' },
  yesil:    { hex: '#2f7a4f' },
  mavi:     { hex: '#3f8fd8' },
  kirmizi:  { hex: '#c9302c' },
  bordo:    { hex: '#6e1f2b' },
  pembe:    { hex: '#e79bb3' },
  mor:      { hex: '#6c4a9e' },
  sari:     { hex: '#e8c13a' },
  turuncu:  { hex: '#e2793a' },
};
const COLOR_NAMES = {
  tr: { siyah: 'Siyah', beyaz: 'Beyaz', gri: 'Gri', lacivert: 'Lacivert', bej: 'Bej', kahve: 'Kahverengi', denim: 'Denim', haki: 'Haki', yesil: 'Yeşil', mavi: 'Mavi', kirmizi: 'Kırmızı', bordo: 'Bordo', pembe: 'Pembe', mor: 'Mor', sari: 'Sarı', turuncu: 'Turuncu' },
  en: { siyah: 'Black', beyaz: 'White', gri: 'Grey', lacivert: 'Navy', bej: 'Beige', kahve: 'Brown', denim: 'Denim', haki: 'Khaki', yesil: 'Green', mavi: 'Blue', kirmizi: 'Red', bordo: 'Burgundy', pembe: 'Pink', mor: 'Purple', sari: 'Yellow', turuncu: 'Orange' },
  es: { siyah: 'Negro', beyaz: 'Blanco', gri: 'Gris', lacivert: 'Azul marino', bej: 'Beige', kahve: 'Marrón', denim: 'Denim', haki: 'Caqui', yesil: 'Verde', mavi: 'Azul', kirmizi: 'Rojo', bordo: 'Burdeos', pembe: 'Rosa', mor: 'Morado', sari: 'Amarillo', turuncu: 'Naranja' },
  pl: { siyah: 'Czarny', beyaz: 'Biały', gri: 'Szary', lacivert: 'Granatowy', bej: 'Beżowy', kahve: 'Brązowy', denim: 'Denim', haki: 'Khaki', yesil: 'Zielony', mavi: 'Niebieski', kirmizi: 'Czerwony', bordo: 'Bordowy', pembe: 'Różowy', mor: 'Fioletowy', sari: 'Żółty', turuncu: 'Pomarańczowy' },
  ar: { siyah: 'أسود', beyaz: 'أبيض', gri: 'رمادي', lacivert: 'كحلي', bej: 'بيج', kahve: 'بني', denim: 'دنيم', haki: 'كاكي', yesil: 'أخضر', mavi: 'أزرق', kirmizi: 'أحمر', bordo: 'عنابي', pembe: 'وردي', mor: 'بنفسجي', sari: 'أصفر', turuncu: 'برتقالي' },
  de: { siyah: 'Schwarz', beyaz: 'Weiß', gri: 'Grau', lacivert: 'Marineblau', bej: 'Beige', kahve: 'Braun', denim: 'Denim', haki: 'Khaki', yesil: 'Grün', mavi: 'Blau', kirmizi: 'Rot', bordo: 'Bordeaux', pembe: 'Rosa', mor: 'Lila', sari: 'Gelb', turuncu: 'Orange' },
  fr: { siyah: "Noir", beyaz: "Blanc", gri: "Gris", lacivert: "Bleu marine", bej: "Beige", kahve: "Marron", denim: "Denim", haki: "Kaki", yesil: "Vert", mavi: "Bleu", kirmizi: "Rouge", bordo: "Bordeaux", pembe: "Rose", mor: "Violet", sari: "Jaune", turuncu: "Orange" },
  ru: { siyah: "Чёрный", beyaz: "Белый", gri: "Серый", lacivert: "Тёмно-синий", bej: "Бежевый", kahve: "Коричневый", denim: "Деним", haki: "Хаки", yesil: "Зелёный", mavi: "Синий", kirmizi: "Красный", bordo: "Бордовый", pembe: "Розовый", mor: "Фиолетовый", sari: "Жёлтый", turuncu: "Оранжевый" },
  az: { siyah: "Qara", beyaz: "Ağ", gri: "Boz", lacivert: "Lacivərd", bej: "Bej", kahve: "Qəhvəyi", denim: "Cins", haki: "Xaki", yesil: "Yaşıl", mavi: "Mavi", kirmizi: "Qırmızı", bordo: "Tünd qırmızı", pembe: "Çəhrayı", mor: "Bənövşəyi", sari: "Sarı", turuncu: "Narıncı" },
  zh: { siyah: "黑色", beyaz: "白色", gri: "灰色", lacivert: "藏青色", bej: "米色", kahve: "棕色", denim: "牛仔蓝", haki: "卡其色", yesil: "绿色", mavi: "蓝色", kirmizi: "红色", bordo: "酒红色", pembe: "粉色", mor: "紫色", sari: "黄色", turuncu: "橙色" },
  ja: { siyah: "ブラック", beyaz: "ホワイト", gri: "グレー", lacivert: "ネイビー", bej: "ベージュ", kahve: "ブラウン", denim: "デニム", haki: "カーキ", yesil: "グリーン", mavi: "ブルー", kirmizi: "レッド", bordo: "ボルドー", pembe: "ピンク", mor: "パープル", sari: "イエロー", turuncu: "オレンジ" },
  ko: { siyah: "블랙", beyaz: "화이트", gri: "그레이", lacivert: "네이비", bej: "베이지", kahve: "브라운", denim: "데님", haki: "카키", yesil: "그린", mavi: "블루", kirmizi: "레드", bordo: "버건디", pembe: "핑크", mor: "퍼플", sari: "옐로", turuncu: "오렌지" },
  hi: { siyah: "काला", beyaz: "सफ़ेद", gri: "ग्रे", lacivert: "गहरा नीला", bej: "बेज", kahve: "भूरा", denim: "डेनिम", haki: "खाकी", yesil: "हरा", mavi: "नीला", kirmizi: "लाल", bordo: "मैरून", pembe: "गुलाबी", mor: "बैंगनी", sari: "पीला", turuncu: "नारंगी" },
};
function colorName(key, lang) {
  const dict = COLOR_NAMES[lang] || COLOR_NAMES.tr;
  return dict[key] || COLOR_NAMES.tr[key] || '';
}
function isValidColor(key) {
  return Object.prototype.hasOwnProperty.call(COLORS, key);
}
const GOOD_PAIRS = [
  ['bordo', 'haki'], ['bordo', 'pembe'], ['mavi', 'turuncu'], ['mavi', 'sari'],
  ['yesil', 'haki'], ['yesil', 'turuncu'], ['kirmizi', 'mavi'], ['mor', 'sari'],
  ['pembe', 'mavi'], ['haki', 'turuncu'], ['mor', 'pembe'],
];
const BAD_PAIRS = [
  ['kirmizi', 'pembe'], ['kirmizi', 'turuncu'], ['kirmizi', 'yesil'], ['kirmizi', 'bordo'],
  ['kirmizi', 'mor'], ['turuncu', 'pembe'], ['turuncu', 'mor'], ['sari', 'pembe'],
  ['yesil', 'mor'], ['sari', 'kirmizi'],
];
const pairKey = (a, b) => [a, b].sort().join('+');
const GOOD = new Set(GOOD_PAIRS.map(([a, b]) => pairKey(a, b)));
const BAD = new Set(BAD_PAIRS.map(([a, b]) => pairKey(a, b)));
function pairScore(a, b) {
  if (!isValidColor(a) || !isValidColor(b)) return 0;
  const na = COLORS[a].neutral, nb = COLORS[b].neutral;
  if (a === b) return na ? 0.5 : 0.3; // tonal look is fine, but a bit flat
  if (na && nb) return 0.8;
  if (na || nb) return 1;
  const k = pairKey(a, b);
  if (GOOD.has(k)) return 0.9;
  if (BAD.has(k)) return -2;
  return -0.6; // two unrelated accents
}
function outfitColorScore(items) {
  const colored = items.filter(i => isValidColor(i.color));
  let score = 0;
  for (let x = 0; x < colored.length; x++) {
    for (let y = x + 1; y < colored.length; y++) {
      score += pairScore(colored[x].color, colored[y].color);
    }
  }
  const accents = new Set(colored.filter(i => !COLORS[i.color].neutral).map(i => i.color));
  if (accents.size > 2) score -= 1.5 * (accents.size - 2);
  const patterned = items.filter(i => i.pattern === 'desenli').length;
  if (patterned > 1) score -= 1.5 * (patterned - 1);
  return score;
}
return { COLORS, colorName, isValidColor, outfitColorScore, pairScore };
})();
const { ONE_PIECE, STYLE_OPTIONS, accessoryArts, garmentDefaultColor, garmentVariant, itemLook, shade } = (() => {
const DEFAULT_GARMENT_COLOR = {
  tee: '#f3eee4', longsleeve: '#e6ddcb', sweater: '#b7473b', shirt: '#d7e6f5',
  cardigan: '#c8895a', fleece: '#5e7d6a',
  jacket: '#3f5f86', puffer: '#e0603f', coat: '#a8763e', trench: '#cdb07c', windbreaker: '#2f8f8a',
  trousers: '#2f3e5e', chinos: '#c8b48f', jeans: '#3f6496', shorts: '#d9c7a7', skirt: '#6b4a7a', dress: '#e79bb3',
  sneaker: '#f4f2ee', boot: '#6b4a32', sandal: '#b8865b', loafer: '#4a3426',
  umbrella: '#e2564c',
  sweatshirt: '#8a9bb0', hoodie: '#5b6b7d', polo: '#2f6f5e', tank: '#f2f2f2',
  vest: '#2f3e5e', bomber: '#4e5a3a', blazer: '#3a3f4b',
  bag: '#8b5a3c', beanie: '#c94f4f', cap: '#2f3e5e', scarf: '#b7473b',
  heel: '#1f1f26', flat: '#d9b8a6', chelsea: '#4a3426', slide: '#2b2b33', espadrille: '#e9e1d0', jumpsuit: '#5e7d6a',
  strawhat: '#e3c98f', bucket: '#7a8b5c', tote: '#ece3cf', crossbody: '#b5523b', belt: '#5a3b28', watch: '#3a3f4b',
  blouse: '#f4d6dc', shortshirt: '#dbe8f2',
  wrapcoat: '#c8a27a', pufferw: '#efe6da', cropjacket: '#d8b4a0', blazerw: '#e9dccb', parka: '#4e5a3a', leggings: '#2b2b33', minishorts: '#8fb3d9', sunglasses: '#23262d', catglasses: '#5a2433',
};
function garmentDefaultColor(art) {
  return (art === 'sunglasses' || art === 'catglasses' ? null : DEFAULT_GARMENT_COLOR[art]) || DEFAULT_GARMENT_COLOR[CATEGORY_DEFAULT[art]] || '#9aa4b2';
}
const CATEGORY_DEFAULT = { ust: 'tee', ustune: 'cardigan', dis: 'jacket', alt: 'trousers', ayak: 'sneaker', yanina: 'umbrella' };
function clamp(n) { return Math.max(0, Math.min(255, Math.round(n))); }
function shade(hex, amt) {
  const h = hex.replace('#', '');
  const num = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  let r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
  const target = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  r = clamp(r + (target - r) * p);
  g = clamp(g + (target - g) * p);
  b = clamp(b + (target - b) * p);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
const KEYWORDS = {
  ust: [
    ['hoodie', ['kapüşonlu', 'hoodie', 'hooded sweatshirt', 'con capucha', 'z kapturem', 'kapuzen', 'capuche', 'худи', 'толстовка с капюшоном', 'kapüşonlu', '连帽', 'パーカー', '후디', 'हुडी']],
    ['sweater', ['kazak', 'triko', 'balıkçı', 'sweater', 'jumper', 'knit', 'turtleneck', 'rollneck', 'suéter', 'sweter', 'كنزة', 'pullover', 'strickpulli', 'rollkragen', 'pull', 'tricot', 'col roulé', 'свитер', 'водолазка', 'sviter', 'toxunma', '毛衣', '针织', 'ニット', 'セーター', '니트', '스웨터', 'स्वेटर']],
    ['sweatshirt', ['sweatshirt', 'sweat', 'sudadera', 'bluza', 'свитшот', '卫衣', 'スウェット', '맨투맨', 'स्वेटशर्ट']],
    ['polo', ['polo']],
    ['shirt', ['gömlek', 'shirt', 'camisa', 'koszula', 'قميص', 'hemd', 'chemise', 'рубашка', 'köynək', '衬衫', 'シャツ', '셔츠', 'शर्ट']],
    ['longsleeve', ['uzun kollu', 'termal', 'long sleeve', 'long-sleeve', 'thermal', 'manga larga', 'longsleeve', 'golf', 'langarm', 'manches longues', 'лонгслив', 'термо', 'uzunqol', '长袖', '長袖', 'インナー', '긴팔', '발열', 'फ़ुल स्लीव', 'थर्मल']],
    ['tank', ['atlet', 'askılı', 'kolsuz', 'crop', 'tank top', 'sports tank', 'sleeveless', 'camisole', 'strappy', 'tirantes', 'tanktop', 'trägertop', 'débardeur', 'майка', 'топ на бретелях', 'mayka', 'askılı top', '背心', '吊带', 'タンクトップ', 'キャミソール', '민소매', '탱크톱', 'टैंक', 'स्ट्रैपी']],
    ['blouse', ['bluz', 'blouse', 'blusa', 'bluzka', 'بلوزة', 'bluse', 'блузка', 'bluzka', '衬衫裙', 'ブラウス', '블라우스', 'ब्लाउज़']],
    ['tee', ['tişört', 't-shirt', 'tshirt', 'tee', 'camiseta', 'koszulka', 'تيشيرت', 'футболка', 'futbolka', 't恤', 'tシャツ', '티셔츠', 'टी-शर्ट']],
  ],
  ustune: [
    ['hoodie', ['kapüşonlu', 'hoodie', 'hooded', 'con capucha', 'z kapturem', 'capuche', 'худи', '连帽', 'パーカー', '후디', 'हुडी']],
    ['fleece', ['polar', 'fleece', 'forro', 'polaire', 'флис', 'flis', '抓绒', 'フリース', '플리스', 'फ़्लीस']],
    ['sweatshirt', ['sweatshirt', 'sudadera', 'bluza', 'свитшот', '卫衣', 'スウェット', '맨투맨', 'स्वेटशर्ट']],
    ['vest', ['yelek', 'vest', 'gilet', 'chaleco', 'kamizelka', 'weste', 'жилет', 'jilet', '马甲', 'ベスト', '조끼', 'वेस्ट']],
    ['cardigan', ['hırka', 'cardigan', 'rebeca', 'kardigan', 'سترة', 'strickjacke', 'gilet', 'кардиган', 'jaket', '开衫', 'カーディガン', '카디건', 'कार्डिगन']],
    ['sweater', ['kazak', 'triko', 'balıkçı', 'sweater', 'jumper', 'knit', 'turtleneck', 'suéter', 'sweter', 'كنزة', 'pullover', 'pull', 'свитер', 'sviter', '毛衣', 'ニット', '니트', 'स्वेटर']],
    ['shirt', ['gömlek', 'shirt', 'camisa', 'koszula', 'chemise', 'рубашка', 'köynək', '衬衫', 'シャツ', '셔츠', 'शर्ट']],
  ],
  dis: [
    ['parka', ['parka', 'парка', '派克', 'パーカ', '파카', 'पार्का']],
    ['puffer', ['şişme', 'puf', 'puffer', 'down', 'kaz tüyü', 'dizüstü', 'diz boyu', 'knee-length', 'plumífero', 'puchowa', 'daunen', 'stepp', 'doudoune', 'пуховик', 'puxovik', '羽绒', 'ダウン', '패딩', 'पफ़र']],
    ['trench', ['trençkot', 'trenchcoat', 'trench', 'gabardina', 'trencz', 'тренч', '风衣', 'トレンチ', '트렌치', 'ट्रेंच']],
    ['coat', ['kaban', 'palto', 'coat', 'abrigo', 'płaszcz', 'معطف', 'mantel', 'manteau', 'пальто', 'palto', '大衣', 'コート', '코트', 'कोट']],
    ['bomber', ['bomber', 'бомбер', '飞行员', 'ボンバー', '봄버', 'बॉम्बर']],
    ['blazer', ['blazer', 'americana', 'marynarka', 'takım ceket', 'блейзер', '西装', 'ブレザー', '블레이저', 'ब्लेज़र']],
    ['vest', ['şişme yelek', 'yelek', 'vest', 'gilet', 'chaleco', 'kamizelka']],
    ['windbreaker', ['yağmurluk', 'rüzgarlık', 'rüzgar geçirmez', 'windbreaker', 'windproof', 'raincoat', 'cortavientos', 'wiatrówka', 'windjacke', 'regenjacke', 'coupe-vent', 'imperméable', 'ветровка', 'дождевик', 'külək gödəkçəsi', 'yağışlıq', '防风', '冲锋衣', 'ウインドブレーカー', '바람막이', 'विंडब्रेकर']],
    ['jacket', ['ceket', 'mont', 'jacket', 'blazer', 'hırka', 'chaqueta', 'kurtka', 'جاكيت', 'jacke', 'veste', 'blouson', 'куртка', 'gödəkçə', '夹克', '外套', 'ジャケット', '재킷', '자켓', 'जैकेट']],
  ],
  alt: [
    ['jumpsuit', ['tulum', 'jumpsuit', 'romper', 'playsuit', 'mono ', 'kombinezon', 'جمبسوت', 'overall', 'combinaison', 'комбинезон', '连体裤', 'オールインワン', 'サロペット', '점프수트', 'जंपसूट']],
    ['dress', ['elbise', 'dress', 'vestido', 'sukienka', 'فستان', 'kleid', 'robe', 'платье', 'don', '连衣裙', 'ワンピース', '원피스', 'ड्रेस']],
    ['skirt', ['etek', 'eteğ', 'skirt', 'falda', 'spódnica', 'تنورة', 'rock', 'jupe', 'юбка', 'ətək', '半身裙', '裙', 'スカート', '스커트', '치마', 'स्कर्ट']],
    ['shorts', ['şort', 'short', 'pantalón corto', 'szorty', 'شورت', 'шорты', 'şort', '短裤', 'ショートパンツ', '반바지', 'शॉर्ट्स']],
    ['leggings', ['tayt', 'legging', 'bike short', 'tights', 'mallas', 'leginsy', 'rajstopy', 'strumpfhose', 'collant', 'легинсы', 'колготки', 'kolqotka', 'tayt', '打底裤', '连裤袜', 'レギンス', 'タイツ', '레깅스', '타이츠', 'लेगिंग्स', 'टाइट्स']],
    ['jeans', ['kot', 'jean', 'denim', 'vaquero', 'dżinsy', 'جينز', 'джинсы', 'cins', '牛仔裤', 'デニム', 'ジーンズ', '청바지', 'जींस']],
    ['trousers', ['pantolon', 'chino', 'trouser', 'pant', 'eşofman', 'jogger', 'pantalón', 'spodnie', 'بنطال', 'hose', 'pantalon', 'брюки', 'джоггеры', 'şalvar', '裤', 'パンツ', '바지', 'पैंट', 'जॉगर्स']],
  ],
  ayak: [
    ['boot', ['bot', 'çizme', 'boot', 'bota', 'kozaki', 'buty zimowe', 'حذاء طويل', 'stiefel', 'botte', 'ботинки', 'сапоги', 'çəkmə', '靴子', 'ブーツ', '부츠', 'बूट']],
    ['chelsea', ['chelsea', 'челси', '切尔西', 'チェルシー', '첼시', 'चेल्सी']],
    ['heel', ['topuklu', 'stiletto', 'heel', 'pump', 'tacón', 'tacones', 'szpilki', 'obcas', 'كعب', 'absatz', 'talon', 'escarpin', 'каблук', 'dabanlı', '高跟', 'ヒール', 'パンプス', '힐', '펌프스', 'हील']],
    ['flat', ['babet', 'ballet flat', 'flats', 'bailarina', 'baleriny', 'باليرينا', 'ballerina', 'ballerine', 'балетки', 'baletka', '芭蕾', 'バレエシューズ', '플랫', 'फ़्लैट', 'बैले']],
    ['espadrille', ['espadril', 'alpargata', 'espadryl', 'إسبادريل', 'эспадрильи', '草编鞋', 'エスパドリーユ', '에스파드리유', 'एस्पैड्रिल']],
    ['slide', ['terlik', 'slide', 'mules', 'flip-flop', 'flip flop', 'chancla', 'klapki', 'شبشب', 'pantolette', 'badelatschen', 'claquette', 'tong', 'шлёпанцы', 'шлепанцы', 'şap-şap', 'шлепки', '拖鞋', 'スライドサンダル', 'ビーチサンダル', '슬리퍼', '쪼리', 'स्लिपर', 'चप्पल']],
    ['sandal', ['sandalet', 'sandal', 'sandał', 'صندل', 'sandale', 'сандалии', 'səndəl', '凉鞋', 'サンダル', '샌들', 'सैंडल']],
    ['loafer', ['makosen', 'kundura', 'loafer', 'oxford', 'derby', 'brogue', 'mokasyn', 'mocasín', 'mocassin', 'лоферы', '乐福', 'ローファー', '로퍼', 'लोफ़र']],
    ['sneaker', ['spor ayakkabı', 'sneaker', 'trainer', 'zapatilla', 'tenis', 'adidasy', 'ayakkabı', 'shoe', 'turnschuh', 'schuh', 'basket', 'chaussure', 'кроссовки', 'кеды', 'ayaqqabı', '运动鞋', '鞋', 'スニーカー', '靴', '운동화', '신발', 'स्नीकर्स', 'जूते']],
  ],
  yanina: [
    ['sunglasses', ['güneş gözlüğü', 'gözlük', 'sunglasses', 'shades', 'gafas de sol', 'okulary', 'نظارة', 'sonnenbrille', 'lunettes', 'очки', 'eynək', '太阳镜', '墨镜', 'サングラス', '선글라스', 'चश्मा']],
    ['umbrella', ['şemsiye', 'umbrella', 'paraguas', 'parasol', 'مظلة', 'schirm', 'parapluie', 'зонт', 'çətir', '伞', '傘', '우산', 'छाता']],
    ['tote', ['bez çanta', 'tote', 'bolsa de tela', 'torba płócienna', 'حقيبة قماش', 'stoffbeutel', 'sac cabas', 'cabas', 'шоппер', 'parça çanta', '帆布包', 'トートバッグ', '에코백', 'टोट']],
    ['crossbody', ['çapraz çanta', 'omuz çantası', 'crossbody', 'shoulder bag', 'bandolera', 'listonoszka', 'حقيبة كتف', 'umhängetasche', 'bandoulière', 'через плечо', 'çiyin çantası', '斜挎包', 'ショルダーバッグ', '크로스백', 'क्रॉसबॉडी']],
    ['strawhat', ['hasır şapka', 'straw hat', 'sombrero de paja', 'słomkowy', 'قبعة قش', 'strohhut', 'chapeau de paille', 'соломенная', 'həsir şlyapa', '草帽', '麦わら', '밀짚모자', 'स्ट्रॉ हैट']],
    ['bucket', ['bucket', 'balıkçı şapka', 'gorro de pescador', 'kapelusz typu bucket', 'قبعة باكيت', 'fischerhut', 'bob ', 'панама', 'panama', '渔夫帽', 'バケットハット', '버킷햇', 'बकेट हैट']],
    ['belt', ['kemer', 'belt', 'cinturón', 'pasek', 'حزام', 'gürtel', 'ceinture', 'ремень', 'kəmər', '腰带', 'ベルト', '벨트', 'बेल्ट']],
    ['watch', ['kol saati', 'saat', 'watch', 'reloj', 'zegarek', 'ساعة', 'armbanduhr', 'uhr', 'montre', 'часы', '手表', '腕時計', '시계', 'घड़ी']],
    ['bag', ['çanta', 'bag', 'bolso', 'torba', 'حقيبة', 'tasche', 'sac', 'сумка', 'çanta', '包', 'バッグ', '가방', 'बैग']],
    ['beanie', ['bere', 'beanie', 'gorro', 'czapka', 'mütze', 'bonnet', 'шапка', 'papaq', '毛线帽', 'ニット帽', '비니', 'टोपी']],
    ['cap', ['şapka', 'kasket', 'kep', 'cap', 'gorra', 'kappe', 'casquette', 'кепка', 'kepka', '棒球帽', 'キャップ', '캡', 'कैप']],
    ['scarf', ['atkı', 'şal', 'scarf', 'bufanda', 'szalik', 'وشاح', 'schal', 'écharpe', 'шарф', 'şərf', '围巾', 'マフラー', '머플러', '목도리', 'मफ़लर']],
  ],
};
function garmentVariant(category, text = '', warmth = 3) {
  const lower = String(text || '').toLocaleLowerCase('tr').replace(/\bt-?shirt/g, 'tee').replace(/baskılı/g, 'printed');
  const byPriority = category === 'ust' || category === 'ustune' || category === 'dis';
  let best = null, bestPos = Infinity;
  for (const [variant, words] of KEYWORDS[category] || []) {
    const pos = Math.min(...words.map(w => { const i = lower.indexOf(w); return i === -1 ? Infinity : i; }));
    if (pos === Infinity) continue;
    if (byPriority) { best = variant; break; }
    if (pos < bestPos) { best = variant; bestPos = pos; }
  }
  if (best === 'leggings' && /elbise|dress|vestido|sukienka|etek|skirt|falda|spódnica/.test(lower)) {
    return /elbise|dress|vestido|sukienka/.test(lower) ? 'dress' : 'skirt';
  }
  if (best === 'jeans' && /şort|short|szorty|شورت/.test(lower)) return 'shorts';
  if (best === 'jeans' && /etek|skirt|falda|spódnica|jupe|юбк|ətək|裙|スカート|스커트|치마|स्कर्ट/.test(lower)) return 'skirt';
  if (best === 'heel' && /bot|boot|stiefel|botte|ботин|сапог|çəkmə|靴子|ブーツ|부츠|बूट/.test(lower)) return 'boot';
  if (best === 'shirt' && /kısa kol|short-sleeve|short sleeve|manga corta|krótki rękaw/.test(lower)) return 'shortshirt';
  if (best === 'trousers' && warmth <= 2) return 'chinos';
  if (best) return best;
  switch (category) {
    case 'ust': return warmth >= 4 ? 'sweater' : warmth === 3 ? 'longsleeve' : 'tee';
    case 'ustune': return warmth >= 4 ? 'fleece' : 'cardigan';
    case 'dis': return warmth >= 5 ? 'puffer' : warmth === 4 ? 'coat' : warmth === 3 ? 'jacket' : 'windbreaker';
    case 'alt': return warmth <= 1 ? 'shorts' : warmth === 2 ? 'chinos' : warmth >= 4 ? 'jeans' : 'trousers';
    case 'ayak': return warmth >= 4 ? 'boot' : warmth <= 1 ? 'sandal' : 'sneaker';
    default: return CATEGORY_DEFAULT[category] || 'tee';
  }
}
function accessoryArts(text = '') {
  const lower = String(text || '').toLocaleLowerCase('tr');
  const found = [];
  for (const [variant, words] of KEYWORDS.yanina) {
    const pos = Math.min(...words.map(w => { const i = lower.indexOf(w); return i === -1 ? Infinity : i; }));
    if (pos < Infinity) found.push([pos, variant]);
  }
  const arts = found.sort((a, b) => a[0] - b[0]).map(f => f[1]);
  return arts.filter((a, i) => !(a === 'bag' && arts.some(o => ['tote', 'crossbody'].includes(o))) && !(a === 'cap' && arts.some(o => ['strawhat', 'bucket'].includes(o))) && arts.indexOf(a) === i);
}
const ONE_PIECE = ['dress', 'jumpsuit'];
const STYLE_OPTIONS = {
  ust: ['tee', 'longsleeve', 'sweater', 'sweatshirt', 'hoodie', 'shirt', 'shortshirt', 'blouse', 'polo', 'tank'],
  ustune: ['cardigan', 'sweater', 'fleece', 'hoodie', 'sweatshirt', 'vest', 'shirt'],
  dis: ['jacket', 'puffer', 'coat', 'trench', 'windbreaker', 'bomber', 'blazer', 'vest', 'parka', 'wrapcoat', 'pufferw', 'cropjacket', 'blazerw'],
  alt: ['trousers', 'chinos', 'jeans', 'leggings', 'shorts', 'minishorts', 'skirt', 'dress', 'jumpsuit'],
  ayak: ['sneaker', 'boot', 'chelsea', 'sandal', 'slide', 'espadrille', 'loafer', 'flat', 'heel'],
  yanina: ['umbrella', 'bag', 'tote', 'crossbody', 'beanie', 'cap', 'bucket', 'strawhat', 'scarf', 'sunglasses', 'catglasses', 'belt', 'watch'],
};
const PATTERN_TYPES = ['solid', 'stripes', 'checks', 'dots', 'floral', 'print'];
function itemLook(item) {
  const options = STYLE_OPTIONS[item.category] || [];
  const art = options.includes(item.art) ? item.art : garmentVariant(item.category, item.name, item.warmth || 3);
  const color = item.hex || (isValidColor(item.color) ? COLORS[item.color].hex : null);
  const color2 = item.hex2 || (isValidColor(item.color2) ? COLORS[item.color2].hex : null);
  const patternType = PATTERN_TYPES.includes(item.patternType) ? item.patternType : (item.pattern === 'desenli' ? 'stripes' : 'solid');
  const printImg = patternType === 'print' && typeof item.printImg === 'string' && item.printImg.startsWith('data:image/') ? item.printImg : null;
  return { art, color, color2, patternType, details: item.details || {}, printImg };
}
return { ONE_PIECE, STYLE_OPTIONS, accessoryArts, garmentDefaultColor, garmentVariant, itemLook, shade };
})();
const { BAND_WARMTH, isFormality, itemFormality, leatherClash, pickWardrobeOutfit, restCost, slotOptionIds } = (() => {
const BAND_WARMTH = {
  dondurucu: 5,
  soguk: 4,
  serin: 3,
  ilik: 2,
  sicak: 1,
  cok_sicak: 1,
};
function idHash(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return hash;
}
function dayNudge(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return ((h >>> 0) % 1000) / 1000;
}
let facts = null;
function factOf(item, key, read) {
  if (!facts) return read(item);
  let f = facts.get(item);
  if (!f) facts.set(item, f = {});
  return key in f ? f[key] : (f[key] = read(item));
}
const artOf = item => factOf(item, 'art', i => itemLook(i).art);
const RELAXED_ARTS = ['hoodie', 'sweatshirt', 'tank', 'fleece', 'leggings', 'shorts', 'minishorts', 'slide', 'cap', 'bucket'];
const SMART_ARTS = ['shirt', 'blouse', 'blazer', 'blazerw', 'coat', 'wrapcoat', 'trench', 'trousers', 'dress', 'loafer', 'heel', 'chelsea', 'watch'];
function isFormality(f) { return f === 1 || f === 2 || f === 3; }
function itemFormality(item) {
  if (isFormality(item.formality)) return item.formality;
  const art = artOf(item);
  return RELAXED_ARTS.includes(art) ? 1 : SMART_ARTS.includes(art) ? 3 : 2;
}
const MAX_CANDIDATES_PER_SLOT = 5;
const REST_SLOTS = ['ust', 'ustune', 'alt'];
const ROTATE_NUDGE = { ayak: 1.6, dis: 1.4, alt: 1.4, yanina: 1.4, ust: 1.2, ustune: 1 };
const SHELF_MIN = 8;
const REST_COST = 2.2;
function restCost(item, seed, shelf) {
  if (shelf <= SHELF_MIN) return 0;
  return dayNudge(`${String(seed || '').split('#')[0]}|rest|${item.id}`) > 0.35 ? REST_COST : 0;
}
function dayNumber(seed) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(seed || ''));
  return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : null;
}
const COLOR_WEIGHT = 0.7;
function slotCandidates(items, { category, bandKey, needsRain, needsWind, allowArts, preferArts, relaxed, planFit, seed = '', rotate = false, shown = null }, limit = MAX_CANDIDATES_PER_SLOT) {
  const desired = BAND_WARMTH[bandKey] - (category === 'ust' && ['soguk', 'dondurucu'].includes(bandKey) ? 1 : 0);
  const kinds = allowArts && allowArts[category];
  const isAcc = category === 'yanina';
  let pool = items.filter(i => i.category === category);
  if (relaxed && planFit) {
    const fit = pool.filter(i => planFit(i) && (!kinds || kinds.includes(itemLook(i).art)));
    if (fit.length) pool = pool.filter(i => planFit(i));
  }
  return pool
    .filter(i => !kinds || kinds.includes(itemLook(i).art))
    .filter(i => relaxed || isAcc || Math.abs((i.warmth || 3) - desired) <= 1)
    .filter(i => !relaxed || !['dis', 'ustune'].includes(category) || (i.warmth || 3) - desired <= 1)
    .filter(i => !['dis', 'ustune'].includes(category) || !['ilik', 'sicak', 'cok_sicak'].includes(bandKey) || (i.warmth || 3) <= desired)
    .filter(i => relaxed || !(needsRain && category === 'ayak' && !i.rainOk))
    .filter(i => relaxed || !(needsWind && category === 'dis' && !i.windproof))
    .map(i => {
      let score = isAcc ? 3 : 3 - Math.abs((i.warmth || 3) - desired);
      const prefer = preferArts && preferArts[category];
      if (prefer && prefer.length && prefer.includes(itemLook(i).art)) score += 2;
      const freezingCoat = bandKey === 'dondurucu' && category === 'dis';
      if (freezingCoat) score += (needsRain && (i.rainOk || (i.warmth || 3) >= 5) ? 2 : 0) - Math.max(0, desired - (i.warmth || 3));
      else if (needsRain && category !== 'yanina') score += i.rainOk ? 2 : -3;
      if (needsWind && category === 'dis') score += i.windproof ? 2 : -3;
      if (needsRain && i.rainOk) score += 0.5;
      if (planFit && !planFit(i)) score -= 2.5;
      if (seed) score += dayNudge(`${i.id}|${seed}`) * (rotate ? ROTATE_NUDGE[category] || 1 : 1);
      if (rotate && category === 'ayak' && Math.abs((i.warmth || 3) - desired) === 1) score += 0.6;
      if (rotate) score -= restCost(i, seed, pool.length) + (shown && shown.has(i.id) ? (category === 'ayak' ? 2.6 : 1.2) : 0);
      return { item: i, score };
    })
    .sort((a, b) => b.score - a.score || idHash(a.item.id) - idHash(b.item.id))
    .slice(0, limit);
}
function slotOptionIds(items, category, { bandKey, needsRain, needsWind, allowArts, preferArts, relaxed, planFit }) {
  return slotCandidates(items, { category, bandKey, needsRain, needsWind, allowArts, preferArts, relaxed, planFit }, Infinity).map(c => c.item.id);
}
function pickWardrobeOutfit(items, categories, { bandKey, needsRain, needsWind, allowArts, preferArts, relaxed, planFit, seed, rotate, shown }, locks = {}) {
  const day = dayNumber(seed);
  const slots = categories
    .map(category => {
      const opts = { category, bandKey, needsRain, needsWind, allowArts, preferArts, relaxed, planFit, seed, rotate, shown };
      if (locks[category]) {
        const locked = slotCandidates(items, opts, Infinity).filter(c => c.item.id === locks[category]);
        if (locked.length) return { category, cands: locked };
      }
      const cands = slotCandidates(items, opts, relaxed && (category === 'ust' || category === 'ustune') ? 8 : MAX_CANDIDATES_PER_SLOT);
      if (!relaxed && day !== null && REST_SLOTS.includes(category) && cands.length && cands.length <= 3) {
        const cycle = cands.length + 1;
        if ((day + idHash(category)) % cycle === cands.length) return { category, cands: [] };
      }
      return { category, cands };
    })
    .filter(s => s.cands.length);
  if (!slots.length) return {};

  if (relaxed) {
    const mid = slots.find(s => s.category === 'ustune' && !locks.ustune);
    if (mid) mid.cands = mid.cands.concat({ item: null, score: mid.cands[0].score - (['ilik', 'sicak', 'cok_sicak'].includes(bandKey) ? 0.3 : 1.2) });
  }
  const anchors = Object.values(locks).map(id => items.find(i => i.id === id)).filter(Boolean);
  let best = null;
  let bestScore = -Infinity;
  const chosen = [];
  facts = new Map();
  try { (function search(idx, weatherScore) {
    if (idx === slots.length) {
      const picked = chosen.map(c => c.item).filter(Boolean);
      const pairs = picked.length * (picked.length - 1) / 2 || 1;
      const color = relaxed ? (outfitColorScore(picked) / pairs) * 6 : outfitColorScore(picked);
      const total = weatherScore + COLOR_WEIGHT * color - layerPenalty(picked) - thinTopPenalty(picked, bandKey) - darkDayPenalty(picked, bandKey) + houseTaste(picked) + reviewTaste(picked, bandKey) - anchorPenalty(picked, anchors);
      if (total > bestScore) { bestScore = total; best = [...chosen]; }
      return;
    }
    for (const cand of slots[idx].cands) {
      chosen.push(cand);
      search(idx + 1, weatherScore + cand.score);
      chosen.pop();
    }
  })(0, 0); } finally { facts = null; }

  const result = {};
  slots.forEach((s, i) => { if (best[i].item) result[s.category] = best[i].item; });
  return result;
}
const OVERSHIRT = /overshirt|shacket|shirt[- ]jacket|flannel|oduncu|gömlek ceket|kalın gömlek/i;
const CHUNKY = /chunky|cable|heavy|mohair|tiftik|kalın|iri örgü|saç örgü/i;
const isBulkyTop = item => factOf(item, 'bulky', readBulky);
function readBulky(item) {
  const art = artOf(item);
  if (['hoodie', 'fleece', 'sweatshirt'].includes(art)) return true;
  if (OVERSHIRT.test(item.name || '')) return true;
  return art === 'sweater' && (CHUNKY.test(item.name || '') || (item.warmth || 3) >= 5);
}
const MUDDY = { bej: 'sand', haki: 'olive', kahve: 'brown' };
const sameMud = (a, b) => a && b && MUDDY[a.color] && MUDDY[a.color] === MUDDY[b.color];
const DEEP = ['siyah', 'lacivert', 'bordo', 'kahve'];
const WARM_DAY = ['ilik', 'sicak', 'cok_sicak'];
function darkDayPenalty(items, bandKey) {
  if (!WARM_DAY.includes(bandKey)) return 0;
  const big = items.filter(i => i && ['ust', 'ustune', 'dis', 'alt'].includes(i.category) && i.color);
  const deep = big.filter(i => DEEP.includes(i.color)).length;
  return big.length >= 2 && deep >= 3 ? 1.5 : big.length >= 2 && deep === big.length ? 1 : 0;
}
function thinTopPenalty(items, bandKey) {
  if (!['soguk', 'dondurucu'].includes(bandKey)) return 0;
  const top = items.find(i => i && i.category === 'ust');
  if (!top || (top.warmth || 3) > 1 || items.some(i => i && i.category === 'ustune')) return 0;
  return items.some(i => i && i.category === 'alt' && artOf(i) === 'dress') ? 1.5 : 5;
}
const MATERIALS = [
  ['leather', /leather|deri|suede|süet|patent|rugan/i], ['wool', /wool|yün|cashmere|kaşmir|merino|tweed|flannel|flanel/i],
  ['knit', /knit|triko|örgü|mohair|tiftik|cardigan|hırka|sweater|kazak/i], ['denim', /denim|jean|kot\b/i],
  ['shearling', /shearling|sherpa|post|kürk/i], ['jersey', /tee|t-shirt|tişört|hoodie|sweatshirt|jersey/i],
];
const readMaterial = item => { const hit = MATERIALS.find(([, re]) => re.test(item.name || '')); return hit ? hit[0] : null; };
const isAnchorPiece = item => itemFormality(item) >= 3 || /leather|deri|shearling|wool|yün/i.test(item.name || '');
const LEATHER_GOODS = ['bag', 'tote', 'crossbody', 'belt'];
const LEATHER_TONE = { siyah: 'black', kahve: 'brown', bej: 'brown' };
function leatherClash(acc, shoes) {
  if (!acc || !shoes || !LEATHER_GOODS.includes(artOf(acc))) return false;
  const a = LEATHER_TONE[acc.color], s = LEATHER_TONE[shoes.color];
  return !!(a && s && a !== s && /leather|deri|suede|süet/i.test((acc.name || '') + ' ' + (shoes.name || '')));
}
function reviewTaste(items, bandKey) {
  const by = {};
  for (const i of items) if (i) by[i.category] = i;
  let t = 0;
  if (by.ust && by.ustune && ['serin', 'ilik', 'sicak', 'cok_sicak'].includes(bandKey)
    && ['sweater', 'sweatshirt', 'hoodie'].includes(artOf(by.ust)) && ['cardigan', 'sweater'].includes(artOf(by.ustune))) t -= 2;
  const red = items.filter(i => i && i.category !== 'yanina' && i.color === 'kirmizi');
  if (red.length && !items.some(i => i && i.color === 'bordo')) t -= 1.2;
  return t;
}
function houseTaste(items) {
  const by = {};
  for (const i of items) if (i) by[i.category] = i;
  let t = 0;
  const bottom = by.alt;
  if (bottom && bottom.silhouette) {
    if (['wide', 'oversized', 'relaxed'].includes(bottom.silhouette)) t += 0.6;
    else if (['slim', 'cropped', 'skinny'].includes(bottom.silhouette)) t -= 0.6;
  }
  const relaxedTop = by.ust && ['hoodie', 'sweatshirt', 'tee', 'longsleeve'].includes(artOf(by.ust));
  const anchor = [by.dis, by.ayak].some(i => i && factOf(i, 'anchor', isAnchorPiece));
  if (relaxedTop && anchor) t += 0.5;
  const mats = new Set();
  for (const i of items) if (i && i.category !== 'yanina') { const m = factOf(i, 'material', readMaterial); if (m) mats.add(m); }
  if (mats.size >= 3) t += 0.4;
  if (by.yanina && leatherClash(by.yanina, by.ayak)) t -= 1;
  if (by.ustune && artOf(by.ustune) === 'vest') t -= 1.2;
  return t;
}
function anchorPenalty(items, anchors) {
  if (!anchors || !anchors.length) return 0;
  let p = 0;
  for (const a of anchors) {
    const fa = itemFormality(a);
    for (const i of items) {
      if (!i || i.id === a.id || i.category === 'yanina') continue;
      if (Math.abs(itemFormality(i) - fa) >= 2) p += 1;
    }
  }
  return p;
}
function layerPenalty(items) {
  const by = {};
  for (const i of items) if (i) by[i.category] = i;
  let p = 0;
  if (by.ust && by.ustune && isBulkyTop(by.ust)) p += 3;
  if (by.dis && by.ustune && ['blazer', 'blazerw'].includes(artOf(by.dis)) && ['cardigan', 'sweater', 'fleece', 'hoodie', 'sweatshirt'].includes(artOf(by.ustune))) p += 2.5;
  else if (by.ust && by.ustune && artOf(by.ust) === 'sweater' && artOf(by.ustune) === 'sweater') p += 2.5;
  if (by.ust && by.alt && artOf(by.alt) === 'dress' && !['longsleeve', 'tee', 'tank'].includes(artOf(by.ust))) p += 2;
  if (by.ust && by.ustune && by.alt && artOf(by.alt) === 'dress') p += 2.5;
  const KNITS = ['sweater', 'cardigan', 'vest', 'fleece', 'hoodie', 'sweatshirt'];
  if (by.ust && by.ustune && by.ust.color && by.ust.color === by.ustune.color && KNITS.includes(artOf(by.ust)) && KNITS.includes(artOf(by.ustune))) p += 1.5;
  if (sameMud(by.dis, by.alt)) p += 1.5;
  if (sameMud(by.ust, by.dis) || sameMud(by.ustune, by.dis)) p += 1.2;
  if (sameMud(by.alt, by.ayak)) p += 1;
  return p;
}
return { BAND_WARMTH, isFormality, itemFormality, leatherClash, pickWardrobeOutfit, restCost, slotOptionIds };
})();
const { BAND_LETTERS, CATALOG, REASONS } = (() => {
const BAND_LETTERS = { D: 'dondurucu', S: 'soguk', N: 'serin', I: 'ilik', W: 'sicak', H: 'cok_sicak' };
const REASONS = {
  knit_warm: ['Örgü doku sıcağı içeride tutar', 'A knit holds the warmth in'],
  wool_warm: ['Yün ince de olsa çok iyi ısıtır', 'Wool keeps you warm even when it is thin'],
  soft_comfy: ['Yumuşak ve rahat, gün boyu sıkmaz', 'Soft and comfy, it won’t feel tight all day'],
  fleece_light: ['Hafif ama sıcak, hareketini kısıtlamaz', 'Light but warm, it doesn’t hold you back'],
  layer_easy: ['İçeride çıkarması kolay bir kat', 'An easy layer to take off indoors'],
  collar_neat: ['Yakası kombini derli toplu gösterir', 'The collar makes the outfit look neat'],
  neck_warm: ['Boynunu da sıcak tutar', 'Keeps your neck warm too'],
  sporty_move: ['Hareket ederken rahat ettirir', 'Comfortable while you move'],
  bold_color: ['Gri havaya renk katar', 'Adds color to a grey day'],
  classic_smart: ['Klasik ve şık, her ortama uyar', 'Classic and smart, it fits in anywhere'],
  minimal_clean: ['Sade çizgiler, kalabalık yapmaz', 'Clean lines, nothing fussy'],
  texture_detail: ['Dokusu sade bir kombine fark katar', 'Its texture lifts a simple outfit'],
  pattern_star: ['Deseni kombinin yıldızı olur', 'Its pattern becomes the star of the outfit'],
  coat_long: ['Uzun boyu rüzgarı ve soğuğu keser', 'The long cut blocks wind and cold'],
  coat_smart: ['Kaban kombini hemen şıklaştırır', 'A coat makes the outfit smart right away'],
  puffer_warm: ['Hafif ama çok sıcak', 'Light but very warm'],
  hood_wind: ['Kapüşonu rüzgarda işe yarar', 'The hood comes in handy in the wind'],
  jacket_mid: ['Bu havaya tam kararında bir ceket', 'Just the right jacket for this weather'],
  waterproof: ['Su geçirmez, yağmurda da rahat', 'Waterproof, easy in the rain too'],
  lined_warm: ['Astarı soğuğu içeri almaz', 'The lining keeps the cold out'],
  denim_classic: ['Kot her şeye uyar, kışın da kurtarır', 'Denim goes with everything, in winter too'],
  wool_trouser: ['Yün kumaş hem şık hem sıcak', 'Wool fabric is smart and warm'],
  cord_texture: ['Kadife doku kışa çok yakışır', 'Corduroy suits winter well'],
  cargo_practical: ['Rahat, cepleri de işe yarar', 'Comfy, and the pockets come in handy'],
  jogger_comfy: ['Rahat ve sıcak, gün boyu hareket ettirir', 'Warm and comfy, easy to move in all day'],
  tights_warm: ['Kalın tayt bacaklarını sıcak tutar', 'Thick tights keep your legs warm'],
  skirt_winter: ['Kalın taytla kışın da giyilir', 'With thick tights it works in winter too'],
  boot_grip: ['Kalın taban soğuğu keser, kaymaz', 'The thick sole blocks the cold and grips'],
  boot_smart: ['Deri bot her kombine yakışır', 'Leather boots suit any outfit'],
  shoe_smart: ['Klasik ayakkabı kombini şıklaştırır', 'Classic shoes make the outfit smarter'],
  sneaker_easy: ['Rahat ve her kombine uyar', 'Comfortable and goes with any outfit'],
  sneaker_warm: ['İçi astarlı, soğukta da rahat', 'Lined, so it stays comfy in the cold'],
  snow_boot: ['Kar ve buzda güvenle yürütür', 'Keeps you steady on snow and ice'],
  linen_cool: ['Keten serin tutar, hava alır', 'Linen keeps you cool and lets air through'],
  cotton_easy: ['Pamuk tene iyi gelir, rahat ettirir', 'Cotton feels good on the skin'],
  tee_basic: ['Her şeyle giyilen temel bir parça', 'A basic that goes with everything'],
  light_breathe: ['İnce kumaş bunaltmaz', 'Light fabric that won’t weigh you down'],
  summer_smart: ['Yaz sıcağında bile derli toplu durur', 'Looks neat even in the summer heat'],
  summer_bold: ['Yaz gününe neşe katar', 'Brings some fun to a summer day'],
  light_color: ['Açık renk güneşte serin tutar', 'Light colors stay cooler in the sun'],
  loose_air: ['Bol kesim hava alır', 'A loose fit lets air in'],
  flowy: ['Uçuşan kumaş hareket ettikçe serinletir', 'The flowy fabric keeps you cool as you move'],
  sandal_air: ['Ayakların nefes alır', 'Lets your feet breathe'],
  sneaker_light: ['Hafif, gün boyu yormaz', 'Light, so it won’t tire you out all day'],
  smart_shoe_summer: ['Yazın da şık, çorapsız giyilir', 'Smart in summer too, worn without socks'],
  evening_layer: ['Akşam serinlerse üstüne alırsın', 'Put it on if the evening turns cool'],
  dress_one: ['Tek parça, sıcakta en kolayı', 'One piece, the easiest in the heat'],
  denim_summer: ['Kot her şeye uyar', 'Denim goes with everything'],
  quick_dry: ['Teri dışarı atar, çabuk kurur', 'Wicks sweat and dries fast'],
};
const CATALOG = [
  ['ust', 'SD', 'casual|minimal', 2, 0, '', 'Kalın örgü kazak', 'Chunky knit sweater', 'knit_warm'],
  ['ust', 'SD', 'casual', 2, 0, '', 'Balıkçı yaka kazak', 'Turtleneck sweater', 'neck_warm'],
  ['ust', 'SD', 'elegant|minimal', 3, 0, '', 'İnce yün balıkçı yaka kazak', 'Fine wool turtleneck sweater', 'wool_warm'],
  ['ust', 'SD', 'elegant', 3, 0, '', 'Kaşmir kazak', 'Cashmere sweater', 'wool_warm'],
  ['ust', 'SD', 'elegant|minimal', 3, 0, '', 'V yaka yün kazak, altına gömlek', 'V-neck wool sweater over a shirt', 'collar_neat'],
  ['ust', 'SD', 'casual', 2, 0, '', 'Yarım fermuarlı triko kazak', 'Half-zip knit sweater', 'layer_easy'],
  ['ust', 'SD', 'casual|bold', 2, 0, '', 'Desenli örgü kazak', 'Patterned knit sweater', 'pattern_star'],
  ['ust', 'SD', 'bold', 2, 0, '', 'Renkli kalın kazak', 'Bright chunky sweater', 'bold_color'],
  ['ust', 'SD', 'bold|casual', 2, 0, '', 'Norveç desenli kazak', 'Nordic pattern sweater', 'pattern_star'],
  ['ust', 'SD', 'casual', 1, 0, '', 'Kalın sweatshirt', 'Heavy sweatshirt', 'soft_comfy'],
  ['ust', 'SD', 'sporty|casual', 1, 1, '', 'Kapüşonlu sweatshirt', 'Hooded sweatshirt', 'sporty_move'],
  ['ust', 'SD', 'sporty', 1, 1, '', 'Fermuarlı spor sweatshirt', 'Zip-up track sweatshirt', 'sporty_move'],
  ['ust', 'SD', 'sporty', 1, 1, '', 'Polar astarlı kapüşonlu', 'Fleece-lined hoodie', 'fleece_light'],
  ['ust', 'D', 'sporty', 1, 1, '', 'Termal spor içlik', 'Thermal sports base layer', 'sporty_move'],
  ['ust', 'S', 'casual|minimal', 2, 0, '', 'Kalın uzun kollu tişört', 'Heavy long-sleeve T-shirt', 'soft_comfy'],
  ['ust', 'SN', 'casual', 2, 0, '', 'Flanel gömlek', 'Flannel shirt', 'texture_detail'],
  ['ust', 'SD', 'elegant', 3, 0, '', 'Oxford gömlek, üstüne ince yün kazak', 'Oxford shirt under a fine wool sweater', 'collar_neat'],
  ['ust', 'SD', 'elegant|minimal', 3, 0, '', 'Örgü polo kazak', 'Knitted polo sweater', 'collar_neat'],
  ['ust', 'SD', 'minimal', 2, 0, '', 'Düz gri kazak', 'Plain grey sweater', 'minimal_clean'],
  ['ust', 'SD', 'minimal|elegant', 2, 0, '', 'Krem rengi balıkçı yaka kazak', 'Cream turtleneck sweater', 'minimal_clean'],
  ['ust', 'SD', 'bold|sporty', 1, 1, '', 'Renkli kapüşonlu sweatshirt', 'Colorful hooded sweatshirt', 'bold_color'],
  ['ust', 'SD', 'casual|bold', 2, 0, '', 'Kolej sweatshirt', 'Varsity sweatshirt', 'soft_comfy'],
  ['ust', 'SD', 'casual', 1, 0, '', 'Reglan kollu sweatshirt', 'Raglan sweatshirt', 'soft_comfy'],
  ['ust', 'SD', 'elegant', 3, 0, 'kadin', 'Fırfır yakalı bluz, üstüne ince kazak', 'Ruffle-collar blouse under a fine sweater', 'collar_neat'],
  ['ust', 'SD', 'casual', 2, 0, 'kadin', 'Kısa kesim kalın kazak', 'Cropped chunky sweater', 'knit_warm'],
  ['ust', 'SD', 'bold', 2, 0, 'kadin', 'Balon kollu renkli triko kazak', 'Colorful puff-sleeve knit sweater', 'bold_color'],
  ['ust', 'SD', 'sporty', 1, 1, 'kadin', 'Kısa kesim kapüşonlu', 'Cropped hoodie', 'sporty_move'],
  ['ust', 'S', 'elegant|minimal', 3, 0, 'erkek', 'Gömlek, üstüne yün yelek', 'Shirt with a wool vest', 'collar_neat'],
  ['ust', 'S', 'casual', 2, 0, 'erkek', 'Henley uzun kollu tişört', 'Long-sleeve henley T-shirt', 'soft_comfy'],
  ['ust', 'SD', 'elegant|casual', 3, 0, 'erkek', 'Kalın örgü balıkçı yaka kazak', 'Chunky rollneck sweater', 'neck_warm'],
  ['ust', 'N', 'casual', 2, 0, '', 'Uzun kollu tişört', 'Long-sleeve T-shirt', 'soft_comfy'],
  ['ust', 'N', 'casual|bold', 2, 0, '', 'Çizgili uzun kollu tişört', 'Striped long-sleeve T-shirt', 'texture_detail'],
  ['ust', 'N', 'elegant', 3, 0, '', 'Oxford gömlek', 'Oxford shirt', 'collar_neat'],
  ['ust', 'N', 'minimal|elegant', 3, 0, '', 'Beyaz gömlek', 'White shirt', 'minimal_clean'],
  ['ust', 'N', 'elegant|minimal', 3, 0, '', 'İnce triko polo', 'Fine-knit polo shirt', 'collar_neat'],
  ['ust', 'N', 'sporty', 1, 1, '', 'Uzun kollu spor tişört', 'Long-sleeve sports T-shirt', 'sporty_move'],
  ['ust', 'N', 'sporty|casual', 1, 1, '', 'Hafif sweatshirt', 'Light sweatshirt', 'soft_comfy'],
  ['ust', 'N', 'bold|casual', 2, 0, '', 'Kareli gömlek', 'Checked shirt', 'pattern_star'],
  ['ust', 'N', 'bold', 2, 0, '', 'Renkli uzun kollu tişört', 'Colorful long-sleeve T-shirt', 'bold_color'],
  ['ust', 'NS', 'casual|minimal', 2, 0, '', 'İnce örgü kazak', 'Light knit sweater', 'knit_warm'],
  ['ust', 'N', 'elegant', 3, 0, 'kadin', 'Saten gömlek', 'Satin shirt', 'classic_smart'],
  ['ust', 'N', 'casual', 2, 0, 'kadin', 'Kayık yaka triko kazak', 'Boat-neck knit sweater', 'texture_detail'],
  ['ust', 'N', 'elegant', 3, 0, 'kadin', 'İpek bluz', 'Silk blouse', 'classic_smart'],
  ['ust', 'N', 'casual', 2, 0, 'erkek', 'Denim gömlek', 'Denim shirt', 'denim_classic'],
  ['ust', 'N', 'elegant', 3, 0, 'erkek', 'Düğmeli yaka gömlek', 'Button-down shirt', 'collar_neat'],
  ['ustune', 'SDN', 'casual|minimal', 2, 0, '', 'İnce yün hırka', 'Fine wool cardigan', 'wool_warm'],
  ['ustune', 'SD', 'casual', 2, 0, '', 'Kalın örgü hırka', 'Chunky knit cardigan', 'knit_warm'],
  ['ustune', 'SD', 'sporty', 1, 1, '', 'Fermuarlı polar', 'Zip-up fleece', 'fleece_light'],
  ['ustune', 'SDN', 'sporty|casual', 1, 1, '', 'Yarım fermuarlı polar', 'Half-zip fleece', 'fleece_light'],
  ['ustune', 'SDN', 'casual', 2, 0, '', 'Kapitone yelek', 'Quilted vest', 'layer_easy'],
  ['ustune', 'SDN', 'elegant', 3, 0, '', 'Yün yelek', 'Wool vest', 'classic_smart'],
  ['ustune', 'N', 'casual', 2, 0, '', 'Kalın gömlek ceket', 'Heavy overshirt', 'layer_easy'],
  ['ustune', 'NS', 'casual|bold', 2, 0, '', 'Kareli flanel gömlek ceket', 'Checked flannel overshirt', 'texture_detail'],
  ['ustune', 'SDN', 'bold', 2, 0, '', 'Renkli örgü hırka', 'Colorful knit cardigan', 'bold_color'],
  ['ustune', 'SDN', 'elegant|minimal', 3, 0, 'kadin', 'Uzun örgü hırka', 'Long knit cardigan', 'classic_smart'],
  ['ustune', 'SDN', 'sporty', 1, 1, '', 'Fermuarlı kapüşonlu sweatshirt', 'Zip-up hoodie', 'sporty_move'],
  ['ustune', 'D', 'casual|sporty', 1, 0, '', 'Kalın polar yelek', 'Thick fleece vest', 'fleece_light'],
  ['ustune', 'SDN', 'minimal', 2, 0, '', 'Düz lacivert hırka', 'Plain navy cardigan', 'minimal_clean'],
  ['ustune', 'SDN', 'casual', 2, 0, '', 'Fermuarlı triko hırka', 'Zip-up knit cardigan', 'layer_easy'],
  ['ustune', 'SD', 'elegant', 3, 0, 'erkek', 'Şal yaka hırka', 'Shawl-collar cardigan', 'classic_smart'],
  ['ustune', 'N', 'bold', 2, 0, '', 'Desenli örgü yelek', 'Patterned knit vest', 'pattern_star'],
  ['ustune', 'SD', 'casual', 2, 0, 'kadin', 'Kısa örgü hırka', 'Cropped knit cardigan', 'knit_warm'],
  ['ustune', 'D', 'sporty', 1, 1, '', 'Termal yelek', 'Thermal vest', 'lined_warm'],
  ['ustune', 'N', 'casual|sporty', 1, 0, '', 'İnce kapüşonlu', 'Light hoodie', 'soft_comfy'],
  ['ustune', 'N', 'elegant', 3, 0, '', 'İnce triko hırka', 'Fine-knit cardigan', 'classic_smart'],
  ['dis', 'SD', 'casual', 2, 0, '', 'Kapüşonlu parka', 'Hooded parka', 'hood_wind'],
  ['dis', 'D', 'casual', 2, 0, '', 'Uzun kalın parka', 'Long padded parka', 'coat_long'],
  ['dis', 'SD', 'elegant', 3, 0, '', 'Lacivert yün kaban', 'Navy wool coat', 'coat_smart'],
  ['dis', 'SD', 'elegant|minimal', 3, 0, '', 'Deve tüyü kaban', 'Camel coat', 'coat_smart'],
  ['dis', 'D', 'elegant', 3, 0, '', 'Uzun yün palto', 'Long wool overcoat', 'coat_long'],
  ['dis', 'SD', 'minimal', 3, 0, '', 'Düz kesim siyah kaban', 'Straight-cut black coat', 'minimal_clean'],
  ['dis', 'SD', 'casual', 2, 0, '', 'Kapitone mont', 'Quilted jacket', 'puffer_warm'],
  ['dis', 'SD', 'sporty', 1, 1, '', 'Kapüşonlu şişme mont', 'Hooded puffer jacket', 'puffer_warm'],
  ['dis', 'D', 'sporty|casual', 1, 1, '', 'Uzun şişme mont', 'Long puffer coat', 'puffer_warm'],
  ['dis', 'SD', 'bold|sporty', 1, 0, '', 'Renkli şişme mont', 'Bright puffer jacket', 'bold_color'],
  ['dis', 'S', 'bold', 2, 0, '', 'Kareli yün ceket', 'Checked wool jacket', 'pattern_star'],
  ['dis', 'S', 'casual', 2, 0, '', 'Kuzu yünü astarlı kot ceket', 'Shearling-lined denim jacket', 'lined_warm'],
  ['dis', 'SN', 'casual|bold', 2, 0, '', 'Deri ceket', 'Leather jacket', 'jacket_mid'],
  ['dis', 'S', 'elegant', 3, 0, '', 'Kaşe ceket', 'Wool-blend jacket', 'classic_smart'],
  ['dis', 'SN', 'casual|minimal', 2, 0, '', 'Bomber ceket', 'Bomber jacket', 'jacket_mid'],
  ['dis', 'N', 'elegant', 3, 0, '', 'Trençkot', 'Trench coat', 'classic_smart'],
  ['dis', 'N', 'casual', 2, 0, '', 'Kot ceket', 'Denim jacket', 'denim_classic'],
  ['dis', 'N', 'sporty', 1, 1, '', 'Rüzgarlık', 'Windbreaker', 'sporty_move'],
  ['dis', 'N', 'casual', 2, 0, '', 'Hafif kapitone ceket', 'Light quilted jacket', 'jacket_mid'],
  ['dis', 'N', 'elegant', 3, 0, '', 'Yün blazer', 'Wool blazer', 'classic_smart'],
  ['dis', 'S', 'sporty', 1, 1, '', 'Polar astarlı spor mont', 'Fleece-lined sports jacket', 'lined_warm'],
  ['dis', 'SD', 'casual|bold', 1, 0, '', 'Peluş mont', 'Teddy jacket', 'soft_comfy'],
  ['dis', 'N', 'casual', 2, 0, '', 'Kaşe gömlek ceket', 'Wool shirt jacket', 'layer_easy'],
  ['dis', 'SD', 'elegant', 3, 0, 'kadin', 'Kuşaklı yün kaban', 'Belted wool coat', 'coat_smart'],
  ['dis', 'S', 'elegant|bold', 3, 0, 'kadin', 'Kısa tüvit ceket', 'Cropped tweed jacket', 'texture_detail'],
  ['dis', 'SD', 'casual', 2, 0, 'kadin', 'Kapüşonlu uzun kaban', 'Long hooded coat', 'coat_long'],
  ['dis', 'S', 'bold', 2, 0, 'kadin', 'Renkli suni kürk ceket', 'Colorful faux-fur jacket', 'bold_color'],
  ['dis', 'SD', 'elegant', 3, 0, 'erkek', 'Kruvaze yün kaban', 'Double-breasted wool coat', 'coat_smart'],
  ['dis', 'S', 'casual', 2, 0, 'erkek', 'Saha ceketi', 'Field jacket', 'jacket_mid'],
  ['dis', 'D', 'sporty', 1, 1, '', 'Su geçirmez kayak montu', 'Waterproof ski jacket', 'waterproof'],
  ['dis', 'N', 'minimal|elegant', 3, 0, '', 'Düz kesim bej trençkot', 'Plain beige trench coat', 'minimal_clean'],
  ['alt', 'SDN', 'casual', 2, 0, '', 'Düz kesim kot', 'Straight-leg jeans', 'denim_classic'],
  ['alt', 'SD', 'casual', 2, 0, '', 'Astarlı kot', 'Lined jeans', 'lined_warm'],
  ['alt', 'N', 'casual', 2, 0, '', 'Açık mavi kot', 'Light blue jeans', 'denim_classic'],
  ['alt', 'SDN', 'elegant', 3, 0, '', 'Yün kumaş pantolon', 'Wool trousers', 'wool_trouser'],
  ['alt', 'SN', 'elegant|minimal', 3, 0, '', 'Pileli kumaş pantolon', 'Pleated trousers', 'classic_smart'],
  ['alt', 'SDN', 'minimal', 2, 0, '', 'Siyah düz pantolon', 'Plain black trousers', 'minimal_clean'],
  ['alt', 'SDN', 'casual', 2, 0, '', 'Kadife pantolon', 'Corduroy trousers', 'cord_texture'],
  ['alt', 'SN', 'casual', 1, 0, '', 'Kargo pantolon', 'Cargo trousers', 'cargo_practical'],
  ['alt', 'SDN', 'sporty', 1, 1, '', 'Eşofman altı', 'Track pants', 'jogger_comfy'],
  ['alt', 'SD', 'sporty|casual', 1, 1, '', 'Polar astarlı jogger', 'Fleece-lined joggers', 'jogger_comfy'],
  ['alt', 'SN', 'bold', 2, 0, '', 'Kareli kumaş pantolon', 'Checked trousers', 'pattern_star'],
  ['alt', 'SDN', 'bold', 2, 0, '', 'Renkli kadife pantolon', 'Colorful corduroy trousers', 'bold_color'],
  ['alt', 'SD', 'casual|elegant', 2, 0, '', 'Kalın chino pantolon', 'Heavy chinos', 'classic_smart'],
  ['alt', 'SDN', 'elegant', 3, 0, 'erkek', 'Flanel kumaş pantolon', 'Flannel trousers', 'wool_trouser'],
  ['alt', 'SD', 'casual', 2, 0, 'kadin', 'Yüksek bel kot', 'High-waisted jeans', 'denim_classic'],
  ['alt', 'SD', 'elegant', 3, 0, 'kadin', 'Kalın tayt üstüne midi yün etek', 'Midi wool skirt over thick tights', 'skirt_winter'],
  ['alt', 'SD', 'casual', 2, 0, 'kadin', 'Kalın tayt üstüne kot etek', 'Denim skirt over thick tights', 'skirt_winter'],
  ['alt', 'SD', 'elegant', 3, 0, 'kadin', 'Triko elbise, altına kalın tayt', 'Knit dress with thick tights', 'tights_warm'],
  ['alt', 'SN', 'elegant|minimal', 3, 0, 'kadin', 'Geniş paça kumaş pantolon', 'Wide-leg trousers', 'classic_smart'],
  ['alt', 'SD', 'bold', 2, 0, 'kadin', 'Kalın tayt üstüne kareli mini etek', 'Checked mini skirt over thick tights', 'pattern_star'],
  ['alt', 'SD', 'casual|sporty', 1, 0, 'kadin', 'Kalın örgü tayt', 'Thick knit leggings', 'tights_warm'],
  ['alt', 'SD', 'sporty', 1, 1, 'kadin', 'Termal spor tayt', 'Thermal sports leggings', 'tights_warm'],
  ['alt', 'SD', 'casual', 1, 0, 'erkek', 'Astarlı kargo pantolon', 'Lined cargo trousers', 'lined_warm'],
  ['alt', 'SN', 'minimal|elegant', 3, 0, '', 'Gri yün pantolon', 'Grey wool trousers', 'minimal_clean'],
  ['ayak', 'SD', 'casual', 2, 0, '', 'Bağcıklı deri bot', 'Lace-up leather boots', 'boot_smart'],
  ['ayak', 'SDN', 'elegant|minimal', 3, 0, '', 'Deri chelsea bot', 'Leather Chelsea boots', 'boot_smart'],
  ['ayak', 'SN', 'elegant', 3, 0, '', 'Deri kundura', 'Leather derby shoes', 'shoe_smart'],
  ['ayak', 'N', 'elegant', 3, 0, '', 'Loafer, kalın çorapla', 'Loafers with thick socks', 'shoe_smart'],
  ['ayak', 'SN', 'elegant', 3, 0, 'erkek', 'Bağcıklı oxford ayakkabı', 'Oxford shoes', 'shoe_smart'],
  ['ayak', 'SN', 'casual|minimal', 2, 0, '', 'Beyaz deri sneaker', 'White leather sneakers', 'sneaker_easy'],
  ['ayak', 'SN', 'casual', 1, 0, '', 'Retro koşu ayakkabısı', 'Retro running sneakers', 'sneaker_easy'],
  ['ayak', 'SDN', 'sporty|casual', 1, 1, '', 'Bilekli basketbol sneaker', 'High-top basketball sneakers', 'sneaker_easy'],
  ['ayak', 'SD', 'sporty', 1, 1, '', 'Astarlı kışlık spor ayakkabı', 'Lined winter sneakers', 'sneaker_warm'],
  ['ayak', 'SD', 'sporty|casual', 1, 1, '', 'Su geçirmez yürüyüş botu', 'Waterproof hiking boots', 'waterproof'],
  ['ayak', 'SN', 'bold', 2, 0, '', 'Renkli sneaker', 'Colorful sneakers', 'bold_color'],
  ['ayak', 'SD', 'bold', 2, 0, '', 'Renkli bağcıklı bot', 'Colorful lace-up boots', 'bold_color'],
  ['ayak', 'D', 'casual|sporty', 1, 0, '', 'Kar botu', 'Snow boots', 'snow_boot'],
  ['ayak', 'SD', 'casual|elegant', 2, 0, '', 'Süet bilekli bot', 'Suede ankle boots', 'boot_smart'],
  ['ayak', 'SD', 'casual', 2, 0, '', 'Kalın tabanlı deri bot', 'Chunky leather boots', 'boot_grip'],
  ['ayak', 'SDN', 'minimal', 2, 0, '', 'Siyah deri sneaker', 'Black leather sneakers', 'minimal_clean'],
  ['ayak', 'SD', 'elegant', 3, 0, 'kadin', 'Diz boyu deri çizme', 'Knee-high leather boots', 'boot_smart'],
  ['ayak', 'SN', 'elegant', 3, 0, 'kadin', 'Topuklu bilekli bot', 'Heeled ankle boots', 'boot_smart'],
  ['ayak', 'SD', 'casual|bold', 2, 0, 'kadin', 'Kalın tabanlı chelsea bot', 'Chunky Chelsea boots', 'boot_grip'],
  ['ayak', 'N', 'elegant|minimal', 3, 0, 'kadin', 'Kalın tabanlı loafer', 'Chunky loafers', 'shoe_smart'],
  ['ayak', 'SD', 'casual', 2, 0, 'erkek', 'Çöl botu', 'Desert boots', 'boot_smart'],
  ['ayak', 'N', 'sporty', 1, 1, '', 'Arazi koşu ayakkabısı', 'Trail running shoes', 'sporty_move'],
  ['ayak', 'SN', 'casual|bold', 1, 0, '', 'Kanvas bilekli sneaker', 'Canvas high-top sneakers', 'sneaker_easy'],
  ['ust', 'IWH', 'minimal|casual', 2, 0, '', 'Beyaz basic tişört', 'Plain white T-shirt', 'tee_basic'],
  ['ust', 'IW', 'minimal|casual', 2, 0, '', 'Siyah basic tişört', 'Plain black T-shirt', 'tee_basic'],
  ['ust', 'IW', 'casual|bold', 1, 0, '', 'Bol kesim grafik tişört', 'Loose graphic T-shirt', 'loose_air'],
  ['ust', 'IW', 'casual|elegant', 2, 0, '', 'Cepli keten gömlek', 'Linen shirt with pockets', 'linen_cool'],
  ['ust', 'IW', 'casual', 2, 0, '', 'Kısa kollu kot gömlek', 'Short-sleeve denim shirt', 'denim_summer'],
  ['ust', 'W', 'casual|elegant', 2, 0, '', 'Lacivert çizgili kısa kollu gömlek', 'Navy striped short-sleeve shirt', 'summer_smart'],
  ['ust', 'I', 'casual|minimal', 2, 0, '', 'Waffle dokulu tişört', 'Waffle T-shirt', 'cotton_easy'],
  ['ust', 'IW', 'casual|minimal', 2, 0, '', 'V yaka tişört', 'V-neck T-shirt', 'cotton_easy'],
  ['ust', 'IW', 'casual', 2, 0, '', 'Kısa kollu henley tişört', 'Short-sleeve henley T-shirt', 'cotton_easy'],
  ['ust', 'IWH', 'elegant|minimal', 3, 0, '', 'Beyaz keten gömlek', 'White linen shirt', 'linen_cool'],
  ['ust', 'IW', 'elegant|minimal', 3, 0, '', 'Lacivert polo tişört', 'Navy polo shirt', 'summer_smart'],
  ['ust', 'W', 'elegant', 3, 0, '', 'Kısa kollu poplin gömlek', 'Short-sleeve poplin shirt', 'summer_smart'],
  ['ust', 'WH', 'elegant|minimal', 3, 0, '', 'Hakim yaka keten gömlek', 'Band-collar linen shirt', 'linen_cool'],
  ['ust', 'WH', 'elegant', 3, 0, 'kadin', 'Saten askılı bluz', 'Satin camisole', 'light_breathe'],
  ['ust', 'IW', 'elegant', 3, 0, 'kadin', 'Fırfırlı keten bluz', 'Ruffled linen blouse', 'linen_cool'],
  ['ust', 'WH', 'casual|bold', 2, 0, 'kadin', 'Önden bağlamalı gömlek', 'Tie-front shirt', 'summer_bold'],
  ['ust', 'WH', 'bold|elegant', 3, 0, 'kadin', 'Omzu açık bluz', 'Off-the-shoulder blouse', 'summer_bold'],
  ['ust', 'IW', 'elegant', 3, 0, 'kadin', 'Kare yaka bluz', 'Square-neck blouse', 'summer_smart'],
  ['ust', 'IWH', 'sporty', 1, 1, '', 'Teknik koşu tişörtü', 'Technical running T-shirt', 'quick_dry'],
  ['ust', 'WH', 'sporty', 1, 1, '', 'Fileli spor atlet', 'Mesh sports tank', 'quick_dry'],
  ['ust', 'IW', 'sporty|casual', 1, 1, '', 'Spor polo tişört', 'Sports polo shirt', 'sporty_move'],
  ['ust', 'IWH', 'sporty', 1, 1, '', 'Rahat antrenman tişörtü', 'Relaxed training T-shirt', 'sporty_move'],
  ['ust', 'WH', 'bold', 2, 0, '', 'Tropikal desenli gömlek', 'Tropical print shirt', 'summer_bold'],
  ['ust', 'WH', 'bold|elegant', 2, 0, '', 'Renkli keten gömlek', 'Colorful linen shirt', 'linen_cool'],
  ['ust', 'W', 'bold', 2, 0, 'erkek', 'Çiçek desenli kısa kollu gömlek', 'Floral short-sleeve shirt', 'summer_bold'],
  ['ust', 'IW', 'bold|casual', 1, 0, '', 'Batik desenli tişört', 'Tie-dye T-shirt', 'summer_bold'],
  ['ust', 'H', 'bold|sporty', 1, 0, '', 'Neon renkli atlet', 'Neon tank top', 'summer_bold'],
  ['ust', 'IW', 'bold|casual', 2, 0, '', 'Renkli çizgili tişört', 'Bold striped T-shirt', 'pattern_star'],
  ['ust', 'IW', 'bold', 2, 0, 'kadin', 'Puantiyeli bluz', 'Polka-dot blouse', 'pattern_star'],
  ['ust', 'WH', 'minimal', 2, 0, '', 'Krem rengi keten tişört', 'Cream linen T-shirt', 'light_color'],
  ['ust', 'IW', 'minimal|casual', 2, 0, '', 'Gri melanj tişört', 'Heather grey T-shirt', 'tee_basic'],
  ['ust', 'WH', 'minimal', 2, 0, 'kadin', 'Siyah fitilli atlet', 'Black ribbed tank top', 'minimal_clean'],
  ['ust', 'IW', 'minimal|elegant', 3, 0, '', 'Beyaz poplin gömlek', 'White poplin shirt', 'minimal_clean'],
  ['ustune', 'I', 'casual', 2, 0, '', 'İnce keten gömlek (yanında bulunsun)', 'Light linen overshirt (bring it along)', 'evening_layer'],
  ['ustune', 'I', 'elegant|minimal', 3, 0, '', 'İnce örgü hırka (yanında bulunsun)', 'Light knit cardigan (bring it along)', 'evening_layer'],
  ['ustune', 'I', 'sporty', 1, 1, '', 'İnce fermuarlı sweatshirt (yanında bulunsun)', 'Light zip-up sweatshirt (bring it along)', 'evening_layer'],
  ['ustune', 'I', 'elegant|bold', 3, 0, '', 'İnce örgü yelek', 'Fine knit vest', 'summer_smart'],
  ['ustune', 'I', 'bold|casual', 2, 0, '', 'Çizgili ince hırka (yanında bulunsun)', 'Striped light cardigan (bring it along)', 'evening_layer'],
  ['alt', 'WH', 'casual|elegant', 2, 0, '', 'Bej chino şort', 'Beige chino shorts', 'summer_smart'],
  ['alt', 'IW', 'elegant|casual', 3, 0, '', 'Lacivert chino pantolon', 'Navy chinos', 'summer_smart'],
  ['alt', 'WH', 'elegant|minimal', 3, 0, '', 'Beyaz keten pantolon', 'White linen trousers', 'linen_cool'],
  ['alt', 'IW', 'casual', 2, 0, 'kadin', 'Boyfriend kot', 'Boyfriend jeans', 'denim_summer'],
  ['alt', 'I', 'casual', 2, 0, '', 'Paçası kıvrık kot', 'Cuffed jeans', 'denim_summer'],
  ['alt', 'I', 'minimal', 2, 0, '', 'Siyah dar kesim kot', 'Black slim jeans', 'minimal_clean'],
  ['alt', 'WH', 'bold|casual', 1, 0, '', 'Yırtık kot şort', 'Distressed denim shorts', 'summer_bold'],
  ['alt', 'IW', 'bold|sporty', 1, 0, '', 'Paraşüt pantolon', 'Parachute trousers', 'loose_air'],
  ['alt', 'WH', 'casual|minimal', 2, 0, '', 'Bağcıklı keten pantolon', 'Drawstring linen trousers', 'linen_cool'],
  ['alt', 'WH', 'sporty', 1, 1, '', 'Astarlı spor şort', 'Lined sports shorts', 'quick_dry'],
  ['alt', 'I', 'sporty', 1, 1, '', 'Hafif eşofman altı', 'Lightweight track pants', 'sporty_move'],
  ['alt', 'WH', 'sporty|bold', 1, 1, 'kadin', 'Pileli tenis eteği', 'Pleated tennis skirt', 'sporty_move'],
  ['alt', 'IW', 'elegant', 3, 0, 'kadin', 'Saten midi etek', 'Satin midi skirt', 'flowy'],
  ['alt', 'WH', 'elegant|minimal', 3, 0, 'kadin', 'Uzun keten etek', 'Long linen skirt', 'flowy'],
  ['alt', 'WH', 'bold', 2, 0, 'kadin', 'Çiçek desenli mini elbise', 'Floral mini dress', 'summer_bold'],
  ['alt', 'WH', 'casual', 2, 0, 'kadin', 'Askılı yazlık elbise', 'Strappy sundress', 'dress_one'],
  ['alt', 'W', 'elegant', 3, 0, 'kadin', 'Saten askılı elbise', 'Satin slip dress', 'dress_one'],
  ['alt', 'WH', 'casual|bold', 1, 0, 'kadin', 'Kısa tulum', 'Romper', 'dress_one'],
  ['alt', 'WH', 'bold', 2, 0, '', 'Renkli kısa şort', 'Bright shorts', 'summer_bold'],
  ['alt', 'W', 'bold', 2, 0, '', 'Desenli keten pantolon', 'Patterned linen trousers', 'pattern_star'],
  ['alt', 'WH', 'elegant', 3, 0, 'erkek', 'Kumaş bermuda', 'Tailored Bermuda shorts', 'summer_smart'],
  ['alt', 'IW', 'elegant', 3, 0, '', 'Hafif pileli pantolon', 'Light pleated trousers', 'classic_smart'],
  ['alt', 'IW', 'casual|minimal', 2, 0, '', 'Krem rengi chino', 'Cream chinos', 'light_color'],
  ['ayak', 'IW', 'casual|minimal', 2, 0, '', 'Düşük bilekli deri sneaker', 'Low-top leather sneakers', 'sneaker_easy'],
  ['ayak', 'IW', 'elegant', 3, 0, '', 'Süet makosen', 'Suede loafers', 'smart_shoe_summer'],
  ['ayak', 'WH', 'casual|elegant', 2, 0, '', 'Kahverengi deri sandalet', 'Brown leather sandals', 'sandal_air'],
  ['ayak', 'WH', 'casual', 1, 0, '', 'Mantar tabanlı sandalet', 'Cork-sole sandals', 'sandal_air'],
  ['ayak', 'WH', 'elegant|bold', 2, 0, '', 'Hasır espadril', 'Straw espadrilles', 'smart_shoe_summer'],
  ['ayak', 'IW', 'elegant|casual', 3, 0, '', 'Deri tekne ayakkabısı', 'Leather boat shoes', 'smart_shoe_summer'],
  ['ayak', 'IWH', 'sporty', 1, 1, '', 'Hafif antrenman ayakkabısı', 'Light training shoes', 'sneaker_light'],
  ['ayak', 'H', 'sporty', 1, 1, '', 'Spor terlik', 'Sport slides', 'sandal_air'],
  ['ayak', 'IW', 'casual|bold', 1, 0, '', 'Retro tenis ayakkabısı', 'Retro tennis sneakers', 'sneaker_light'],
  ['ayak', 'IW', 'bold|sporty', 1, 1, '', 'Neon koşu ayakkabısı', 'Neon running shoes', 'summer_bold'],
  ['ayak', 'WH', 'elegant', 3, 0, 'kadin', 'Kalın topuklu sandalet', 'Block-heel sandals', 'summer_smart'],
  ['ayak', 'IW', 'elegant', 3, 0, 'kadin', 'Bantlı babet', 'Strappy ballet flats', 'summer_smart'],
  ['ayak', 'WH', 'bold|casual', 2, 0, 'kadin', 'Platform sandalet', 'Platform sandals', 'summer_bold'],
  ['ayak', 'W', 'elegant', 3, 0, 'kadin', 'Burnu kapalı terlik', 'Mules', 'summer_smart'],
  ['ayak', 'H', 'casual|minimal', 1, 0, '', 'Deri parmak arası terlik', 'Leather flip-flops', 'sandal_air'],
  ['ayak', 'WH', 'minimal', 2, 0, '', 'Siyah deri sandalet', 'Black leather sandals', 'minimal_clean'],
  ['ayak', 'IW', 'casual|minimal', 1, 0, '', 'Bağcıksız kanvas ayakkabı', 'Slip-on canvas shoes', 'sneaker_light'],
];
return { BAND_LETTERS, CATALOG, REASONS };
})();
const { EXTRAS, GENDERED, INTENSITY, LAYER_SPLIT, VARIANTS } = (() => {
const VARIANTS = {
  tr: {
    dondurucu: {
      ust: [
        ['casual', 'Termal içlik, üstüne kalın balıkçı yaka kazak', 'Hissedilen {t}°. Balıkçı yaka boynunu da sıcak tutar'],
        ['elegant', 'İnce termal içlik, üstüne yün ya da kaşmir kazak', 'Hissedilen {t}°. Yün ince de olsa çok iyi ısıtır'],
        ['sporty', 'Termal spor içlik, üstüne kalın sweatshirt', 'Hissedilen {t}°. Nefes alan içlik hareket ederken de sıcak tutar'],
        ['bold', 'Termal içlik, üstüne renkli kalın örgü kazak', 'Hissedilen {t}°. Gri havaya renkli bir kazak iyi gelir'],
      ],
      ustune: [
        ['elegant', 'İnce yün hırka', 'Araya ince bir kat, montun altında şişkinlik yapmaz'],
        ['sporty', 'Fermuarlı polar', 'Araya bir kat daha, ısınınca fermuarı açarsın'],
      ],
      dis: [
        ['casual', 'Kapüşonlu kalın parka', 'Rüzgarı ve soğuğu keser, kapüşonu hazır dursun'],
        ['elegant', 'Uzun yün kaban', 'Uzun kaban dizlere kadar sıcak tutar'],
        ['sporty', 'Diz boyu şişme mont', 'Hafif ama çok sıcak, hareketini kısıtlamaz'],
        ['bold', 'Renkli şişme mont', 'Hem sıcak tutar hem soğuk havaya renk katar'],
      ],
      alt: [
        ['casual', 'Kalın astarlı kot', 'Astarlı kot hem rahat hem sıcak'],
        ['elegant', 'Yün pantolon, altına ince termal tayt', 'Pantolonun altında görünmez ama çok iyi ısıtır'],
        ['sporty', 'Polar astarlı eşofman altı', 'İçi polar, soğukta bacakların ısınır'],
        ['elegant', 'Kalın tayt üstüne uzun yün etek', 'Kalın tayt bacaklarını sıcak tutar', 'kadin'],
      ],
      ayak: [
        ['elegant', 'İçi astarlı deri bot', 'İçi astarlı deri bot hem şık hem sıcak'],
        ['sporty', 'Kalın tabanlı su geçirmez spor bot', 'Kalın taban yerden gelen soğuğu keser'],
      ],
    },
    soguk: {
      ust: [
        ['casual', 'Uzun kollu tişört, üstüne kalın sweatshirt', 'Hissedilen {t}°. İki kat; içeri girince birini çıkarırsın'],
        ['elegant', 'Gömlek, üstüne ince yün kazak', 'Hissedilen {t}°. Gömlek yakası kazağın üstünden şık durur'],
        ['sporty', 'Uzun kollu spor tişört, üstüne kapüşonlu', 'Hissedilen {t}°. Kapüşonlu hem sıcak tutar hem rahat'],
        ['bold', 'Renkli veya desenli kalın kazak', 'Hissedilen {t}°. Kombini renkli bir kazak taşısın'],
      ],
      dis: [
        ['casual', 'Kapitone ceket', 'Hafif ama sıcak, günün her saatine uyar'],
        ['elegant', 'Kısa yün kaban', 'Kısa kaban hem şık hem sıcak'],
        ['sporty', 'Kapüşonlu şişme ceket', 'Hafif şişme ceket soğuğu rahatça keser'],
        ['bold', 'Renkli kısa mont', 'Soğuk havaya biraz renk katar'],
      ],
      alt: [
        ['casual', 'Koyu renk kot', 'Kalın kot bu hava için yeterince sıcak'],
        ['elegant', 'Yün pantolon', 'Yün kumaş hem şık hem sıcak'],
        ['sporty', 'Kalın eşofman altı', 'Rahat ve sıcak'],
        ['elegant', 'Kalın tayt üstüne diz altı yün etek', 'Kalın tayt soğuğu keser', 'kadin'],
      ],
      ayak: [
        ['casual', 'Bilekli bot', 'Bilekli bot hem sıcak tutar hem kaymaz'],
        ['elegant', 'Deri bot', 'Deri bot her kombine uyar'],
        ['sporty', 'Kalın tabanlı spor ayakkabı', 'Kalın taban soğuğu keser'],
      ],
    },
    serin: {
      ust: [
        ['casual', 'Uzun kollu tişört', 'Hissedilen {t}°. Uzun kol tek başına yetebilir'],
        ['elegant', 'Düz renk gömlek', 'Hissedilen {t}°. Gömlek bu havada tek başına rahat'],
        ['sporty', 'Uzun kollu spor tişört', 'Hissedilen {t}°. Nefes alan kumaş hareket ederken bunaltmaz'],
        ['bold', 'Çizgili veya desenli uzun kollu üst', 'Hissedilen {t}°. Desen kombini canlandırır'],
      ],
      ustune: [
        ['casual', 'İnce sweatshirt', 'Serinlerse giyersin, ısınırsan çıkarırsın'],
        ['elegant', 'İnce örgü hırka', 'İnce hırka katmanlamaya çok yakışır'],
        ['sporty', 'Fermuarlı ince polar', 'Hafif polar hareket ederken rahat'],
      ],
      dis: [
        ['casual', 'Kot ceket', 'Kot ceket bu havanın klasiği'],
        ['elegant', 'Trençkot', 'Trençkot serin günlerde hem şık hem pratik'],
        ['sporty', 'İnce rüzgarlık', 'Hafif rüzgarlık çantaya da sığar'],
        ['bold', 'Renkli bomber ceket', 'Bomber ceket kombine karakter katar'],
      ],
      alt: [
        ['casual', 'Kot pantolon', 'Kot bu havada en rahat seçim'],
        ['elegant', 'Chino pantolon', 'Chino hem rahat hem derli toplu'],
        ['sporty', 'Jogger eşofman altı', 'Rahat ve hareketli bir gün için'],
        ['elegant', 'İnce tayt üstüne midi etek', 'İnce tayt serin havada yeterli', 'kadin'],
      ],
      ayak: [
        ['casual', 'Beyaz spor ayakkabı', 'Beyaz spor ayakkabı her şeye uyar'],
        ['elegant', 'Loafer veya deri bot', 'Kombini toparlayan klasik bir seçim'],
        ['sporty', 'Koşu ayakkabısı', 'Gün boyu yürüyeceksen en rahatı'],
      ],
    },
    ilik: {
      ust: [
        ['casual', 'Pamuklu tişört', 'Hissedilen {t}°. Tek kat yeterli'],
        ['elegant', 'Keten gömlek', 'Hissedilen {t}°. Keten hem şık durur hem ferah tutar'],
        ['sporty', 'Nefes alan spor tişört', 'Hissedilen {t}°. Nefes alan kumaş rahat ettirir'],
        ['bold', 'Renkli ya da baskılı tişört', 'Hissedilen {t}°. Güzel havaya renkli bir tişört'],
        ['elegant', 'Hafif bluz', 'Hissedilen {t}°. Hafif bir bluz yeterli', 'kadin'],
        ['casual', 'Çizgili tişört', 'Hissedilen {t}°. Çizgili tişört ılık günün kolay klasiği'],
        ['casual', 'İnce uzun kollu tişört', 'Hissedilen {t}°. Sabah serinliğine ince bir uzun kol yeter'],
        ['elegant', 'Oxford gömlek, kollar katlı', 'Hissedilen {t}°. Kolları katlayınca hem derli toplu hem rahat'],
        ['sporty', 'Spor polo tişört', 'Hissedilen {t}°. Polo yaka spor bir kombine de yakışır'],
        ['bold', 'Grafik baskılı tişört', 'Hissedilen {t}°. Baskılı bir tişört kombine karakter katar'],
        ['elegant', 'Fırfırlı bluz', 'Hissedilen {t}°. Fırfır detayı sade bir alta hareket katar', 'kadin'],
        ['bold', 'Renkli örgü crop üst', 'Hissedilen {t}°. Yüksek bel bir altla çok iyi gider', 'kadin'],
        ['bold', 'Çizgili polo tişört', 'Hissedilen {t}°. Çizgiler sade bir altı canlandırır', 'erkek'],
        ['casual', 'Henley tişört', 'Hissedilen {t}°. Düğmeli yaka sade bir tişörte fark katar', 'erkek'],
      ],
      ustune: [
        ['elegant', 'İnce hırka (yanında bulunsun)', 'Akşamüstü serinlerse omzuna alırsın'],
        ['sporty', 'İnce sweatshirt (yanında bulunsun)', 'Akşamüstü serinlerse giyersin'],
        ['casual', 'İnce kot gömlek (yanında bulunsun)', 'Açık bırakıp ceket gibi giyersin, akşam serinliğine yeter'],
        ['bold', 'Renkli ince hırka (yanında bulunsun)', 'Akşam serinlerse omzuna alırsın, kombine de renk katar'],
      ],
      alt: [
        ['casual', 'Açık renk kot', 'Açık renk kot ılık havaya çok yakışır'],
        ['elegant', 'Keten pantolon', 'Keten pantolon hafif ve şık'],
        ['sporty', 'İnce jogger', 'Rahat bir gün için'],
        ['elegant', 'Midi elbise', 'Ilık havada tek parça elbise en rahatı', 'kadin'],
        ['casual', 'Düz kesim chino', 'Chino ılık günde hem rahat hem derli toplu'],
        ['elegant', 'Krem rengi kumaş pantolon', 'Açık renk pantolon ılık havada ferah ve şık durur'],
        ['sporty', 'Bermuda şort', 'Diz hizası şort ılık günde tam kıvamında'],
        ['bold', 'Renkli chino', 'Renkli bir pantolon sade bir üstle güzel durur'],
        ['elegant', 'Pileli midi etek', 'Pileler yürürken güzel hareket eder', 'kadin'],
        ['casual', 'Geniş paça kot', 'Rahat ve modern bir kesim', 'kadin'],
        ['elegant', 'Gömlek elbise', 'Kemerle beli belli olur, ılık havada çok şık', 'kadin'],
        ['bold', 'Keten tulum', 'Tek parça, düşünmeden giyilir', 'kadin'],
        ['casual', 'Kargo pantolon', 'Rahat, cepleri de işe yarar', 'erkek'],
        ['bold', 'Haki chino', 'Haki her renk üstle uyuşur', 'erkek'],
      ],
      ayak: [
        ['casual', 'Kanvas spor ayakkabı', 'Hafif ve nefes alır'],
        ['elegant', 'Makosen', 'Loafer ılık havada şık ve rahat'],
        ['sporty', 'Hafif koşu ayakkabısı', 'Gün boyu rahat'],
        ['casual', 'Beyaz deri spor ayakkabı', 'Her kombine uyar, ılık günün kurtarıcısı'],
        ['bold', 'Renkli kanvas ayakkabı', 'Sade bir kombine küçük bir renk dokunuşu'],
        ['elegant', 'Chelsea bot', 'Ilık havada da şık, pantolonla çok iyi gider'],
        ['elegant', 'Kısa topuklu ayakkabı', 'Gün boyu rahat ama şık', 'kadin'],
        ['bold', 'Renkli babet', 'Sade bir kombine renk katar', 'kadin'],
        ['bold', 'Retro koşu ayakkabısı', 'Kombine sportif bir hava katar', 'erkek'],
      ],
    },
    sicak: {
      ust: [
        ['casual', 'İnce pamuklu tişört', 'Hissedilen {t}°. İnce kumaş bunaltmaz'],
        ['elegant', 'Kısa kollu keten gömlek', 'Hissedilen {t}°. Keten sıcağı en iyi taşıyan kumaş'],
        ['sporty', 'Kolsuz spor atlet', 'Hissedilen {t}°. Kolsuz üst ferah tutar'],
        ['bold', 'Renkli desenli gömlek', 'Hissedilen {t}°. Güneşli havaya renkli bir gömlek yakışır'],
        ['elegant', 'İnce askılı üst', 'Hissedilen {t}°. Hafif ve ferah', 'kadin'],
        ['casual', 'Bol kesim pamuklu tişört', 'Hissedilen {t}°. Bol kesim tene yapışmaz, hava alır'],
        ['elegant', 'Örgü polo tişört', 'Hissedilen {t}°. İnce örgü polo sıcakta bile şık durur'],
        ['sporty', 'Ter atan teknik tişört', 'Hissedilen {t}°. Teri dışarı atar, çabuk kurur'],
        ['bold', 'Hawaii desenli gömlek', 'Hissedilen {t}°. Sıcak bir güne tatil havası katar'],
        ['bold', 'Canlı renk tişört', 'Hissedilen {t}°. Güneşli havaya canlı bir renk yakışır'],
        ['casual', 'Kolsuz örgü bluz', 'Hissedilen {t}°. İnce örgü sıcakta bile ferah', 'kadin'],
        ['bold', 'Çiçek desenli bluz', 'Hissedilen {t}°. Yaz günü için neşeli bir seçim', 'kadin'],
        ['sporty', 'Spor crop üst', 'Hissedilen {t}°. Hafif ve rahat', 'kadin'],
        ['elegant', 'Küba yaka gömlek', 'Hissedilen {t}°. Açık yaka sıcakta rahat ve havalı', 'erkek'],
        ['casual', 'Cepli pamuklu tişört', 'Hissedilen {t}°. Sade ama karakterli', 'erkek'],
      ],
      alt: [
        ['casual', 'Kot şort', 'Kot şort sıcakta rahat'],
        ['elegant', 'Keten pantolon', 'Geniş paça keten pantolon şort kadar serin tutar'],
        ['sporty', 'Spor şort', 'Hafif ve hareketli'],
        ['elegant', 'Hafif yazlık elbise', 'Yazlık elbise sıcakta en rahatı', 'kadin'],
        ['casual', 'Bej bermuda şort', 'Diz hizası şort hem rahat hem derli toplu'],
        ['elegant', 'Keten karışımlı chino', 'Keten karışımı pantolon sıcakta bile ferah'],
        ['sporty', 'Naylon şort', 'Hafif kumaş, çabuk kurur'],
        ['bold', 'Desenli şort', 'Düz bir üstle desenli şort çok iyi gider'],
        ['elegant', 'Keten tulum', 'Tek parça keten, sıcakta hem şık hem serin', 'kadin'],
        ['casual', 'Kot mini etek', 'Sıcak bir gün için rahat ve genç', 'kadin'],
        ['bold', 'Çiçek desenli midi elbise', 'Uçuşan kumaş hava alır, desen neşe katar', 'kadin'],
        ['casual', 'Bol keten pantolon', 'Bol kesim keten şort kadar serin', 'kadin'],
        ['casual', 'Kargo şort', 'Rahat ve kullanışlı', 'erkek'],
      ],
      ayak: [
        ['casual', 'Kanvas ayakkabı veya sandalet', 'Ayakların nefes alsın'],
        ['elegant', 'Deri sandalet', 'Deri sandalet şık ve ferah'],
        ['sporty', 'Fileli spor ayakkabı', 'File kumaş ayakları ferah tutar'],
        ['casual', 'Beyaz kanvas ayakkabı', 'Hafif ve her şeye uyar'],
        ['casual', 'Deri terlik', 'Rahat bir günde ayakların nefes alsın'],
        ['elegant', 'Espadril', 'Yazın en şık rahat ayakkabılardan'],
        ['bold', 'Renkli espadril', 'Yaz kombinine renk katar'],
        ['elegant', 'Topuklu sandalet', 'Akşam yemeğine de yakışır', 'kadin'],
        ['elegant', 'Babet', 'Zarif ve rahat', 'kadin'],
        ['elegant', 'Süet espadril', 'Yazın şık ama rahat', 'erkek'],
      ],
    },
    cok_sicak: {
      ust: [
        ['casual', 'Beyaz ince tişört', 'Hissedilen {t}°. Açık renk güneş ışığını geri yansıtır'],
        ['elegant', 'Açık renk keten gömlek, kollar sıvalı', 'Hissedilen {t}°. Açık renk keten en serin ikili'],
        ['sporty', 'Kolsuz, ter atan atlet', 'Hissedilen {t}°. Az kumaş, bol hava'],
        ['casual', 'Bol kesim keten tişört', 'Hissedilen {t}°. Keten ve bol kesim, sıcakta en serin ikili'],
        ['elegant', 'Açık renk kısa kollu keten gömlek', 'Hissedilen {t}°. Açık renk keten hem şık hem serin'],
        ['sporty', 'Ter atan kolsuz tişört', 'Hissedilen {t}°. Kolsuz ve çabuk kurur'],
        ['bold', 'Pastel renk tişört', 'Hissedilen {t}°. Pastel renkler güneşte hem ferah hem dikkat çekici'],
        ['bold', 'Desenli keten gömlek', 'Hissedilen {t}°. Keten serin tutar, desen kombini taşır'],
        ['bold', 'Renkli askılı bluz', 'Hissedilen {t}°. Az kumaş, bol renk', 'kadin'],
        ['casual', 'Keten crop bluz', 'Hissedilen {t}°. Keten crop hem serin hem şık', 'kadin'],
      ],
      alt: [
        ['casual', 'Keten ya da pamuklu şort', 'Bacakların nefes alsın'],
        ['elegant', 'Geniş paça keten pantolon', 'Bol kesim sıcakta şort kadar ferah'],
        ['sporty', 'Hafif koşu şortu', 'Hafif ve çabuk kurur'],
        ['elegant', 'Bol keten elbise', 'Bol kesim elbise hava alır', 'kadin'],
        ['casual', 'Bol kesim pamuklu şort', 'Bol kesim hava alır, sıcakta rahat ettirir'],
        ['elegant', 'Keten bermuda', 'Keten bermuda sıcakta bile derli toplu durur'],
        ['sporty', 'Fileli astarlı spor şort', 'Astarı ter tutmaz, hareket etmesi rahat'],
        ['bold', 'Renkli keten şort', 'Sıcak bir güne renkli bir şort çok yakışır'],
        ['elegant', 'Keten tulum', 'Tek parça keten, sıcakta hem şık hem serin', 'kadin'],
        ['casual', 'Pamuklu mini elbise', 'Hafif ve bol, sıcakta en rahatı', 'kadin'],
        ['bold', 'Desenli keten şort', 'Keten serin tutar, desen eğlence katar', 'kadin'],
        ['sporty', 'Bisiklet taytı', 'Hareketli bir gün için rahat', 'kadin'],
        ['casual', 'Kargo şort', 'Rahat ve kullanışlı', 'erkek'],
      ],
      ayak: [
        ['casual', 'Sandalet', 'Sıcakta sandalet en rahatı'],
        ['elegant', 'Deri sandalet ya da espadril', 'Espadril sıcak havalarda en rahat seçeneklerden'],
        ['sporty', 'Spor sandalet', 'Hem rahat hem sağlam'],
        ['casual', 'Terlik', 'Sıcakta ayakların nefes alsın'],
        ['elegant', 'Deri terlik', 'Sade ve şık, sıcakta en rahatı'],
        ['bold', 'Renkli espadril', 'Yaz kombinine renk katar'],
        ['sporty', 'Fileli hafif spor ayakkabı', 'Kapalı ama nefes alır'],
        ['casual', 'Parmak arası terlik', 'Sıcakta ayakların nefes alsın', 'kadin'],
        ['elegant', 'Bantlı düz sandalet', 'Şık ve serin', 'kadin'],
        ['bold', 'Renkli terlik', 'Yaz kombinine neşe katar', 'kadin'],
      ],
    },
  },
  en: {
    dondurucu: {
      ust: [
        ['casual', 'Thermal base layer under a thick turtleneck', 'Feels like {t}°. A turtleneck keeps your neck warm too'],
        ['elegant', 'Thin thermal layer under a wool or cashmere sweater', 'Feels like {t}°. Wool warms well even when it is thin'],
        ['sporty', 'Thermal sports layer under a thick sweatshirt', 'Feels like {t}°. A wicking base layer keeps you warm on the move'],
        ['bold', 'Thermal layer under a bright chunky knit', 'Feels like {t}°. A colorful sweater lifts a grey day'],
      ],
      ustune: [
        ['elegant', 'Thin wool cardigan', 'A thin extra layer that won\'t bulk up under your coat'],
        ['sporty', 'Zip-up fleece', 'One more layer, unzip it when you warm up'],
      ],
      dis: [
        ['casual', 'Thick hooded parka', 'Blocks wind and cold, and the hood is ready when you need it'],
        ['elegant', 'Long wool coat', 'A long coat keeps you warm down to your knees'],
        ['sporty', 'Knee-length puffer', 'Light but very warm, and easy to move in'],
        ['bold', 'Bright puffer jacket', 'Warm, and it brightens up a cold day'],
      ],
      alt: [
        ['casual', 'Lined heavy jeans', 'Lined jeans are comfortable and warm'],
        ['elegant', 'Wool trousers with thin thermal leggings underneath', 'Thermal leggings stay hidden but add a lot of warmth'],
        ['sporty', 'Fleece-lined joggers', 'Fleece inside keeps your legs warm'],
        ['elegant', 'Long wool skirt over thick tights', 'Thick tights keep your legs warm', 'kadin'],
      ],
      ayak: [
        ['elegant', 'Lined leather boots', 'Lined leather boots look sharp and stay warm'],
        ['sporty', 'Waterproof, thick-soled trail boots', 'A thick sole keeps the cold of the ground away'],
      ],
    },
    soguk: {
      ust: [
        ['casual', 'Long-sleeve tee under a thick sweatshirt', 'Feels like {t}°. Two layers, take one off indoors'],
        ['elegant', 'Shirt under a thin wool sweater', 'Feels like {t}°. Let the shirt collar show over the sweater'],
        ['sporty', 'Long-sleeve sports top under a hoodie', 'Feels like {t}°. A hoodie is warm and easy'],
        ['bold', 'Patterned or bright chunky sweater', 'Feels like {t}°. Let a colorful sweater carry the look'],
      ],
      dis: [
        ['casual', 'Quilted jacket', 'Light but warm, works all day'],
        ['elegant', 'Short wool coat', 'A short coat looks sharp and keeps you warm'],
        ['sporty', 'Hooded puffer jacket', 'A light puffer handles the cold easily'],
        ['bold', 'Bright short jacket', 'Adds some color to a cold day'],
      ],
      alt: [
        ['casual', 'Dark jeans', 'Heavy jeans are warm enough today'],
        ['elegant', 'Wool trousers', 'Wool is smart and warm'],
        ['sporty', 'Heavy joggers', 'Comfortable and warm'],
        ['elegant', 'Below-the-knee wool skirt over thick tights', 'Thick tights block the cold', 'kadin'],
      ],
      ayak: [
        ['casual', 'Ankle boots', 'Warm and grippy'],
        ['elegant', 'Leather boots', 'Leather boots go with everything'],
        ['sporty', 'Thick-soled sneakers', 'A thick sole keeps the cold out'],
      ],
    },
    serin: {
      ust: [
        ['casual', 'Long-sleeve tee', 'Feels like {t}°. Long sleeves may be enough on their own'],
        ['elegant', 'Plain shirt', 'Feels like {t}°. A shirt on its own works in this weather'],
        ['sporty', 'Long-sleeve sports top', 'Feels like {t}°. Breathable fabric keeps you dry on the move'],
        ['bold', 'Striped or patterned long-sleeve', 'Feels like {t}°. A pattern livens up the outfit'],
      ],
      ustune: [
        ['casual', 'Light sweatshirt', 'Put it on if it cools off, take it off if you warm up'],
        ['elegant', 'Fine-knit cardigan', 'A thin cardigan is perfect for layering'],
        ['sporty', 'Light zip-up fleece', 'A light fleece is comfy on the move'],
      ],
      dis: [
        ['casual', 'Denim jacket', 'The classic for this weather'],
        ['elegant', 'Trench coat', 'Smart and practical on cool days'],
        ['sporty', 'Light windbreaker', 'Packs into a bag easily'],
        ['bold', 'Bright bomber jacket', 'A bomber adds character'],
      ],
      alt: [
        ['casual', 'Jeans', 'Jeans are the easy choice today'],
        ['elegant', 'Chinos', 'Comfortable and neat'],
        ['sporty', 'Joggers', 'For an easy, active day'],
        ['elegant', 'Midi skirt over thin tights', 'Thin tights are enough when it is cool', 'kadin'],
      ],
      ayak: [
        ['casual', 'White sneakers', 'White sneakers go with everything'],
        ['elegant', 'Loafers or leather boots', 'Leather shoes pull the outfit together'],
        ['sporty', 'Running shoes', 'Best if you\'ll be walking all day'],
      ],
    },
    ilik: {
      ust: [
        ['casual', 'Cotton tee', 'Feels like {t}°. One layer is enough'],
        ['elegant', 'Linen shirt', 'Feels like {t}°. Linen looks sharp and stays cool'],
        ['sporty', 'Breathable sports tee', 'Feels like {t}°. Wicking fabric keeps you comfortable'],
        ['bold', 'Bright or graphic tee', 'Feels like {t}°. Nice weather for a colorful tee'],
        ['elegant', 'Light blouse', 'Feels like {t}°. A light blouse is enough', 'kadin'],
        ['casual', 'Striped T-shirt', 'Feels like {t}°. A striped tee is the easy classic for a mild day'],
        ['casual', 'Thin long-sleeve T-shirt', 'Feels like {t}°. A thin long sleeve is enough for the cool morning'],
        ['elegant', 'Oxford shirt with the sleeves rolled up', 'Feels like {t}°. Rolled sleeves keep it neat but relaxed'],
        ['sporty', 'Sporty polo shirt', 'Feels like {t}°. A polo collar suits a sporty outfit too'],
        ['bold', 'Graphic print T-shirt', 'Feels like {t}°. A graphic tee gives the outfit some character'],
        ['elegant', 'Ruffled blouse', 'Feels like {t}°. Ruffles add movement to a simple bottom', 'kadin'],
        ['bold', 'Colorful crochet crop top', 'Feels like {t}°. Great with a high-waisted bottom', 'kadin'],
        ['bold', 'Striped polo shirt', 'Feels like {t}°. Stripes liven up plain trousers', 'erkek'],
        ['casual', 'Henley T-shirt', 'Feels like {t}°. The buttoned neck lifts a basic tee', 'erkek'],
      ],
      ustune: [
        ['elegant', 'Thin cardigan (keep it with you)', 'Throw it over your shoulders if it cools off'],
        ['sporty', 'Light sweatshirt (keep it with you)', 'Put it on if it cools off'],
        ['casual', 'Light denim shirt (bring it along)', "Wear it open like a jacket, it's enough for the cool evening"],
        ['bold', 'Colorful thin cardigan (bring it along)', 'Throw it over your shoulders if the evening cools, it adds color too'],
      ],
      alt: [
        ['casual', 'Light-wash jeans', 'Light jeans suit mild weather'],
        ['elegant', 'Linen trousers', 'Light and smart'],
        ['sporty', 'Light joggers', 'For an easy day'],
        ['elegant', 'Midi dress', 'A one-piece dress is easiest in mild weather', 'kadin'],
        ['casual', 'Straight-cut chinos', 'Chinos are comfy and neat on a mild day'],
        ['elegant', 'Cream tailored trousers', 'Light trousers look fresh and smart in mild weather'],
        ['sporty', 'Bermuda shorts', 'Knee-length shorts are just right for a mild day'],
        ['bold', 'Colorful chinos', 'Colorful trousers look great with a plain top'],
        ['elegant', 'Pleated midi skirt', 'The pleats move nicely as you walk', 'kadin'],
        ['casual', 'Wide-leg jeans', 'A relaxed, modern cut', 'kadin'],
        ['elegant', 'Shirt dress', 'Cinch it with a belt, very smart in mild weather', 'kadin'],
        ['bold', 'Linen jumpsuit', 'One piece, no thinking needed', 'kadin'],
        ['casual', 'Cargo trousers', 'Comfy, and the pockets come in handy', 'erkek'],
        ['bold', 'Khaki chinos', 'Khaki goes with any top', 'erkek'],
      ],
      ayak: [
        ['casual', 'Canvas sneakers', 'Light and breathable'],
        ['elegant', 'Loafers', 'Smart and comfortable in mild weather'],
        ['sporty', 'Light running shoes', 'Comfortable all day'],
        ['casual', 'White leather sneakers', 'Goes with everything, a mild-day lifesaver'],
        ['bold', 'Colorful canvas sneakers', 'A small pop of color for a simple outfit'],
        ['elegant', 'Chelsea boots', 'Smart in mild weather too, great with trousers'],
        ['elegant', 'Low-heeled pumps', 'Smart yet comfortable all day', 'kadin'],
        ['bold', 'Colorful ballet flats', 'Adds color to a simple outfit', 'kadin'],
        ['bold', 'Retro running sneakers', 'Gives the outfit a sporty edge', 'erkek'],
      ],
    },
    sicak: {
      ust: [
        ['casual', 'Thin cotton tee', 'Feels like {t}°. Thin fabric keeps you from sweating'],
        ['elegant', 'Short-sleeve linen shirt', 'Feels like {t}°. Linen handles heat best'],
        ['sporty', 'Sleeveless sports top', 'Feels like {t}°. Sleeveless keeps you cool'],
        ['bold', 'Bright printed shirt', 'Feels like {t}°. Summer weather deserves a colorful shirt'],
        ['elegant', 'Light strappy top', 'Feels like {t}°. Light and cool', 'kadin'],
        ['casual', 'Relaxed cotton T-shirt', "Feels like {t}°. A loose fit doesn't cling and lets air in"],
        ['elegant', 'Textured polo shirt', 'Feels like {t}°. A fine knit polo looks smart even in the heat'],
        ['sporty', 'Quick-dry technical T-shirt', 'Feels like {t}°. It wicks sweat and dries fast'],
        ['bold', 'Hawaiian print shirt', 'Feels like {t}°. Brings a holiday mood to a hot day'],
        ['bold', 'Bright colored T-shirt', 'Feels like {t}°. A bright color suits a sunny day'],
        ['casual', 'Sleeveless crochet blouse', 'Feels like {t}°. A fine knit stays airy even in the heat', 'kadin'],
        ['bold', 'Floral blouse', 'Feels like {t}°. A cheerful pick for a summer day', 'kadin'],
        ['sporty', 'Sporty crop top', 'Feels like {t}°. Light and comfortable', 'kadin'],
        ['elegant', 'Camp-collar shirt', 'Feels like {t}°. The open collar is relaxed and cool', 'erkek'],
        ['casual', 'Pocket T-shirt', 'Feels like {t}°. Simple but with character', 'erkek'],
      ],
      alt: [
        ['casual', 'Denim shorts', 'Comfortable in the heat'],
        ['elegant', 'Linen trousers', 'Loose linen is as cool as shorts'],
        ['sporty', 'Sports shorts', 'Light and easy to move in'],
        ['elegant', 'Light summer dress', 'The easiest thing to wear in the heat', 'kadin'],
        ['casual', 'Beige Bermuda shorts', 'Knee-length shorts are comfy and still neat'],
        ['elegant', 'Linen-blend chinos', 'Linen-blend trousers stay airy even in the heat'],
        ['sporty', 'Nylon shorts', 'Light fabric that dries fast'],
        ['bold', 'Patterned shorts', 'Patterned shorts look great with a plain top'],
        ['elegant', 'Linen jumpsuit', 'One piece of linen, smart and cool in the heat', 'kadin'],
        ['casual', 'Denim mini skirt', 'Easy and fresh for a hot day', 'kadin'],
        ['bold', 'Floral midi dress', 'The flowy fabric breathes and the print adds cheer', 'kadin'],
        ['casual', 'Loose linen trousers', 'Loose linen is as cool as shorts', 'kadin'],
        ['casual', 'Cargo shorts', 'Comfy and practical', 'erkek'],
      ],
      ayak: [
        ['casual', 'Canvas shoes or sandals', 'Let your feet breathe'],
        ['elegant', 'Leather sandals', 'Smart and cool'],
        ['sporty', 'Mesh sneakers', 'Mesh keeps your feet cool'],
        ['casual', 'White canvas sneakers', 'Light and goes with everything'],
        ['casual', 'Leather slides', 'Let your feet breathe on an easy day'],
        ['elegant', 'Espadrilles', 'One of the smartest easy shoes for summer'],
        ['bold', 'Colorful espadrilles', 'Adds color to a summer outfit'],
        ['elegant', 'Heeled sandals', 'Smart enough for dinner too', 'kadin'],
        ['elegant', 'Ballet flats', 'Elegant and comfortable', 'kadin'],
        ['elegant', 'Suede espadrilles', 'Smart yet easy in summer', 'erkek'],
      ],
    },
    cok_sicak: {
      ust: [
        ['casual', 'Thin white tee', 'Feels like {t}°. Light colors reflect the sun'],
        ['elegant', 'Light linen shirt, sleeves rolled', 'Feels like {t}°. Linen and light colors are the coolest pair'],
        ['sporty', 'Sleeveless wicking top', 'Feels like {t}°. Less fabric, more air'],
        ['casual', 'Loose linen T-shirt', 'Feels like {t}°. Linen and a loose fit are the coolest pair in the heat'],
        ['elegant', 'Light-colored short-sleeve linen shirt', 'Feels like {t}°. Light linen looks smart and stays cool'],
        ['sporty', 'Quick-dry sleeveless T-shirt', 'Feels like {t}°. Sleeveless and dries fast'],
        ['bold', 'Pastel T-shirt', 'Feels like {t}°. Pastels look fresh and stand out in the sun'],
        ['bold', 'Patterned linen shirt', 'Feels like {t}°. Linen keeps you cool and the print carries the outfit'],
        ['bold', 'Colorful strappy top', 'Feels like {t}°. Little fabric, lots of color', 'kadin'],
        ['casual', 'Linen crop top', 'Feels like {t}°. A linen crop top is cool and stylish', 'kadin'],
      ],
      alt: [
        ['casual', 'Linen or cotton shorts', 'Let your legs breathe'],
        ['elegant', 'Loose linen trousers', 'A loose cut is as cool as shorts'],
        ['sporty', 'Light running shorts', 'Light and quick-drying'],
        ['elegant', 'Loose linen dress', 'A loose dress lets air through', 'kadin'],
        ['casual', 'Loose cotton shorts', 'A loose fit lets air in and keeps you comfortable'],
        ['elegant', 'Linen Bermuda shorts', 'Linen Bermudas look neat even in the heat'],
        ['sporty', 'Mesh-lined sports shorts', "The lining doesn't hold sweat, easy to move in"],
        ['bold', 'Colorful linen shorts', 'Colorful shorts suit a hot day'],
        ['elegant', 'Linen jumpsuit', 'One piece of linen, smart and cool in the heat', 'kadin'],
        ['casual', 'Cotton mini dress', 'Light and loose, the easiest in the heat', 'kadin'],
        ['bold', 'Patterned linen shorts', 'Linen keeps you cool, the print adds fun', 'kadin'],
        ['sporty', 'Bike shorts', 'Comfy for an active day', 'kadin'],
        ['casual', 'Cargo shorts', 'Comfy and practical', 'erkek'],
      ],
      ayak: [
        ['casual', 'Sandals', 'Sandals are best in this heat'],
        ['elegant', 'Leather sandals or espadrilles', 'Espadrilles are a summer classic'],
        ['sporty', 'Sport sandals', 'Comfortable and sturdy'],
        ['casual', 'Slides', 'Let your feet breathe in the heat'],
        ['elegant', 'Leather slides', 'Simple and smart, the easiest in the heat'],
        ['bold', 'Colorful espadrilles', 'Adds color to a summer outfit'],
        ['sporty', 'Light mesh sneakers', 'Closed but breathable'],
        ['casual', 'Flip-flops', 'Let your feet breathe in the heat', 'kadin'],
        ['elegant', 'Flat strappy sandals', 'Smart and cool', 'kadin'],
        ['bold', 'Colorful slides', 'Adds some fun to a summer outfit', 'kadin'],
      ],
    },
  },
};
const GENDERED = {
  tr: {
    kadin: {
      dondurucu: {
        ust: [
          ['casual', 'Termal içlik, üstüne uzun balıkçı yaka triko', 'Hissedilen {t}°. Uzun triko beli de örter, soğuk içeri sızmaz'],
          ['elegant', 'İnce termal içlik, üstüne kaşmir kazak', 'Hissedilen {t}°. Kaşmir ince ama çok sıcak tutar'],
          ['sporty', 'Termal üst, üstüne kalın kapüşonlu', 'Hissedilen {t}°. Nefes alan üst hareketi destekler, kapüşon ısıyı tutar'],
          ['bold', 'Termal içlik, üstüne renkli desenli triko', 'Hissedilen {t}°. Soğuk günde renkli bir triko iyi gelir'],
        ],
        dis: [
          ['casual', 'Uzun, kapüşonlu kaz tüyü mont', 'Dizlere kadar örter, kapüşonu rüzgarı keser'],
          ['elegant', 'Belden oturan uzun yün kaban', 'Uzun kaban hem şık hem sıcak'],
          ['sporty', 'Uzun şişme mont', 'Hafif ama çok sıcak'],
        ],
        alt: [
          ['casual', 'Polar tayt üstüne kalın örgü elbise', 'Polar tayt soğuğu keser'],
          ['elegant', 'Yün pantolon, altına termal tayt', 'Termal tayt görünmez ama çok ısıtır'],
          ['sporty', 'Polar astarlı tayt, üstüne uzun sweatshirt', 'Rahat ve sıcak, hareket etmesi kolay'],
        ],
        ayak: [
          ['casual', 'İçi kürklü su geçirmez bot', 'Kürk iç astar ayaklarını sıcak tutar'],
          ['elegant', 'Diz altı astarlı deri çizme', 'Uzun çizme bacaklarını da korur'],
          ['sporty', 'Kalın tabanlı kar botu', 'Kalın taban karda kaymaz ve soğuğu keser'],
        ],
      },
      soguk: {
        ust: [
          ['casual', 'Boğazlı triko', 'Hissedilen {t}°. Boğazlı yaka boynunu sıcak tutar'],
          ['elegant', 'Gömlek yakalı ince kazak', 'Hissedilen {t}°. Yaka kazağın üstünden şık durur'],
          ['sporty', 'Kapüşonlu sweatshirt', 'Hissedilen {t}°. Rahat ve sıcak'],
          ['bold', 'Renkli örgü kazak', 'Hissedilen {t}°. Kombini renkli kazak taşısın'],
        ],
        dis: [
          ['casual', 'Kısa kapitone mont', 'Hafif ama sıcak'],
          ['elegant', 'Kaşe kaban', 'Kaşe kaban soğuk günlerin klasiği'],
          ['sporty', 'Kapüşonlu şişme ceket', 'Soğuğu rahatça keser'],
        ],
        alt: [
          ['casual', 'Kalın tayt, üstüne triko elbise', 'Triko elbise ve kalın tayt sıcak tutar'],
          ['elegant', 'Yüksek bel kumaş pantolon', 'Yüksek bel hem şık hem sıcak'],
          ['sporty', 'Kalın tayt', 'Rahat ve hareketli bir gün için'],
        ],
        ayak: [
          ['casual', 'Bilekli bot', 'Sıcak tutar ve kaymaz'],
          ['elegant', 'Alçak topuklu deri bot', 'Deri bot her kombine yakışır'],
          ['sporty', 'Kalın tabanlı spor ayakkabı', 'Kalın taban soğuğu keser'],
        ],
      },
      serin: {
        ust: [
          ['casual', 'Çizgili uzun kollu tişört', 'Hissedilen {t}°. Uzun kol tek başına yetebilir'],
          ['elegant', 'Saten gömlek', 'Hissedilen {t}°. Saten gömlek serin havada şık durur'],
          ['sporty', 'Kısa sweatshirt', 'Hissedilen {t}°. Rahat ve sıcak tutar'],
        ],
        dis: [
          ['casual', 'Kot ceket', 'Serin günlerin klasiği'],
          ['elegant', 'Klasik trençkot', 'Trençkot serin havada en şık seçim'],
          ['sporty', 'İnce bomber ceket', 'Hafif ve rahat'],
        ],
        ustune: [
          ['casual', 'İnce hırka', 'Serinlerse giyersin'],
          ['elegant', 'Uzun örgü hırka', 'Uzun hırka zarif durur'],
        ],
        alt: [
          ['casual', 'Yüksek bel kot', 'Rahat ve her şeye uyar'],
          ['elegant', 'Midi etek, altına ince tayt', 'İnce tayt serin havada yeterli'],
          ['sporty', 'Tayt', 'Hareketli bir gün için'],
        ],
        ayak: [
          ['casual', 'Beyaz spor ayakkabı', 'Her kombine uyar'],
          ['elegant', 'Babet veya loafer', 'Babet kombini zarif kılar'],
          ['sporty', 'Koşu ayakkabısı', 'Gün boyu rahat'],
        ],
      },
      ilik: {
        ust: [
          ['casual', 'Bisiklet yaka tişört', 'Hissedilen {t}°. Tek kat yeterli'],
          ['elegant', 'Hafif bluz', 'Hissedilen {t}°. Hafif bluz ılık havaya çok yakışır'],
          ['sporty', 'Hafif spor tişört', 'Hissedilen {t}°. Nefes alır'],
        ],
        alt: [
          ['casual', 'Kot etek', 'Ilık havada rahat'],
          ['elegant', 'Midi elbise', 'Tek parça elbise en rahatı'],
          ['sporty', 'Bisiklet taytı veya jogger', 'Rahat ve hareketli'],
        ],
        ayak: [
          ['casual', 'Kanvas ayakkabı', 'Hafif ve rahat'],
          ['elegant', 'Babet', 'Zarif ve rahat'],
          ['sporty', 'Hafif spor ayakkabı', 'Gün boyu rahat'],
        ],
      },
      sicak: {
        ust: [
          ['casual', 'Askılı bluz veya crop üst', 'Hissedilen {t}°. Hafif ve ferah'],
          ['elegant', 'İpek askılı bluz', 'Hissedilen {t}°. İpek tene serin gelir'],
          ['sporty', 'Spor atlet', 'Hissedilen {t}°. Kolsuz ferah tutar'],
        ],
        alt: [
          ['casual', 'Kot şort', 'Sıcakta rahat'],
          ['elegant', 'Uçuşan midi etek', 'Uçuşan kumaş hava alır'],
          ['sporty', 'Spor şort', 'Hafif ve hareketli'],
          ['bold', 'Renkli yazlık elbise', 'Güneşli havaya renkli bir elbise'],
        ],
        ayak: [
          ['casual', 'Sandalet', 'Ayakların nefes alsın'],
          ['elegant', 'Bantlı sandalet', 'Şık ve ferah'],
          ['sporty', 'Fileli spor ayakkabı', 'Ayakları ferah tutar'],
        ],
      },
      cok_sicak: {
        ust: [
          ['casual', 'İnce askılı üst', 'Hissedilen {t}°. Az kumaş, bol hava'],
          ['elegant', 'Bol kesim keten bluz', 'Hissedilen {t}°. Keten en ferah kumaş'],
          ['sporty', 'Ter atan spor atlet', 'Hissedilen {t}°. Çabuk kurur'],
        ],
        alt: [
          ['casual', 'Keten şort', 'Bacakların nefes alsın'],
          ['elegant', 'Bol keten elbise', 'Bol kesim hava alır'],
          ['sporty', 'Hafif koşu şortu', 'Hafif ve çabuk kurur'],
        ],
        ayak: [
          ['casual', 'Terlik veya sandalet', 'Sıcakta en rahatı'],
          ['elegant', 'Espadril', 'Sıcak günler için şık bir seçenek'],
          ['sporty', 'Spor sandalet', 'Rahat ve sağlam'],
        ],
      },
    },
    erkek: {
      dondurucu: {
        ust: [
          ['casual', 'Termal içlik, üstüne kalın balıkçı yaka kazak', 'Hissedilen {t}°. Balıkçı yaka boynunu da korur'],
          ['elegant', 'Termal içlik, üstüne merinos yün kazak', 'Hissedilen {t}°. Merinos yün ince ama çok iyi ısıtır'],
          ['sporty', 'Termal spor içlik, üstüne polar sweatshirt', 'Hissedilen {t}°. Nefes alır, sıcak tutar'],
          ['bold', 'Termal içlik, üstüne renkli kalın kazak', 'Hissedilen {t}°. Gri havaya renkli bir kazak'],
        ],
        dis: [
          ['casual', 'Kapüşonlu kaz tüyü parka', 'Rüzgarı ve soğuğu keser'],
          ['elegant', 'Uzun yün kaban, yanında kaşmir atkı', 'Uzun kaban dizlere kadar sıcak tutar'],
          ['sporty', 'Teknik kayak montu', 'Rüzgar kesen ve suya dayanıklı, çok sıcak'],
        ],
        alt: [
          ['casual', 'Kalın astarlı kot, altına termal tayt', 'Termal tayt kotun altında belli olmaz ama çok ısıtır'],
          ['elegant', 'Kalın yün pantolon, altına termal tayt', 'Yün ve termal birlikte soğuğu keser'],
          ['sporty', 'Polarlı outdoor pantolon', 'Rüzgar kesen kumaş, içi polar'],
        ],
        ayak: [
          ['casual', 'Su geçirmez kalın tabanlı bot', 'Yerden gelen soğuğu keser'],
          ['elegant', 'İçi astarlı deri bot', 'Şık ve sıcak'],
          ['sporty', 'Kar ve doğa botu', 'Karda kaymaz, ayakları kuru tutar'],
        ],
      },
      soguk: {
        ust: [
          ['casual', 'Kalın sweatshirt', 'Hissedilen {t}°. Kalın sweatshirt tek başına iyi ısıtır'],
          ['elegant', 'Oxford gömlek, üstüne V yaka kazak', 'Hissedilen {t}°. Gömlek yakası kazağın üstünden şık durur'],
          ['sporty', 'Kapüşonlu sweatshirt', 'Hissedilen {t}°. Rahat ve sıcak'],
          ['bold', 'Renkli veya desenli kalın kazak', 'Hissedilen {t}°. Desen kombine karakter katar'],
        ],
        dis: [
          ['casual', 'Kapitone ceket', 'Hafif ama sıcak'],
          ['elegant', 'Kısa yün kaban', 'Kısa kaban hem şık hem sıcak'],
          ['sporty', 'Şişme ceket', 'Soğuğu rahatça keser'],
        ],
        alt: [
          ['casual', 'Koyu renk kot', 'Kalın kot bu hava için yeterli'],
          ['elegant', 'Yün pantolon', 'Şık ve sıcak'],
          ['sporty', 'Kalın eşofman altı', 'Rahat ve sıcak'],
        ],
        ayak: [
          ['casual', 'Bağcıklı bot', 'Sıcak tutar ve kaymaz'],
          ['elegant', 'Chelsea bot', 'Her kombine yakışır'],
          ['sporty', 'Kalın tabanlı spor ayakkabı', 'Kalın taban soğuğu keser'],
        ],
      },
      serin: {
        ust: [
          ['casual', 'Düğmeli yakalı uzun kollu tişört', 'Hissedilen {t}°. Uzun kol tek başına yetebilir'],
          ['elegant', 'Oxford gömlek', 'Hissedilen {t}°. Oxford gömlek her yere uyar'],
          ['sporty', 'Uzun kollu spor tişört', 'Hissedilen {t}°. Nefes alır'],
        ],
        dis: [
          ['casual', 'Kot ceket', 'Serin günlerin klasiği'],
          ['elegant', 'Hafif blazer', 'Blazer kombini toparlar'],
          ['sporty', 'Bomber ceket', 'Hafif ve rahat'],
        ],
        ustune: [
          ['casual', 'Fermuarlı ince sweatshirt', 'Serinlerse giyersin'],
          ['elegant', 'İnce triko hırka', 'Katmanlamaya çok yakışır'],
        ],
        alt: [
          ['casual', 'Kot pantolon', 'Rahat ve her şeye uyar'],
          ['elegant', 'Chino pantolon', 'Derli toplu ve rahat'],
          ['sporty', 'Jogger', 'Hareketli bir gün için'],
        ],
        ayak: [
          ['casual', 'Süet spor ayakkabı', 'Rahat ve şık'],
          ['elegant', 'Deri loafer', 'Kombini toparlar'],
          ['sporty', 'Koşu ayakkabısı', 'Gün boyu rahat'],
        ],
      },
      ilik: {
        ust: [
          ['casual', 'Pamuklu tişört', 'Hissedilen {t}°. Tek kat yeterli'],
          ['elegant', 'Polo yaka tişört', 'Hissedilen {t}°. Polo hem rahat hem derli toplu'],
          ['sporty', 'Nefes alan spor tişört', 'Hissedilen {t}°. Nefes alır'],
        ],
        alt: [
          ['casual', 'Açık renk kot', 'Ilık havaya yakışır'],
          ['elegant', 'Chino pantolon', 'Hafif ve şık'],
          ['sporty', 'İnce jogger', 'Rahat bir gün için'],
        ],
        ayak: [
          ['casual', 'Kanvas ayakkabı', 'Hafif ve rahat'],
          ['elegant', 'Süet loafer', 'Ilık havada şık'],
          ['sporty', 'Hafif koşu ayakkabısı', 'Gün boyu rahat'],
        ],
      },
      sicak: {
        ust: [
          ['casual', 'Pamuklu tişört', 'Hissedilen {t}°. İnce kumaş bunaltmaz'],
          ['elegant', 'Kısa kollu keten gömlek', 'Hissedilen {t}°. Keten sıcağı iyi taşır'],
          ['sporty', 'Kolsuz atlet', 'Hissedilen {t}°. Ferah tutar'],
          ['bold', 'Renkli desenli gömlek', 'Hissedilen {t}°. Güneşli havaya renkli bir gömlek yakışır'],
        ],
        alt: [
          ['casual', 'Kot şort', 'Sıcakta rahat'],
          ['elegant', 'Keten pantolon', 'Bol keten şort kadar ferah'],
          ['sporty', 'Spor şort', 'Hafif ve hareketli'],
        ],
        ayak: [
          ['casual', 'Kanvas ayakkabı', 'Hafif ve nefes alır'],
          ['elegant', 'Deri sandalet ya da espadril', 'Şık ve ferah'],
          ['sporty', 'Fileli spor ayakkabı', 'Ayakları ferah tutar'],
        ],
      },
      cok_sicak: {
        ust: [
          ['casual', 'Beyaz ince tişört', 'Hissedilen {t}°. Açık renk güneş ışığını yansıtır'],
          ['elegant', 'Keten gömlek, kollar sıvalı', 'Hissedilen {t}°. Keten en ferah kumaş'],
          ['sporty', 'Kolsuz atlet', 'Hissedilen {t}°. Az kumaş, bol hava'],
        ],
        alt: [
          ['casual', 'Keten şort', 'Bacakların nefes alsın'],
          ['elegant', 'Geniş paça keten pantolon', 'Bol kesim hava alır'],
          ['sporty', 'Koşu şortu', 'Hafif ve çabuk kurur'],
        ],
        ayak: [
          ['casual', 'Sandalet', 'Sıcakta en rahatı'],
          ['elegant', 'Espadril', 'Sıcak günler için şık bir seçim'],
          ['sporty', 'Spor sandalet', 'Rahat ve sağlam'],
        ],
      },
    },
  },
  en: {
    kadin: {
      dondurucu: {
        ust: [
          ['casual', 'Thermal layer under a long turtleneck knit', 'Feels like {t}°. A long knit covers your waist so no cold gets in'],
          ['elegant', 'Thin thermal layer under a cashmere sweater', 'Feels like {t}°. Cashmere is thin but very warm'],
          ['sporty', 'Thermal top under a thick hoodie', 'Feels like {t}°. The thermal wicks, the hoodie keeps the heat'],
          ['bold', 'Thermal layer under a colorful patterned knit', 'Feels like {t}°. A bright knit helps on a cold day'],
        ],
        dis: [
          ['casual', 'Long hooded down coat', 'Covers you to the knees, the hood blocks the wind'],
          ['elegant', 'Long belted wool coat', 'Smart and warm'],
          ['sporty', 'Long puffer', 'Light but very warm'],
        ],
        alt: [
          ['casual', 'Fleece-lined leggings under a thick knit dress', 'Fleece-lined leggings block the cold completely'],
          ['elegant', 'Wool trousers with thermal leggings underneath', 'The thermal layer stays hidden but adds warmth'],
          ['sporty', 'Fleece-lined leggings with a long sweatshirt', 'Comfortable, warm and easy to move in'],
        ],
        ayak: [
          ['casual', 'Fur-lined waterproof boots', 'The lining keeps your feet warm'],
          ['elegant', 'Below-the-knee lined leather boots', 'Tall boots protect your legs too'],
          ['sporty', 'Thick-soled snow boots', 'Grippy in snow and keep the cold out'],
        ],
      },
      soguk: {
        ust: [
          ['casual', 'Turtleneck knit', 'Feels like {t}°. A turtleneck keeps your neck warm'],
          ['elegant', 'Thin sweater with a shirt collar', 'Feels like {t}°. The collar looks sharp over the sweater'],
          ['sporty', 'Hoodie', 'Feels like {t}°. Easy and warm'],
          ['bold', 'Colorful knit sweater', 'Feels like {t}°. Let a colorful sweater lead'],
        ],
        dis: [
          ['casual', 'Short quilted jacket', 'Light but warm'],
          ['elegant', 'Wool-blend coat', 'The cold-weather classic'],
          ['sporty', 'Hooded puffer jacket', 'Handles the cold easily'],
        ],
        alt: [
          ['casual', 'Knit dress over thick tights', 'A knit dress and thick tights keep you warm'],
          ['elegant', 'High-waisted wool trousers', 'Smart and warm'],
          ['sporty', 'Thick leggings', 'For an active day'],
        ],
        ayak: [
          ['casual', 'Ankle boots', 'Warm and grippy'],
          ['elegant', 'Low-heeled leather boots', 'Leather boots suit any outfit'],
          ['sporty', 'Thick-soled sneakers', 'A thick sole keeps the cold out'],
        ],
      },
      serin: {
        ust: [
          ['casual', 'Striped long-sleeve tee', 'Feels like {t}°. Long sleeves may be enough'],
          ['elegant', 'Satin shirt', 'Feels like {t}°. Satin looks elegant on a cool day'],
          ['sporty', 'Cropped sweatshirt', 'Feels like {t}°. Comfortable and warm'],
        ],
        dis: [
          ['casual', 'Denim jacket', 'The classic for cool days'],
          ['elegant', 'Classic trench coat', 'The smartest choice in cool weather'],
          ['sporty', 'Light bomber jacket', 'Light and easy'],
        ],
        ustune: [
          ['casual', 'Thin cardigan', 'Put it on if it cools off'],
          ['elegant', 'Long knit cardigan', 'A long cardigan looks graceful'],
        ],
        alt: [
          ['casual', 'High-waisted jeans', 'Comfortable and goes with everything'],
          ['elegant', 'Midi skirt with thin tights', 'Thin tights are enough in cool weather'],
          ['sporty', 'Leggings', 'For an active day'],
        ],
        ayak: [
          ['casual', 'White sneakers', 'Go with everything'],
          ['elegant', 'Ballet flats or loafers', 'Flats make the outfit graceful'],
          ['sporty', 'Running shoes', 'Comfortable all day'],
        ],
      },
      ilik: {
        ust: [
          ['casual', 'Crew-neck tee', 'Feels like {t}°. One layer is enough'],
          ['elegant', 'Light blouse', 'Feels like {t}°. A light blouse suits mild weather'],
          ['sporty', 'Light sports tee', 'Feels like {t}°. Breathable'],
        ],
        alt: [
          ['casual', 'Denim skirt', 'Comfortable in mild weather'],
          ['elegant', 'Midi dress', 'A one-piece dress is easiest'],
          ['sporty', 'Bike shorts or joggers', 'Comfortable and active'],
        ],
        ayak: [
          ['casual', 'Canvas shoes', 'Light and comfortable'],
          ['elegant', 'Ballet flats', 'Graceful and comfortable'],
          ['sporty', 'Light sneakers', 'Comfortable all day'],
        ],
      },
      sicak: {
        ust: [
          ['casual', 'Strappy top or crop tee', 'Feels like {t}°. Light and cool'],
          ['elegant', 'Silk camisole', 'Feels like {t}°. Silk feels cool on the skin'],
          ['sporty', 'Sports tank', 'Feels like {t}°. Sleeveless keeps you cool'],
        ],
        alt: [
          ['casual', 'Denim shorts', 'Comfortable in the heat'],
          ['elegant', 'Flowy midi skirt', 'Flowy fabric lets air through'],
          ['sporty', 'Sports shorts', 'Light and active'],
          ['bold', 'Bright summer dress', 'A colorful dress for summer weather'],
        ],
        ayak: [
          ['casual', 'Sandals', 'Let your feet breathe'],
          ['elegant', 'Strappy sandals', 'Smart and cool'],
          ['sporty', 'Mesh sneakers', 'Keep your feet cool'],
        ],
      },
      cok_sicak: {
        ust: [
          ['casual', 'Thin strappy top', 'Feels like {t}°. Less fabric, more air'],
          ['elegant', 'Loose linen blouse', 'Feels like {t}°. Linen is the coolest fabric'],
          ['sporty', 'Wicking sports tank', 'Feels like {t}°. Dries quickly'],
        ],
        alt: [
          ['casual', 'Linen shorts', 'Let your legs breathe'],
          ['elegant', 'Loose linen dress', 'A loose cut lets air through'],
          ['sporty', 'Light running shorts', 'Light and quick-drying'],
        ],
        ayak: [
          ['casual', 'Flip-flops or sandals', 'Easiest in the heat'],
          ['elegant', 'Espadrilles', 'A summer classic'],
          ['sporty', 'Sport sandals', 'Comfortable and sturdy'],
        ],
      },
    },
    erkek: {
      dondurucu: {
        ust: [
          ['casual', 'Thermal layer under a thick turtleneck', 'Feels like {t}°. A turtleneck protects your neck too'],
          ['elegant', 'Thermal layer under a merino sweater', 'Feels like {t}°. Merino is thin but very warm'],
          ['sporty', 'Thermal sports layer under a fleece sweatshirt', 'Feels like {t}°. Wicks sweat, keeps you warm'],
          ['bold', 'Thermal layer under a bright chunky sweater', 'Feels like {t}°. A bright sweater on a grey day'],
        ],
        dis: [
          ['casual', 'Hooded down parka', 'Blocks wind and cold'],
          ['elegant', 'Long wool overcoat with a cashmere scarf', 'A long coat keeps you warm to the knees'],
          ['sporty', 'Technical ski jacket', 'Wind- and waterproof, very warm'],
        ],
        alt: [
          ['casual', 'Lined heavy jeans with thermal leggings underneath', 'Thermals stay hidden under jeans but add a lot of warmth'],
          ['elegant', 'Heavy wool trousers with thermal leggings underneath', 'Wool and thermals together beat the cold'],
          ['sporty', 'Fleece-lined outdoor trousers', 'Windproof shell, fleece inside'],
        ],
        ayak: [
          ['casual', 'Thick-soled waterproof boots', 'Keep the cold of the ground away'],
          ['elegant', 'Lined leather boots', 'Smart and warm'],
          ['sporty', 'Snow and hiking boots', 'Grippy in snow, keep your feet dry'],
        ],
      },
      soguk: {
        ust: [
          ['casual', 'Heavy sweatshirt', 'Feels like {t}°. A heavy sweatshirt warms well on its own'],
          ['elegant', 'Oxford shirt under a V-neck sweater', 'Feels like {t}°. Let the shirt collar show'],
          ['sporty', 'Hoodie', 'Feels like {t}°. Easy and warm'],
          ['bold', 'Patterned chunky sweater', 'Feels like {t}°. A pattern adds character'],
        ],
        dis: [
          ['casual', 'Quilted jacket', 'Light but warm'],
          ['elegant', 'Short wool coat', 'Smart and warm'],
          ['sporty', 'Puffer jacket', 'Handles the cold easily'],
        ],
        alt: [
          ['casual', 'Dark jeans', 'Heavy jeans are enough today'],
          ['elegant', 'Wool trousers', 'Smart and warm'],
          ['sporty', 'Heavy joggers', 'Comfortable and warm'],
        ],
        ayak: [
          ['casual', 'Lace-up boots', 'Warm and grippy'],
          ['elegant', 'Chelsea boots', 'Go with any outfit'],
          ['sporty', 'Thick-soled sneakers', 'A thick sole keeps the cold out'],
        ],
      },
      serin: {
        ust: [
          ['casual', 'Long-sleeve henley', 'Feels like {t}°. Long sleeves may be enough'],
          ['elegant', 'Oxford shirt', 'Feels like {t}°. An Oxford shirt works anywhere'],
          ['sporty', 'Long-sleeve sports top', 'Feels like {t}°. Breathable'],
        ],
        dis: [
          ['casual', 'Denim jacket', 'The classic for cool days'],
          ['elegant', 'Light blazer', 'A blazer pulls the outfit together'],
          ['sporty', 'Bomber jacket', 'Light and easy'],
        ],
        ustune: [
          ['casual', 'Light zip-up sweatshirt', 'Put it on if it cools off'],
          ['elegant', 'Fine-knit cardigan', 'Great for layering'],
        ],
        alt: [
          ['casual', 'Jeans', 'Comfortable and goes with everything'],
          ['elegant', 'Chinos', 'Neat and comfortable'],
          ['sporty', 'Joggers', 'For an active day'],
        ],
        ayak: [
          ['casual', 'Suede sneakers', 'Comfortable and smart'],
          ['elegant', 'Leather loafers', 'Pull the outfit together'],
          ['sporty', 'Running shoes', 'Comfortable all day'],
        ],
      },
      ilik: {
        ust: [
          ['casual', 'Cotton tee', 'Feels like {t}°. One layer is enough'],
          ['elegant', 'Polo shirt', 'Feels like {t}°. A polo is easy and neat'],
          ['sporty', 'Breathable sports tee', 'Feels like {t}°. Wicks sweat'],
        ],
        alt: [
          ['casual', 'Light-wash jeans', 'Suit mild weather'],
          ['elegant', 'Chinos', 'Light and smart'],
          ['sporty', 'Light joggers', 'For an easy day'],
        ],
        ayak: [
          ['casual', 'Canvas shoes', 'Light and comfortable'],
          ['elegant', 'Suede loafers', 'Smart in mild weather'],
          ['sporty', 'Light running shoes', 'Comfortable all day'],
        ],
      },
      sicak: {
        ust: [
          ['casual', 'Cotton tee', 'Feels like {t}°. Thin fabric keeps you from sweating'],
          ['elegant', 'Short-sleeve linen shirt', 'Feels like {t}°. Linen handles heat well'],
          ['sporty', 'Tank top', 'Feels like {t}°. Keeps you cool'],
          ['bold', 'Bright printed shirt', 'Feels like {t}°. Summer weather deserves a colorful shirt'],
        ],
        alt: [
          ['casual', 'Denim shorts', 'Comfortable in the heat'],
          ['elegant', 'Linen trousers', 'Loose linen is as cool as shorts'],
          ['sporty', 'Sports shorts', 'Light and active'],
        ],
        ayak: [
          ['casual', 'Canvas shoes', 'Light and breathable'],
          ['elegant', 'Leather sandals or espadrilles', 'Smart and cool'],
          ['sporty', 'Mesh sneakers', 'Keep your feet cool'],
        ],
      },
      cok_sicak: {
        ust: [
          ['casual', 'Thin white tee', 'Feels like {t}°. Light colors reflect the sun'],
          ['elegant', 'Linen shirt, sleeves rolled', 'Feels like {t}°. Linen is the coolest fabric'],
          ['sporty', 'Tank top', 'Feels like {t}°. Less fabric, more air'],
        ],
        alt: [
          ['casual', 'Linen shorts', 'Let your legs breathe'],
          ['elegant', 'Loose linen trousers', 'A loose cut lets air through'],
          ['sporty', 'Running shorts', 'Light and quick-drying'],
        ],
        ayak: [
          ['casual', 'Sandals', 'Easiest in the heat'],
          ['elegant', 'Espadrilles', 'A smart summer choice'],
          ['sporty', 'Sport sandals', 'Comfortable and sturdy'],
        ],
      },
    },
  },
};
const INTENSITY = {
  tr: {
    thermal_legs: ' Altına termal tayt giy.',
    wool_socks: ' Yün çorapla giy.',
    deep_coat: ['Uzun, kapüşonlu kaz tüyü parka', 'Bu soğukta en kalın montunu giy, kapüşonu da kapat'],
    l2_acc: ['Bere, boyunluk ve kalın eldiven', 'Bu soğukta açıkta kalan ten çabuk üşür, yüzünü ve ellerini koru'],
    l3_acc: ['Kar maskesi, kalın eldiven ve yün çorap', 'Dışarıda uzun kalma; açıkta kalan ten çabuk soğur'],
    l3_layers: ' Kat kat giyin; iki ince kat tek kalından daha iyi ısıtır.',
    gale: ' Rüzgar çok sert, yüzünü açıkta bırakma.',
    heat_acc: ['Güneş gözlüğü, şapka ve matara', 'Bu sıcakta uzun süre güneşte kalma, bol su iç'],
  },
  en: {
    thermal_legs: ' Wear thermal leggings underneath.',
    wool_socks: ' Wear them with wool socks.',
    deep_coat: ['Long hooded down parka', 'Wear your warmest coat in this cold, hood up'],
    l2_acc: ['Beanie, neck gaiter and thick gloves', 'Exposed skin gets cold fast in this, protect your face and hands'],
    l3_acc: ['Balaclava, thick gloves and wool socks', 'Don\'t stay out long; exposed skin can freeze within minutes'],
    l3_layers: ' Layer up, two thin layers warm better than one thick one.',
    gale: ' The wind is very strong, keep your face covered.',
    heat_acc: ['Sunglasses, a hat and a water bottle', 'Avoid long stretches in the sun and drink plenty of water'],
  },
};
const LAYER_SPLIT = {
  tr: {
    'İnce termal içlik, üzerine kalın örgü kazak': ['İnce termal içlik', 'Kalın örgü kazak'],
    'İnce termal içlik, üzerine kalın triko kazak': ['İnce termal içlik', 'Kalın triko kazak'],
    'Kalın kumaşlı düz tişört, üstüne kalın örgü kazak': ['Kalın kumaşlı düz tişört', 'Kalın örgü kazak'],
    'Kalın kumaşlı düz tişört, üstüne kalın triko kazak': ['Kalın kumaşlı düz tişört', 'Kalın triko kazak'],
    'Termal içlik, üstüne kalın balıkçı yaka kazak': ['Termal içlik', 'Kalın balıkçı kazak'],
    'İnce termal içlik, üstüne yün ya da kaşmir kazak': ['İnce termal içlik', 'Yün ya da kaşmir kazak'],
    'Termal spor içlik, üstüne kalın sweatshirt': ['Termal spor içlik', 'Kalın sweatshirt'],
    'Termal içlik, üstüne renkli kalın örgü kazak': ['Termal içlik', 'Renkli kalın örgü kazak'],
    'Uzun kollu tişört, üstüne kalın sweatshirt': ['Uzun kollu tişört', 'Kalın sweatshirt'],
    'Gömlek, üstüne ince yün kazak': ['Gömlek', 'İnce yün kazak'],
    'Uzun kollu spor tişört, üstüne kapüşonlu': ['Uzun kollu spor tişört', 'Kapüşonlu sweatshirt'],
    'Termal içlik, üstüne uzun balıkçı yaka triko': ['Termal içlik', 'Uzun balıkçı kazak'],
    'İnce termal içlik, üstüne kaşmir kazak': ['İnce termal içlik', 'Kaşmir kazak'],
    'Termal üst, üstüne kalın kapüşonlu': ['Termal üst', 'Kalın kapüşonlu sweatshirt'],
    'Termal içlik, üstüne renkli desenli triko': ['Termal içlik', 'Renkli desenli triko'],
    'Termal içlik, üstüne merinos yün kazak': ['Termal içlik', 'Merinos yün kazak'],
    'Termal spor içlik, üstüne polar sweatshirt': ['Termal spor içlik', 'Polar sweatshirt'],
    'Termal içlik, üstüne renkli kalın kazak': ['Termal içlik', 'Renkli kalın kazak'],
    'Oxford gömlek, üstüne V yaka kazak': ['Oxford gömlek', 'V yaka kazak'],
  },
  en: {
    'Thin thermal base layer, thick knit sweater on top': ['Thin thermal base layer', 'Thick knit sweater'],
    'Thick, plain t-shirt with a heavy knit sweater on top': ['Thick, plain t-shirt', 'Heavy knit sweater'],
    'Thermal base layer under a thick turtleneck': ['Thermal base layer', 'Thick turtleneck'],
    'Thin thermal layer under a wool or cashmere sweater': ['Thin thermal base layer', 'Wool or cashmere sweater'],
    'Thermal sports layer under a thick sweatshirt': ['Thermal sports layer', 'Thick sweatshirt'],
    'Thermal layer under a bright chunky knit': ['Thermal base layer', 'Bright chunky knit'],
    'Long-sleeve tee under a thick sweatshirt': ['Long-sleeve tee', 'Thick sweatshirt'],
    'Shirt under a thin wool sweater': ['Shirt', 'Thin wool sweater'],
    'Long-sleeve sports top under a hoodie': ['Long-sleeve sports top', 'Hoodie'],
    'Thermal layer under a long turtleneck knit': ['Thermal base layer', 'Long turtleneck knit'],
    'Thin thermal layer under a cashmere sweater': ['Thin thermal base layer', 'Cashmere sweater'],
    'Thermal top under a thick hoodie': ['Thermal base layer', 'Thick hoodie'],
    'Thermal layer under a colorful patterned knit': ['Thermal base layer', 'Colorful patterned knit'],
    'Thermal layer under a thick turtleneck': ['Thermal base layer', 'Thick turtleneck'],
    'Thermal layer under a merino sweater': ['Thermal base layer', 'Merino sweater'],
    'Thermal sports layer under a fleece sweatshirt': ['Thermal sports layer', 'Fleece sweatshirt'],
    'Thermal layer under a bright chunky sweater': ['Thermal base layer', 'Bright chunky sweater'],
    'Oxford shirt under a V-neck sweater': ['Oxford shirt', 'V-neck sweater'],
  },
};
const EXTRAS = {
  tr: {
    cold_acc: ['Bere, atkı ve eldiven', 'Isı en çok baştan, boyundan ve ellerden kaçar'],
    cold_rain_acc: ['Şemsiye, bere ve eldiven', 'Hem ıslanmaya hem soğuğa hazırlıklı ol'],
    sun_acc: ['Güneş gözlüğü ve şapka', 'Güneş tepede; gözünü ve başını koru'],
    cool_sun_acc: ['Güneş gözlüğü', 'Hava serin ama güneş açık, alçak güneş göz alabilir'],
    snow_shoe: ['Kaymaz tabanlı, su geçirmez bot', 'Kar ve buz kaygan olur, tırtıklı taban tercih et'],
    dress_cold_top: ['İnce termal içlik ve kalın tayt', 'Elbisenin altına, ısıyı içeride tutar'],
    tights_cold: ' Altına kalın tayt giy.',
    acc_rest_hat: ' Bereni ve eldivenini de unutma.',
    acc_rest_scarf: ' Atkını ve eldivenini de unutma.',
    acc_rest_all: ' Bere, atkı ve eldiveni de unutma.',
    tights_cool: ' Altına ince tayt iyi gider.',
    soft_mid: ['İnce polar ya da hırka (isteğe bağlı)', 'Montun zaten çok sıcak, üşürsen araya ince bir kat ekle'],
    rain_shoes_cold: ['Kalın tabanlı su geçirmez bot', 'Su geçirmez deri bot', 'Kalın çoraplı yağmur çizmesi', 'Su geçirmez, kalın tabanlı spor ayakkabı'],
    rain_shoes_mild: ['Kapalı, suya dayanıklı hafif ayakkabı', 'Su geçirmez spor ayakkabı', 'Yağmur çizmesi'],
    rain_shoes_hot: ['Kapalı, suya dayanıklı ayakkabı (sandalet ıslanır)', 'Su geçirmez spor ayakkabı', 'Yağmur çizmesi'],
    snow_shoes: ['Kaymaz tabanlı, su geçirmez bot', 'Kaymaz tabanlı kar botu'],
    base_thermal: ['İnce termal içlik', 'Hissedilen {t}°. En alta ince termal giy, ısıyı içeride tutsun'],
    base_plain_reason: 'Hissedilen {t}°. Kazağın altına düz, rahat bir kat',
    learn_mid: ['İnce bir hırka ya da polar', 'Böyle bir havada üşümüştün, bir kat daha ekledim'],
    learn_cold_note: ' Altına ince bir içlik ekle.',
    learn_warm_note: ' Bugün daha ince kumaşlar seç.',
    soft_mid_kadin: ['İnce örgü hırka (isteğe bağlı)', 'Montun zaten çok sıcak, üşürsen altına ince bir hırka giy'],
    soft_mid_erkek: ['İnce fermuarlı polar (isteğe bağlı)', 'Montun zaten çok sıcak, üşürsen altına ince bir polar giy'],
    style_acc: [
      ['casual', 'Bez çanta', 'Gün boyu ne lazımsa içine atarsın'],
      ['casual', 'Çapraz çanta', 'Elin boş kalır, gezerken çok rahat'],
      ['elegant', 'Deri kemer ve kol saati', 'Küçük detaylar kombini toparlar'],
      ['elegant', 'Deri omuz çantası', 'Sade bir kombini şık gösterir', 'kadin'],
      ['elegant', 'Kol saati', 'Sade bir saat her kombine yakışır', 'erkek'],
      ['sporty', 'Kep', 'Rahat bir günü tamamlar'],
      ['sporty', 'Spor çapraz çanta', 'Hareket ederken eşyaların güvende'],
      ['bold', 'Renkli bez çanta', 'Sade bir kombine renk katar'],
      ['bold', 'Bucket şapka', 'Kombine eğlenceli bir hava katar'],
      ['bold', 'Renkli kemer', 'Beline renk katar, kombini canlandırır', 'kadin'],
    ],
    sun_accs: [
      ['casual', 'Güneş gözlüğü ve şapka', 'Güneş tepede; gözünü ve başını koru'],
      ['casual', 'Güneş gözlüğü ve bucket şapka', 'Güneş güçlü; şapka başını, gözlük gözünü korur'],
      ['elegant', 'Güneş gözlüğü ve hasır şapka', 'Hasır şapka hem gölge yapar hem çok şık durur'],
      ['sporty', 'Güneş gözlüğü ve kep', 'Güneşte hareket ederken başını korur'],
      ['bold', 'Güneş gözlüğü ve renkli bucket şapka', 'Hem güneşten korur hem kombine renk katar'],
      ['elegant', 'Kedi göz güneş gözlüğü ve hasır şapka', 'Güneşe karşı en şık ikili', 'kadin'],
    ],
    sun_light: [
      ['casual', 'Güneş gözlüğü ve bez çanta', 'Güneş açık, gözlüğünü yanından ayırma'],
      ['casual', 'Güneş gözlüğü ve çapraz çanta', 'Güneş açık; gözlüğün takılı, elin boşta'],
      ['elegant', 'Güneş gözlüğü ve deri kemer', 'Güneş açık; gözlük hem korur hem kombini tamamlar'],
      ['sporty', 'Güneş gözlüğü ve kep', 'Güneş açık, gözünü ve başını koru'],
      ['bold', 'Renkli çerçeveli güneş gözlüğü', 'Güneş açık, kombine de renk katar'],
    ],
  },
  en: {
    cold_acc: ['Beanie, scarf and gloves', 'Most of your heat escapes from your head, neck and hands'],
    cold_rain_acc: ['Umbrella, beanie and gloves', 'Be ready for both rain and cold'],
    sun_acc: ['Sunglasses and a cap', 'The sun is strong, protect your eyes and head'],
    cool_sun_acc: ['Sunglasses', 'It is cool but clear, and the low sun can be glaring'],
    snow_shoe: ['Non-slip, waterproof boots', 'Snow and ice get slippery, go for a grippy sole'],
    dress_cold_top: ['Thin thermal layer and thick tights', 'Under the dress, they keep the warmth in'],
    tights_cold: ' Wear thick tights underneath.',
    acc_rest_hat: " Don't forget a hat and gloves too.",
    acc_rest_scarf: " Don't forget a scarf and gloves too.",
    acc_rest_all: " Don't forget a hat, scarf and gloves too.",
    tights_cool: ' Thin tights work well underneath.',
    soft_mid: ['Thin fleece or cardigan (optional)', 'Your coat is already very warm, add a thin layer only if you feel cold'],
    rain_shoes_cold: ['Waterproof, thick-soled boots', 'Waterproof leather boots', 'Rubber rain boots with warm socks', 'Waterproof, thick-soled sneakers'],
    rain_shoes_mild: ['Waterproof, light closed shoes', 'Waterproof sneakers', 'Rubber rain boots'],
    rain_shoes_hot: ['Waterproof, light closed shoes (sandals will get soaked today)', 'Waterproof sneakers', 'Rubber rain boots'],
    snow_shoes: ['Non-slip, waterproof boots', 'Snow boots with a grippy sole'],
    base_thermal: ['Thin thermal base layer', 'Feels like {t}°. Start with a thin thermal, it keeps the warmth in'],
    base_plain_reason: 'Feels like {t}°. A plain, comfortable layer under your sweater',
    learn_mid: ['A thin cardigan or fleece', 'You were cold in weather like this, so I added one more layer'],
    learn_cold_note: ' Add a thin thermal layer underneath.',
    learn_warm_note: ' Go for thinner fabrics today.',
    soft_mid_kadin: ['Thin knit cardigan (optional)', 'Your coat is already very warm, add a thin cardigan only if you feel cold'],
    soft_mid_erkek: ['Thin zip-up fleece (optional)', 'Your coat is already very warm, add a thin fleece only if you feel cold'],
    style_acc: [
      ['casual', 'Tote bag', 'Throw in whatever you need for the day'],
      ['casual', 'Crossbody bag', 'Keeps your hands free, great for walking around'],
      ['elegant', 'Leather belt and a watch', 'Small details pull the outfit together'],
      ['elegant', 'Leather shoulder bag', 'Makes a simple outfit look polished', 'kadin'],
      ['elegant', 'A wristwatch', 'A simple watch suits any outfit', 'erkek'],
      ['sporty', 'Cap', 'Rounds off a relaxed day'],
      ['sporty', 'Sporty crossbody bag', 'Keeps your things safe while you move'],
      ['bold', 'Colorful tote bag', 'Adds color to a simple outfit'],
      ['bold', 'Bucket hat', 'Gives the outfit a playful touch'],
      ['bold', 'Colorful belt', 'Adds color at the waist and livens up the outfit', 'kadin'],
    ],
    sun_accs: [
      ['casual', 'Sunglasses and a cap', 'The sun is strong, protect your eyes and head'],
      ['casual', 'Sunglasses and a bucket hat', 'The sun is strong; the hat covers your head, the glasses your eyes'],
      ['elegant', 'Sunglasses and a straw hat', 'A straw hat gives shade and looks great'],
      ['sporty', 'Sunglasses and a sports cap', "Protects your head while you're on the move"],
      ['bold', 'Sunglasses and a colorful bucket hat', 'Protects you from the sun and adds color'],
      ['elegant', 'Cat-eye sunglasses and a straw hat', 'The smartest pair against the sun', 'kadin'],
    ],
    sun_light: [
      ['casual', 'Sunglasses and a tote bag', "It's sunny, keep your sunglasses close"],
      ['casual', 'Sunglasses and a crossbody bag', "It's sunny; glasses on, hands free"],
      ['elegant', 'Sunglasses and a leather belt', "It's sunny; the glasses protect you and finish the look"],
      ['sporty', 'Sunglasses and a sports cap', "It's sunny, protect your eyes and head"],
      ['bold', 'Sunglasses with a colorful frame', "It's sunny, and they add some color too"],
    ],
  },
};
for (const [slot, bands, styles, formality, sport, gender, tr, en, reasonKey] of CATALOG) {
  const reason = REASONS[reasonKey] || ['', ''];
  const meta = { styles: styles.split('|'), formality, sport: !!sport };
  for (const letter of bands) {
    const band = BAND_LETTERS[letter];
    for (const [lang, item, text] of [['tr', tr, reason[0]], ['en', en, reason[1]]]) {
      const slots = VARIANTS[lang][band] || (VARIANTS[lang][band] = {});
      (slots[slot] || (slots[slot] = [])).push([meta.styles[0], item, text, gender, meta]);
    }
  }
}
return { EXTRAS, GENDERED, INTENSITY, LAYER_SPLIT, VARIANTS };
})();
const { OCCASIONS, TIP_TEXT, generateOutfit } = (() => {
const BAND_KEYS = ['dondurucu', 'soguk', 'serin', 'ilik', 'sicak', 'cok_sicak'];
const SLOT_ICON = { ust: 'ust', ustune: 'ustune', dis: 'dis', alt: 'alt', ayak: 'ayak', yanina: 'yanina' };
const SLOT_ORDER = ['ust', 'ustune', 'dis', 'alt', 'ayak', 'yanina'];
function bandLabel(bandKey, lang) {
  return t(lang, 'band_' + bandKey);
}
function slotLabel(slotKey, lang) {
  return t(lang, 'cat_' + slotKey);
}
function getBand(feelsLike) {
  if (feelsLike <= 2) return 'dondurucu';
  if (feelsLike <= 9) return 'soguk';
  if (feelsLike <= 15) return 'serin';
  if (feelsLike <= 21) return 'ilik';
  if (feelsLike <= 27) return 'sicak';
  return 'cok_sicak';
}
const BASE = {
  tr: {
    dondurucu: {
      unisex: {
        ust: { item: 'İnce termal içlik, üzerine kalın örgü kazak', reason: c => `Hissedilen ${c.feelsLike}°. Tişörtle çıkmak zor; en alta ince termal giy` },
        ustune: { item: 'Kalın polar hırka', reason: () => `Araya bir kat daha, vücut ısın kaçmasın` },
        dis: { item: 'Diz boyu kalın kapüşonlu mont', reason: c => `Bu soğukta kısa mont yetmez, uzun ve kalın olanı seç` },
        alt: { item: 'Kalın astarlı pantolon', reason: () => `Bu soğukta ince pantolon üşütür, astarlısını giy` },
        ayak: { item: 'Kalın tabanlı bot, yün çorapla', reason: () => `Kalın taban yerden gelen soğuğu keser` },
      },
      kadin: {
        ust: { item: 'İnce termal içlik, üzerine kalın triko kazak', reason: c => `Hissedilen ${c.feelsLike}°. İnce kazak tek başına yetmez, altına termal giy` },
        ustune: { item: 'Kalın örgü hırka', reason: () => `Araya bir kat daha, vücut ısın kaçmasın` },
        dis: { item: 'Diz boyu kalın kapüşonlu mont', reason: c => `Bu soğukta kısa mont yetmez, uzun ve kalın olanı seç` },
        alt: { item: 'Kalın astarlı pantolon (veya kalın tayt üstü uzun yün etek)', reason: () => `Bacaklarını açıkta bırakma, kalın ve astarlı bir şey seç` },
        ayak: { item: 'Su geçirmez kalın tabanlı bot', reason: () => `Kalın taban yerden gelen soğuğu keser` },
      },
      erkek: {
        ust: { item: 'İnce termal içlik, üzerine kalın örgü kazak', reason: c => `Hissedilen ${c.feelsLike}°. Tişörtle çıkmak zor; en alta ince termal giy` },
        ustune: { item: 'Kalın polar hırka', reason: () => `Araya bir kat daha, vücut ısın kaçmasın` },
        dis: { item: 'Diz boyu kalın kapüşonlu mont', reason: c => `Bu soğukta kısa mont yetmez, uzun ve kalın olanı seç` },
        alt: { item: 'Kalın astarlı kumaş pantolon', reason: () => `Bu soğukta ince pantolon üşütür, astarlısını giy` },
        ayak: { item: 'Kalın tabanlı bot, yün çorapla', reason: () => `Kalın taban yerden gelen soğuğu keser` },
      },
    },
    soguk: {
      unisex: {
        ust: { item: 'Kalın kumaşlı düz tişört, üstüne kalın örgü kazak', reason: c => `Hissedilen ${c.feelsLike}°. Tişört tek başına yetmez, üstüne kalın bir kazak al` },
        dis: { item: 'Astarlı kumaş ceket ya da kalın parka', reason: c => `Bu havada ceketsiz üşütür, astarlı bir ceket al` },
        alt: { item: 'Kalın kumaş pantolon', reason: () => `Kalın kumaş bacaklarını soğuktan korur` },
        ayak: { item: 'Kapalı, kalın tabanlı bot', reason: () => `Bu havada kapalı ayakkabı en iyisi` },
      },
      kadin: {
        ust: { item: 'Kalın kumaşlı düz tişört, üstüne kalın triko kazak', reason: c => `Hissedilen ${c.feelsLike}°. Tişört tek başına yetmez, üstüne kalın bir kazak al` },
        dis: { item: 'Astarlı kumaş ceket ya da kısa kaban', reason: c => `Bu havada ceketsiz üşütür, astarlı bir şey giy` },
        alt: { item: 'Kalın pantolon (veya kalın tayt üstü diz altı etek)', reason: () => `Kalın kumaş bacaklarını soğuktan korur` },
        ayak: { item: 'Kapalı, kalın tabanlı bot', reason: () => `Bu havada kapalı ayakkabı en iyisi` },
      },
      erkek: {
        ust: { item: 'Kalın kumaşlı düz tişört, üstüne kalın örgü kazak', reason: c => `Hissedilen ${c.feelsLike}°. Tişört tek başına yetmez, üstüne kalın bir kazak al` },
        dis: { item: 'Astarlı kumaş ceket', reason: c => `Hissedilen ${c.feelsLike}°'de ceketsiz durmak zor; astarlı bir ceket al` },
        alt: { item: 'Kalın kumaş pantolon', reason: () => `Kalın kumaş bacaklarını soğuktan korur` },
        ayak: { item: 'Kapalı, kalın tabanlı bot', reason: () => `Bu havada kapalı ayakkabı en iyisi` },
      },
    },
    serin: {
      unisex: {
        ust: { item: 'Kalın düz tişört (beyaz veya gri)', reason: c => `Hissedilen ${c.feelsLike}°. İnce tişört üşütebilir, kalın kumaşlı olanı seç` },
        ustune: { item: 'Önü açık kalın gömlek', reason: () => `Üşürsen giyersin, ısınırsan çıkarırsın` },
        dis: { item: 'İnce hırka veya hafif ceket (istersen elinde taşı)', reason: () => `Sabah ve akşam serinleyebilir, yanında hafif bir kat dursun` },
        alt: { item: 'Kumaş pantolon', reason: () => `Bu havada kumaş pantolon rahat ve tam kararında` },
        ayak: { item: 'Spor ayakkabı veya kapalı bot', reason: () => `Kapalı ayakkabı bu havada en rahatı` },
      },
      kadin: {
        ust: { item: 'Kalın kumaşlı düz tişört', reason: c => `Hissedilen ${c.feelsLike}°. İnce tişört üşütebilir` },
        ustune: { item: 'Önü açık ince hırka', reason: () => `Üşürsen giyersin, ısınırsan çıkarırsın` },
        dis: { item: 'Hafif trençkot (istersen elinde taşı)', reason: () => `Sabah ve akşam serinleyebilir, yanında hafif bir kat dursun` },
        alt: { item: 'Kumaş pantolon (veya ince tayt üstü diz boyu etek)', reason: () => `Bu havada kumaş pantolon rahat ve tam kararında` },
        ayak: { item: 'Spor ayakkabı veya loafer', reason: () => `Kapalı ayakkabı bu havada en rahatı` },
      },
      erkek: {
        ust: { item: 'Kalın kumaşlı düz tişört', reason: c => `Hissedilen ${c.feelsLike}°. İnce tişört üşütebilir` },
        ustune: { item: 'Önü açık kalın gömlek', reason: () => `Üşürsen giyersin, ısınırsan çıkarırsın` },
        dis: { item: 'Hafif ceket (istersen elinde taşı)', reason: () => `Sabah ve akşam serinleyebilir, yanında hafif bir kat dursun` },
        alt: { item: 'Kumaş pantolon', reason: () => `Bu havada kumaş pantolon rahat ve tam kararında` },
        ayak: { item: 'Loafer veya spor ayakkabı', reason: () => `Kapalı ayakkabı bu havada en rahatı` },
      },
    },
    ilik: {
      unisex: {
        ust: { item: 'İnce pamuklu tişört', reason: c => `Hissedilen ${c.feelsLike}°. İnce bir tişört yeterli` },
        ustune: { item: 'İnce gömlek veya hırka (yanında bulunsun)', reason: () => `Akşamüstü serinlerse üzerine alırsın` },
        alt: { item: 'İnce kumaş pantolon', reason: () => `Bu havada ince kumaş pantolon çok rahat` },
        ayak: { item: 'Spor ayakkabı', reason: () => `Spor ayakkabı bu havada en rahatı` },
      },
      kadin: {
        ust: { item: 'İnce pamuklu tişört veya gömlek', reason: c => `Hissedilen ${c.feelsLike}°. İnce bir tişört yeterli` },
        ustune: { item: 'İnce hırka (yanında bulunsun)', reason: () => `Akşamüstü serinlerse üzerine alırsın` },
        alt: { item: 'İnce kumaş pantolon veya midi elbise', reason: () => `Bu havada ince kumaş çok rahat` },
        ayak: { item: 'Spor ayakkabı veya loafer', reason: () => `Spor ayakkabı bu havada en rahatı` },
      },
      erkek: {
        ust: { item: 'İnce pamuklu tişört', reason: c => `Hissedilen ${c.feelsLike}°. İnce bir tişört yeterli` },
        ustune: { item: 'İnce gömlek (yanında bulunsun)', reason: () => `Akşamüstü serinlerse üzerine alırsın` },
        alt: { item: 'İnce kumaş pantolon', reason: () => `Bu havada ince kumaş pantolon çok rahat` },
        ayak: { item: 'Spor ayakkabı veya loafer', reason: () => `Spor ayakkabı bu havada en rahatı` },
      },
    },
    sicak: {
      unisex: {
        ust: { item: 'İnce, nefes alan tişört (keten veya pamuk)', reason: c => `Hissedilen ${c.feelsLike}°. İnce, nefes alan kumaş bunaltmaz` },
        alt: { item: 'Hafif kumaş şort veya ince pantolon', reason: () => `Hafif kumaş bu sıcakta çok daha rahat` },
        ayak: { item: 'Açık spor ayakkabı veya sandalet', reason: () => `Ayakların nefes alsın, açık bir model iyi gelir` },
      },
      kadin: {
        ust: { item: 'İnce keten gömlek veya tişört', reason: c => `Hissedilen ${c.feelsLike}°. İnce, nefes alan kumaş bunaltmaz` },
        alt: { item: 'Hafif şort veya yazlık elbise', reason: () => `Hafif kumaş bu sıcakta çok daha rahat` },
        ayak: { item: 'Sandalet veya açık spor ayakkabı', reason: () => `Ayakların nefes alsın, açık bir model iyi gelir` },
      },
      erkek: {
        ust: { item: 'İnce keten veya pamuklu tişört', reason: c => `Hissedilen ${c.feelsLike}°. İnce, nefes alan kumaş bunaltmaz` },
        alt: { item: 'Hafif kumaş şort', reason: () => `Hafif kumaş bu sıcakta çok daha rahat` },
        ayak: { item: 'Sandalet veya açık spor ayakkabı', reason: () => `Ayakların nefes alsın, açık bir model iyi gelir` },
      },
    },
    cok_sicak: {
      unisex: {
        ust: { item: 'İnce açık renk keten gömlek veya tişört', reason: c => `Hissedilen ${c.feelsLike}°. Açık renk keten güneşin ısısını daha az tutar` },
        alt: { item: 'Hafif keten şort', reason: () => `Bu sıcakta bacakların rahatça nefes alsın` },
        ayak: { item: 'Sandalet', reason: () => `Kapalı ayakkabı bu sıcakta bunaltır, sandalet daha rahat` },
      },
      kadin: {
        ust: { item: 'İnce açık renk keten gömlek', reason: c => `Hissedilen ${c.feelsLike}°. Açık renk keten güneşin ısısını daha az tutar` },
        alt: { item: 'Hafif keten şort veya yazlık etek', reason: () => `Bu sıcakta bacakların rahatça nefes alsın` },
        ayak: { item: 'Sandalet', reason: () => `Kapalı ayakkabı bu sıcakta bunaltır, sandalet daha rahat` },
      },
      erkek: {
        ust: { item: 'İnce açık renk keten gömlek', reason: c => `Hissedilen ${c.feelsLike}°. Açık renk keten güneşin ısısını daha az tutar` },
        alt: { item: 'Hafif keten şort', reason: () => `Bu sıcakta bacakların rahatça nefes alsın` },
        ayak: { item: 'Sandalet', reason: () => `Kapalı ayakkabı bu sıcakta bunaltır, sandalet daha rahat` },
      },
    },
  },
  en: {
    dondurucu: {
      unisex: {
        ust: { item: 'Thin thermal base layer, thick knit sweater on top', reason: c => `Feels like ${c.feelsLike}°. A sweater alone won't do it, wear a thin thermal underneath` },
        ustune: { item: 'Thick fleece pullover', reason: () => `One more layer in between keeps your body heat in` },
        dis: { item: 'Knee-length puffer coat with a hood', reason: c => `A short jacket won't do in this cold, wear a long, thick one` },
        alt: { item: 'Lined, heavy trousers', reason: () => `Thin trousers will leave you cold, wear a lined pair` },
        ayak: { item: 'Thick-soled boots with wool socks', reason: () => `A thick sole keeps the cold of the ground away` },
      },
      kadin: {
        ust: { item: 'Thin thermal base layer, thick knit sweater on top', reason: c => `Feels like ${c.feelsLike}°. A thin sweater alone won't do, wear a thermal underneath` },
        ustune: { item: 'Thick knit cardigan', reason: () => `One more layer in between keeps your body heat in` },
        dis: { item: 'Knee-length puffer coat with a hood', reason: c => `A short jacket won't do in this cold, wear a long, thick one` },
        alt: { item: 'Lined, heavy trousers (or thick tights under a long wool skirt)', reason: () => `Keep your legs covered with something thick and lined` },
        ayak: { item: 'Thick-soled, waterproof boots', reason: () => `A thick sole keeps the cold of the ground away` },
      },
      erkek: {
        ust: { item: 'Thin thermal base layer, thick knit sweater on top', reason: c => `Feels like ${c.feelsLike}°. A sweater alone won't do it, wear a thin thermal underneath` },
        ustune: { item: 'Thick fleece pullover', reason: () => `One more layer in between keeps your body heat in` },
        dis: { item: 'Knee-length puffer coat with a hood', reason: c => `A short jacket won't do in this cold, wear a long, thick one` },
        alt: { item: 'Lined, heavy trousers', reason: () => `Thin trousers will leave you cold, wear a lined pair` },
        ayak: { item: 'Thick-soled boots with wool socks', reason: () => `A thick sole keeps the cold of the ground away` },
      },
    },
    soguk: {
      unisex: {
        ust: { item: 'Thick, plain t-shirt with a heavy knit sweater on top', reason: c => `Feels like ${c.feelsLike}°. A t-shirt alone isn't enough, put a heavy sweater over it` },
        dis: { item: 'Lined fabric jacket or a heavy parka', reason: c => `It's too cold to go out without a jacket, wear a lined one` },
        alt: { item: 'Heavy fabric trousers', reason: () => `Heavy fabric keeps your legs warm` },
        ayak: { item: 'Closed, thick-soled boots', reason: () => `Closed shoes are a must in this weather` },
      },
      kadin: {
        ust: { item: 'Thick, plain t-shirt with a heavy knit sweater on top', reason: c => `Feels like ${c.feelsLike}°. A t-shirt alone isn't enough, put a heavy sweater over it` },
        dis: { item: 'Lined fabric jacket or a short coat', reason: c => `It's too cold to go out without a jacket, wear a lined one` },
        alt: { item: 'Heavy fabric trousers (or thick tights under a below-the-knee skirt)', reason: () => `Heavy fabric keeps your legs warm` },
        ayak: { item: 'Closed, thick-soled boots', reason: () => `Closed shoes are a must in this weather` },
      },
      erkek: {
        ust: { item: 'Thick, plain t-shirt with a heavy knit sweater on top', reason: c => `Feels like ${c.feelsLike}°. A t-shirt alone isn't enough, put a heavy sweater over it` },
        dis: { item: 'Lined fabric jacket', reason: c => `It's too cold to go out without a jacket, wear a lined one` },
        alt: { item: 'Heavy fabric trousers', reason: () => `Heavy fabric keeps your legs warm` },
        ayak: { item: 'Closed, thick-soled boots', reason: () => `Closed shoes are a must in this weather` },
      },
    },
    serin: {
      unisex: {
        ust: { item: 'Thick, plain t-shirt (white or grey)', reason: c => `Feels like ${c.feelsLike}°. A thin t-shirt may feel chilly, pick a heavier one` },
        ustune: { item: 'A heavy shirt worn open', reason: () => `Put it on if you get cold, take it off if you warm up` },
        dis: { item: 'A light cardigan or jacket, carry it if you don’t need it', reason: () => `Mornings and evenings can get cool, keep something light with you` },
        alt: { item: 'Fabric trousers', reason: () => `Fabric trousers are comfortable and warm enough today` },
        ayak: { item: 'Sneakers or closed boots', reason: () => `Closed shoes are the most comfortable at this temperature` },
      },
      kadin: {
        ust: { item: 'Thick, plain t-shirt', reason: c => `Feels like ${c.feelsLike}°. A thin t-shirt may feel chilly` },
        ustune: { item: 'A thin cardigan worn open', reason: () => `Put it on if you get cold, take it off if you warm up` },
        dis: { item: 'A light trench coat, carry it if you don’t need it', reason: () => `Mornings and evenings can get cool, keep something light with you` },
        alt: { item: 'Fabric trousers (or thin tights under a knee-length skirt)', reason: () => `Fabric trousers are comfortable and warm enough today` },
        ayak: { item: 'Sneakers or loafers', reason: () => `Closed shoes are the most comfortable at this temperature` },
      },
      erkek: {
        ust: { item: 'Thick, plain t-shirt', reason: c => `Feels like ${c.feelsLike}°. A thin t-shirt may feel chilly` },
        ustune: { item: 'A heavy shirt worn open', reason: () => `Put it on if you get cold, take it off if you warm up` },
        dis: { item: 'A light, thin jacket, carry it if you don’t need it', reason: () => `Mornings and evenings can get cool, keep something light with you` },
        alt: { item: 'Fabric trousers', reason: () => `Fabric trousers are comfortable and warm enough today` },
        ayak: { item: 'Loafers or sneakers', reason: () => `Closed shoes are the most comfortable at this temperature` },
      },
    },
    ilik: {
      unisex: {
        ust: { item: 'Thin cotton t-shirt', reason: c => `Feels like ${c.feelsLike}°. A thin t-shirt is enough` },
        ustune: { item: 'Thin shirt or cardigan (keep it with you)', reason: () => `Put it on if it cools off in the evening` },
        alt: { item: 'Light fabric trousers', reason: () => `Light fabric trousers are comfortable in this mild weather` },
        ayak: { item: 'Sneakers', reason: () => `Sneakers are the most comfortable choice at this temperature` },
      },
      kadin: {
        ust: { item: 'Thin cotton t-shirt or blouse', reason: c => `Feels like ${c.feelsLike}°. A thin t-shirt is enough` },
        ustune: { item: 'Thin cardigan (keep it with you)', reason: () => `Put it on if it cools off in the evening` },
        alt: { item: 'Light fabric trousers or a midi dress', reason: () => `Light fabric feels comfortable in this mild weather` },
        ayak: { item: 'Sneakers or loafers', reason: () => `Sneakers are the most comfortable choice at this temperature` },
      },
      erkek: {
        ust: { item: 'Thin cotton t-shirt', reason: c => `Feels like ${c.feelsLike}°. A thin t-shirt is enough` },
        ustune: { item: 'Thin shirt (keep it with you)', reason: () => `Put it on if it cools off in the evening` },
        alt: { item: 'Light fabric trousers', reason: () => `Light fabric trousers are comfortable in this mild weather` },
        ayak: { item: 'Sneakers or loafers', reason: () => `Sneakers are the most comfortable choice at this temperature` },
      },
    },
    sicak: {
      unisex: {
        ust: { item: 'Thin, breathable t-shirt (linen or cotton)', reason: c => `Feels like ${c.feelsLike}°. Thin, breathable fabric keeps you from sweating` },
        alt: { item: 'Light fabric shorts or lightweight trousers', reason: () => `Light fabric is far more comfortable in this heat` },
        ayak: { item: 'Open sneakers or sandals', reason: () => `Let your feet breathe, open shoes feel better` },
      },
      kadin: {
        ust: { item: 'Thin linen shirt or t-shirt', reason: c => `Feels like ${c.feelsLike}°. Thin, breathable fabric keeps you from sweating` },
        alt: { item: 'Light fabric shorts or a summer dress', reason: () => `Light fabric is far more comfortable in this heat` },
        ayak: { item: 'Sandals or open sneakers', reason: () => `Let your feet breathe, open shoes feel better` },
      },
      erkek: {
        ust: { item: 'Thin linen or cotton t-shirt', reason: c => `Feels like ${c.feelsLike}°. Thin, breathable fabric keeps you from sweating` },
        alt: { item: 'Light fabric shorts', reason: () => `Light fabric is far more comfortable in this heat` },
        ayak: { item: 'Sandals or open sneakers', reason: () => `Let your feet breathe, open shoes feel better` },
      },
    },
    cok_sicak: {
      unisex: {
        ust: { item: 'Very thin, light-colored linen shirt or t-shirt', reason: c => `Feels like ${c.feelsLike}°. Light-colored linen holds less of the sun's heat` },
        alt: { item: 'Light linen shorts', reason: () => `Let your legs breathe in this heat` },
        ayak: { item: 'Sandals', reason: () => `Closed shoes get too hot today, sandals are best` },
      },
      kadin: {
        ust: { item: 'Very thin, light-colored linen shirt', reason: c => `Feels like ${c.feelsLike}°. Light-colored linen holds less of the sun's heat` },
        alt: { item: 'Light linen shorts or a summer skirt', reason: () => `Let your legs breathe in this heat` },
        ayak: { item: 'Sandals', reason: () => `Closed shoes get too hot today, sandals are best` },
      },
      erkek: {
        ust: { item: 'Very thin, light-colored linen shirt', reason: c => `Feels like ${c.feelsLike}°. Light-colored linen holds less of the sun's heat` },
        alt: { item: 'Light linen shorts', reason: () => `Let your legs breathe in this heat` },
        ayak: { item: 'Sandals', reason: () => `Closed shoes get too hot today, sandals are best` },
      },
    },
  },
};
const RAIN_SHOE = {
  tr: {
    dondurucu: 'Kalın tabanlı su geçirmez bot',
    soguk: 'Kalın tabanlı su geçirmez bot',
    serin: 'Kapalı, suya dayanıklı hafif ayakkabı',
    ilik: 'Kapalı, suya dayanıklı hafif ayakkabı',
    sicak: 'Kapalı, suya dayanıklı ayakkabı (sandalet ıslanır)',
    cok_sicak: 'Kapalı, suya dayanıklı ayakkabı (sandalet ıslanır)',
  },
  en: {
    dondurucu: 'Waterproof, thick-soled boots',
    soguk: 'Waterproof, thick-soled boots',
    serin: 'Waterproof, light closed shoes',
    ilik: 'Waterproof, light closed shoes',
    sicak: 'Waterproof, light closed shoes (sandals will get soaked today)',
    cok_sicak: 'Waterproof, light closed shoes (sandals will get soaked today)',
  },
};
function clone(obj) {
  const out = {};
  for (const k in obj) out[k] = { ...obj[k] };
  return out;
}
function applyWind(rows, wind, lang) {
  if (lang === 'en') {
    if (rows.dis) {
      const item = /wind/i.test(rows.dis.item) ? rows.dis.item : rows.dis.item + ', ideally windproof';
      rows.dis = { item, reason: c => `${c.wind} km/h wind makes it feel colder than it is. Wear something windproof` };
    } else {
      rows.dis = { item: 'A thin windproof jacket', reason: c => `${c.wind} km/h wind out there. Bring something windproof, even a thin one` };
    }
    return;
  }
  if (rows.dis) {
    const item = rows.dis.item.includes('rüzgar') ? rows.dis.item : rows.dis.item.replace(/\s*\([^)]*\)$/, '') + ' (rüzgar kesen)';
    rows.dis = { item, reason: c => `${c.wind} km/sa rüzgar var, havayı olduğundan soğuk hissettiriyor. Rüzgar kesen bir parça giy` };
  } else {
    rows.dis = { item: 'İnce rüzgarlık mont', reason: c => `${c.wind} km/sa rüzgar var. İnce olsa da rüzgarı kesen bir şey al` };
  }
}
function applyRain(rows, bandKey, rainMax, lang) {
  if (lang === 'en') {
    rows.ayak = { item: RAIN_SHOE.en[bandKey], reason: c => `${c.rainMax}% chance of rain. Suede and fabric shoes will get soaked, wear waterproof ones` };
    rows.yanina = { item: 'A small umbrella', reason: c => `${c.rainMax}% chance of rain. Take a small umbrella with you` };
    return;
  }
  rows.ayak = { item: RAIN_SHOE.tr[bandKey], reason: c => `Yağmur ihtimali %${c.rainMax}. Süet ve kumaş ıslanır; suya dayanıklı bir şey seç` };
  rows.yanina = { item: 'Ufak şemsiye', reason: c => `Yağmur ihtimali %${c.rainMax}. Yanına ufak bir şemsiye al` };
}
const OPTIONAL_SLOTS = { soguk: ['ustune'], ilik: ['dis'] };
const UPPER = ['ust', 'ustune', 'dis'];
const MID_ARTS = ['sweater', 'sweatshirt', 'hoodie', 'fleece', 'cardigan'];
const COLD_BANDS = ['dondurucu', 'soguk'];
const WARM_BANDS = ['ilik', 'sicak', 'cok_sicak'];
const GENDER_ART = {
  kadin: { shirt: 'blouse', shortshirt: 'blouse', shorts: 'minishorts', sunglasses: 'catglasses',
    coat: 'wrapcoat', puffer: 'pufferw', parka: 'pufferw', jacket: 'cropjacket', blazer: 'blazerw' },
  erkek: { blouse: 'shirt', minishorts: 'shorts', catglasses: 'sunglasses', leggings: 'trousers',
    wrapcoat: 'coat', pufferw: 'puffer', cropjacket: 'jacket', blazerw: 'blazer' },
};
const GENDER_PALETTE = {
  kadin: {
    wrapcoat: ['#c8a27a', '#7a2e3b', '#efe6da', '#9c6b5a'], pufferw: ['#efe6da', '#c9a9a6', '#2f3e5e', '#8b5a3c'],
    cropjacket: ['#d8b4a0', '#f0e2d0', '#6b4a7a', '#2b2b33'], blazerw: ['#e9dccb', '#2b2b33', '#b7473b'],
    trench: ['#cdb07c', '#efe6da'], bomber: ['#c9a9a6', '#4e5a3a'], windbreaker: ['#c9a9a6', '#2f8f8a'],
    sweater: ['#e8c4c4', '#efe6da', '#b9a3c9', '#c94f4f'], cardigan: ['#e8d5c4', '#f2c6cf', '#b9a3c9'],
    fleece: ['#efe6da', '#c9a9a6'], hoodie: ['#c9a9a6', '#b9a3c9', '#efe6da'], sweatshirt: ['#e8c4c4', '#c8d6e8'],
    longsleeve: ['#f3e6e8', '#e6ddcb'], tee: ['#f6efe6', '#f4d6dc'], tank: ['#f6efe6', '#f4d6dc'],
    blouse: ['#f4d6dc', '#f6efe6', '#cfe0ee'], dress: ['#7a2e3b', '#2b2b33', '#b9a3c9', '#e79bb3'], skirt: ['#6b4a7a', '#c8a27a', '#2b2b33'],
    trousers: ['#efe6da', '#2b2b33', '#c8a27a'], chinos: ['#e9dccb', '#c8b48f'], jeans: ['#8fb3d9', '#3f6496'],
    leggings: ['#2b2b33', '#4a3a4a'], minishorts: ['#8fb3d9', '#efe6da'],
    boot: ['#6b4a32', '#2b2b33', '#c8a27a'], sneaker: ['#f4f2ee', '#f2c6cf'], loafer: ['#7a2e3b', '#2b2b33'], sandal: ['#c8a27a', '#e9dccb'],
    beanie: ['#efe6da', '#c9a9a6', '#c94f4f'], scarf: ['#c9a9a6', '#efe6da', '#7a2e3b'],
  },
  erkek: {
    coat: ['#2f3e5e', '#3a3f4b', '#4e5a3a', '#6b4a32'], puffer: ['#23262d', '#2f3e5e', '#4e5a3a'], parka: ['#4e5a3a', '#2f3e5e', '#23262d'],
    jacket: ['#3f5f86', '#3a3f4b', '#6b4a32'], blazer: ['#2f3e5e', '#3a3f4b', '#6b5a48'], trench: ['#b89a68', '#3a3f4b'],
    bomber: ['#4e5a3a', '#23262d'], windbreaker: ['#2f3e5e', '#2f8f8a'],
    sweater: ['#2f3e5e', '#6b6f73', '#4e5a3a', '#7a2e3b'], cardigan: ['#6b6f73', '#3a3f4b'], fleece: ['#4e5a3a', '#3a3f4b'],
    hoodie: ['#5b6b7d', '#3a3f4b', '#4e5a3a'], sweatshirt: ['#8a9bb0', '#6b6f73'], longsleeve: ['#dfe3e8', '#3a3f4b'],
    shirt: ['#d7e6f5', '#f2f2f2', '#9fb4c9'], shortshirt: ['#dbe8f2', '#e9dccb', '#4e5a3a'], polo: ['#2f3e5e', '#2f6f5e', '#f2f2f2'],
    tee: ['#f2f2f2', '#2f3e5e', '#6b6f73'], tank: ['#f2f2f2', '#3a3f4b'],
    trousers: ['#2f3e5e', '#3a3f4b', '#6b6f73'], chinos: ['#c8b48f', '#4e5a3a'], jeans: ['#3f6496', '#2a3a5a'], shorts: ['#c8b48f', '#2f3e5e', '#4e5a3a'],
    boot: ['#6b4a32', '#23262d'], sneaker: ['#f4f2ee', '#3a3f4b'], loafer: ['#4a3426', '#23262d'], sandal: ['#6b4a32'],
    beanie: ['#3a3f4b', '#4e5a3a', '#2f3e5e'], scarf: ['#3a3f4b', '#6b6f73'],
  },
};
const GLASSES = ['sunglasses', 'catglasses'];
const OCCASIONS = {
  work: { vibe: 'elegant', formality: [2, 3], sport: 'no', avoid: ['hoodie', 'sweatshirt', 'tank', 'shorts', 'minishorts', 'slide', 'cap', 'bucket', 'leggings'] },
  school: { vibe: 'casual', formality: [1, 2], avoid: ['heel', 'blazerw', 'slide'] },
  date: { vibe: 'elegant', formality: [2, 3], sport: 'no', avoid: ['hoodie', 'sweatshirt', 'fleece', 'slide', 'cap', 'leggings'] },
  event: { vibe: 'elegant', formality: [3, 3], sport: 'no', avoid: ['hoodie', 'sweatshirt', 'fleece', 'tank', 'shorts', 'minishorts', 'slide', 'sneaker', 'cap', 'bucket', 'tote', 'leggings', 'windbreaker'] },
  sport: { vibe: 'sporty', sport: 'only', avoid: ['jeans', 'chinos', 'heel', 'flat', 'loafer', 'chelsea', 'espadrille', 'blazer', 'blazerw', 'shirt', 'blouse', 'dress', 'skirt', 'jumpsuit', 'coat', 'wrapcoat', 'trench'] },
  walk: { vibe: null, formality: [1, 2], comfort: true, avoid: ['heel', 'flat', 'loafer', 'slide'], want: ['sneaker'] },
};
const SLOT_REASONS = {
  ust: ['soft_comfy', 'collar_neat', 'texture_detail', 'minimal_clean'],
  ustune: ['layer_easy', 'wool_warm', 'fleece_light', 'knit_warm'],
  dis: ['jacket_mid', 'lined_warm', 'puffer_warm', 'classic_smart'],
  alt: ['jogger_comfy', 'classic_smart', 'denim_classic', 'minimal_clean'],
  ayak: ['sneaker_easy', 'boot_grip', 'shoe_smart', 'boot_smart'],
};
const COLOR_WORD = /siyah|beyaz|gri\b|lacivert|\bbej\b|kahve|haki|yeşil|mavi|kırmızı|bordo|pembe|\bmor\b|sarı|turuncu|krem|pastel|açık renk|koyu renk|\bblack|\bwhite|\bgr[ae]y\b|\bnavy|\bbeige|\bbrown|khaki|\bgreen|\bblue|\bred\b|burgundy|\bpink|purple|yellow|orange|cream|light-colored|dark|denim|\bkot\b/i;
const ACCENT_WORD = /renkli|canlı|colorful|bright/i;
const TEXT_COLORS = [
  [/siyah|\bblack/i, '#23262d'], [/beyaz|\bwhite/i, '#f4f2ee'], [/\bgri\b|\bgr[ae]y\b/i, '#8a8f96'],
  [/lacivert|\bnavy/i, '#2f3e5e'], [/\bbej\b|\bbeige|krem|cream/i, '#e9dccb'], [/kahve|\bbrown/i, '#6b4a32'],
  [/haki|khaki/i, '#6f6f47'], [/yeşil|\bgreen/i, '#4e7a5a'], [/mavi|\bblue/i, '#5b8fc9'], [/kırmızı|\bred\b/i, '#c0453b'],
  [/bordo|burgundy/i, '#7a2e3b'], [/pembe|\bpink/i, '#e8a7b8'], [/\bmor\b|purple/i, '#7a5a9e'], [/sarı|yellow/i, '#e8c45a'],
  [/turuncu|orange/i, '#e07a3f'], [/pastel/i, '#cfe0ee'],
];
function namedColor(text, art) {
  const t = String(text || '');
  if (/koyu renk|\bdark/i.test(t)) return art === 'jeans' ? '#2a3a5a' : null;
  if (/açık renk|light-colored|\blight (?:wash|jeans)/i.test(t)) return art === 'jeans' ? '#8fb3d9' : '#efe6da';
  let best = null, pos = Infinity;
  for (const [re, hex] of TEXT_COLORS) { const m = t.match(re); if (m && m.index < pos) { pos = m.index; best = hex; } }
  return best;
}
function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
  return h;
}
const STYLE_FORMALITY = { sporty: 1, casual: 2, bold: 2, minimal: 2, elegant: 3 };
function pieceOption(v, item, reason, gendered, meta) {
  return {
    vibe: v, item, reason, gendered,
    styles: meta ? meta.styles : [v],
    formality: meta ? meta.formality : STYLE_FORMALITY[v] || 2,
    sport: meta ? meta.sport : v === 'sporty',
  };
}
function fitsOccasion(o, occ) {
  if (!occ) return true;
  if (occ.formality && (o.formality < occ.formality[0] || o.formality > occ.formality[1])) return false;
  if (occ.sport === 'only' && !o.sport) return false;
  if (occ.sport === 'no' && o.sport) return false;
  return true;
}
function chooseVariant(base, { language, bandKey, slot, genderKey, vibe, seed, avoidArts, wantArts = [], warmth, feelsLike, roll = 0, occ = null }) {
  const list = ((VARIANTS[language] || VARIANTS.tr)[bandKey] || {})[slot] || [];
  const gList = genderKey === 'unisex' ? []
    : ((((GENDERED[language] || GENDERED.tr)[genderKey] || {})[bandKey] || {})[slot] || []);
  const options = [{ ...pieceOption('casual', base.item, base.reason, genderKey !== 'unisex'), base: true, key: 'base' }]
    .concat(gList.map(([v, item, reason, , m], i) => ({ ...pieceOption(v, item, reason, true, m), key: 'g' + i })))
    .concat(list.map(([v, item, reason, g, m], i) => ({ ...pieceOption(v, item, reason, !!g, m), key: 'v' + i, g })).filter(o => !o.g || o.g === genderKey));
  const allowed = options.filter(o => !avoidArts.includes(garmentVariant(slot, o.item, warmth)));
  const fitting = allowed.filter(o => fitsOccasion(o, occ));
  const usable0 = fitting.length ? fitting : allowed;
  let asked = wantArts.length ? usable0.filter(o => wantArts.includes(garmentVariant(slot, o.item, warmth))) : [];
  if (wantArts.length && !asked.length) {
    const i = BAND_KEYS.indexOf(bandKey);
    for (const nb of [BAND_KEYS[i - 1], BAND_KEYS[i + 1]].filter(Boolean)) {
      const near = (((VARIANTS[language] || VARIANTS.tr)[nb] || {})[slot] || [])
        .filter(([, , , g]) => !g || g === genderKey)
        .map(([v, item, reason]) => ({ vibe: v, item, reason, gendered: false }))
        .filter(o => wantArts.includes(garmentVariant(slot, o.item, warmth)) && !avoidArts.includes(garmentVariant(slot, o.item, warmth)));
      if (near.length) { asked = near; break; }
    }
  }
  const usable = asked.length ? asked : usable0;
  const pool0 = usable.length ? usable : options;
  const wanted = vibe === 'minimal' ? ['minimal', 'elegant'] : [vibe || 'casual'];
  let pool = pool0.filter(o => o.styles.some(st => wanted.includes(st)));
  if (new Set(pool.map(o => o.key)).size < 4) {
    const extra = pool0.filter(o => !pool.includes(o) && o.styles.includes('casual'));
    pool = pool.flatMap(o => [o, o]).concat(extra);
  }
  if (!pool.length) pool = pool0.filter(o => o.styles.includes('casual'));
  if (!pool.length) pool = pool0;
  if (genderKey !== 'unisex') pool = pool.flatMap(o => (o.gendered ? [o, o, o] : [o]));
  pool = pool.map((o, i) => [hashStr(`${i}|${slot}|${bandKey}|${genderKey}`), o]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const dayNum = Math.floor(Date.parse(String(seed).slice(0, 10)) / 86400000);
  const day = Number.isFinite(dayNum) ? dayNum : hashStr(String(seed));
  const tempStep = Number.isFinite(feelsLike) ? Math.floor(feelsLike / 2) : 0;
  const idx = (((day + tempStep + hashStr(`${slot}|${bandKey}|${genderKey}`)) % pool.length) + pool.length) % pool.length;
  let pick = pool[idx];
  if (roll > 0) {
    const uniq = [];
    for (const o of [...pool, ...pool0]) if (!uniq.some(u => u.key === o.key)) uniq.push(o);
    const start = Math.max(0, uniq.findIndex(u => u.key === pick.key));
    pick = uniq[(start + roll) % uniq.length];
  }
  return pick.base ? base : { item: pick.item, reason: c => pick.reason.replace('{t}', c.feelsLike) };
}
const AVOID_GROUPS = [['puffer', 'pufferw', 'parka'], ['coat', 'wrapcoat'], ['jacket', 'cropjacket'], ['blazer', 'blazerw'],
  ['shirt', 'shortshirt', 'blouse'], ['shorts', 'minishorts'], ['sunglasses', 'catglasses']];
function ownedFitsPlan(occ) {
  const off = new Set(expandAvoid(occ.avoid));
  const [min] = occ.formality || [1];
  return item => {
    const f = itemFormality(item);
    if (item.category === 'yanina') return !off.has(itemLook(item).art);
    if (occ.sport === 'only') return f < 3 && !off.has(itemLook(item).art);
    if (isFormality(item.formality)) return f >= min && !(occ.comfort && off.has(itemLook(item).art));
    return f >= min && !off.has(itemLook(item).art);
  };
}
function expandAvoid(list) {
  const out = new Set(list || []);
  for (const a of list || []) for (const g of AVOID_GROUPS) if (g.includes(a)) g.forEach(x => out.add(x));
  return [...out];
}
const BRIGHT_COLORS = ['#e2564c', '#2f8f8a', '#e9b44c', '#3e8fee', '#b7473b', '#7b4fa3', '#ff8a4c'];
function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
}
function saturation(hex) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return Math.max(...c) - Math.min(...c);
}
function toneColor(tone, color, palette, hash) {
  if (tone === 'dark') {
    const dark = (palette || []).filter(c => luminance(c) < 110);
    if (dark.length) return dark[hash % dark.length];
    return luminance(color) < 110 ? color : shade(color, -0.55);
  }
  if (tone === 'light') {
    const light = (palette || []).filter(c => luminance(c) > 190);
    if (light.length) return light[hash % light.length];
    return luminance(color) > 190 ? color : shade(color, 0.6);
  }
  if (tone === 'bright') {
    const vivid = (palette || []).filter(c => saturation(c) > 90);
    return vivid.length ? vivid[hash % vivid.length] : BRIGHT_COLORS[hash % BRIGHT_COLORS.length];
  }
  return color;
}
function coldLevel(temp) {
  if (temp <= -18) return 3;
  if (temp <= -12) return 2;
  if (temp <= -6) return 1;
  return 0;
}
function generateOutfit({ feelsLike, wind, rainMax, gender, lang, comfort = 0, vibe = 'casual', seed = '', kind = null, wardrobeOnly = false, memory = null, adjust = null, shift = 0, late = false, uv = null, occasion = null, rotate = false, shown = null }, allItems = [], locks = {}) {
  const occ = OCCASIONS[occasion] || null;
  const adj0 = adjust || {};
  const adj = occ ? { ...adj0, avoid: [...(adj0.avoid || []), ...occ.avoid], want: [...(adj0.want || []), ...(occ.want || [])] } : adj0;
  if (occ && occ.vibe && !adj0.vibe) vibe = occ.vibe;
  const outLang = lang || 'tr';
  const language = outLang === 'tr' ? 'tr' : 'en';
  const L = s => tx(outLang, s);
  const PH = { feelsLike: '{t}', wind: '{w}', rainMax: '{r}' };
  const X = EXTRAS[language];
  const feltWeather = feelsLike + comfort;
  const memoryShift = memory === 'cold' ? -4 : memory === 'warm' ? 4 : 0;
  const felt = feltWeather + memoryShift + shift;
  const bandKey = getBand(felt);
  const coldWeather = coldLevel(feltWeather);
  const cold = coldLevel(felt);
  const extremeHeat = felt >= 35;
  const I = INTENSITY[language];
  const genderKey = ['unisex', 'kadin', 'erkek'].includes(gender) ? gender : 'unisex';
  const rows = clone(BASE[language][bandKey][genderKey]);
  const wardrobeItems = genderKey === 'unisex' ? allItems.slice()
    : allItems.filter(i => !i.gender || i.gender === 'unisex' || i.gender === genderKey);
  const onlyMine = wardrobeOnly && wardrobeItems.length > 0;
  const planFit = occ ? ownedFitsPlan(occ) : null;
  if (planFit && !onlyMine) {
    for (let i = wardrobeItems.length - 1; i >= 0; i--) if (!planFit(wardrobeItems[i])) wardrobeItems.splice(i, 1);
  }

  const snowFall = rainMax >= 50 && feelsLike <= -3;
  const snowy = kind === 'snow' || snowFall;
  const rainy = rainMax >= 50 && !snowFall;
  const freezing = bandKey === 'dondurucu' || snowy;
  const hasUv = typeof uv === 'number' && isFinite(uv);
  const sunny = !late && !rainy && (hasUv
    ? uv >= 6 || (bandKey === 'cok_sicak' && uv >= 3)
    : bandKey === 'cok_sicak' || (bandKey === 'sicak' && (kind === 'clear' || kind === 'partly')));
  const lightSun = !late && !rainy && !sunny && (hasUv ? uv >= 3 : kind === 'clear' && (bandKey === 'serin' || bandKey === 'ilik'));
  const fixed = new Set(); // slots whose text the weather rules set; variants don't override them

  const windOnJacket = wind >= 20 && !!rows.dis;
  if (wind >= 20 && !rows.dis) { applyWind(rows, wind, language); fixed.add('dis'); }
  const shoeRoll = (adj.reroll || 0) + ((adj.slotRolls || {}).ayak || 0);
  const pickShoe = list => {
    const art = it => garmentVariant('ayak', it, BAND_WARMTH[bandKey]);
    const ok = list.filter(it => !expandAvoid(adj.avoid).includes(art(it)));
    const asked = ok.filter(it => (adj.want || []).includes(art(it)));
    const pool = asked.length ? asked : ok.length ? ok : list;
    return pool[shoeRoll % pool.length];
  };
  if (rainy) {
    applyRain(rows, bandKey, rainMax, language); fixed.add('ayak'); fixed.add('yanina');
    const alts = COLD_BANDS.includes(bandKey) ? X.rain_shoes_cold : WARM_BANDS.includes(bandKey) && bandKey !== 'ilik' ? X.rain_shoes_hot : X.rain_shoes_mild;
    rows.ayak = { ...rows.ayak, item: pickShoe(alts), swappable: true };
  }
  if (snowy) { rows.ayak = { item: pickShoe(X.snow_shoes), reason: () => X.snow_shoe[1], swappable: true }; fixed.add('ayak'); }
  const pickAccessory = pool => {
    const wantVibe = vibe === 'minimal' ? 'elegant' : vibe || 'casual';
    const fits = (pool || []).filter(([, item, , g]) => (!g || g === genderKey) && !(late && accessoryArts(item).some(a => ['cap', 'bucket', 'strawhat'].includes(a))));
    const mine = fits.filter(([v]) => v === wantVibe);
    const ordered = mine.concat(fits.filter(e => !mine.includes(e)));
    if (!ordered.length) return null;
    const roll = (adj.reroll || 0) + ((adj.slotRolls || {}).yanina || 0);
    const start = mine.length ? hashStr(`${seed}|acc`) % mine.length : 0;
    const [, item, reason] = ordered[(start + roll) % ordered.length];
    return { item, reason: () => reason, swappable: true };
  };
  let accKinds = null;
  if (freezing && rainy) { rows.yanina = { item: X.cold_rain_acc[0], reason: () => X.cold_rain_acc[1] }; accKinds = ['umbrella']; }
  else if (rainy) accKinds = ['umbrella'];
  else if (freezing) { rows.yanina = { item: X.cold_acc[0], reason: () => X.cold_acc[1] }; fixed.add('yanina'); accKinds = ['beanie', 'scarf']; }
  else if (sunny) { rows.yanina = pickAccessory(X.sun_accs); fixed.add('yanina'); accKinds = ['sunglasses', 'catglasses', 'cap', 'bucket', 'strawhat']; }
  else if (lightSun && !rows.yanina && (WARM_BANDS.includes(bandKey) || bandKey === 'serin')) {
    rows.yanina = bandKey === 'serin' ? { item: X.cool_sun_acc[0], reason: () => X.cool_sun_acc[1] } : pickAccessory(X.sun_light);
    fixed.add('yanina'); accKinds = ['sunglasses', 'catglasses'];
  }
  else if (WARM_BANDS.includes(bandKey) && !rows.yanina) {
    rows.yanina = pickAccessory(X.style_acc); fixed.add('yanina'); accKinds = ['bag', 'tote', 'crossbody', 'belt', 'watch', 'cap', 'bucket'];
  }

  const weatherAcc = accKinds || (COLD_BANDS.includes(bandKey) && (feltWeather <= 5 || wind >= 20) ? ['scarf', 'beanie'] : []);
  if (onlyMine) {
    const style = ['bag', 'tote', 'crossbody', 'watch', 'belt'].concat(COLD_BANDS.includes(bandKey) || bandKey === 'serin' ? ['scarf', 'beanie'] : []);
    accKinds = [...new Set(weatherAcc.concat(style))];
    if (!rows.yanina) rows.yanina = { item: '', reason: '' };
  }
  const ctx = { feelsLike, wind, rainMax };
  const needsRain = rainy || snowy;
  const needsWind = wind >= 20;
  const pickOpts = { bandKey, needsRain, needsWind, allowArts: { yanina: accKinds || ['__none__'] }, preferArts: { yanina: weatherAcc }, relaxed: onlyMine, planFit: onlyMine ? planFit : null, seed: String(seed || '') + (adj.reroll ? `#${adj.reroll}` : ''), rotate, shown };
  const optional = (OPTIONAL_SLOTS[bandKey] || []).filter(k => !rows[k]);
  const picks = pickWardrobeOutfit(wardrobeItems, SLOT_ORDER.filter(k => rows[k] || optional.includes(k)), pickOpts, locks);
  for (const k of optional) if (picks[k]) rows[k] = { item: picks[k].name, reason: '' };
  if (bandKey === 'ilik' && rows.ustune && rows.dis) {
    if (needsWind || needsRain || (picks.dis && !picks.ustune)) { delete rows.ustune; delete picks.ustune; }
    else { delete rows.dis; delete picks.dis; }
  }
  const pickedItems = Object.values(picks);
  const tips = onlyMine ? wardrobeTips({ rows, picks, bandKey, needsRain, needsWind, language, L }) : [];
  if (onlyMine) for (const k of SLOT_ORDER) if (!picks[k]) delete rows[k];

  const ownedUpperArts = UPPER.filter(k => picks[k]).map(k => itemLook(picks[k]).art);
  for (const key of SLOT_ORDER) {
    if (!rows[key] || picks[key] || fixed.has(key)) continue;
    const roll = (adj.reroll || 0) + ((adj.slotRolls || {})[key] || 0);
    rows[key] = { ...chooseVariant(rows[key], { language, bandKey, slot: key, genderKey, vibe, seed, avoidArts: ownedUpperArts.concat(expandAvoid(adj.avoid)), wantArts: adj.want || [], warmth: BAND_WARMTH[bandKey], feelsLike, roll, occ }), swappable: true };
  }
  if (windOnJacket && rows.dis && !picks.dis) {
    const swappable = rows.dis.swappable;
    applyWind(rows, wind, language);
    rows.dis.swappable = swappable;
  }

  const isMid = (slot, item) => MID_ARTS.includes(garmentVariant(slot, item, BAND_WARMTH[bandKey]));
  const split = rows.ust && !picks.ust ? (LAYER_SPLIT[language] || {})[rows.ust.item] : null;
  if (split) {
    const { reason: comboReason, swappable } = rows.ust;
    const thermal = /termal|thermal|içlik/i.test(split[0]);
    rows.ust = { item: split[0], reason: () => (thermal ? X.base_thermal[1] : X.base_plain_reason), swappable };
    if (!picks.ustune) rows.ustune = { item: split[1], reason: comboReason, stripLead: true, swappable };
  } else if (rows.ust && !picks.ust && rows.ustune && !picks.ustune && isMid('ust', rows.ust.item)) {
    if (bandKey === 'dondurucu') {
      rows.ustune = { ...rows.ust, stripLead: true };
      rows.ust = { item: X.base_thermal[0], reason: () => X.base_thermal[1], swappable: rows.ustune.swappable };
    } else {
      delete rows.ustune;
    }
  }
  if (picks.ust && rows.ustune && !picks.ustune && MID_ARTS.includes(itemLook(picks.ust).art)) delete rows.ustune;
  if (bandKey === 'soguk' && rows.ust && !picks.ust && !rows.ustune && !isMid('ust', rows.ust.item)) {
    const roll = (adj.reroll || 0) + ((adj.slotRolls || {}).ustune || 0);
    rows.ustune = { ...chooseVariant({ item: language === 'tr' ? 'İnce yün hırka' : 'Fine wool cardigan', reason: () => REASONS.wool_warm[language === 'tr' ? 0 : 1] }, { language, bandKey, slot: 'ustune', genderKey, vibe, seed, avoidArts: expandAvoid(adj.avoid), wantArts: adj.want || [], warmth: BAND_WARMTH[bandKey], feelsLike, roll, occ }), swappable: true, stripLead: false };
  }

  const ownBottom = picks.alt ? itemLook(picks.alt).art : null;
  const bottomArt = ownBottom || (rows.alt ? garmentVariant('alt', rows.alt.item, BAND_WARMTH[bandKey]) : null);
  if (ONE_PIECE.includes(bottomArt) && rows.ust) {
    if (WARM_BANDS.includes(bandKey) || bandKey === 'serin') { delete rows.ust; delete picks.ust; }
    else if (ownBottom === 'dress' && !picks.ust) rows.ust = { item: X.dress_cold_top[0], reason: () => X.dress_cold_top[1] };
  }
  if (rows.ustune && !picks.ustune) {
    const midArt = garmentVariant('ustune', rows.ustune.item, BAND_WARMTH[bandKey]);
    if (ownedUpperArts.includes(midArt)) delete rows.ustune;
    else if (bandKey === 'dondurucu' && picks.dis && (picks.dis.warmth || 3) >= 5) { const sm = X['soft_mid_' + genderKey] || X.soft_mid; rows.ustune = { item: sm[0], reason: () => sm[1] }; }
  }

  if (cold >= 2 && rows.dis && !picks.dis) {
    const windNote = (fixed.has('dis') || windOnJacket) && typeof rows.dis.reason === 'function' ? rows.dis.reason(PH) : '';
    rows.dis = { item: I.deep_coat[0], reason: () => I.deep_coat[1] + (windNote ? `. ${windNote}` : '') };
  }
  if (!picks.yanina && !rainy && !onlyMine) {
    if (cold >= 3) rows.yanina = { item: I.l3_acc[0], reason: () => I.l3_acc[1] };
    else if (cold >= 2) rows.yanina = { item: I.l2_acc[0], reason: () => I.l2_acc[1] };
    else if (extremeHeat && !late) rows.yanina = { item: I.heat_acc[0], reason: () => I.heat_acc[1] };
  }
  let learnNote = '';
  if (memory === 'cold' && !['sicak', 'cok_sicak'].includes(bandKey)) {
    if (!rows.ustune && !onlyMine) {
      if (rows.ust && !picks.ust && isMid('ust', rows.ust.item)) {
        rows.ustune = { ...rows.ust, stripLead: true };
        rows.ust = { item: X.base_thermal[0], reason: () => X.base_thermal[1], swappable: rows.ustune.swappable };
      } else if (!(picks.ust && MID_ARTS.includes(itemLook(picks.ust).art))) {
        rows.ustune = { item: X.learn_mid[0], reason: () => X.learn_mid[1] };
      }
    }
    if (rows.ust && !/termal|thermal|içlik/i.test(rows.ust.item)) learnNote = X.learn_cold_note;
  } else if (memory === 'warm') {
    if (rows.ustune && !picks.ustune) delete rows.ustune;
    learnNote = X.learn_warm_note;
  }
  const notes = {};
  if (learnNote && rows.ust) notes.ust = learnNote;
  if (cold >= 1) { notes.alt = I.thermal_legs; notes.ayak = I.wool_socks; }
  if (cold >= 3) notes.ust = (notes.ust || '') + I.l3_layers;
  if (wind >= 50 && COLD_BANDS.includes(bandKey)) notes.dis = I.gale;

  const output = [];
  const usedReasons = new Set();
  for (const key of SLOT_ORDER) {
    const r = rows[key];
    if (!r) continue;
    let item = r.item;
    let reason = typeof r.reason === 'function' ? r.reason(PH) : r.reason;
    let fromWardrobe = false;
    let color = null;
    let patterned = false;
    let itemId = null;
    let options = [];

    const match = picks[key];
    if (match) {
      item = match.name;
      fromWardrobe = true;
      color = isValidColor(match.color) ? COLORS[match.color].hex : null;
      patterned = match.pattern === 'desenli';
      itemId = match.id;
      options = slotOptionIds(wardrobeItems, key, pickOpts);
      reason = wardrobeReason(match, PH, needsRain, needsWind, key, language, pickedItems, BAND_WARMTH[bandKey], outLang);
      if (key === 'yanina' && freezing && !rainy) {
        const accArt = itemLook(match).art;
        reason += L(accArt === 'beanie' ? X.acc_rest_scarf : accArt === 'scarf' ? X.acc_rest_hat : X.acc_rest_all);
      }
      if (key === 'alt' && ['skirt', 'shorts', 'minishorts', 'dress'].includes(itemLook(match).art)) {
        if (COLD_BANDS.includes(bandKey)) reason += L(X.tights_cold);
        else if (bandKey === 'serin') reason += L(X.tights_cool);
      }
    }

    if (notes[key] && !(key === 'alt' && /termal|thermal|tayt|tights|leggings/i.test(item + reason)) && !(key === 'ayak' && /yün çorap|wool socks/i.test(item + reason))) reason = (reason && !/[.!?。！？।]$/.test(reason) ? reason + (match ? L('.') : '.') : reason) + (match ? L(notes[key]) : notes[key]);

    let look = match ? itemLook(match) : { art: garmentVariant(key, item, BAND_WARMTH[bandKey]), color: null, color2: null, patternType: 'solid', details: {} };
    if (!match && GENDER_ART[genderKey] && GENDER_ART[genderKey][look.art]) look.art = GENDER_ART[genderKey][look.art];
    const pal = GENDER_PALETTE[genderKey] && GENDER_PALETTE[genderKey][look.art];
    const colorHash = hashStr(`${seed}|${key}|${look.art}|${adj.reroll || 0}|${(adj.slotRolls || {})[key] || 0}`);
    if (!match && pal) look.color = pal[colorHash % pal.length];
    if (!match && adj.tone && !GLASSES.includes(look.art)) look.color = toneColor(adj.tone, look.color || garmentDefaultColor(look.art), pal, colorHash);
    if (GLASSES.includes(look.art)) look = { ...look, lens: WARM_BANDS.includes(bandKey) && bandKey !== 'ilik' ? 'light' : 'dark' };
    const colorRule = match ? 'fixed' : COLOR_WORD.test(item) ? 'fixed' : ACCENT_WORD.test(item) ? 'accent' : 'free';
    if (!match && colorRule === 'fixed' && !GLASSES.includes(look.art)) {
      const named = namedColor(item, look.art);
      if (named) look = { ...look, color: named };
    }
    if (key === 'yanina' && !match) {
      const g = GENDER_ART[genderKey] || {};
      look = { ...look, accArts: accessoryArts(item).map(a => g[a] || a) };
    }
    if (match) color = look.color;
    const art = look.art;
    if (!match && usedReasons.has(reason)) {
      const alt = (SLOT_REASONS[key] || []).map(k => REASONS[k][language === 'tr' ? 0 : 1]).find(x => !usedReasons.has(x));
      if (alt) reason = alt;
    }
    usedReasons.add(reason);
    if (!match) { item = L(item); reason = L(reason); }
    if (r.stripLead) reason = reason.replace(/^[^.]*\{t\}°\.\s*/, '');
    reason = fillTemplate(reason, ctx);
    output.push({ slotKey: key, art, look, icon: SLOT_ICON[key], label: slotLabel(key, outLang), item, reason, fromWardrobe, color, patterned, itemId, options, colorRule, locked: !!(match && locks[key] === match.id), swappable: !match && !!r.swappable });
  }

  if (onlyMine && picks.yanina) {
    const WEATHER_ACC = ['scarf', 'beanie', 'umbrella', 'sunglasses', 'catglasses', 'cap', 'bucket', 'strawhat'];
    const STYLE_ACC = ['bag', 'tote', 'crossbody', 'watch', 'belt'];
    if (WEATHER_ACC.includes(itemLook(picks.yanina).art)) {
      const extras = wardrobeItems.filter(i => i.category === 'yanina' && i.id !== picks.yanina.id && STYLE_ACC.includes(itemLook(i).art) && (!planFit || planFit(i)));
      let best = null, bestScore = -Infinity;
      for (const it of extras) {
        const sc = outfitColorScore(pickedItems.concat(it)) - (leatherClash(it, picks.ayak) ? 5 : 0) + ((hashStr(`${seed}|${it.id}|${adj.reroll || 0}`) % 100) / (rotate ? 60 : 1000)) - (rotate ? restCost(it, seed, extras.length) + (shown && shown.has(it.id) ? 1.2 : 0) : 0);
        if (sc > bestScore) { bestScore = sc; best = it; }
      }
      if (best && !leatherClash(best, picks.ayak)) {
        const look = itemLook(best);
        output.push({ slotKey: 'yanina', art: look.art, look, icon: SLOT_ICON.yanina, label: slotLabel('yanina', outLang), item: best.name, reason: '', fromWardrobe: true, color: look.color, patterned: best.pattern === 'desenli', itemId: best.id, options: [], colorRule: 'fixed', locked: false, swappable: false, extra: true });
      }
    }
  }

  const labelKey = coldWeather >= 2 ? 'extreme_cold' : coldWeather === 1 ? 'very_cold' : feltWeather >= 35 ? 'extreme_hot' : getBand(feltWeather);
  return { bandKey, intensity: labelKey, bandLabel: bandLabel(labelKey, outLang), rows: output, tips, wardrobeOnly: onlyMine };
}
function colorPartner(item, others) {
  if (!isValidColor(item.color) || COLORS[item.color].neutral) return null;
  let best = null, bestScore = 0.8;
  for (const o of others) {
    if (o === item || !isValidColor(o.color)) continue;
    const sc = pairScore(item.color, o.color);
    if (sc >= bestScore) { best = o; bestScore = sc; }
  }
  return best;
}
function wardrobeReason(item, ctx, needsRain, needsWind, slotKey, lang, picked = [], desired = 3, outLang = lang) {
  const partner = colorPartner(item, picked);
  const diff = (item.warmth || 3) - desired;
  const isAcc = slotKey === 'yanina';
  if (lang === 'en') {
    const L = s => tx(outLang, s);
    const bits = [L(isAcc ? 'Goes with today' : diff < -1 ? 'A bit thin for {t}°' : diff > 1 ? 'A bit warm for {t}°' : 'Right warmth for {t}°')];
    if (needsRain && slotKey === 'ayak') bits.push(L(item.rainOk ? 'handles rain' : 'not waterproof'));
    if (needsWind && slotKey === 'dis' && item.windproof) bits.push(L('blocks wind'));
    if (partner) bits.push(L('{c} pairs well with your {n}').replace('{c}', colorName(item.color, outLang).toLocaleLowerCase(outLang)).replace('{n}', partner.name));
    return bits.join(L(', ')) + L('.');
  }
  const bits = [isAcc ? 'Bugüne uygun' : diff < -1 ? `Hissedilen ${ctx.feelsLike}° için biraz ince kalabilir` : diff > 1 ? `Hissedilen ${ctx.feelsLike}° için biraz kalın` : `Hissedilen ${ctx.feelsLike}° için kalınlığı tam`];
  if (needsRain && slotKey === 'ayak') bits.push(item.rainOk ? 'yağmura dayanıklı' : 'su geçirmez değil');
  if (needsWind && slotKey === 'dis' && item.windproof) bits.push('rüzgar kesiyor');
  const color = partner ? `${colorName(item.color, 'tr').toLocaleLowerCase('tr')}, ${partner.name} ile iyi gider` : '';
  return bits.join(', ') + (color ? `; ${color}` : '') + '.';
}
const TIP_TEXT = {
  tr: {
    add_layer: 'Bu hava için üstün ince kalıyor. Üstüne hırka veya kalın bir kat daha al.',
    add_coat: 'Dolabında bu soğuğa uygun bir mont yok. Dışarıda uzun kalacaksan kalın bir mont şart.',
    add_mid: 'Montunun altına bir hırka ya da polar eklersen daha sıcak olur.',
    thin_top: '{n} bu soğuk için ince. Altına termal ya da üstüne bir kazak giy.',
    thin_bottom: 'Altın bu hava için ince kalıyor. Altına tayt veya termal giyebilirsin.',
    no_bottom: 'Dolabında bu havaya uygun bir alt yok.',
    no_shoe: 'Dolabında bu havaya uygun bir ayakkabı yok.',
    thin_shoe: 'Ayakkabın bu soğuk için ince, kalın çorap giy.',
    open_shoe: '{n} bu soğukta olmaz, kapalı bir ayakkabı ya da bot giy.',
    too_warm: '{n} bugün için kalın, bunaltabilir. Daha ince bir şey varsa onu seç.',
    wet_shoe: '{n} su geçirmez değil, yağmurda ıslanabilir.',
    wind: '{n} rüzgarı kesmiyor, altına bir kat daha al.',
    umbrella: 'Yağmur bekleniyor, yanına bir şemsiye al.',
    cold_acc: 'Bere, atkı ve eldiven de al.',
    all_good: 'Dolabındakiler bu havaya gayet uygun, ekstra bir şeye gerek yok.',
  },
  en: {
    add_layer: 'Your top is thin for this weather. Add a cardigan or another warm layer on top.',
    add_coat: "There's no coat in your wardrobe for this cold. If you'll be out long, you need a warm one.",
    add_mid: "A cardigan or fleece under your coat would keep you warmer.",
    thin_top: '{n} is thin for this cold. Wear thermals under it or a sweater over it.',
    thin_bottom: 'Your bottoms are thin for this weather. Wear leggings or thermals underneath.',
    no_bottom: 'Nothing in your wardrobe fits as bottoms for this weather.',
    no_shoe: 'No shoes in your wardrobe fit this weather.',
    thin_shoe: 'Your shoes are light for this cold, wear thick socks.',
    open_shoe: "{n} won't work in this cold, wear closed shoes or boots.",
    too_warm: '{n} is warm for today and may make you sweat. Pick something thinner if you have it.',
    wet_shoe: "{n} isn't waterproof and may get wet in the rain.",
    wind: "{n} doesn't block the wind, add a layer underneath.",
    umbrella: 'Rain is expected, take an umbrella.',
    cold_acc: 'Take a beanie, scarf and gloves too.',
    all_good: 'Your clothes suit this weather well, nothing else needed.',
  },
};
function wardrobeTips({ rows, picks, bandKey, needsRain, needsWind, language, L = s => s }) {
  const T0 = TIP_TEXT[language] || TIP_TEXT.tr;
  const T = Object.fromEntries(Object.entries(T0).map(([k, v]) => [k, L(v)]));
  const desired = BAND_WARMTH[bandKey];
  const w = it => (it ? it.warmth || 3 : 0);
  const tips = [];
  const cold = COLD_BANDS.includes(bandKey);
  const uppers = UPPER.map(k => picks[k]).filter(Boolean);
  const warmestUpper = Math.max(0, ...uppers.map(w));
  if (cold && rows.dis && !picks.dis) tips.push(T.add_coat);
  else if (uppers.length && warmestUpper < desired - 1) tips.push(T.add_layer);
  else if (cold && picks.dis && !picks.ustune && w(picks.dis) < desired) tips.push(T.add_mid);
  if (cold && picks.ust && !picks.ustune && w(picks.ust) < desired - 2 && warmestUpper >= desired - 1) tips.push(T.thin_top.replace('{n}', picks.ust.name));
  if (rows.alt && !picks.alt) tips.push(T.no_bottom);
  else if (picks.alt && w(picks.alt) < desired - 1) tips.push(T.thin_bottom);
  if (rows.ayak && !picks.ayak) tips.push(T.no_shoe);
  else if (picks.ayak && (cold || bandKey === 'serin') && itemLook(picks.ayak).art === 'sandal') tips.push(T.open_shoe.replace('{n}', picks.ayak.name));
  else if (picks.ayak && cold && w(picks.ayak) < desired - 1) tips.push(T.thin_shoe);
  for (const k of SLOT_ORDER) {
    const it = picks[k];
    if (it && k !== 'yanina' && w(it) > desired + 1) tips.push(T.too_warm.replace('{n}', it.name));
  }
  if (needsRain && picks.ayak && !picks.ayak.rainOk) tips.push(T.wet_shoe.replace('{n}', picks.ayak.name));
  if (needsWind && !WARM_BANDS.includes(bandKey) && picks.dis && !picks.dis.windproof) tips.push(T.wind.replace('{n}', picks.dis.name));
  if (needsRain && rows.yanina && !picks.yanina && bandKey !== 'dondurucu') tips.push(T.umbrella);
  if (bandKey === 'dondurucu' && !picks.yanina) tips.push(T.cold_acc);
  if (!tips.length) tips.push(T.all_good);
  return tips;
}
return { OCCASIONS, TIP_TEXT, generateOutfit };
})();
const ENGINE_VERSION = '1.0';
const MAX_CATALOG = 600;
const MAX_OUTFITS = 6;
const SLOT_CODES = { top: 'ust', mid: 'ustune', outer: 'dis', bottom: 'alt', shoes: 'ayak', accessory: 'yanina' };
const SLOT_NAMES = Object.fromEntries(Object.entries(SLOT_CODES).map(([k, v]) => [v, k]));
const FITS = { women: 'kadin', men: 'erkek', unisex: 'unisex' };
const STYLES = ['casual', 'elegant', 'sporty', 'minimal', 'bold'];
const SILHOUETTES = ['slim', 'regular', 'relaxed', 'wide', 'oversized', 'cropped'];
const SKIES = ['clear', 'partly', 'cloudy', 'rain', 'snow', 'storm', 'fog'];
const OCCASION_KEYS = Object.keys(OCCASIONS);
const COLOR_ALIASES = {
  camel: 'bej', cream: 'beyaz', ivory: 'beyaz', offwhite: 'beyaz', 'off-white': 'beyaz', ecru: 'beyaz', tan: 'bej', sand: 'bej', stone: 'bej', nude: 'bej',
  taupe: 'bej', charcoal: 'gri', gray: 'gri', silver: 'gri', olive: 'haki', maroon: 'bordo', wine: 'bordo', rust: 'turuncu', mustard: 'sari',
  lilac: 'mor', lavender: 'mor', cognac: 'kahve', chocolate: 'kahve', indigo: 'denim', 'light blue': 'mavi', 'sky blue': 'mavi', teal: 'yesil',
};
const COLOR_LOOKUP = (() => {
  const map = { ...COLOR_ALIASES };
  for (const k of Object.keys(COLORS)) {
    map[k] = k;
    map[colorName(k, 'en').toLowerCase()] = k;
    map[colorName(k, 'tr').toLocaleLowerCase('tr')] = k;
  }
  return map;
})();
function colorKey(value) {
  if (!value) return null;
  const v = String(value).trim().toLocaleLowerCase('tr');
  return COLOR_LOOKUP[v] || COLOR_LOOKUP[v.replace(/\s+/g, '')] || null;
}
const clampInt = (v, lo, hi, dflt) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt; };
const num = (v, dflt = 0) => (Number.isFinite(Number(v)) ? Number(v) : dflt);
const text = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
function normalizeCatalog(catalog) {
  const warnings = [];
  const items = [];
  const seen = new Set();
  const list = Array.isArray(catalog) ? catalog.slice(0, MAX_CATALOG) : [];
  if (Array.isArray(catalog) && catalog.length > MAX_CATALOG) warnings.push(`catalog has more than ${MAX_CATALOG} items; only the first ${MAX_CATALOG} are used`);
  list.forEach((raw, n) => {
    if (!raw || typeof raw !== 'object') { warnings.push(`item ${n}: not an object, skipped`); return; }
    const id = text(raw.id, 80);
    const name = text(raw.name, 120);
    const category = SLOT_CODES[String(raw.slot || '').toLowerCase()];
    if (!id || !name || !category) { warnings.push(`item ${n}: needs id, name and a slot (${Object.keys(SLOT_CODES).join(', ')}), skipped`); return; }
    if (seen.has(id)) { warnings.push(`item ${id}: duplicate id, skipped`); return; }
    if (raw.inStock === false) return;
    seen.add(id);
    const kinds = STYLE_OPTIONS[category];
    let art = String(raw.kind || '').toLowerCase();
    if (art && !kinds.includes(art)) { warnings.push(`item ${id}: unknown kind "${raw.kind}", guessed from the name`); art = ''; }
    const color = colorKey(raw.color);
    if (raw.color && !color) warnings.push(`item ${id}: unknown color "${raw.color}"`);
    const pattern = ['stripes', 'checks', 'dots', 'floral', 'print'].includes(raw.pattern) ? raw.pattern : 'solid';
    items.push({
      id, name, category, art: art || undefined,
      color: color || undefined, color2: colorKey(raw.color2) || undefined,
      warmth: clampInt(raw.warmth, 1, 5, 3),
      formality: raw.formality == null ? undefined : clampInt(raw.formality, 1, 3, 2),
      gender: FITS[String(raw.fit || '').toLowerCase()] || 'unisex',
      patternType: pattern, pattern: pattern === 'solid' ? 'duz' : 'desenli', details: {},
      rainOk: raw.rainproof === true, windproof: raw.windproof === true,
      silhouette: SILHOUETTES.includes(String(raw.silhouette || '').toLowerCase()) ? String(raw.silhouette).toLowerCase() : undefined,
    });
  });
  return { items, warnings };
}
function gapOf(tip, rows, byId) {
  const s = String(tip || '');
  for (const [code, tmpl] of Object.entries(TIP_TEXT.en)) {
    if (code === 'all_good') continue;
    const [head, tail = ''] = tmpl.split('{n}');
    if (!tmpl.includes('{n}')) { if (s === tmpl) return { code }; continue; }
    if (s.startsWith(head) && s.endsWith(tail)) {
      const name = s.slice(head.length, s.length - tail.length);
      const row = rows.find(r => byId.get(r.itemId).name === name);
      return row ? { code, id: row.itemId } : { code };
    }
  }
  return null;
}
function today() { return new Date().toISOString().slice(0, 10); }
function buildOutfits(input = {}) {
  const { items, warnings } = normalizeCatalog(input.catalog);
  const w = input.weather || {};
  const c = input.customer || {};
  const fit = FITS[String(c.fit || '').toLowerCase()] || 'unisex';
  const style = STYLES.includes(c.style) ? c.style : 'casual';
  const occasion = OCCASION_KEYS.includes(c.occasion) ? c.occasion : null;
  if (c.occasion && !occasion) warnings.push(`unknown occasion "${c.occasion}" (use ${OCCASION_KEYS.join(', ')})`);
  const sky = SKIES.includes(w.sky) ? w.sky : null;
  const count = clampInt(input.count, 1, MAX_OUTFITS, 3);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(input.date || '')) ? input.date : today();
  const feelsLike = num(w.feelsLike, NaN);
  if (!Number.isFinite(feelsLike)) return { outfits: [], warnings: warnings.concat('weather.feelsLike is required') };
  if (!items.length) return { outfits: [], warnings: warnings.concat('the catalog has no usable items') };

  const byId = new Map(items.map(i => [i.id, i]));
  const includeIds = input.include == null ? [] : (Array.isArray(input.include) ? input.include : [input.include]).map(String).slice(0, 6);
  const locks = {};
  const pinnedAll = [];
  for (const id of includeIds) {
    const it = byId.get(id);
    if (!it) return { outfits: [], warnings: warnings.concat(`include "${id}" is not in the catalog (or not in stock)`) };
    if (locks[it.category]) { warnings.push(`include "${id}" takes the same slot as "${locks[it.category]}", only the first is used`); continue; }
    locks[it.category] = it.id;
    pinnedAll.push(it);
  }
  const pinned = pinnedAll[0] || null;
  const include = pinned ? pinned.id : null;
  const outfits = [];
  const seen = new Set();
  const seed = include ? `${date}|${include}` : date;
  const rotate = input.rotate === true;
  const shown = new Set();
  for (let roll = 0; roll < count * 3 + 4 && outfits.length < count; roll++) {
    const o = generateOutfit({
      feelsLike, wind: num(w.wind), rainMax: num(w.rain), uv: w.uv == null ? null : num(w.uv), kind: sky,
      gender: fit, lang: 'en', vibe: style, seed, late: !!w.evening, occasion, wardrobeOnly: true, rotate, shown: rotate ? shown : null,
      adjust: roll ? { reroll: roll } : null,
    }, items, locks);
    const rows = o.rows.filter(r => r.fromWardrobe && byId.has(r.itemId));
    if (!rows.length) continue;
    if (pinnedAll.some(p => !rows.some(r => r.itemId === p.id))) continue;
    const sig = rows.map(r => r.itemId).join('|');
    if (seen.has(sig)) continue;
    seen.add(sig);
    rows.forEach(r => shown.add(r.itemId));
    outfits.push({
      items: rows.map(r => {
        const it = byId.get(r.itemId);
        return { slot: SLOT_NAMES[r.slotKey], id: it.id, name: it.name, kind: r.art, color: it.color ? colorName(it.color, 'en').toLowerCase() : null };
      }),
      gaps: (o.tips || []).map(t => gapOf(t, rows, byId)).filter(Boolean),
    });
  }
  if (pinnedAll.length && !outfits.length) warnings.push(`include "${pinnedAll.map(p => p.id).join(', ')}" does not suit today's weather`);
  for (const p of pinnedAll) {
    if (outfits.length && outfits.every(o => o.gaps.some(g => g.id === p.id && g.code === 'open_shoe'))) {
      return { outfits: [], warnings: warnings.concat(`include "${p.id}" does not suit today's weather`) };
    }
    if (outfits.length && outfits.every(o => o.gaps.some(g => g.id === p.id))) {
      warnings.push(`include "${p.id}" is not ideal for today's weather: ${outfits[0].gaps.filter(g => g.id === p.id).map(g => g.code).join(', ')}`);
    }
  }
  return { outfits, warnings };
}
function stylistCandidates(outfits) {
  return outfits.map(o => ({
    rows: o.items.map(it => ({ slot: SLOT_CODES[it.slot], item: it.name, kind: it.kind, owned: true, colorRule: 'fixed', color: it.color })),
  }));
}
export { buildOutfits, stylistCandidates, ENGINE_VERSION };
