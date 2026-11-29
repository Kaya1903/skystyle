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

// ids: the look's item ids. Returns { who, ids (in slot order), prompt } or null.
export function wornPrompt(ids) {
  if (!Array.isArray(ids) || ids.length < 2 || ids.length > 7) return null;
  for (const [store, { items }] of Object.entries(STORES)) {
    const pieces = ids.map(id => items.find(i => i.id === id));
    if (pieces.some(p => !p)) continue;
    if (new Set(ids).size !== ids.length) return null;
    const who = store === 'womens' ? 'woman' : 'man';
    const p = who === 'woman' ? 'her' : 'his';
    pieces.sort((a, b) => ORDER.indexOf(SLOT[a.category]) - ORDER.indexOf(SLOT[b.category]));
    const has = slot => pieces.some(x => SLOT[x.category] === slot);
    const parts = pieces.map(it => {
      const name = `the ${it.name.toLowerCase()}`;
      const slot = SLOT[it.category];
      if (slot === 'mid') return `${name} over it`;
      if (slot === 'outer') return `${name} worn open over ${has('mid') ? 'both' : 'it'}`;
      if (slot === 'bottom') {
        if (['dress', 'skirt', 'shorts'].includes(it.art)) return name;
        return `${name} ${BOTTOM_CUT[it.silhouette] || BOTTOM_CUT.regular}`;
      }
      if (slot === 'accessory') return `${name} ${(WORN_ON[it.art] || 'with the look').replace('{p}', p)}`;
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
    return { who, ids: pieces.map(x => x.id), prompt, refPrompt };
  }
  return null;
}
