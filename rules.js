// All game numbers live here.
const HATCH = 300, STEP = 15, MAX = 50;
export const LINES = {kairo: ['kairo', 'strykon', 'voltrax'], brakk: ['brakk', 'gorvan', 'magnark'], vesk: ['vesk', 'noctra', 'nyxar']};

export const fresh = () => ({min: 0, steps: 0, carry: 0, name: '', path: null, seen: 'egg'});
const earned = (min, steps) => min * 10 + Math.floor(steps / 50);   // 1,000 steps = 20 XP
export const xp = s => s.carry + earned(s.min, s.steps);
export const need = l => HATCH + STEP * (l - 1) ** 2;
export const level = x => x < HATCH ? 0 : Math.min(MAX, Math.floor(Math.sqrt((x - HATCH) / STEP)) + 1);

export function form(l, path) {
  if (l < 1) return 'egg';
  if (l < 5) return 'pyx';
  if (l < 15 || !LINES[path]) return 'kael';
  return LINES[path][l >= 50 ? 2 : l >= 30 ? 1 : 0];
}

export function parse(hash) {
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  // an empty sum arrives as "" and means zero; a missing key is a broken link
  const [min, steps] = ['min', 'steps'].map(k => {
    const v = p.get(k)?.replace(/[,\s]/g, '');
    return v === '' ? 0 : Math.floor(parseFloat(v));
  });
  return min >= 0 && steps >= 0 ? {min, steps} : null;
}

// Totals are since the egg date, so the newest ones replace the old. XP never goes down.
export function apply(save, totals) {
  if (!totals) return save;
  const {min, steps} = totals;
  if ((!min && save.min) || (!steps && save.steps)) return save;   // a sum that came back empty
  return {...save, min, steps, carry: Math.max(save.carry, xp(save) - earned(min, steps))};
}

export function restore(text) {
  const s = fresh();
  try {
    const o = JSON.parse(text) || {};
    for (const k of ['min', 'steps', 'carry']) if (o[k] >= 0 && typeof o[k] === 'number') s[k] = o[k];
    for (const k of ['name', 'seen']) if (typeof o[k] === 'string') s[k] = o[k];
    if (Object.hasOwn(LINES, o.path)) s.path = o.path;
  } catch {}
  return s;
}
