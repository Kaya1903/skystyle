// "See it worn": the image prompt for a look from the demo stores, built on the
// server from the catalog (never from text the browser sends). The image model gets
// the look's product photos (one by one, or on one board for the backup model) and
// this prompt, and returns a full-body photo of a model wearing all of it. Each piece's cut and hems are
// spelled out, or the model drifts to average cuts (cuffed jeans, slim legs).
import { STORES } from './eval_data.js';

const SLOT = { ust: 'top', ustune: 'mid', dis: 'outer', alt: 'bottom', ayak: 'shoes', yanina: 'accessory' };
const ORDER = ['top', 'mid', 'outer', 'bottom', 'shoes', 'accessory'];
const BOTTOM_CUT = {
  wide: 'with very wide full-length legs and long straight hems falling over the shoes (not cuffed)',
  relaxed: 'with relaxed straight full-length legs, hems not cuffed',
  oversized: 'with very baggy full-length legs, hems not cuffed',
  slim: 'with slim full-length legs, hems not cuffed',
  regular: 'with straight full-length legs, hems not cuffed',
  cropped: 'cropped just above the ankle',
};
const WORN_ON = {
  scarf: 'around {p} neck', beanie: 'on {p} head', sunglasses: 'on {p} face', catglasses: 'on {p} face',
  bag: 'on {p} shoulder', tote: 'on {p} shoulder', crossbody: 'worn across {p} body', watch: 'on {p} wrist',
  belt: 'at {p} waist', umbrella: 'closed, held in one hand', cap: 'on {p} head', bucket: 'on {p} head', strawhat: 'on {p} head',
};

// The prompt for one look. pieces: [{ name, slot, kind, silhouette }] in any order;
// who: 'woman' or 'man'. Returns { prompt, refPrompt }.
function lookPrompt(who, pieces) {
  const p = who === 'woman' ? 'her' : 'his';
  const has = slot => pieces.some(x => x.slot === slot);
  const parts = pieces.map(it => {
    const name = `the ${it.name.toLowerCase()}`;
    if (it.slot === 'mid') return `${name} over it`;
    if (it.slot === 'outer') return `${name} worn open over ${has('mid') ? 'both' : 'it'}`;
    if (it.slot === 'bottom') {
      if (['dress', 'skirt', 'shorts', 'minishorts', 'jumpsuit'].includes(it.kind)) return name;
      return `${name} ${BOTTOM_CUT[it.silhouette] || BOTTOM_CUT.regular}`;
    }
    if (it.slot === 'accessory') return `${name} ${(WORN_ON[it.kind] || 'with the look').replace('{p}', p)}`;
    return name;
  });
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
  const prompt = `Replace this product board with a single full-length fashion catalog photo of a young ${who} standing straight facing the camera. `
    + `${who === 'woman' ? 'She' : 'He'} fills the tall frame from the top of the head to the shoes, centered, with a little space above and below. `
    + `${who === 'woman' ? 'She' : 'He'} wears all of these exact pieces together: ${list}. `
    + "Keep every garment's color, material, cut and length identical to the board. Plain light grey studio background, soft even light, "
    + 'sharp focus, high detail, natural skin, realistic face and hands.';
  // The same request for a model that gets each product photo as its own reference.
  const refPrompt = prompt.replace('Replace this product board with a single', 'Using the product photos provided as references, make a single')
    .replace('identical to the board', 'identical to the reference photos') + ' Every piece from the reference photos must be visible on the person.';
  return { prompt, refPrompt };
}

// ids: the look's item ids. Returns { who, ids (in slot order), prompt } or null.
export function wornPrompt(ids) {
  if (!Array.isArray(ids) || ids.length < 2 || ids.length > 7) return null;
  for (const [store, { items }] of Object.entries(STORES)) {
    const found = ids.map(id => items.find(i => i.id === id));
    if (found.some(p => !p)) continue;
    if (new Set(ids).size !== ids.length) return null;
    const who = store === 'womens' ? 'woman' : 'man';
    const pieces = found.map(it => ({ id: it.id, name: it.name, slot: SLOT[it.category], kind: it.art, silhouette: it.silhouette }))
      .sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot));
    return { who, ids: pieces.map(x => x.id), ...lookPrompt(who, pieces) };
  }
  return null;
}

// A look from a real store (the widget): the names come from the store's own product
// pages, read by the server; the browser only says which slot and kind each piece is,
// and those must be from the fixed lists below.
// Tested on three real looks (24 December 2026): with each photo's piece named, and
// everything else in it ruled out, bags kept their shape, counted details their number,
// and the jewellery of the people in the shops' photos no longer came along.
const KIND_WORD = {
  tee: 'T-shirt', longsleeve: 'long sleeve top', tank: 'tank top', pufferw: 'puffer jacket', blazerw: 'blazer', trench: 'raincoat or trench coat', vest: 'sleeveless jacket',
  wrapcoat: 'wrap coat', chelsea: 'chelsea boots', flat: 'flat shoes', heel: 'heeled shoes', slide: 'slides', boot: 'boots', loafer: 'loafers', sneaker: 'sneakers', sandal: 'sandals', catglasses: 'sunglasses', minishorts: 'shorts', crossbody: 'bag', tote: 'tote bag', strawhat: 'straw hat', bucket: 'bucket hat',
};
const SLOT_WORD = { top: 'top', mid: 'layer over the top', outer: 'jacket or coat', bottom: 'bottom', shoes: 'shoes', accessory: 'accessory' };
const NO_LEGS = ['dress', 'skirt', 'shorts', 'minishorts', 'jumpsuit'];
// A shop can have a model of its own: an invented person, made once as a portrait and then
// given as image 1 with every look, so all its photos show the same face. Without one the
// image model falls back on the same average face for every shop.
export const MODELS = {
  w1: { who: 'woman', look: 'about 30 years old, light skin, straight dark blond hair in a chin-length bob with a side part, grey eyes, strong straight eyebrows, slim build' },
  w2: { who: 'woman', look: 'about 34 years old, deep brown skin, black hair cropped very short in natural curls, high cheekbones, dark brown eyes, slim athletic build' },
  w3: { who: 'woman', look: 'about 28 years old, East Asian, straight black shoulder-length hair with a full fringe, dark eyes, soft round face, slim build' },
  w4: { who: 'woman', look: 'about 45 years old, light olive skin, short wavy hair in natural salt-and-pepper grey, fine lines around brown eyes, medium build' },
  w5: { who: 'woman', look: 'about 27 years old, fair freckled skin, long copper-red hair in a loose low bun, green eyes, narrow face, tall slim build' },
  w6: { who: 'woman', look: 'about 31 years old, medium brown skin, long thick black hair in a single braid over one shoulder, large dark eyes, curvy fuller build' },
  w7: { who: 'woman', look: 'about 29 years old, golden brown skin, big loose dark curls to the shoulders, wide nose, full lips, medium build' },
  w8: { who: 'woman', look: 'about 52 years old, fair skin, smooth silver-white hair tied back low, blue eyes, sharp cheekbones, tall slim build' },
  w9: { who: 'woman', look: 'about 38 years old, light skin, long light brown hair with a centre part, brown eyes, round face, plus-size build' },
  w10: { who: 'woman', look: 'about 26 years old, very deep brown skin, long thin black braids tied back, dark eyes, long neck, slim build' },
  w11: { who: 'woman', look: 'about 41 years old, olive skin, dark brown hair in a sleek low ponytail, dark eyes, strong nose, medium build' },
  w12: { who: 'woman', look: 'about 33 years old, Southeast Asian, warm tan skin, long dark brown hair with soft waves, brown eyes, medium build' },
  w13: { who: 'woman', look: 'about 63 years old, light skin, short white hair swept to one side, blue-grey eyes, laughter lines, medium build' },
  w14: { who: 'woman', look: 'about 30 years old, fair skin, black hair in a short pixie cut, dark brown eyes, sharp jaw, athletic build' },
  m1: { who: 'man', look: 'about 30 years old, light skin, short dark brown hair, short trimmed beard, hazel eyes, medium build' },
  m2: { who: 'man', look: 'about 33 years old, deep brown skin, shaved head, short black beard, broad shoulders' },
  m3: { who: 'man', look: 'about 27 years old, East Asian, black medium-length hair parted in the middle, clean-shaven, slim build' },
  m4: { who: 'man', look: 'about 48 years old, olive skin, short grey hair and grey stubble, brown eyes, medium build' },
  m5: { who: 'man', look: 'about 29 years old, medium brown skin, thick black wavy hair, short full beard, dark eyes, medium build' },
  m6: { who: 'man', look: 'about 35 years old, fair freckled skin, short ginger hair and beard, blue eyes, broad build' },
  m7: { who: 'man', look: 'about 26 years old, light brown skin, short tight dark curls, clean-shaven, brown eyes, tall slim build' },
  m8: { who: 'man', look: 'about 60 years old, light skin, white hair combed back, short white beard, blue eyes, medium build' },
};
const modelOf = (id, who) => (typeof id === 'string' && Object.hasOwn(MODELS, id) && (!who || MODELS[id].who === who) ? MODELS[id] : null);
// The portrait itself. Plain clothes and no jewellery, so nothing of it ends up in a look.
export function modelPrompt(id) {
  const m = modelOf(id);
  if (!m) return null;
  return `A studio portrait of one invented adult ${m.who}, a fashion model who does not look like any real or famous person: ${m.look}. `
    + 'Head and shoulders, facing the camera straight on, relaxed neutral expression, eyes open, the whole face and hair visible and evenly lit. '
    + 'Wearing a plain white crew-neck T-shirt. No jewellery, glasses, hat, tattoos or visible make-up. '
    + 'Plain light grey studio background, soft even light, sharp focus, natural skin with real texture and small irregularities, no retouched look.';
}
// A piece by its name. The brand is there for its spelling: a loose thread made an O a Q.
// A name that only says "top" is filed as a long sleeve one; that guess must not reach the photo.
const typeOf = it => (it.kind === 'longsleeve' && !/long|lang|lunga|larga|uzun|henley|thermal|turtle|roll ?neck|coltrui/i.test(it.name) ? 'top' : KIND_WORD[it.kind] || it.kind || SLOT_WORD[it.slot]);
const called = it => `the ${typeOf(it)} "${it.name}"${it.brand ? ` (brand: ${it.brand})` : ''}`;
const span = (from, n) => (n === 1 ? `Image ${from}` : `Images ${Array.from({ length: n - 1 }, (_, k) => from + k).join(', ')} and ${from + n - 1}`);
function storeRecipe(who, pieces, model) {
  const [she, her] = who === 'woman' ? ['She', 'her'] : ['He', 'his'];
  const wear = it => {
    if (it.slot === 'mid') return ', worn over the top';
    if (it.slot === 'outer') return `, worn open, so what is under it stays visible${it.belt ? '; its own belt stays on it, undone and hanging from its loops' : ''}`; // only then: told about a belt, a coat without one got it
    // The photo decides the legs: our own guess of the cut made slim, cropped and barrel legs all straight.
    if (it.slot === 'bottom') return NO_LEGS.includes(it.kind) ? '' : ', with legs as wide and as long as in its photo, the same shape from hip to hem, ending where they end there';
    if (it.slot === 'shoes') return ', a pair, one on each foot';
    // How a bag is carried follows from its own handle: told "from her shoulder", a short one was drawn long.
    if (['bag', 'tote', 'crossbody'].includes(it.kind)) return `, carried the way its own handle allows: by exactly the handles seen in its photo, in their real number and length and with nothing added: in ${her} hand when they are short, from ${her} shoulder only when they are long enough; when its photo shows no handle or strap, ${who === 'woman' ? 'she' : 'he'} holds the bag itself in ${her} hand. In front of the arm, its whole front visible, in its real size and proportions`;
    if (it.slot === 'accessory' && WORN_ON[it.kind]) return `, ${WORN_ON[it.kind].replace('{p}', her)}`;
    return '';
  };
  // A piece can come with a few photos of its own: the first shows it best.
  let at = model ? 2 : 1;
  const list = pieces.map(it => {
    const from = at;
    at += it.shots;
    const ends = it.ends ? ` On the body it ends here: ${it.ends}.` : ''; // a photo of it lying flat doesn't tell
    if (it.shots === 1) return `Image ${from}: ${called(it)}${wear(it)}.${ends}`;
    return `${span(from, it.shots)}: one single piece, ${called(it)}, in ${it.shots} photos${wear(it)}. Image ${from} shows it best and decides its shape, color, fastening and details; the other${it.shots > 2 ? 's' : ''} only show${it.shots > 2 ? '' : 's'} how it hangs when worn or one part up close.${ends}`;
  });
  const barefoot = !pieces.some(it => it.slot === 'shoes');
  const intro = model
    ? `Make one full-length fashion catalog photo of the person in image 1 wearing exactly the pieces listed here, all together.\nImage 1: the person, an adult ${who}, ${model.look}. Keep this person's face, skin, hair and hairstyle, age and build the same, so that anyone sees it is the same person. Do not copy the clothes, pose or framing of image 1.\nEvery other image is there for ONE piece only:\n`
    : `Make one full-length fashion catalog photo of a young ${who} wearing exactly the pieces listed here, all together. Each reference image is there for ONE piece only:\n`;
  const others = model
    ? `Everything else in images 2 to ${at - 1} must be left out: the people in them, their faces and hair, the other clothes, belts, jewellery, phones, drinks and the background. Only the person in image 1 is in the new photo.\n`
    : `Everything else in a reference image must be left out: the person in it, their face and hair, the other clothes, belts, jewellery, phones, drinks and the background. The ${who} in the new photo is a different person who does not look like anyone in the references.\n`;
  return `${intro}${list.join('\n')}\n\n`
    + 'Copy each listed piece exactly: color, material, pattern, cut, length and proportions. Keep countable details the same number as in its image (buttons, studs, pockets, stones, stripes) and keep logos and lettering where they are, with the same letters; a brand name on a piece is spelled exactly as given here. '
    + 'Match every shade to its photo, undertone included (a greenish grey stays greenish). Shades stay as photographed; only when a piece\'s name says a clearly different color than its photo shows for that part (the name says green, the photo shows blue), follow the name.\n'
    + others
    + 'Whatever belongs to a listed piece stays on it: its own belt or tie belt (left hanging in its loops when the piece is worn open), hood, collar, buckles, straps, trims and labels.\n'
    + `Add nothing that is not on the list: no jewellery, separate belt, hat or extra layer that isn't listed.${barefoot ? ' No shoes are on the list: use plain flat black shoes that stay in the background.' : ''}\n`
    + `An ordinary person, not a giant or a fashion drawing: average height (about ${who === 'woman' ? '1.66' : '1.78'} m), about seven heads tall, so the head is not small for the body, with a neck, shoulders and limbs of normal size. Clothes sit on the body in a normal fit unless their cut says otherwise.\n`
    + `${she} faces the camera in a relaxed, natural stance: weight on one leg, shoulders loose, arms slightly bent, seen from chest height at a distance of about four metres. The whole person, from hair to shoes, takes up about four fifths of the height of the picture, with clear empty space above the head and below the shoes. Every listed piece stays in full view. Plain light grey studio background, soft even light, sharp focus, natural skin, realistic face and hands.`;
}
const SEASON = /^\s*(?:AW|SS|SP|FW|HS|SU|WI|PF|PS|[AS]\/[WS])[\s-]*(?:20)?\d{2}[A-Z]{0,5}\s*$/i; // a season in the brand field, as in widget.js
export const STORE_SLOTS = ORDER;
const KIND_RE = /^[a-z]{2,14}$/;
const SIL = Object.keys(BOTTOM_CUT);
export function storeWornPrompt(who, pieces, { model } = {}) {
  const person = model === undefined ? null : modelOf(model, who);
  if (model !== undefined && !person) return null;
  if (!['woman', 'man'].includes(who) || !Array.isArray(pieces) || pieces.length < 2 || pieces.length > 6) return null;
  const plain = (v, max) => String(v || '').replace(/[^\p{L}\p{N} '&.,()/-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  const clean = pieces.map((x, from) => ({
    from, name: plain(x.name, 80), brand: SEASON.test(x.brand) ? '' : plain(x.brand, 40),
    slot: ORDER.includes(x.slot) ? x.slot : null,
    kind: KIND_RE.test(String(x.kind || '')) ? x.kind : '',
    silhouette: SIL.includes(x.silhouette) ? x.silhouette : undefined,
    shots: Math.max(1, Math.min(3, Math.round(Number(x.shots)) || 1)), back: plain(x.back, 160), ends: x.slot === 'accessory' || (x.slot === 'bottom' && !NO_LEGS.includes(x.kind)) ? '' : plain(x.ends, 120), belt: x.belt === true,
  }));
  if (clean.some(x => !x.name || !x.slot)) return null;
  clean.sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot));
  // shots: how many photos each piece comes with; backs: what is only on its back. That is for the check
  // alone: told about it, the image model draws it on the front.
  // shaped: which pieces have a length that counts (not trousers, a finger more over the shoe is no fault).
  // tiny: which pieces are only a thin line in the photo (faultsOf).
  // order: which of the given pieces is image 1, 2, ... in the recipe (after the portrait, when there is one).
  return { refPrompt: storeRecipe(who, clean, person), pieces: clean.map(called), order: clean.map(x => x.from), barefoot: !clean.some(x => x.slot === 'shoes'), tiny: clean.map(x => x.kind === 'belt'), shots: clean.map(x => x.shots), backs: clean.map(x => x.back), ends: clean.map(x => x.ends), shaped: clean.map(x => x.slot !== 'accessory' && (x.slot !== 'bottom' || (NO_LEGS.includes(x.kind) && !/shorts/.test(x.kind)))) };
}

const text = { type: 'string' }, yes = { type: 'boolean' };
const object = properties => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const list = items => ({ type: 'array', items });
// ---- Which of a shop's photos of a product to work from. The first one is often a mood shot, the
// back, or another color, while a clear one of the front hangs further on. pickPrompt asks about every
// photo, picksOf chooses. Real cases: a jacket drawn from its back, so its front was made up; a T-shirt
// whose back print came on the chest; a bag with the stone of the next variant.
export function pickPrompt(piece, count) {
  return `These are ${count} photos from a shop's page of one product: ${piece}. Image 1 is the first photo, and so on. Other clothes and people in them are not for sale here. The word before the quoted name is our own guess of its type: when it does not fit, the name and what most photos show count.\n`
    + 'Say for every photo, about this one product only:\n'
    + 'product: yes when it shows this very product as named, in the color, stone or finish the name says; other when it shows another product, another color or variant, only the lining or an inner jacket that comes with it, or several variants together; unsure when the name leaves it open.\n'
    + 'side: which side of the product faces the camera. front, back, side, or detail for a close-up of one part of its front or side. A close-up of something on the back, such as a back print or the outside of the neck, is back. A garment lying flat or without a person has a front and a back too: the back has a higher, closed neckline, a neck label inside is only seen at the front, and closures, chest pockets and small chest logos are at the front. When one flat photo has a big print and another flat photo of the same garment has a small chest logo, the big print is the back.\n'
    + 'alone: true when the product is shown by itself, not worn and with nothing else in the photo.\n'
    + 'whole: true when the entire product can be seen: not cut off, not covered by arms, hair, a scarf, a bag or other clothes, not folded or seated.\n'
    + 'clear: 3 sharp, straight on and well lit; 2 usable; 1 far away, dark, at an angle, busy, or with a second person in it.\n'
    + 'adds: a design detail of the product that this photo shows and that a plain front view would miss, such as a stripe down the side of trousers or an unusual fastening. Not the fabric itself, and nothing that is on the back. Leave it empty when there is none.\n'
    + 'best: the number of the photo from which a tailor could copy the front of this product most exactly: largest in the photo, sharpest, least covered by hair, arms, jewellery or bags.\n'
    + 'own_belt: true only when a belt or tie belt that belongs to this product can be seen on it in one of the photos.\n'
    + 'ends: where the product ends on the body of the people who wear it in these photos, as exactly as you can: waist, hip, mid-thigh, just above the knee, below the knee, mid-calf, ankle or floor; for shoes how high the shaft comes. Add the form of the hem when it is special: gathered inwards like a bubble, ruffled, uneven, cut off raw. Leave it empty when nobody wears it in a photo and its hem is plain.\n'
    + 'back_design: what a customer sees only on the back of this product, such as a print or lettering. Leave it empty when the back is plain or not shown.';
}
export const PICK_SCHEMA = object({
  photos: list(object({ image: { type: 'integer' }, product: { type: 'string', enum: ['yes', 'other', 'unsure'] }, side: { type: 'string', enum: ['front', 'back', 'side', 'detail'] }, alone: yes, whole: yes, clear: { type: 'integer', enum: [1, 2, 3] }, adds: text })),
  best: { type: 'integer' }, own_belt: yes, ends: text, back_design: text,
});
// { photos: up to three places in the shop's list (from 0), the main one first, back }, or null when no
// photo shows the front of this product: then nobody can draw it. most: how many photos at most.
export function picksOf(answer, count, most = 3) {
  if (!answer || !Array.isArray(answer.photos)) return null;
  const seen = new Set(), all = answer.photos.filter(x => x && x.image >= 1 && x.image <= count && !seen.has(x.image) && seen.add(x.image) && x.product !== 'other');
  const worth = x => (x.product === 'yes' ? 8 : 0) + (x.alone && x.whole ? 6 : 0) + (x.whole ? 3 : 0) + x.clear + (x.image === answer.best ? 1.5 : 0);
  const best = l => [...l].sort((a, b) => worth(b) - worth(a) || a.image - b.image);
  const fronts = best(all.filter(x => x.side === 'front'));
  if (!fronts.length) return null;
  const main = fronts[0], out = [main];
  // One clear photo of the whole piece by itself is enough: every other one brings clothes that are not for
  // sale here, and their color or cut leaked into the piece. When it is not, a second one backs it up.
  const enough = main.alone && main.whole && main.clear === 3;
  const other = enough ? null : fronts.find(x => x !== main && x.alone !== main.alone && x.clear >= 2) || (main.whole && main.clear === 3 ? null : fronts.find(x => x !== main && x.clear >= 2));
  if (other) out.push(other);
  // A detail the front does not show, such as a stripe down the side; not for small pieces that are clear already.
  const extra = enough && most < 3 ? null : best(all.filter(x => ['side', 'detail'].includes(x.side) && String(x.adds || '').trim() && x.clear >= 2))[0];
  if (extra) out.push(extra);
  return { photos: out.slice(0, most).map(x => x.image - 1), back: String(answer.back_design || '').replace(/\s+/g, ' ').trim().slice(0, 160).replace(/[. ]+$/, ''), belt: answer.own_belt === true, ends: String(answer.ends || '').replace(/\s+/g, ' ').trim().slice(0, 120).replace(/[. ]+$/, '') };
}

// ---- The check: every new photo is compared with the shop's own photos before a shopper
// can see it. pieces: the names from storeWornPrompt, in the recipe's order. Image 1 is the
// new photo, then the pieces, and last the portrait of the shop's own model when it has one.
// Where the photos of each piece begin when image 1 is the new photo; the last number is the first free one.
const starts = (count, shots = []) => Array.from({ length: count }).reduce((l, _, i) => [...l, l[i] + (shots[i] || 1)], [2]);
export function checkPrompt(pieces, hasModel, shots = [], backs = [], ends = []) {
  const first = starts(pieces.length, shots);
  const list = pieces.map((p, i) => `${span(first[i], shots[i] || 1)}: ${p}${shots[i] > 1 ? `, the same single piece in ${shots[i]} photos; where they differ, image ${first[i]} counts. Answer for it once, as image ${first[i]}` : ''}.${backs[i] ? ` Only on its back: ${backs[i]}. When that shows on its front in image 1, it is a serious difference.` : ''}${ends[i] ? ` On the body it ends here: ${ends[i]}.` : ''}`);
  if (hasModel) list.push(`Image ${first[pieces.length]}: the portrait of the model who should be in image 1.`);
  return `Image 1 is a new catalog photo of a model wearing ${pieces.length} pieces of a shop. The other images are the shop's own photos, each there for one piece only (ignore the people and other clothes in them):\n${list.join('\n')}\n\n`
    + 'You are the last check before customers see image 1. A customer must get exactly what image 1 shows.\n'
    + 'For every coat, jacket, dress, skirt, top and shoe first look at where it ends. shape: own says where it ends on the body and what its hem is like, from its own photos and the words above; here says the same for the piece in image 1; same is false only when a customer would see it at once: it ends a whole step higher or lower (at the knee instead of mid-calf, at the waist instead of the hip), or a special hem (gathered inwards, ruffled, uneven) is lost or added. A hem you cannot see in image 1 is the same. For trousers, jeans, shorts, bags and other accessories leave the words empty and same true; legs that reach a little further over the shoe are no difference anywhere in your answer.\n'
    + 'For every piece then list its 3 to 7 distinctive details as you see them in its own photo: color with undertone, pattern, material, length and cut, belt or ties, collar, hood, pockets, the number of buttons or studs, hardware, lettering letter by letter. Then look for each one in image 1 and give its state: '
    + 'same; different (it is there, but not like that); missing (that part is in view in image 1, but the detail is not there); hidden (that part is covered by another piece, turned away or out of view, or its own photo does not show it well enough to tell). '
    + 'Lighting, folds, the pose, the size worn, and a piece being worn open instead of closed are never a difference.\n'
    + 'weight says how much a different or missing detail matters to a customer who sees image 1 at normal size and then gets the piece. '
    + 'serious: they would feel misled. A part is gone or added (belt, hood, collar, pocket, strap), another color or pattern, another number of buttons or studs, another cut or length, clearly another material, a wrong or missing letter in lettering that can be read at that size. '
    + 'small: you only see it when you compare closely: how soft or fuzzy a knit looks, a seam, the exact shape of a letter, a tiny label. Loose threads around a letter do not make it another letter. none: for details that are same or hidden.\n'
    + 'alike: for each piece, true when a customer would still call it the same kind of piece in the same color, with about the same length, cut and overall look, so that only details differ (how studs or buttons are placed, a seam, a pocket, a buckle, small lettering). false when its color, kind, length or main pattern is another, when something from its back is on its front, or when it got a part that it does not have.\n'
    + 'extras: clothes, belts, jewellery or bags in image 1 that are not one of the pieces, and a strap, handle, belt or print that a piece has in image 1 while its own photo shows that place without it (a bag with only short handles that got a long strap). When the photo of a bag shows no handle or strap at all, a plain one in image 1 is fine. body: clearly wrong anatomy such as extra fingers, a missing foot or a distorted face, or a bag that hangs in the air: not held and on no strap. Leave both empty when there is nothing.\n'
    + `same_person: ${hasModel ? 'whether the model in image 1 is recognisably the person in the portrait' : 'always true'}.`;
}
export const CHECK_SCHEMA = object({
  pieces: list(object({ image: { type: 'integer' }, shape: object({ own: text, here: text, same: yes }), details: list(object({ detail: text, state: { type: 'string', enum: ['same', 'different', 'missing', 'hidden'] }, weight: { type: 'string', enum: ['serious', 'small', 'none'] } })), alike: yes })),
  extras: list(text), body: list(text), same_person: yes,
});
// The faults in the check's answer: [{ image: a piece's number or null, what, serious }], empty when the
// photo is right, or null when the answer doesn't cover every piece (then nothing is known).
// tiny: a belt sold as a piece of its own. One thing that is different about it, such as its weave, is
// a small fault: a good photo of five pieces was once thrown away for that. Its color, two things, or a
// part that is missing, stay serious. A coat's own belt is part of the coat and not of this.
const MAKE = /\b(weaves?|woven|braid(s|ed|ing)?|plait(s|ed)?|textures?|textured|grain|smooth|shin[ey]|sheen|matte?|buckles?|stitch(es|ing)?|keepers?|loops?|holes?|tips?)\b/i; // how it is made
export function faultsOf(answer, count, hasModel, barefoot, tiny = [], shots = [], shaped = []) {
  const first = starts(count, shots); // from here on a piece is its place in the look + 2 again, as in repairPrompt
  if (!answer || !Array.isArray(answer.pieces) || !Array.isArray(answer.extras) || !Array.isArray(answer.body) || typeof answer.same_person !== 'boolean') return null;
  const clean = v => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  const out = [];
  for (let image = 2; image < count + 2; image++) {
    // Some answers come under the number of the piece's second photo.
    const mine = answer.pieces.filter(x => x && x.image >= first[image - 2] && x.image < first[image - 1] && Array.isArray(x.details)), piece = { details: mine.flatMap(x => x.details) };
    if (!piece.details.length) return null;
    const wrong = piece.details.filter(d => d && ['serious', 'small'].includes(d.weight) && ['different', 'missing'].includes(d.state)), bad = wrong.filter(d => d.weight === 'serious');
    const spared = tiny[image - 2] && bad.length === 1 && bad[0].state === 'different' && MAKE.test(bad[0].detail);
    const alike = mine.every(x => x.alike === true), off = shaped[image - 2] !== false && mine.map(x => x.shape).find(x => x && x.same === false);
    if (off) out.push({ image, what: `it should end here: ${clean(off.own)}; in image 1 it is: ${clean(off.here)} (different)`.slice(0, 340), serious: true, near: alike });
    for (const d of wrong) out.push({ image, what: `${clean(d.detail)} (${d.state})`, serious: d.weight === 'serious' && !spared, near: alike && !/\b(colou?rs?|shades?|hues?|undertones?)\b/i.test(d.detail) });
  }
  // A look without shoes gets plain black ones from the recipe: those are no fault.
  const ours = x => barefoot && /\bblack\b/i.test(x) && /\b(shoes?|flats?|loafers?|pumps?|ballerinas?)\b/i.test(x) && !/\b(bags?|belts?|hats?|scar(f|ves)|coats?|jackets?|jewell?e?ry)\b/i.test(x);
  answer.extras.map(clean).filter(x => x && !ours(x)).forEach(x => out.push({ image: null, what: `remove what is not part of the look: ${x}`, serious: true }));
  answer.body.map(clean).filter(Boolean).forEach(x => out.push({ image: null, what: `correct the anatomy: ${x}`, serious: true }));
  if (hasModel && !answer.same_person) out.push({ image: count + 2, what: 'the face, skin and hair are not those of this person', serious: true });
  return out;
}
// The pieces (places in the look) that came out alike but not exact, when that is all that is wrong: such
// a photo is shown, with a note that names them. null: something a note can't make good, or more than two.
export function nearOf(faults) {
  const bad = (faults || []).filter(f => f.serious), at = [...new Set(bad.map(f => f.image - 2))];
  return bad.length && at.length <= 2 && bad.every(f => f.near) ? at : null;
}
// One repair of just those faults. images: the numbers (as in the check) of the photos it
// needs next to the new photo itself, which is image 1 again.
export function repairPrompt(faults, pieces, shots = []) {
  const images = [...new Set(faults.map(f => f.image).filter(Boolean))].sort((a, b) => a - b);
  let next = 2; // a piece comes with all its photos (shots)
  const lines = images.map(n => {
    const at = next, many = (n - 2 < pieces.length && shots[n - 2]) || 1;
    next += many;
    const what = faults.filter(f => f.image === n).map(f => f.what).join('; ');
    return n - 2 < pieces.length ? `${span(at, many)} show${many > 1 ? '' : 's'} how ${pieces[n - 2]} really looks${many > 1 ? ', one single piece' : ''}. Make it match in image 1: ${what}.` : `Image ${at} is the person who should be in image 1: ${what}.`;
  });
  const others = faults.filter(f => !f.image).map(f => `${f.what[0].toUpperCase()}${f.what.slice(1)}.`);
  const prompt = `Edit image 1, a full-length fashion catalog photo. Correct only this:\n${[...lines, ...others].join('\n')}\n\n`
    + 'Everything else in image 1 stays exactly as it is: the person, face, hair, pose, framing, background, light and every other piece with all its details. '
    + 'Take nothing else from the other images, not the people in them, their other clothes or the background.';
  return { prompt, images };
}
