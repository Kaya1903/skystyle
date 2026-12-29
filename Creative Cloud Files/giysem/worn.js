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
const called = it => `the ${KIND_WORD[it.kind] || it.kind || SLOT_WORD[it.slot]} "${it.name}"${it.brand ? ` (brand: ${it.brand})` : ''}`;
function storeRecipe(who, pieces, model) {
  const [she, her] = who === 'woman' ? ['She', 'her'] : ['He', 'his'];
  const wear = it => {
    if (it.slot === 'mid') return ', worn over the top';
    if (it.slot === 'outer') return ', worn open, so what is under it stays visible';
    if (it.slot === 'bottom') return NO_LEGS.includes(it.kind) ? '' : `, ${BOTTOM_CUT[it.silhouette] || BOTTOM_CUT.regular}`;
    if (it.slot === 'shoes') return ', a pair, one on each foot';
    if (['bag', 'tote', 'crossbody'].includes(it.kind)) return `, hanging from ${her} shoulder in front of the arm, its whole front visible, in its real size and proportions`;
    if (it.slot === 'accessory' && WORN_ON[it.kind]) return `, ${WORN_ON[it.kind].replace('{p}', her)}`;
    return '';
  };
  const list = pieces.map((it, i) => `Image ${i + (model ? 2 : 1)}: ${called(it)}${wear(it)}.`);
  const barefoot = !pieces.some(it => it.slot === 'shoes');
  const intro = model
    ? `Make one full-length fashion catalog photo of the person in image 1 wearing exactly the pieces listed here, all together.\nImage 1: the person, an adult ${who}, ${model.look}. Keep this person's face, skin, hair and hairstyle, age and build the same, so that anyone sees it is the same person. Do not copy the clothes, pose or framing of image 1.\nEach other reference image is there for ONE piece only:\n`
    : `Make one full-length fashion catalog photo of a young ${who} wearing exactly the pieces listed here, all together. Each reference image is there for ONE piece only:\n`;
  const others = model
    ? `Everything else in images 2 to ${pieces.length + 1} must be left out: the people in them, their faces and hair, the other clothes, belts, jewellery, phones, drinks and the background. Only the person in image 1 is in the new photo.\n`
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
  }));
  if (clean.some(x => !x.name || !x.slot)) return null;
  clean.sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot));
  // tiny: which pieces are only a thin line in the photo (faultsOf).
  // order: which of the given pieces is image 1, 2, ... in the recipe (after the portrait, when there is one).
  return { refPrompt: storeRecipe(who, clean, person), pieces: clean.map(called), order: clean.map(x => x.from), barefoot: !clean.some(x => x.slot === 'shoes'), tiny: clean.map(x => x.kind === 'belt') };
}

// ---- The check: every new photo is compared with the shop's own photos before a shopper
// can see it. pieces: the names from storeWornPrompt, in the recipe's order. Image 1 is the
// new photo, then the pieces, and last the portrait of the shop's own model when it has one.
export function checkPrompt(pieces, hasModel) {
  const list = pieces.map((p, i) => `Image ${i + 2}: ${p}.`);
  if (hasModel) list.push(`Image ${pieces.length + 2}: the portrait of the model who should be in image 1.`);
  return `Image 1 is a new catalog photo of a model wearing ${pieces.length} pieces of a shop. The other images are the shop's own photos, each there for one piece only (ignore the people and other clothes in them):\n${list.join('\n')}\n\n`
    + 'You are the last check before customers see image 1. A customer must get exactly what image 1 shows.\n'
    + 'For every piece first list its 3 to 7 distinctive details as you see them in its own photo: color with undertone, pattern, material, length and cut, belt or ties, collar, hood, pockets, the number of buttons or studs, hardware, lettering letter by letter. Then look for each one in image 1 and give its state: '
    + 'same; different (it is there, but not like that); missing (that part is in view in image 1, but the detail is not there); hidden (that part is covered by another piece, turned away or out of view, or its own photo does not show it well enough to tell). '
    + 'Lighting, folds, the pose, the size worn, and a piece being worn open instead of closed are never a difference.\n'
    + 'weight says how much a different or missing detail matters to a customer who sees image 1 at normal size and then gets the piece. '
    + 'serious: they would feel misled. A part is gone or added (belt, hood, collar, pocket, strap), another color or pattern, another number of buttons or studs, another cut or length, clearly another material, a wrong or missing letter in lettering that can be read at that size. '
    + 'small: you only see it when you compare closely: how soft or fuzzy a knit looks, a seam, the exact shape of a letter, a tiny label. Loose threads around a letter do not make it another letter. none: for details that are same or hidden.\n'
    + 'extras: clothes, belts, jewellery or bags in image 1 that are not one of the pieces. body: clearly wrong anatomy such as extra fingers, a missing foot or a distorted face. Leave both empty when there is nothing.\n'
    + `same_person: ${hasModel ? 'whether the model in image 1 is recognisably the person in the portrait' : 'always true'}.`;
}
const text = { type: 'string' }, yes = { type: 'boolean' };
const object = properties => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const list = items => ({ type: 'array', items });
export const CHECK_SCHEMA = object({
  pieces: list(object({ image: { type: 'integer' }, details: list(object({ detail: text, state: { type: 'string', enum: ['same', 'different', 'missing', 'hidden'] }, weight: { type: 'string', enum: ['serious', 'small', 'none'] } })) })),
  extras: list(text), body: list(text), same_person: yes,
});
// The faults in the check's answer: [{ image: a piece's number or null, what, serious }], empty when the
// photo is right, or null when the answer doesn't cover every piece (then nothing is known).
// tiny: a belt sold as a piece of its own. One thing that is different about it, such as its weave, is
// a small fault: a good photo of five pieces was once thrown away for that. Its color, two things, or a
// part that is missing, stay serious. A coat's own belt is part of the coat and not of this.
const MAKE = /\b(weaves?|woven|braid(s|ed|ing)?|plait(s|ed)?|textures?|textured|grain|smooth|shin[ey]|sheen|matte?|buckles?|stitch(es|ing)?|keepers?|loops?|holes?|tips?)\b/i; // how it is made
export function faultsOf(answer, count, hasModel, barefoot, tiny = []) {
  if (!answer || !Array.isArray(answer.pieces) || !Array.isArray(answer.extras) || !Array.isArray(answer.body) || typeof answer.same_person !== 'boolean') return null;
  const clean = v => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  const out = [];
  for (let image = 2; image < count + 2; image++) {
    const piece = answer.pieces.find(x => x && x.image === image);
    if (!piece || !Array.isArray(piece.details) || !piece.details.length) return null;
    const wrong = piece.details.filter(d => d && ['serious', 'small'].includes(d.weight) && ['different', 'missing'].includes(d.state)), bad = wrong.filter(d => d.weight === 'serious');
    const spared = tiny[image - 2] && bad.length === 1 && bad[0].state === 'different' && MAKE.test(bad[0].detail);
    for (const d of wrong) out.push({ image, what: `${clean(d.detail)} (${d.state})`, serious: d.weight === 'serious' && !spared });
  }
  // A look without shoes gets plain black ones from the recipe: those are no fault.
  const ours = x => barefoot && /\bblack\b/i.test(x) && /\b(shoes?|flats?|loafers?|pumps?|ballerinas?)\b/i.test(x) && !/\b(bags?|belts?|hats?|scar(f|ves)|coats?|jackets?|jewell?e?ry)\b/i.test(x);
  answer.extras.map(clean).filter(x => x && !ours(x)).forEach(x => out.push({ image: null, what: `remove what is not part of the look: ${x}`, serious: true }));
  answer.body.map(clean).filter(Boolean).forEach(x => out.push({ image: null, what: `correct the anatomy: ${x}`, serious: true }));
  if (hasModel && !answer.same_person) out.push({ image: count + 2, what: 'the face, skin and hair are not those of this person', serious: true });
  return out;
}
// One repair of just those faults. images: the numbers (as in the check) of the photos it
// needs next to the new photo itself, which is image 1 again.
export function repairPrompt(faults, pieces) {
  const images = [...new Set(faults.map(f => f.image).filter(Boolean))].sort((a, b) => a - b);
  const lines = images.map((n, i) => {
    const what = faults.filter(f => f.image === n).map(f => f.what).join('; ');
    return n - 2 < pieces.length ? `Image ${i + 2} shows how ${pieces[n - 2]} really looks. Make it match in image 1: ${what}.` : `Image ${i + 2} is the person who should be in image 1: ${what}.`;
  });
  const others = faults.filter(f => !f.image).map(f => `${f.what[0].toUpperCase()}${f.what.slice(1)}.`);
  const prompt = `Edit image 1, a full-length fashion catalog photo. Correct only this:\n${[...lines, ...others].join('\n')}\n\n`
    + 'Everything else in image 1 stays exactly as it is: the person, face, hair, pose, framing, background, light and every other piece with all its details. '
    + 'Take nothing else from the other images, not the people in them, their other clothes or the background.';
  return { prompt, images };
}
