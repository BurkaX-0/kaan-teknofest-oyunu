// Oyun durumu, kayıt yuvaları ve ayarlar.
const SLOT_KEY = i => `kaan_v2_slot_${i}`;
const SETTINGS_KEY = 'kaan_v2_settings';
export const SLOTS = 3;
export const SAVE_VERSION = 1;

export const DIFFICULTY = {
  kolay: { name: 'Kolay', budget: 1.35, rival: -6, events: .7, luck: 1.2 },
  normal: { name: 'Normal', budget: 1, rival: 0, events: 1, luck: 1 },
  zor: { name: 'Zor', budget: .75, rival: 7, events: 1.3, luck: .8 }
};

export function newGameState(name, team, difficulty = 'normal', gender = 'erkek') {
  const D = DIFFICULTY[difficulty] || DIFFICULTY.normal;
  return {
    v: SAVE_VERSION, name, team, difficulty, gender,
    chapter: 0, week: 1, ap: 4, apMax: 4,
    budget: Math.round(900 * D.budget), morale: 70, parts: 1, xp: 0,
    drone: { frame: 1, soft: 1, battery: 1, aero: 1 },
    flags: {}, stats: { tea: 0, petitions: 0, ufukCaught: 0, dances: 0, flights: 0, crashes: 0 },
    sks: { petitions: 0, anger: 0 },
    ig: { followers: 120 },
    coat: [],
    results: [], log: [],
    createdAt: Date.now(), updatedAt: Date.now(), playMs: 0
  };
}

export function saveSlot(i, s) {
  s.updatedAt = Date.now();
  try { localStorage.setItem(SLOT_KEY(i), JSON.stringify(s)); return true; } catch (e) { return false; }
}
export function loadSlot(i) {
  try {
    const raw = localStorage.getItem(SLOT_KEY(i)); if (!raw) return null;
    const s = JSON.parse(raw); if (!s || s.v !== SAVE_VERSION) return null; return s;
  } catch (e) { return null; }
}
export function deleteSlot(i) { try { localStorage.removeItem(SLOT_KEY(i)); } catch (e) {} }
export function listSlots() { return Array.from({ length: SLOTS }, (_, i) => loadSlot(i)); }
export function latestSlot() {
  let best = -1, t = 0; listSlots().forEach((s, i) => { if (s && s.updatedAt > t) { t = s.updatedAt; best = i; } }); return best;
}

export function loadSettings() {
  try { return Object.assign({ music: .5, sfx: .7, reducedMotion: false }, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')); }
  catch (e) { return { music: .5, sfx: .7, reducedMotion: false }; }
}
export function saveSettings(s) { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) {} }

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
