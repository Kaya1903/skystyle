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
function storeRecipe(who, pieces) {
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
  const list = pieces.map((it, i) => `Image ${i + 1}: the ${KIND_WORD[it.kind] || it.kind || SLOT_WORD[it.slot]} "${it.name}"${wear(it)}.`);
  const barefoot = !pieces.some(it => it.slot === 'shoes');
  return `Make one full-length fashion catalog photo of a young ${who} wearing exactly the pieces listed here, all together. Each reference image is there for ONE piece only:\n${list.join('\n')}\n\n`
    + 'Copy each listed piece exactly: color, material, pattern, cut, length and proportions. Keep countable details the same number as in its image (buttons, studs, pockets, stones, stripes) and keep logos and lettering where they are, with the same letters. '
    + 'Shades stay as photographed; only when a piece\'s name says a clearly different color than its photo shows for that part (the name says green, the photo shows blue), follow the name.\n'
    + `Everything else in a reference image must be left out: the person in it, their face and hair, the other clothes, belts, jewellery, phones, drinks and the background. The ${who} in the new photo is a different person who does not look like anyone in the references.\n`
    + `Add nothing that is not on the list: no jewellery, belt, hat or extra layer that isn't listed.${barefoot ? ' No shoes are on the list: use plain flat black shoes that stay in the background.' : ''}\n`
    + `${she} stands straight facing the camera with relaxed arms, filling the tall frame from the top of the head to the shoes, with a little space above and below. Plain light grey studio background, soft even light, sharp focus, natural skin, realistic face and hands.`;
}
export const STORE_SLOTS = ORDER;
const KIND_RE = /^[a-z]{2,14}$/;
const SIL = Object.keys(BOTTOM_CUT);
export function storeWornPrompt(who, pieces) {
  if (!['woman', 'man'].includes(who) || !Array.isArray(pieces) || pieces.length < 2 || pieces.length > 6) return null;
  const clean = pieces.map((x, from) => ({
    from, name: String(x.name || '').replace(/[^\p{L}\p{N} '&.,()/-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80),
    slot: ORDER.includes(x.slot) ? x.slot : null,
    kind: KIND_RE.test(String(x.kind || '')) ? x.kind : '',
    silhouette: SIL.includes(x.silhouette) ? x.silhouette : undefined,
  }));
  if (clean.some(x => !x.name || !x.slot)) return null;
  clean.sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot));
  // order: which of the given pieces is image 1, 2, ... in the recipe.
  return { refPrompt: storeRecipe(who, clean), order: clean.map(x => x.from) };
}
