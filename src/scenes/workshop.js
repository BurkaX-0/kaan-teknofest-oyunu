// İzometrik atölye: yürüme, istasyonlar, karakterler, hafta döngüsü
import { h, layer, panel, dialog, toast, fmt, hasLayer, removeLayer } from '../ui/ui.js';
import { timing, mehmetDance, ufukAlarm, yusufReels, holdGame, angleGame, balanceGame, sequenceGame, wiresGame, sneakGame } from '../ui/mini.js';
import { populate, APPROACH } from './cast.js';
import { PEOPLE, TEAMS } from '../data/characters.js';
import { CHAPTERS, TURKHAN_POSTCARDS, ENDINGS, TEAM_STORY } from '../data/story.js';
import { DIFFICULTY, clamp } from '../core/state.js';
import { runBeat, coldOpen, runTeamBeat } from './beats.js';
import { droneStage } from '../render/drone.js';
import { LEVEL_CAP, UNLOCKS, FEATURE_CH, ACH } from '../data/progress.js';
import { settings as openSettings, chapterName } from './menu.js';
import { weeklyEvent, randomInterrupt } from './events.js';
import { chatTick, chatPanel, chatPush } from '../ui/chat.js';

let G, S, W, busy = false, keys = {}, kbMove = false, nearId = null, usedKeys = false;

export const UPG = {
  frame: { label: 'Gövde', base: 420, verb: 'Gövdeyi güçlendir', mini: { title: 'Lehim', sub: 'İşaretçi yeşil alandayken lehimle.', label: 'LEHİMLE' } },
  soft: { label: 'Otopilot', base: 380, verb: 'Otopilotu ayarla', mini: { title: 'PID ayarı', sub: 'Salınım yeşil banda girince kilitle.', label: 'KİLİTLE' } },
  aero: { label: 'Aerodinamik', base: 300, verb: 'Kanadı yeniden hesapla', mini: { title: 'Kanat analizi', sub: 'Hücum açısını doğru anda sabitle.', label: 'SABİTLE' } },
  battery: { label: 'Batarya', base: 360, verb: 'Batarya paketini yenile', mini: { title: 'Hücre dengeleme', sub: 'Voltajı yeşil aralıkta durdur.', label: 'DURDUR' } }
};
export const upgCost = (k, lv) => Math.round(UPG[k].base * Math.pow(1.45, lv - 1));
const D = () => DIFFICULTY[S.difficulty] || DIFFICULTY.normal;
const cap = () => LEVEL_CAP[Math.min(S.chapter, LEVEL_CAP.length - 1)];
const CH_NAME = ['Prolog', '1. bölüm', '2. bölüm', '3. bölüm', 'serbest sezon'];
const locked = f => S.chapter < (FEATURE_CH[f] ?? 0);
const lockMsg = f => `🔒 ${CH_NAME[FEATURE_CH[f]]}de açılır.`;
const UPG_FEATURE = { aero: 'aero', battery: 'battery' };
const chapter = () => CHAPTERS[Math.min(S.chapter, CHAPTERS.length - 1)];
const fill = t => t.replaceAll('{name}', S.name).replaceAll('{team}', S.team).replaceAll('{abi}', S.gender === 'kiz' ? 'abla' : 'abi');
const say = (id, text) => ({ who: PEOPLE[id]?.name || id, role: PEOPLE[id]?.role, look: PEOPLE[id]?.look, text: fill(text) });

const SLOT_H = 2.5;
export const clock = hr => { const x = ((hr % 24) + 24) % 24; return String(Math.floor(x)).padStart(2, '0') + '.' + String(Math.floor((x % 1) * 60 / 10) * 10).padStart(2, '0'); };
const isLunch = () => S.hour >= 11.5 && S.hour < 14.5;
const isNight = () => S.hour >= 19;

export function enter(game, params = {}) {
  G = game; S = game.state; W = game.world; busy = false;
  if (S.hour == null) { S.hourSlot = 9 + Math.max(0, S.apMax - S.ap) * SLOT_H; S.hour = S.hourSlot; }
  W.hour = S.hour;
  game.audio.setMode('atolye');
  const room = params.result ? 'atolye' : (S.room || 'atolye'); S.room = room;
  if (W.room.id !== room) W.setRoom(room);
  populate(W, S, room); restoreBox(); W.showMarkers = true; keys = {}; heist = null;
  hud();
  if (params.result) afterMission(params.result);
  else if (!S.flags['intro' + S.chapter] && S.chapter < CHAPTERS.length) setTimeout(() => playIntro(), 400);
}

// ---------- mekân değiştirme ----------
async function travel(to, arriveDoor) {
  if (busy) return; busy = true; G.audio.whoosh();
  const fade = h('div', { style: 'position:fixed;inset:0;background:#16140f;opacity:0;transition:opacity .25s;pointer-events:none' }); layer('fade', fade);
  requestAnimationFrame(() => fade.style.opacity = 1);
  await new Promise(r => setTimeout(r, 260));
  S.room = to; W.setRoom(to); heist = null;
  const d = W.room.doors[arriveDoor]; const st = d ? [d.stand[0] + .5 + (d.stand[0] === 0 ? .4 : 0), d.stand[1] + .5 + (d.stand[1] === 0 ? .4 : 0)] : null;
  populate(W, S, to, st); restoreBox(); W.cam.x = W.cam.tx = W.tileToWorld(...(st || W.room.start))[0];
  fade.style.opacity = 0; setTimeout(() => removeLayer('fade'), 300);
  busy = false; hud(); G.save();
  toast(`📍 <b>${W.room.name}</b>`, '');
  await runBeat(ctx(), 'enter:' + to);
}
const ctx = () => ({ G, S, W, apply, say, hud, spend, fill });
export function exit() { W.follow = null; W.highlight = null; W.showMarkers = false; W.goals = null; W.near = null; keys = {}; }

// ---------- etkiler ----------
export function apply(eff, quiet = false) {
  const parts = [];
  if (eff.budget) { S.budget = Math.max(0, S.budget + eff.budget); parts.push((eff.budget > 0 ? '+' : '−') + fmt(Math.abs(eff.budget))); }
  if (eff.morale) { S.morale = clamp(S.morale + eff.morale, 0, 100); parts.push(`${eff.morale > 0 ? '+' : ''}${eff.morale} moral`); }
  if (eff.parts) { S.parts = Math.max(0, S.parts + eff.parts); parts.push(`${eff.parts > 0 ? '+' : ''}${eff.parts} parça`); }
  if (eff.xp) { S.xp += eff.xp; parts.push(`+${eff.xp} XP`); }
  if (eff.followers) { S.ig.followers += eff.followers; parts.push(`+${eff.followers} takipçi`); }
  hud(); G.save();
  return parts.join(' · ');
}
function spend(n = 1) {
  if (S.ap < n) { toast('Bu haftanın mesaisi bitti. <b>Haftayı bitir</b> düğmesine bas.', 'warn'); return false; }
  S.ap -= n; S.hourSlot = (S.hourSlot ?? 9) + SLOT_H * n; S.hour = Math.max(S.hour, S.hourSlot); hud(); return true;
}
async function afterAction() {
  hud(); G.save();
  if (S.room === 'atolye' && Math.random() < .03) setTimeout(courierVisit, 1200);
  const r = await randomInterrupt(G, S, { apply, say });
  if (S.ap <= 0) setTimeout(() => toast('Mesai bitti. Haftayı bitirebilirsin.', 'warn'), 600);
  return r;
}

// ---------- HUD ----------
function hud() {
  if (!S) return;
  const moraleCol = S.morale < 25 ? '#ff8a73' : S.morale < 50 ? '#f3c043' : '#9fe0a8';
  const ap = h('span', { class: 'ap', 'aria-label': `${S.ap} mesai kaldı` }, Array.from({ length: S.apMax }, (_, i) => h('i', { class: i < S.ap ? '' : 'off' })));
  layer('hud', h('div', { class: 'hud' },
    h('div', { class: 'stats' },
      h('div', { class: 'stat week' }, h('span', { class: 'k' }, chapterName(S).split(' · ')[0]), h('span', { class: 'wk' }, `${S.week}. hafta`), ap, h('span', { class: 'clk', title: 'Saat' }, clock(S.hour))),
      h('button', { class: 'stat', title: 'Para nereden gelir?', 'aria-label': 'Bütçe, para nereden gelir', onclick: () => moneyPanel() }, h('span', { class: 'k' }, 'Bütçe'), h('span', { class: 'ic' }, '💰'), fmt(S.budget), h('span', { class: 'k', style: 'color:#e0b21c' }, 'ⓘ')),
      h('div', { class: 'stat', 'aria-label': 'Moral' }, h('span', { class: 'k' }, 'Moral'), h('span', { class: 'ic' }, '🙂'), h('span', { style: `color:${moraleCol}` }, S.morale)),
      h('div', { class: 'stat', 'aria-label': 'Yedek parça' }, h('span', { class: 'k' }, 'Parça'), h('span', { class: 'ic' }, '⚙️'), S.parts)),
    h('button', { class: 'iconbtn wide', 'aria-label': 'Nasıl oynanır', onclick: () => help() }, '?'),
    h('button', { class: 'iconbtn wide', 'aria-label': 'Hikâye ve başarımlar', onclick: () => storyPanel() }, '📖'),
    h('button', { class: 'iconbtn wide', 'aria-label': 'Araç (hangar)', onclick: () => status() }, '🛸'),
    h('button', { class: 'iconbtn', 'aria-label': 'Menü', onclick: () => pauseMenu() }, '☰')));
  goalsCard(); storyCard(); checkAch();
  layer('dock', h('div', { class: 'dock' },
    h('button', { class: 'iconbtn narrow', 'aria-label': 'Nasıl oynanır', onclick: () => help() }, '?'),
    h('button', { class: 'iconbtn narrow', 'aria-label': 'Hikâye ve başarımlar', onclick: () => storyPanel() }, '📖'),
    h('button', { class: 'iconbtn narrow', 'aria-label': 'Araç (hangar)', onclick: () => status() }, '🛸'),
    h('button', { class: 'btn ' + (S.ap <= 0 ? 'red flash' : 'ghost'), style: 'background:' + (S.ap <= 0 ? '' : 'rgba(24,22,18,.85)'), onclick: () => endWeek() }, 'Haftayı bitir')));
}

// ---------- hedefler ----------
function objectives() {
  const ch = chapter(), f = S.flags, L = [];
  if (S.chapter === 0) {
    L.push({ t: 'Burka ile tanış', sub: 'aerodinamik köşesi', done: !!f.metBurka, ids: ['aero', 'burka'] });
    L.push({ t: '3D yazıcıda yedek parça bas', done: !!f.printed, ids: ['yazici'] });
    L.push({ t: 'Montajda gövdeyi bir seviye yükselt', done: S.drone.frame > 1, ids: ['montaj'] });
    L.push({ t: 'Kampüse çık, SKS binasını gör', sub: 'sol kapı', done: !!f.sawSks, ids: ['cikis', 'sks'] });
    L.push({ t: 'Uçuş alanından ilk test uçuşuna çık', sub: 'arka kapı', done: false, ids: ['ucus', 'atolye'] });
    return L;
  }
  const ready = S.week > ch.weeks;
  if (heist) L.push({ t: 'Ufuk bir şeyler yürütüyor!', sub: 'yanına git ve yakala (E ya da dokun)', ids: ['ufuk'], hot: true });
  L.push(ready ? (ch.mission === 'teknofest' ? { t: `Görev hazır: ${missionLabel(ch.mission)}`, sub: S.room === 'festival' ? 'jüri çadırı ya da pist kapısı' : 'uçuş alanı kapısından TEKNOFEST alanına git', ids: ['ucus', 'atolye', 'juri', 'pist'], hot: true } : { t: `Görev hazır: ${missionLabel(ch.mission)}`, sub: 'atölyedeki uçuş alanı kapısı', ids: ['ucus', 'atolye'], hot: true }) : { t: `${missionLabel(ch.mission)}`, sub: `${ch.weeks - S.week + 1} hafta sonra`, ids: [] });
  const avail = Object.keys(UPG).filter(k => S.drone[k] < cap() && !(UPG_FEATURE[k] && locked(UPG_FEATURE[k])));
  const costs = avail.map(k => upgCost(k, S.drone[k])), minCost = costs.length ? Math.min(...costs) : 1e9;
  if (S.ap === 0) L.push({ t: 'Mesai bitti', sub: 'Haftayı bitir ya da kampüsten ringe binip yurda dön', ids: ['ring', 'cikis'], hot: true });
  if (S.flags.meetWk !== S.chapter + ':' + S.week) L.push({ t: 'Haftalık toplantı', sub: 'toplantı masası ya da Görkem', ids: ['toplanti'] });
  if (S.morale < 35) L.push({ t: 'Moral düşük', sub: 'çay, kanepe, Mehmet\'in dansı' + (locked('yigit') ? '' : ', Yiğit\'in konuşması'), ids: ['cay', 'kanepe', 'mehmet'] });
  if (S.parts < 1) { const late = !locked('sanayi'); L.push({ t: 'Yedek parça yok', sub: late ? '3D yazıcı, Bahakan\'ın arabası ya da hurdalık' : '3D yazıcı ya da toplantıda araç odağı', ids: late ? ['yazici', 'cikis', 'araba', 'hurdalik'] : ['yazici', 'kargo'] }); }
  if (S.budget < minCost) { const sp = !locked('sponsor'); L.push({ t: 'Para lazım', sub: (sp ? 'Görkem ile sponsor, ' : '') + 'Ela ile vlog, ocak nöbeti, SKS binasında dilekçe', ids: [...(sp ? ['baskan', 'gorkem'] : []), 'ela', 'cay', 'cikis', 'sks', 'memur'] }); }
  const STN = { frame: 'montaj', soft: 'yazilim', aero: 'aero', battery: 'ada' };
  if (avail.length && S.budget >= minCost && S.parts >= 1 && S.ap > 0) L.push({ t: 'Aracı geliştir', sub: avail.map(k => UPG[k].label.toLocaleLowerCase('tr')).join(', '), ids: avail.map(k => STN[k]) });
  if (!avail.length && S.ap > 0) L.push({ t: 'Araç bu bölümün sınırında', sub: 'XP topla, para biriktir, antrenman uçuşu yap', ids: ['ucus'] });
  return L;
}
function goalsCard() {
  const L = objectives(); W.goals = new Set(L.filter(x => !x.done).flatMap(x => x.ids));
  const open = S.flags.goalsOpen ?? (G.vw > 700);
  const card = h('div', { class: 'goals' + (open ? '' : ' closed') },
    h('button', { class: 'gh', 'aria-expanded': String(open), onclick: () => { S.flags.goalsOpen = !open; goalsCard(); } }, h('span', {}, chapter().title), h('i', {}, open ? '−' : '+')),
    open ? h('div', { class: 'gb' }, h('p', { class: 'gg' }, fill(chapter().goal)),
      h('ul', {}, L.map(x => h('li', { class: (x.done ? 'done' : '') + (x.hot ? ' hot' : '') }, h('b', {}, x.t), x.sub ? h('span', {}, x.sub) : null)))) : null);
  layer('goals', card);
  const hb = document.querySelector('[data-layer=hud]')?.getBoundingClientRect(); if (hb) card.style.top = (hb.bottom + 6) + 'px';
}

function help(first = false, onClose) {
  G.audio.click();
  panel({ onClose, tape: first ? 'İlk gün rehberi' : 'Nasıl oynanır', title: 'Atölyede ne yapılır?',
    sub: 'Her hafta <b>4 mesain</b> var. Mesaini harcayarak aracını geliştir, para ve parça bul, ekibin moralini koru. Bölüm sonunda uçuş görevine çık.',
    body: [h('div', { html: `<div style="display:grid;grid-template-columns:auto 1fr;gap:6px 12px;font-size:15px;line-height:1.35">
      <b>Tıkla / dokun</b><span>Yere tıklayınca yürürsün. Masaya, kapıya ya da birine tıklayınca oraya gidip etkileşirsin.</span>
      <b>WASD / oklar</b><span>Klavyeyle yürü.</span>
      <b>E / Enter</b><span>Yanındaki masayı, kapıyı ya da kişiyi kullan.</span>
      <b>B</b><span>Haftayı bitir.</span>
      <b>G · H · Esc</b><span>Araç durumu · bu yardım · menü</span>
      <b>Sürükle</b><span>Telefonda odayı kaydır.</span></div>
      <p style="margin:12px 0 0;font-size:14px;color:#5d5747">Masaların üstündeki etiketler ne işe yaradıklarını gösterir. <b style="background:#e0b21c;padding:0 4px">Sarı</b> olanlar şu anki hedefinle ilgili. Soldaki kart da sıradaki adımı söyler.</p>` })],
    actions: [{ label: first ? 'Anladım, başlayalım' : 'Kapat', cls: 'red', onClick: onClose }] });
}

const UPG_INFO = {
  frame: 'Hız ve dayanıklılık. Kapıya sürtünce daha az hasar.', soft: 'Rüzgâra karşı denge ve hassas kontrol.',
  aero: 'Sabit kanat: daha az batarya tüketimi, rüzgârda daha kararlı.', battery: 'Daha uzun uçuş süresi.'
};
const UPG_STATION = { frame: 'Montaj tezgâhı', soft: 'Yazılım masası', aero: 'Burka\'nın köşesi', battery: 'Parça masası' };
function status() {
  G.audio.click(); const T = TEAMS[S.team];
  const cv = h('canvas', { width: 420, height: 300, style: 'width:100%;max-width:420px;display:block;margin:0 auto;background:#ece6d8;border-radius:8px' });
  let stop = droneStage(cv, () => S.drone, T.color);
  const rows = Object.keys(UPG).map(k => {
    const lv = S.drone[k], c = cap(), lock = UPG_FEATURE[k] && locked(UPG_FEATURE[k]);
    const dots = Array.from({ length: 6 }, (_, i) => `<i style="display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:2px;background:${i < lv ? T.color : i < c ? '#d8d0bf' : 'transparent'};border:1px solid ${i < c ? '#bdb3a0' : '#e2dacb'}"></i>`).join('');
    let act;
    if (lock) act = h('span', { style: 'font-size:13px;color:#8a8270' }, lockMsg(UPG_FEATURE[k]));
    else if (lv >= 6) act = h('b', { style: 'font-size:13px;color:#3f9a5c' }, 'Tam güç');
    else if (lv >= c) act = h('span', { style: 'font-size:13px;color:#8a8270' }, `🔒 Sınır Sv. ${c} · sonraki bölümde artar`);
    else act = h('button', { class: 'btn red', style: 'width:auto;font-size:15px;padding:6px 12px', onclick: () => { stop(); removeLayer('panel'); if (S.room !== 'atolye') return toast('Geliştirme atölyede yapılır. Önce atölyeye dön.', 'warn'); doUpgrade(k); } }, `Geliştir · ${fmt(upgCost(k, lv))}`);
    return h('div', { style: 'display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;padding:8px 0;border-bottom:1px solid #e2dacb' },
      h('div', {}, h('b', { style: 'font-family:Barlow Condensed;font-size:19px' }, `${UPG[k].label} · Sv. ${lv}`), h('div', { html: dots, style: 'margin:3px 0' }), h('div', { style: 'font-size:12.5px;color:#6d6656' }, `${UPG_INFO[k]} (${UPG_STATION[k]})`)), act);
  });
  panel({ tape: 'Hangar', title: T.vehicle, sub: `${T.tag}. Her geliştirme araçta görünür: kollar kalınlaşır, kanat ve anten çıkar, batarya büyür. Bu bölümde seviye sınırı <b>Sv. ${cap()}</b>. Bir geliştirme para + yedek parça + 1 mesai ister.`,
    body: [cv, ...rows, h('div', { style: 'font-size:13px;color:#6d6656;margin-top:6px' }, `Yedek parça: ${S.parts} · XP: ${S.xp} · Instagram: ${S.ig.followers}`)],
    actions: [{ label: 'Kapat', cls: 'ghost', onClick: () => stop() }], onClose: () => stop() });
}

function moneyPanel() {
  G.audio.click();
  const row = (ic, t, d, where, lock) => `<div style="display:grid;grid-template-columns:28px 1fr;gap:2px 8px;padding:7px 0;border-bottom:1px solid #e2dacb;${lock ? 'opacity:.5' : ''}"><span style="font-size:20px">${ic}</span><div><b>${t}</b> <span style="color:#6d6656;font-size:13px">${d}</span><div style="font-size:12.5px;color:#8a8270">📍 ${where}${lock ? ' · ' + lock : ''}</div></div></div>`;
  panel({ tape: 'Bütçe', title: 'Para nereden gelir?', sub: `Şu an <b>${fmt(S.budget)}</b> var. Para, aracı geliştirmek ve parça almak için harcanır.`,
    body: [h('div', { html:
      '<div style="font:700 13px Barlow;letter-spacing:.08em;color:#3f9a5c;margin-top:4px">GELİRLER</div>' +
      row('🏆', 'Görev ve yarışma ödülleri', 'En büyük kaynak. Uçuş puanına ve sıralamaya göre ₺300–3000.', 'Atölye → uçuş alanı kapısı') +
      row('📅', 'Dönem bütçesi', 'Her bölüm başında +₺500.', 'Kendiliğinden') +
      row('💳', 'Üye aidatı', 'Her hafta sonunda +₺100.', 'Kendiliğinden') +
      row('📜', 'SKS dilekçesi', '₺350–700, şansa bağlı. Bir bölümde 4. dilekçe azar getirir.', 'Kampüs → SKS binası → memur bankosu') +
      row('📷', 'Vlog ve marka anlaşması', '500 / 1000 / 2000 / 4000 takipçide sponsor parası.', 'Atölye → Ela\'nın köşesi') +
      row('🔥', 'Ocak nöbeti', '+₺160, ama −10 moral.', 'Atölye → çay ocağı') +
      row('🤝', 'Sponsor araştırması', '₺500–1000, şansa bağlı. Takipçi arttıkça şans artar.', 'Atölye → başkan masası (Görkem)', locked('sponsor') ? lockMsg('sponsor') : '') +
      row('🕺', 'Mehmet\'in dansı', '%50 ihtimalle +₺150 bahşiş.', 'Mehmet\'le konuş') +
      '<div style="font:700 13px Barlow;letter-spacing:.08em;color:#c8412f;margin-top:12px">GİDERLER</div>' +
      '<div style="font-size:14px;color:#5d5747;line-height:1.5;padding-top:4px">Geliştirmeler · 3D baskı filamenti · çay ve tost · cezalar ve tutanaklar · ve Mehmet\'in Osmo Pocket 4 kumbarası 🎵</div>' })],
    actions: [{ label: 'Kapat', cls: 'ghost' }] });
}

// ---------- hikâye kartı ve başarımlar ----------
function storyCard() {
  const small = G.vw < 900, ch = chapter();
  if (small) { removeLayer('story'); return; }
  const open = S.flags.storyOpen ?? true;
  const items = CHAPTERS.map((c, i) => {
    const state = i < S.chapter ? 'done' : i === S.chapter ? 'now' : 'lock';
    return h('li', { class: state }, h('b', {}, c.title.replace(/^(\d\. Bölüm|Prolog): /, '$1 · ')),
      state === 'now' ? h('span', {}, `${S.week}. hafta / ${c.weeks} · ${S.week > c.weeks ? 'görev seni bekliyor' : 'sıradaki: ' + missionLabel(c.mission)}`) : null);
  });
  const got = ACH.filter(a => S.ach?.[a.id]).length;
  const card = h('div', { class: 'story' + (open ? '' : ' closed') },
    h('button', { class: 'gh', onclick: () => { S.flags.storyOpen = !open; storyCard(); } }, h('span', {}, 'Hikâye'), h('i', {}, open ? '−' : '+')),
    open ? h('div', { class: 'gb' }, h('ol', {}, items),
      h('div', { class: 'row' }, h('button', { class: 'mini', onclick: () => achPanel() }, `🏆 Başarımlar ${got}/${ACH.length}`), h('button', { class: 'mini', onclick: () => unlockPanel() }, '✨ Açılanlar')),
      h('button', { class: 'mini', style: 'width:100%;margin-top:6px', onclick: () => chatPanel(S) }, '💬 Kulüp grubu')) : null);
  layer('story', card);
  const hb = document.querySelector('[data-layer=hud]')?.getBoundingClientRect(); if (hb) card.style.top = (hb.bottom + 6) + 'px';
}
function storyPanel() {
  G.audio.click(); const got = ACH.filter(a => S.ach?.[a.id]).length;
  panel({ tape: 'Hikâye', title: chapter().title, sub: `${S.week}. hafta · ${fill(chapter().goal)}`,
    body: [h('div', { html: CHAPTERS.map((c, i) => `<div style="padding:6px 0;border-bottom:1px solid #e2dacb;${i > S.chapter ? 'opacity:.45' : ''}">${i < S.chapter ? '✅' : i === S.chapter ? '▶️' : '🔒'} <b>${c.title}</b> <span style="color:#6d6656;font-size:13px">${c.season}</span></div>`).join('') })],
    actions: [{ label: `🏆 Başarımlar ${got}/${ACH.length}`, onClick: () => achPanel() }, { label: '✨ Bu bölümde açılanlar', onClick: () => unlockPanel() }, { label: '💬 Kulüp grubu', onClick: () => chatPanel(S) }, { label: 'Kapat', cls: 'ghost' }] });
}
function achPanel() {
  G.audio.click(); S.ach = S.ach || {};
  const groups = [[0, 'Prolog'], [1, '1. Bölüm'], [2, '2. Bölüm'], [3, '3. Bölüm'], [-1, 'Her zaman']];
  const html = groups.map(([c, name]) => `<div style="font:700 13px Barlow;letter-spacing:.08em;color:#6d6656;margin:10px 0 4px;text-transform:uppercase">${name}</div>` +
    ACH.filter(a => a.ch === c).map(a => { const ok = S.ach[a.id]; return `<div style="display:flex;gap:10px;align-items:center;padding:6px 8px;border-radius:6px;margin-bottom:4px;background:${ok ? '#fff' : 'transparent'};${ok ? '' : 'opacity:.55'}"><span style="font-size:22px">${ok ? '🏆' : '🔒'}</span><div><b>${a.name}</b><div style="font-size:13px;color:#6d6656">${a.desc}</div></div></div>`; }).join('')).join('');
  panel({ tape: 'Başarımlar', title: `${ACH.filter(a => S.ach[a.id]).length} / ${ACH.length}`, body: [h('div', { html })], actions: [{ label: 'Kapat', cls: 'ghost' }] });
}
function unlockPanel(fresh = false, onClose) {
  const html = UNLOCKS.map((list, i) => i > Math.min(S.chapter, 4) ? '' : `<div style="font:700 13px Barlow;letter-spacing:.08em;color:${i === S.chapter ? '#c8231f' : '#6d6656'};margin:10px 0 4px;text-transform:uppercase">${CHAPTERS[i]?.title || ''}</div>` + list.map(t => `<div style="padding:3px 0">✨ ${t}</div>`).join('')).join('') +
    (S.chapter < 4 ? `<div style="font:700 13px Barlow;letter-spacing:.08em;color:#8a8270;margin:12px 0 4px;text-transform:uppercase">Sonraki bölümde</div>` + UNLOCKS[S.chapter + 1].map(t => `<div style="padding:3px 0;opacity:.55">🔒 ${t}</div>`).join('') : '');
  panel({ tape: fresh ? 'Yeni açıldı!' : 'Açılan özellikler', title: fresh ? CHAPTERS[S.chapter].title : 'Neler açık?', body: [h('div', { html })], actions: [{ label: fresh ? 'Harika, başlayalım' : 'Kapat', cls: fresh ? 'red' : 'ghost', onClick: onClose }], onClose });
}
function checkAch() {
  S.ach = S.ach || {};
  for (const a of ACH) if (!S.ach[a.id] && a.test(S)) { S.ach[a.id] = Date.now(); setTimeout(() => { toast(`🏆 <b>Başarım:</b> ${a.name}`, 'ok'); G.audio.ok(); }, 300); }
}

function pauseMenu() {
  G.audio.click();
  panel({ title: 'Duraklatıldı', sub: `${S.name} · ${S.team} · ${chapterName(S)}`,
    actions: [{ label: 'Devam et', cls: 'red' }, { label: 'Ayarlar', cls: 'ghost', onClick: () => openSettings(G) },
      { label: 'Kaydet ve ana menüye dön', cls: 'ghost', onClick: () => { G.save(); G.state = null; G.go('menu'); } }] });
}

// ---------- hikâye ----------
async function playIntro() {
  if (busy || G.sceneName !== 'workshop') return; busy = true;
  const ch = chapter();
  if (S.chapter === 0 && !S.flags.coldOpen) { S.flags.coldOpen = true; await coldOpen(ctx()); }
  await dialog([{ text: `<b style="font-family:Barlow Condensed;font-size:26px">${ch.title}</b><br><span style="color:#6d6656">${ch.season}</span>` }, ...ch.intro.map(([id, t]) => say(id, t))], G);
  S.flags['intro' + S.chapter] = true;
  if (S.chapter === 0) { await mehmetDance(G, { seconds: 6, reason: 'Hoş geldin dansı. Bu bir kulüp geleneği.' }); toast('Mehmet\'in hoş geldin dansı: <b>+10 moral</b>', 'ok'); apply({ morale: 10 }); }
  busy = false; G.save(); hud();
  if (S.chapter === 0 && !S.flags.tutorial) { S.flags.tutorial = true; await new Promise(r => help(true, r)); }
  else if (S.chapter > 0) await new Promise(r => unlockPanel(true, r));
  busy = true; await runBeat(ctx(), `${S.chapter}:1`); busy = false; hud();
}

// ---------- girdi ----------
let logoTaps = 0, logoT = 0, typed = '';
function logoHit(sx, sy) { if (W.room.id !== 'atolye') return false; const [wx, wy] = W.toWorld(sx, sy), [lx, ly] = W.tileToWorld(2.2, 0, 160); return wx > lx && wx < lx + 104 && wy > ly && wy < ly + 66 + 104 * .5; }
function devRoom() {
  G.audio.ok(); S.flags.devRoom = true;
  panel({ tape: 'Gizli oda bulundu', title: 'Geliştirici masası', sub: 'Logonun arkasında küçük bir kapı vardı. İçeride bir masa, soğumuş bir çay ve bir not.',
    body: [h('div', { html: '<p style="margin:0 0 8px">"Bu oyunu KAAN Teknoloji Kulübü\'nde gece 3\'e kadar lehim yapan, çay demleyen, dans eden ve pes etmeyen herkes için yaptım."</p><p style="margin:0;text-align:right"><b>— Ahmet Burka Karakış</b></p><p style="margin:10px 0 0;font-size:13px;color:#6d6656">Masada unutulmuş bir zarf vardı: +₺77, +1 parça.</p>' })],
    actions: [{ label: 'Zarfı al ve çık', cls: 'red', onClick: () => { if (!S.flags.devEnvelope) { S.flags.devEnvelope = true; toast(apply({ budget: 77, parts: 1 }), 'ok'); } } }] });
}
export function pointer(game, sx, sy) {
  if (busy || hasLayer('panel') || hasLayer('dialog') || hasLayer('event')) return;
  game.audio.init();
  if (logoHit(sx, sy)) { const now = performance.now(); logoTaps = now - logoT < 800 ? logoTaps + 1 : 1; logoT = now; if (logoTaps >= 7) { logoTaps = 0; return devRoom(); } return; }
  const hit = W.pick(sx, sy), pl = W.get('player'); if (!hit || !pl) return;
  if (hit.type === 'floor') { if (W.walkTo(pl, hit.tile)) W.highlight = hit.tile; return; }
  if (hit.type === 'prop') return goThen(hit.prop.station.stand, () => station(hit.prop.id));
  if (hit.type === 'door') return goThen(W.room.doors[hit.id].stand, () => door(hit.id));
  if (hit.type === 'actor' && hit.actor.id !== 'player') {
    const a = hit.actor, tiles = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([di, dj]) => [Math.floor(a.x) + di, Math.floor(a.y) + dj]).filter(([i, j]) => W.walkable(i, j));
    tiles.sort((A, B) => Math.hypot(A[0] - pl.x, A[1] - pl.y) - Math.hypot(B[0] - pl.x, B[1] - pl.y));
    a.path = []; a.wait = 8;
    if (tiles.length) goThen(tiles[0], () => { a.anim.facing = (pl.x - pl.y) > (a.x - a.y) ? 1 : -1; talk(a); });
    else talk(a);
  }
}
function goThen(tile, fn) {
  const pl = W.get('player'); W.highlight = tile;
  if (Math.floor(pl.x) === tile[0] && Math.floor(pl.y) === tile[1]) { W.highlight = null; fn(); return; }
  if (!W.walkTo(pl, tile, () => { W.highlight = null; fn(); })) toast('Oraya yürünemiyor.', 'warn');
}
const MOVE = { KeyW: [-1, -1], ArrowUp: [-1, -1], KeyS: [1, 1], ArrowDown: [1, 1], KeyA: [-1, 1], ArrowLeft: [-1, 1], KeyD: [1, -1], ArrowRight: [1, -1] };
const blocked = () => busy || hasLayer('panel') || hasLayer('dialog') || hasLayer('event');
export function key(game, e) {
  if (e.target?.tagName === 'INPUT') return;
  if (e.key && e.key.length === 1) { typed = (typed + e.key.toLocaleUpperCase('tr')).slice(-6); if (typed === 'MEHMET') { const m = W.get('mehmet'); S.flags.mehmetMode = !S.flags.mehmetMode; toast(S.flags.mehmetMode ? '🕺 <b>Mehmet modu</b> açıldı. Durdurmak için tekrar MEHMET yaz.' : 'Mehmet modu kapandı. Mehmet yoruldu.', 'ok'); typed = ''; } }
  if (MOVE[e.code]) { keys[e.code] = true; usedKeys = true; e.preventDefault(); return; }
  if (blocked()) return;
  if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); interact(); }
  else if (e.code === 'Escape') pauseMenu();
  else if (e.code === 'KeyB') endWeek();
  else if (e.code === 'KeyG') status();
  else if (e.code === 'KeyH' || e.key === '?') help();
}
export function keyup(game, e) { if (!e) keys = {}; else delete keys[e.code]; }

// yakındaki etkileşilebilir şey
function nearest() {
  const pl = W.get('player'); if (!pl) return null; let best = null, bd = 1e9;
  if (heist) { const u = W.get('ufuk'); if (u && Math.hypot(pl.x - u.x, pl.y - u.y) < 1.6) return { kind: 'actor', id: 'ufuk', label: 'Ufuk\'u yakala!', a: u }; }
  for (const p of W.room.props) { if (!p.station) continue; const [a, b, w, d] = p.fp; const dx = Math.max(a - pl.x, 0, pl.x - (a + w)), dy = Math.max(b - pl.y, 0, pl.y - (b + d)), dd = Math.hypot(dx, dy); if (dd < .8 && dd < bd) { bd = dd; best = { kind: 'prop', id: p.id, label: p.station.label }; } }
  for (const [id, D0] of Object.entries(W.room.doors)) { const dd = Math.hypot(pl.x - (D0.stand[0] + .5), pl.y - (D0.stand[1] + .5)); if (dd < .9 && dd < bd) { bd = dd; best = { kind: 'door', id, label: D0.label }; } }
  for (const a of W.actors) { if (a === pl) continue; const dd = Math.hypot(pl.x - a.x, pl.y - a.y); if (dd < (a.reach || 1.3) && dd < bd) { bd = dd; best = { kind: 'actor', id: a.id, label: a.name, a }; } }
  return best;
}
function interact() {
  const n = nearest(); if (!n) return toast('Yakında kullanılacak bir şey yok. Bir masaya yaklaş.', '');
  if (n.kind === 'prop') station(n.id); else if (n.kind === 'door') door(n.id); else { n.a.path = []; n.a.wait = 8; talk(n.a); }
}
function keyboardMove(dt) {
  const pl = W.get('player'); if (!pl) return;
  let dx = 0, dy = 0; for (const c in keys) if (MOVE[c]) { dx += MOVE[c][0]; dy += MOVE[c][1]; }
  const m = Math.hypot(dx, dy);
  if (!m || blocked()) { if (kbMove) { kbMove = false; pl.anim.state = 'idle'; } return; }
  pl.path = []; pl.onArrive = null; W.highlight = null; W.manual = false; kbMove = true;
  const sp = pl.speed * dt / m; dx *= sp; dy *= sp;
  const ok = (x, y) => W.walkable(Math.floor(x), Math.floor(y));
  const r = .22;
  if (ok(pl.x + dx + Math.sign(dx) * r, pl.y) && ok(pl.x + dx + Math.sign(dx) * r, pl.y + r * .8) && ok(pl.x + dx + Math.sign(dx) * r, pl.y - r * .8)) pl.x += dx;
  if (ok(pl.x, pl.y + dy + Math.sign(dy) * r) && ok(pl.x + r * .8, pl.y + dy + Math.sign(dy) * r) && ok(pl.x - r * .8, pl.y + dy + Math.sign(dy) * r)) pl.y += dy;
  const sdx = dx - dy, sdy = dx + dy; if (Math.abs(sdx) > 1e-4) pl.anim.facing = sdx > 0 ? 1 : -1; pl.anim.back = sdy < -1e-4; pl.anim.state = 'walk';
}

// ---------- istasyonlar ----------
function upgradeAction(k) {
  const lv = S.drone[k], cost = upgCost(k, lv), need = lv >= 4 ? 2 : 1;
  if (UPG_FEATURE[k] && locked(UPG_FEATURE[k])) return { label: `${UPG[k].label} henüz kilitli`, sub: lockMsg(UPG_FEATURE[k]), cls: 'ghost' };
  if (lv >= 6) return { label: `${UPG[k].label} en üst seviyede`, sub: 'Sv. 6 / 6', cls: 'ghost' };
  if (lv >= cap()) return { label: `${UPG[k].label} bu bölümün sınırında`, sub: `Sv. ${lv} · sınır sonraki bölümde artar`, cls: 'ghost' };
  return { label: `${UPG[k].verb}`, sub: `Sv. ${lv} → ${lv + 1} · ${fmt(cost)} · ${need} parça · 1 mesai`, onClick: () => doUpgrade(k) };
}
async function doUpgrade(k) {
  const lv = S.drone[k], cost = upgCost(k, lv), need = lv >= 4 ? 2 : 1;
  if (S.budget < cost) return toast(`Bütçe yetmiyor: ${fmt(cost)} lazım.`, 'bad');
  if (S.parts < need) return toast(`${need} yedek parça lazım. 3D yazıcı, sanayi ya da hurdalık...`, 'bad');
  if (S.morale < 8) return toast('Ekipte kimsenin hali yok. Önce moral topla.', 'bad');
  if (!spend(1)) return;
  busy = true;
  const q = await ({ frame: () => timing(G, UPG.frame.mini), soft: () => holdGame(G, { title: 'PID ayarı', sub: 'Basılı tut: motor gücü artar. Salınımı yeşil bantta tut.' }), aero: () => angleGame(G), battery: () => balanceGame(G) })[k]();
  const chance = [.4, .68, .88, 1][q] * (S.morale < 30 ? .85 : 1);
  if (Math.random() < chance) {
    S.drone[k]++; apply({ budget: -cost, parts: -need, morale: -6, xp: 10 + q * 3 }); G.audio.ok();
    toast(`<b>${UPG[k].label} Sv. ${S.drone[k]}</b> oldu!`, 'ok');
  } else {
    apply({ budget: -Math.round(cost / 2), parts: -1, morale: -10, xp: 5 }); G.audio.bad();
    toast(k === 'frame' ? 'Lehim soğuk kaldı, bir parça yandı. Paranın yarısı gitti.' : k === 'aero' ? 'Burka: "Bu kanat bu açıyla uçmaz kanka." Baştan.' : 'Olmadı. Yarım bütçe ve bir parça gitti.', 'bad');
  }
  busy = false; await afterAction();
}

function station(id) {
  G.audio.click(); const ch = chapter();
  const P = {
    montaj: () => panel({ body: [hangarMini()], tape: 'Montaj tezgâhı', title: 'Gövde ve montaj', sub: 'Lehim kokusu, karbon tozu ve yarım kalmış bir kahve.', actions: [upgradeAction('frame'), { label: 'Kapat', cls: 'ghost' }] }),
    yazilim: () => panel({ tape: 'Yazılım masası', title: 'Otopilot', sub: 'İki laptop, biri derliyor, diğeri derlemeyi bekliyor.', actions: [upgradeAction('soft'), { label: 'Kapat', cls: 'ghost' }] }),
    aero: () => panel({ tape: 'Burka\'nın köşesi', title: 'Aerodinamik', sub: 'Tahtada bir kanat profili ve kırmızı kalemle "SKS!!" yazısı.', actions: [upgradeAction('aero'), { label: 'Burka ile konuş', cls: 'ghost', onClick: () => talk(W.get('burka')) }, { label: 'Kapat', cls: 'ghost' }] }),
    ada: () => panel({ tape: 'Parça masası', title: 'Batarya ve parçalar', sub: `Depoda <b>${S.parts}</b> yedek parça var.`, actions: [upgradeAction('battery'), ...(S.coat.length >= 3 ? [{ label: 'Ufuk\'un montunu silkele', sub: 'Bir şeyler şıngırdıyor...', onClick: () => shakeCoat() }] : []), { label: 'Kapat', cls: 'ghost' }] }),
    yazici: () => panel({ tape: '3D yazıcı', title: 'Parça bas', sub: '8 saatlik baskı. Sabah tabla ya parça dolu olur ya spagetti.', actions: [{ label: 'Parça bas', sub: `${fmt(80)} filament · 1 mesai`, onClick: () => printPart() }, { label: 'Kapat', cls: 'ghost' }] }),
    baskan: () => talk(W.get('gorkem')),
    kompozit: () => panel({ tape: 'Kompozit masası', title: 'Karbon serme', sub: 'Karbon kumaş, reçine ve vakum torbası. Vakumu sabit tutarsan gövde bir sonraki uçuşta daha dayanıklı olur.', actions: [
      { label: 'Vakumla', sub: `${fmt(90)} reçine · 1 mesai · +gövde dayanıklılığı (1 uçuş)`, onClick: () => composite() }, { label: 'Kapat', cls: 'ghost' }] }),
    kupa: () => { const r = S.results; panel({ tape: 'Kupa dolabı', title: r.filter(x => x.rank && x.rank <= 3).length ? 'Kupalarımız' : 'Dolap henüz boş', sub: 'Camın üstünde biri parmağıyla "yakında" yazmış.',
      body: [h('div', { html: r.length ? r.map(x => `<div style="padding:5px 0;border-bottom:1px solid #e2dacb">${x.rank ? (x.rank === 1 ? '🥇' : x.rank === 2 ? '🥈' : x.rank === 3 ? '🥉' : '🎖️') : '✈️'} <b>${missionLabel(x.mission)}</b> · puan ${x.score}${x.rank ? ' · ' + x.rank + '. sıra' : ''}</div>`).join('') : '<p style="margin:0;color:#6d6656">Henüz bir görev ya da yarışma sonucu yok.</p>' })], actions: [{ label: 'Kapat', cls: 'ghost' }] }); },
    toplanti: () => meeting(),
    kanepe: () => { if (S.flags.restWk === S.chapter + ':' + S.week) return toast('Bu hafta yeterince uzandın. Kanepe de yoruldu.', ''); S.flags.restWk = S.chapter + ':' + S.week; toast('Kanepede 20 dakikalık şekerleme: ' + apply({ morale: 12 }), 'ok'); G.audio.ok(); },
    tabela: () => dialog([{ who: 'Üniversite tabelası', text: 'ADANA ALPARSLAN TÜRKEŞ BİLİM VE TEKNOLOJİ ÜNİVERSİTESİ<br><span style="color:#6d6656">Sarıçam yerleşkesi. Tabelanın arkasında biri tebeşirle küçük bir drone çizmiş.</span>' }], G),
    yon: () => dialog([{ who: 'Yön tabelası', text: '⬅ Havacılık ve Uzay Bilimleri Fakültesi<br>➡ Bilgisayar ve Bilişim Fakültesi<br>⬅ Mimarlık ve Tasarım Fakültesi<br>➡ Kütüphane<br><span style="color:#6d6656">Altında elle eklenmiş bir ok: "KAAN atölyesi ➜ çay burada"</span>' }], G),
    ring: () => rideHome(),
    sit: () => dialog([{ who: 'Sit alanı', text: 'Kampüsün ortasında korunan antik bir alan. Etrafı kırmızı direklerle çevrili. Tabelada "Dokunmayınız" yazıyor.<br><span style="color:#6d6656">Burka bir keresinde buradaki bir taşın aerodinamik olduğunu iddia etmişti.</span>' }], G),
    oi_banko: () => panel({ tape: 'Öğrenci İşleri', title: 'Banko', sub: 'Sevim Hanım ile Nurten Hanım ekrana bakıyor. Seni gördüler. Görmemiş gibi yapıyorlar.', actions: [
      { label: 'Yarışma izin yazısı iste', sub: S.flags.docGot ? 'zaten aldın' : 'ısrar gerekebilir', onClick: () => askDocument() },
      { label: 'Sevim Hanım\'a bir şey sor', onClick: () => talk(W.get('memure1')) },
      { label: 'Nurten Hanım\'a bir şey sor', onClick: () => talk(W.get('memure2')) },
      { label: 'Kapat', cls: 'ghost' }] }),
    araba: () => locked('sanayi') ? toast('Bahakan: "Araba muayeneden çıkınca. ' + lockMsg('sanayi') + '"', 'warn') : W.get('bahakan') ? talk(W.get('bahakan')) : toast('Bahakan arabanın yanında değil.', ''),
    kantin: () => panel({ tape: 'Yemekhane', title: 'Yemekhane ve Hüseyin Abi\'nin tezgâhı', sub: `Saat ${clock(S.hour)}. Öğle yemeği 11.30–14.30 arası. Yanındaki tost makinesi 2009'dan beri kapanmadı.`, actions: [
      isLunch() ? { label: 'Yemekhane kuyruğuna gir', sub: `${fmt(25)} · 1 mesai · +moral`, onClick: () => lunch() } : { label: 'Yemekhane kapalı', sub: S.hour < 11.5 ? 'Öğle arası 11.30\'da başlıyor.' : 'Öğle arası bitti. Yarın erken gel.', cls: 'ghost' },
      { label: 'Ekibe tost ısmarla', sub: `${fmt(90)} · +12 moral · haftada 1`, onClick: () => { if (S.flags.tostWk === S.chapter + ':' + S.week) return toast('Hüseyin Abi: "Bu hafta yeterince tost yediniz."', ''); if (S.budget < 90) return toast('Tost parası yok.', 'bad'); S.flags.tostWk = S.chapter + ':' + S.week; toast('Kaşarlı tostlar atölyeye gitti: ' + apply({ budget: -90, morale: 12 }), 'ok'); G.audio.coin(); } },
      { label: 'Kapat', cls: 'ghost' }] }),
    pano: () => readBoard(),
    kaanstand: () => kaanStand(),
    juri: () => panel({ tape: 'Jüri çadırı', title: 'Teknik kontrol', sub: 'Jüri aracı tartıyor, kabloları çekiştiriyor ve "Bu bant ne?" diye soruyor. Kontrolden sonra doğrudan pist.', actions: [{ label: 'Final uçuşuna çık', sub: 'önce uçuş öncesi kontrol', cls: 'red', onClick: () => startMission('teknofest') }, { label: 'Biraz daha gezeyim', cls: 'ghost' }] }),
    durum: () => panel({ tape: 'Adana dürüm', title: 'Memleketten dürüm arabası', sub: 'Usta seni aksanından tanıdı: "Adanalısın sen! Acılı mı?"', actions: [{ label: 'Ekibe dürüm ısmarla', sub: `${fmt(120)} · +15 moral`, onClick: () => { if (S.flags.durumSeason === S.chapter) return toast('Usta: "Yeter, finalde ağır kalırsınız."', ''); if (S.budget < 120) return toast('Para yetmedi. Usta bir tane ikram etti: ' + apply({ morale: 4 }), ''); S.flags.durumSeason = S.chapter; toast('Acılı dürümler dağıtıldı: ' + apply({ budget: -120, morale: 15 }), 'ok'); } }, { label: 'Kapat', cls: 'ghost' }] }),
    hurdalik: () => panel({ tape: 'Hurdalık', title: 'Girilmez', sub: 'Tel örgünün arkasında eski kasalar, motorlar ve bir buzdolabı. Bekçi Rıza gece nöbette.', actions: [
      locked('hurdalik') ? { label: 'Henüz cesaretin yok', sub: lockMsg('hurdalik'), cls: 'ghost' } : { label: 'Gece sız', sub: 'Parça bulabilirsin. Bekçi de seni bulabilir. · 1 mesai', onClick: () => junkyard() }, { label: 'Kapat', cls: 'ghost' }] }),
    memur: () => panel({ tape: 'SKS', title: 'Memur bankosu', sub: `Nazmi Bey kaşeyi arıyor. Bu bölüm <b>${S.sks.petitions}</b> dilekçe verdin. 4.\'sünde azar yersin.`, actions: [
      { label: 'Ödenek dilekçesi ver', sub: '1 mesai · şansa bağlı', onClick: () => petition() }, { label: 'Kapat', cls: 'ghost' }] }),
    baskanmasa: () => talk(W.get('sksbaskan')),
    sira: () => { S.flags.ticket = (S.flags.ticket || 300) + 1; dialog([{ text: `Makineden bir fiş çıktı: <b>${S.flags.ticket}</b>.<br>Ekranda yazan numara: <b>147</b>.` }, { who: 'Uykulu öğrenci', text: 'Ben 146\'yım. Sabah 9\'dan beri.' }], G); },
    ela: () => talk(W.get('ela')),
    cay: () => panel({ tape: 'Çay ocağı', title: 'Demlik hazır', sub: 'Toplantı çay demlenmeden başlamaz. Kulübün anayasası.', actions: [
      { label: 'Çay demle', sub: `${fmt(30)} · mesai harcamaz · haftada 2 kez`, onClick: () => tea() },
      { label: 'Ocak nöbeti tut', sub: `5 saat semaver başı · +${fmt(160)} · −10 moral · 1 mesai`, onClick: () => ocak() }, { label: 'Kapat', cls: 'ghost' }] })
  };
  P[id]?.();
}

function hangarMini() {
  return h('button', { class: 'btn ghost', onclick: () => { removeLayer('panel'); status(); } }, '🛸 Aracı hangarda gör', h('small', {}, 'Tüm geliştirmeler ve seviyeler'));
}
async function composite() {
  if (S.budget < 90) return toast('Reçine parası yok.', 'bad');
  if (!spend(1)) return; busy = true;
  const q = await holdGame(G, { title: 'Vakum torbası', sub: 'Basılı tut: pompa çalışır. Basıncı yeşil bantta tut, kabarcık kalmasın.', label: 'POMPALA' });
  if (q >= 2) { S.flags.composite = 20 + q * 5; toast(`Karbon kusursuz kürlendi: bir sonraki uçuşta +${S.flags.composite} gövde. ` + apply({ budget: -90, xp: 8 }), 'ok'); }
  else toast('Kabarcık kaldı, parça çöpe. ' + apply({ budget: -90, morale: -4 }), 'bad');
  busy = false; await afterAction();
}
async function printPart() {
  if (S.budget < 80) return toast('Filament parası yok.', 'bad');
  if (!spend(1)) return;
  if (Math.random() < .82 || !S.flags.printed) { S.flags.printed = true; apply({ budget: -80, parts: 1, xp: 4 }); toast('Baskı tuttu: <b>+1 parça</b>.', 'ok'); G.audio.ok(); }
  else { apply({ budget: -80, morale: -5 }); toast('Sabah tabla spagetti dolu çıktı. Filament gitti.', 'bad'); G.audio.bad(); }
  await afterAction();
}
function tea() {
  S.flags.teaWeek = S.flags.teaWeek === S.week + ':' + S.chapter ? S.flags.teaWeek : S.week + ':' + S.chapter;
  S.flags.teaCount = S.flags.teaWeekKey === S.flags.teaWeek ? (S.flags.teaCount || 0) : 0; S.flags.teaWeekKey = S.flags.teaWeek;
  if (S.flags.teaCount >= 2) return toast('Bu hafta yeterince çay içildi. Mideler isyanda.', 'warn');
  if (S.budget < 30) return toast('Çay parası bile yok.', 'bad');
  S.flags.teaCount++; S.stats.tea++;
  toast('Tavşan kanı çay: ' + apply({ budget: -30, morale: 10 }), 'ok'); G.audio.coin();
}
async function ocak() { if (!spend(1)) return; toast('Ocak nöbeti bitti: ' + apply({ budget: 160, morale: -10 }), 'ok'); await afterAction(); }
// ---------- haftalık toplantı ----------
const AGENDA = [
  [['gorkem', 'Gündem maddesi bir: çaydanlığın kirecini kim temizleyecek?'], ['mehmet', 'Ben dans ederim, o da bir tür temizlik sayılır mı?'], ['yigit', 'Ben temizlerim. Kireç bana karşı şansız.']],
  [['gorkem', 'Atölye anahtarı şu an kimde?'], ['ufuk', 'Bende... galiba üç tane var. Biri neyin anahtarı bilmiyorum.'], ['bahakan', 'Biri benim arabanın anahtarı olabilir mi?']],
  [['gorkem', 'Bu hafta Instagram\'da ne paylaşıyoruz?'], ['ela', 'Burka\'nın kanat videosu. Işık çok güzeldi.'], ['burka', 'Önce analiz bitsin. Yanlış kanat internette kalıcıdır.']],
  [['gorkem', 'Grup sohbetinde 487 okunmamış mesaj var.'], ['yusuf', 'Ben hepsine çıkartmayla cevap verdim, takipteyim.'], ['gorkem', 'Yusuf, o çıkartmaların yarısı Mehmet\'in dansı.']],
  [['gorkem', 'Kim bu kadar kargo sipariş ediyor? Kargocu artık bizi ismimizle tanıyor.'], ['ufuk', '...'], ['mehmet', 'Birkaçı benim. Işıklı ayakkabı aldım.']],
  [['gorkem', 'Yemekhane menüsü hakkında şikâyet gelmiş.'], ['yigit', 'Protein yok! Mercimek çorbası kas yapmaz!'], ['burka', 'Mercimek aslında oldukça proteinli kanka.']],
  [['gorkem', 'Gece 3\'ten sonra atölyede kalan kim? Güvenlik şikâyet etmiş.'], ['burka', 'CFD çözdürüyordum, bilgisayarı yalnız bırakamazdım.'], ['ufuk', 'Ben de Burka\'yı yalnız bırakamazdım.']]
];
async function meeting() {
  const wk = S.chapter + ':' + S.week;
  if (S.flags.meetWk === wk) return toast('Bu haftanın toplantısı yapıldı. Bir tane daha olursa herkes istifa eder.', '');
  busy = true; S.flags.meetWk = wk; G.audio.click();
  if (heist) { const u0 = W.get('ufuk'); heist = null; if (u0) { u0.bubble = null; delete u0.special; } }
  const seats = [[4, 9], [5, 9], [7, 9], [3, 7], [3, 8], [8, 7], [8, 8], [8, 9]];
  const crew = W.actors.filter(a => a.id !== 'player' && a.kind !== 'cat' && a.kind !== 'box' && a.id !== 'kargocu');
  crew.forEach((a, i) => { const t = seats[i % seats.length]; a.wait = 99; a.anim.state = 'idle'; W.walkTo(a, t, () => { a.anim.facing = a.x < 6 ? 1 : -1; }); });
  const pl = W.get('player'); W.walkTo(pl, [6, 9]);
  await new Promise(r => setTimeout(r, 2200));
  const ag = AGENDA[(S.chapter * 5 + S.week) % AGENDA.length];
  const r = await dialog([{ text: `<b style="font-family:Barlow Condensed;font-size:22px">🗣️ HAFTALIK TOPLANTI</b><br>Herkes masanın etrafında. Çaylar dolu, laptoplar kapalı. Çoğu kapalı.` },
    ...ag.map(([id, t]) => say(id, t)),
    { ...say('gorkem', 'Tamam, ciddi kısım: bu haftanın odağı ne olsun?'), choices: [
      { label: 'Araç', eff: '+1 yedek parça (Ufuk "buldu")', value: 'arac' }, { label: 'Para', eff: '+₺150 (Ela bir marka buldu)', value: 'para' },
      { label: 'Moral', eff: '+12 moral', value: 'moral' }, { label: 'Antrenman', eff: '+20 XP', value: 'xp' }] }], G);
  toast('Toplantı kararı: ' + apply({ arac: { parts: 1 }, para: { budget: 150 }, moral: { morale: 12 }, xp: { xp: 20 } }[r] || {}), 'ok');
  crew.forEach(a => { a.wait = 1 + Math.random() * 3; });
  busy = false; hud();
}

const BOARD = [
  'İlan: "Satılık az kullanılmış LiPo. Biraz şiş ama karakteri güzel." Altında Ufuk\'un numarası var.',
  'Duyuru: "Kulüp alanları yeniden değerlendirilecektir." SKS mührüyle. Birisi altına kırmızı kalemle "ASLA" yazmış.',
  'Afiş: TEKNOFEST başvuruları açıldı. Köşesine biri küçük bir drone çizmiş.',
  'Not: "Kim klimayı kapatıyorsa bilsin: SİZİ GÖRÜYORUZ." — Atölye yönetimi',
  'İlan: "Kayıp: Burka\'nın lehim havyası. Bulana XFLR5 dersi ödül." ',
  'Kartpostal: Türkhan ekibinden Amerika manzarası. Arkasında "Şalgam yollayın" yazıyor.',
  'Broşür: "Osmo Pocket 4 — öğrenciye özel taksit!" Kenarına kalemle "M.K. ♥" yazılmış.'
];
function readBoard() {
  const k = S.flags.boardK = ((S.flags.boardK ?? -1) + 1) % BOARD.length;
  dialog([{ who: 'İlan panosu', role: 'Kampüs', text: BOARD[k] }], G);
  if (!S.flags.boardBonus && k === 2) { S.flags.boardBonus = true; toast('Panodan bir sponsor kuponu buldun: ' + apply({ budget: 120 }), 'ok'); }
}
function shakeCoat() {
  const items = S.coat.splice(0); const n = Math.ceil(items.length / 2);
  dialog([say('ufuk', 'Abi ne yapıyorsun, o mont benim!'), { text: `Montun ceplerinden düşenler: <b>${items.join(', ')}</b>... ve kayıp lehim havyası.` }, say('ufuk', 'Ben bunları... korumaya almıştım.')], G)
    .then(() => toast('Ufuk\'un montu: ' + apply({ parts: n, morale: 8, xp: 10 }), 'ok'));
}

// ---------- kapılar ----------
function door(id) {
  G.audio.click(); const ch = chapter(), d = W.room.doors[id];
  if (d?.to) return travel(d.to, d.arrive);
  if (id === 'pist') return panel({ tape: 'Uçuş pisti', title: 'Final uçuşu', sub: 'Tribünler dolu. Hakem bayrağı kaldırdı. Jüri çadırına uğramadan da çıkabilirsin.', actions: [{ label: 'Piste çık', cls: 'red', onClick: () => startMission('teknofest') }, { label: 'Biraz daha gezeyim', cls: 'ghost' }] });
  if (id === 'ucus') {
    const ready = S.chapter === 0 ? S.flags.intro0 : S.week > ch.weeks;
    const acts = [];
    if (S.chapter < CHAPTERS.length && ready && ch.mission === 'teknofest') acts.push({ label: 'TEKNOFEST alanına git', sub: 'Otobüs 14 saat sürüyor. Stantları gez, jüri çadırına uğra, sonra piste çık.', cls: 'red', onClick: () => travel('festival', 'otobus') });
    else if (S.chapter < CHAPTERS.length && ready) acts.push({ label: 'Bölüm görevine çık', sub: missionLabel(ch.mission) + ' · önce uçuş öncesi kontrol', cls: 'red', onClick: () => startMission(ch.mission) });
    acts.push({ label: 'Antrenman uçuşu', sub: '1 mesai · XP ve tecrübe kazanırsın', onClick: () => { if (spend(1)) G.go('flight', { mission: 'practice' }); } });
    if (S.chapter < CHAPTERS.length && !ready) acts.push({ label: 'Görev henüz açılmadı', sub: `${ch.weeks}. haftanın sonunda açılır. Şu an ${S.week}. hafta.`, cls: 'ghost' });
    acts.push({ label: 'Kapat', cls: 'ghost' });
    return panel({ tape: 'Uçuş alanı', title: TEAMS[S.team].vehicle + ' hazır mı?', sub: 'Pist, rüzgâr çorabı ve uzaktan bakan güvenlik görevlisi.', actions: acts });
  }
}
async function startMission(m) {
  const q = await wiresGame(G);
  toast(['Kablolar karıştı, bir motor ters dönüyor! Batarya %15 eksik başlayacak.', 'Yarım yamalak kontrol. Batarya %5 eksik.', 'Kontrol tamam.', 'Kusursuz kontrol! Batarya %8 fazladan verimli.'][q], q >= 2 ? 'ok' : 'warn');
  G.go('flight', { mission: m, preflight: q });
}
async function kaanStand() {
  const k = S.flags.standK = ((S.flags.standK ?? -1) + 1);
  const L = [[{ text: 'Bir grup ilkokul öğrencisi standın önüne doluştu. Biri pervaneye dokunmaya çalışıyor, öbürü "Bu kaç para?" diye soruyor.' }, say('ela', 'Çocuklar, hep beraber: KAAN!')],
    [{ text: 'Bir savunma sanayii firmasından mühendis kartvizitini bıraktı: "Mezun olunca bize uğrayın."' }, say('gorkem', 'Kartviziti çerçeveletiyorum.')],
    [{ text: `Türkhan ekibi görüntülü aradı. Amerika'dan, sabahın 4'ünde. Ekranda sadece bir tavan ve "BAŞARILAR KAAN" yazan bir kâğıt görünüyor.` }]];
  await dialog(L[k % L.length].map(x => x.who ? x : x), G);
  if (!S.flags['standBonus' + S.chapter]) { S.flags['standBonus' + S.chapter] = true; toast('Stant ilgi gördü: ' + apply({ followers: 80, morale: 6, xp: 10 }), 'ok'); }
}
async function rivalTalk(a) {
  const T = TEAM_STORY[S.team], once = !S.flags['rivalMet' + S.chapter];
  const r = await dialog([{ who: a.name, role: a.role, look: a.look, text: { 'Sabancı Hawk': 'Sizin kanca hâlâ mı o Ufuk motoru? Cesursunuz.', 'KTÜ Karadeniz': 'Uşağum, bugün rüzgâr 30 km/s. Bizim için meltem. Sizin için?', 'İTÜ ArıDrone': 'Adana çay demliyor mu hâlâ? Pistte görüşürüz.' }[T.rival] },
    { who: a.name, look: a.look, text: 'Kim önde bitirirse öbürü onun stantında bir gün çay demlesin. Var mısın?', choices: once ? [{ label: 'Varım', eff: '+moral · finalde geçersen ödül', value: 'bet' }, { label: '"Pistte konuşuruz"', eff: '+XP', value: 'cool' }] : [{ label: 'Pistte görüşürüz', value: null }] }], G);
  if (!once) return; S.flags['rivalMet' + S.chapter] = true;
  if (r === 'bet') { S.flags.rivalBet = S.chapter; toast(`${T.rivalCap} ile iddiaya girdin: ` + apply({ morale: 8 }), 'ok'); }
  if (r === 'cool') toast(apply({ xp: 15 }), 'ok');
}
export const missionLabel = m => ({ test: 'Kampüste ilk test uçuşu', kis: 'Kış testi: rüzgârlı kapı geçişi', odtu: 'ODTÜ VTOL yarışması', teknofest: 'TEKNOFEST finali' }[m] || 'Görev');

async function petition() {
  if (!spend(1)) return;
  S.sks.petitions++; S.stats.petitions++;
  if (S.sks.petitions >= 4) {
    S.sks.petitions = 0;
    await dialog([{ who: 'SKS Daire Başkanı', role: 'Sabrı tükendi', text: 'Bu bölüm kaçıncı dilekçe bu? Ödenek yağmur değil ki gökten yağsın! Bir daha bu kapıdan dilekçeyle girmeyin!' }], G);
    S.morale = Math.min(S.morale, 5); hud(); G.save(); toast('SKS azarı: <b>moral sıfırlandı</b>.', 'bad'); G.audio.bad();
  } else {
    const p = (.55 - S.sks.petitions * .1 + (S.flags.nazmiFriend ? .12 : 0)) * D().luck;
    if (Math.random() < p) { S.flags.petitionOk = true; const x = 350 + Math.round(Math.random() * 350); toast('Dilekçe onaylandı! ' + apply({ budget: x, morale: -6 }), 'ok'); G.audio.coin(); }
    else { toast('"Ödenek kalmadı." Damga basıldı, kâğıt geri verildi. ' + apply({ morale: -8 }), 'bad'); }
  }
  await afterAction();
}
async function junkyard() {
  if (!spend(1)) return; busy = true;
  if (!isNight()) await dialog([{ text: 'Gündüz hurdalığa girilmez; herkes görür. Bir köşede akşamı bekledin...' }], G);
  S.hour = Math.max(S.hour, 21.5); S.hourSlot = Math.max(S.hourSlot, 21.5); W.hour = S.hour;
  const r = await sneakGame(G, { seconds: S.flags.rizaTip ? 45 : 35, sub: 'Bekçi Rıza fenerle geziyor. Işığına girme, parçaları topla, yeşil çıkışa dön.' + (S.flags.rizaTip ? ' (Çay molası sayesinde +10 sn)' : '') });
  if (r.caught) { await dialog([{ who: 'Bekçi Rıza', role: 'Hurdalık nöbetçisi', text: 'Hop hop! Gece yarısı hurdalıkta ne arıyorsun evladım? Tutanak tutacağım, kusura bakma.' }], G); toast('Tutanak: ' + apply({ budget: -250, morale: -12 }), 'bad'); }
  else { S.flags.junkOk = true; toast(`Hurdalıktan ${r.parts} parçayla sıvıştın: ` + apply({ parts: r.parts, xp: 6 + r.parts * 4 }), 'ok'); }
  busy = false; await afterAction();
}

// ---------- yemekhane ----------
const MENUS = [
  ['Mercimek çorbası', 'Tavuk sote', 'Bulgur pilavı', 'Ayran'], ['Ezogelin', 'Kuru fasulye', 'Pirinç pilavı', 'Turşu'],
  ['Yayla çorbası', 'Etli nohut', 'Pilav', 'Sütlaç'], ['Domates çorbası', 'Fırın makarna', 'Cacık', 'Elma (tek)'],
  ['Tarhana', 'Adana usulü köfte (Adana\'da olduğu için)', 'Bulgur', 'Şalgam']
];
async function lunch() {
  if (S.budget < 25) return toast('Yemek kartında bakiye yok.', 'bad');
  if (!spend(1)) return; busy = true;
  const m = MENUS[(S.chapter * 3 + S.week) % MENUS.length];
  const r = await dialog([{ text: `<b style="font-family:Barlow Condensed;font-size:22px">🍽️ YEMEKHANE KUYRUĞU</b><br>Kuyruk kapıdan taşmış. Önünde 40 kişi var. Bugünün menüsü: <b>${m.join(' · ')}</b>.` },
    { text: 'Tam sıra sana gelecekken biri "Arkadaşım burada" deyip araya giriyor. Arkasından üç arkadaşı daha geliyor.', choices: [
      { label: 'Kibarca uyar', eff: 'şansa bağlı', value: 'warn' }, { label: 'Mehmet\'i ara, o halleder', eff: '+moral', value: 'mehmet' }, { label: 'Sessiz kal, sabret', eff: '+XP (sabır)', value: 'wait' }] }], G);
  let eff = { budget: -25, morale: 10 };
  if (r === 'warn') { if (Math.random() < .6) { await dialog([{ text: 'Araya giren utanıp en arkaya geçti. Kuyruktakiler seni alkışladı.' }], G); eff.morale += 5; } else await dialog([{ text: '"Kardeşim sen kimsin?" Tartışma 10 dakika sürdü, pilav bitti. Sadece çorba kaldı.' }], G), eff.morale -= 6; }
  if (r === 'mehmet') { await dialog([say('mehmet', 'Geldim! Kuyruğun önünde bir dans yaparsam herkes geri çekilir.'), { text: 'Gerçekten de herkes geri çekildi. Kimse bir şey diyemedi. Tepsini aldın.' }], G); eff.morale += 4; }
  if (r === 'wait') { eff.xp = 8; }
  if (Math.random() < .25) { await dialog([{ text: 'Tepsine fazladan bir tatlı kondu. Servisteki abla göz kırptı.' }], G); eff.morale += 4; }
  S.stats.lunches = (S.stats.lunches || 0) + 1;
  toast('Karnın doydu: ' + apply(eff), 'ok'); busy = false; await afterAction();
}

// ---------- ring ile yurda dönüş ----------
async function rideHome() {
  if (S.hour >= 23) {
    const r0 = await dialog([{ who: 'Ring durağı', role: 'Son ring 23.00', text: `Saat ${clock(S.hour)}. <b>Son ring kaçtı.</b> Yurda yürüyerek dönebilirsin (45 dakika, karanlık, köpekler).`, choices: [{ label: 'Yürüyerek dön', eff: '−8 moral · hafta biter', value: 1 }, { label: 'Biraz daha kalayım', value: 0 }] }], G);
    if (!r0) return; apply({ morale: -8 });
    busy = true; await fadeToNewWeek('🚶 Karanlıkta 45 dakika yürüdün... Ertesi hafta sabah, atölye.'); return;
  }
  const r = await dialog([{ who: 'Ring durağı', role: 'Kampüs ringi', text: `Ring yaklaşıyor. Binip yurda dönersen <b>bu hafta biter</b>.${S.ap > 0 ? ` Hâlâ ${S.ap} mesain var.` : ''}`, choices: [{ label: 'Ringe bin, yurda dön', value: 1 }, { label: 'Biraz daha kalayım', value: 0 }] }], G);
  if (!r) return;
  busy = true; W.callBus(7.4); G.audio.tone(180, .6, 'sawtooth', .08);
  await new Promise(r2 => setTimeout(r2, 3200));
  await fadeToNewWeek('🚌 Yurda dönüş... Ertesi hafta sabah, atölye.');
}
async function fadeToNewWeek(msg) {
  const fade = h('div', { style: 'position:fixed;inset:0;background:#16140f;opacity:0;transition:opacity .4s;display:grid;place-items:center;color:#f3efe6;font:700 24px Barlow Condensed;letter-spacing:.04em;pointer-events:none;text-align:center;padding:20px' }, msg);
  layer('fade', fade); requestAnimationFrame(() => fade.style.opacity = 1);
  await new Promise(r2 => setTimeout(r2, 1600));
  S.room = 'atolye'; W.setRoom('atolye'); populate(W, S, 'atolye'); restoreBox(); heist = null; W.cam.x = W.cam.tx = W.tileToWorld(...W.room.start)[0];
  fade.style.opacity = 0; setTimeout(() => removeLayer('fade'), 500);
  busy = false; hud(); await endWeek(true);
}

// ---------- kargocu ----------
const PARCELS = [
  ['40 adet cırt cırt', 'Ufuk', { morale: 2 }], ['ışıklı dans ayakkabısı', 'Mehmet Kuyucu', { morale: 6 }],
  ['"XFLR5\'e giriş" kitabı', 'Burka (göndereni belli değil)', { xp: 8 }], ['200 adet ajanda', 'Rektörlük (yanlış adres)', {}],
  ['halka ışık', 'Yusuf', { followers: 20 }], ['3 metre yeşil perde', 'Ela', { followers: 15 }],
  ['boş bir kutu ve not: "Kutu kediye"', 'bilinmiyor', { morale: 4 }], ['protein tozu (5 kg)', 'Yiğit', { morale: 3 }],
  ['yedek pervane seti', 'kimse sipariş etmemiş', { parts: 1 }], ['araba kokusu (çam)', 'Bahakan', {}],
  ['Osmo Pocket 4 tripodu (kamera henüz yok)', 'Mehmet Kuyucu', {}], ['TEKNOFEST tişörtü, XS beden, 12 adet', 'Görkem', { morale: 2 }]
];
function restoreBox() {
  W.remove('kargo'); if (S.room !== 'atolye' || S.flags.box == null) return;
  W.add({ id: 'kargo', kind: 'box', name: 'Kargo kutusu', x: 2.5, y: 10.5, speed: 0, anim: { state: 'idle', t: 0, facing: 1 } });
}
function courierVisit() {
  if (S.room !== 'atolye' || S.flags.box != null || W.get('kargocu')) return;
  S.flags.box = Math.floor(Math.random() * PARCELS.length); G.save();
  const c = W.add({ id: 'kargocu', name: 'Kargocu', role: 'Her hafta buradayım', look: { shirt: '#c9a227', coat: '#6b4a1f', pants: '#4a3a24', hair: '#2a1d14', hairStyle: 'cap' }, x: .5, y: 11.5, speed: 2.4 });
  c.bubble = 'Kargoo! KAAN atölyesi?'; setTimeout(() => { c.bubble = null; }, 2500);
  W.walkTo(c, [2, 11], () => { restoreBox(); c.bubble = 'İmza gerekmiyor, bıraktım!'; setTimeout(() => { c.bubble = null; W.walkTo(c, [0, 11], () => W.remove('kargocu')); }, 1800); });
  toast('📦 Kargocu geldi!', '');
}
async function openBox() {
  const [what, who, eff] = PARCELS[S.flags.box ?? 0];
  await dialog([{ who: 'Kargo kutusu', role: 'Alıcı: KAAN Teknoloji Atölyesi', text: `Kutudan <b>${what}</b> çıktı.<br><span style="color:#6d6656">Sipariş veren: ${who}</span>` }], G);
  S.flags.box = null; S.stats.parcels = (S.stats.parcels || 0) + 1; W.remove('kargo');
  const e = apply(eff); toast(e ? 'Kargo: ' + e : 'Kargo açıldı. Kimse ne işe yarayacağını bilmiyor.', e ? 'ok' : '');
}

// ---------- Öğrenci İşleri ----------
const GOSSIP = [
  ['Duydun mu, kantindeki tost zamlanmış.', 'Hiç sorma, geçen hafta da çay zamlandı.'],
  ['O drone\'cu çocuklar yine gelmiş kapıya.', 'Bakma bakma, şimdi bir şey isterler.'],
  ['Sevim, bugün çay sırası kimde?', 'Sende kızım, dün ben demledim.'],
  ['Rektörlükte yeni bir yönetmelik çıkmış diyorlar.', 'Hangisi? Her hafta bir tane çıkıyor.'],
  ['Kızım bu sistem yine kilitlendi.', 'Kapat aç, bende de öyle oldu sabah.'],
  ['Akşam diziyi izledin mi?', 'İzledim ama son sahne neydi öyle!'],
  ['Mehmet diye biri dans videosu atmış, gördün mü?', 'Gördüm gördüm, bizim yeğen paylaştı.'],
  ['Öğle arası kaçta çıkıyoruz?', '12\'de. Ama 11.45\'te hazır olalım.']
];
let gossipT = 0, gossipK = 0, gossipSide = 0;
function gossipTick(dt) {
  if (W.room.id !== 'ogrenci') return; gossipT -= dt; if (gossipT > 0) return; gossipT = 2.8;
  const pair = GOSSIP[gossipK % GOSSIP.length], who = W.get(gossipSide ? 'memure2' : 'memure1');
  if (who) { who.bubble = pair[gossipSide]; setTimeout(() => { who.bubble = null; }, 2600); }
  gossipSide = 1 - gossipSide; if (!gossipSide) gossipK++;
}
const DEFLECT = ['Bir dakika evladım, sistem açılıyor.', 'Şu an meşgulüz, öğleden sonra gelin.', 'O belge bizde değil, e-Devlet\'ten alın.', 'Dilekçe yazın, bankoya bırakın. Hayır, o banko değil.', 'Sırada mısınız? Numara aldınız mı? Ha, burada numara yok. Bekleyin.'];
async function askDocument() {
  S.flags.docTries = (S.flags.docTries || 0) + 1; G.audio.click();
  const m1 = W.get('memure1'), m2 = W.get('memure2');
  if (S.flags.docTries < 3) {
    await dialog([{ who: 'Sen', text: 'Merhaba, TEKNOFEST için yarışma izin yazısı alabilir miyim?' },
      { who: m1?.name, role: m1?.role, look: m1?.look, text: DEFLECT[(S.flags.docTries * 2) % DEFLECT.length] },
      { who: m2?.name, role: m2?.role, look: m2?.look, text: 'Sevim, sonra ne oldu peki? Hani diyordun ya...' }], G);
    toast('Geçiştirildin. Belki biraz ısrar...', '');
  } else if (!S.flags.docGot) {
    S.flags.docGot = true;
    await dialog([{ who: m1?.name, look: m1?.look, text: 'Peki peki, üçüncü gelişin. Al şu yazıyı, imzası da var. Kaşesini Nurten basacak.' }, { who: m2?.name, look: m2?.look, text: 'Kaşe nerede ya... Buldum. Hop. Hadi kolay gelsin.' }, { text: '📄 <b>Yarışma izin yazısı</b> alındı!' }], G);
    toast('Belge alındı: ' + apply({ morale: 8, xp: 15 }), 'ok');
  } else await dialog([{ who: m1?.name, look: m1?.look, text: 'Yazını aldın ya evladım. Başka? Yok mu? Tamam.' }], G);
}

// ---------- karakterler ----------
async function talk(a) {
  if (!a) return; G.audio.click(); busy = true;
  const id = a.id, wk = S.chapter + ':' + S.week;
  const once = key => { if (S.flags[key] === wk) return false; S.flags[key] = wk; return true; };
  let res;
  if (a.kind === 'box') { await openBox(); busy = false; return; }
  if (id === 'rakip') { await rivalTalk(a); busy = false; return; }
  if (a.lines) { await dialog([{ who: a.name, role: a.role, look: a.look, text: fill(a.lines[(a.lineK = ((a.lineK ?? -1) + 1)) % a.lines.length]) }], G); busy = false; return; }
  if (id === 'memure1' || id === 'memure2') { await dialog([{ who: a.name, role: a.role, look: a.look, text: ['Efendim? Bir saniye, telefonla konuşuyorum. Telefon yok mu? Neyse.', 'Bunu biz yapmıyoruz canım, karşı odaya sorun. Karşı oda yok mu? Hmm.', 'Ay ne güzel, drone mu yapıyorsunuz? Neyse, ne istemiştiniz?'][Math.floor(Math.random() * 3)] }], G); busy = false; return; }
  if (id === 'kargocu') { await dialog([{ who: 'Kargocu', text: 'Bu atölyeye haftada üç kez geliyorum. Ne sipariş ediyorsunuz bu kadar?' }], G); busy = false; return; }
  if (id === 'kedi') {
    if (once('cat')) { toast('Kara kedi mırladı: ' + apply({ morale: 4 }), 'ok'); } else toast('Kedi seni görmezden geliyor. Klasik.', '');
    busy = false; return;
  }
  if (id === 'mehmet') {
    const osmo = S.flags.osmo || 0, ch = [{ label: 'Sahne senin Mehmet', eff: 'haftada 1 · %50 şans', value: 'dance' }];
    if (osmo > 0 && !S.flags.osmoBought) ch.push({ label: 'Kasadaki eksik para nerede Mehmet?', value: 'osmo' });
    ch.push({ label: 'Sonra', value: null });
    res = await dialog([say('mehmet', S.flags.osmoBought ? 'Osmo Pocket 4 ile her dansım 4K artık. Sinematik.' : 'Moral mi düştü? Benim bir figürüm var, daha önce kimse görmedi.'), { ...say('mehmet', 'Şov yapayım mı?'), choices: ch }], G);
    if (res === 'osmo') {
      const r2 = await dialog([say('mehmet', `Hangi para? Ha, o ${fmt(osmo)} mi? O... Osmo Pocket 4 kumbarası. Takım için! Dans videolarımız sinematik olacak.`), { ...say('mehmet', 'Lütfen. Sadece biraz daha lazım.'), choices: [{ label: 'Hepsini geri koy Mehmet', eff: 'bütçe geri · moral düşer', value: 'back' }, { label: 'Peki, kumbaran kalsın', eff: 'moral +', value: 'keep' }] }], G);
      if (r2 === 'back') { S.flags.osmo = 0; toast('Mehmet kumbarayı boşalttı, gözleri doldu: ' + apply({ budget: osmo, morale: -6 }), 'warn'); }
      else toast('Mehmet sevinçten bir figür yaptı: ' + apply({ morale: 6 }), 'ok');
    }
    if (res === 'dance') {
      if (!once('dance')) { toast('Mehmet bu hafta zaten dans etti. Dizleri izin vermiyor.', 'warn'); }
      else { const good = await mehmetDance(G); S.stats.dances++; toast(good ? 'Dans tuttu! ' + apply({ morale: 25, budget: 150 }) : 'Mehmet takla atarken masayı devirdi. ' + apply({ morale: -12, budget: -120 }), good ? 'ok' : 'bad'); }
    }
  } else if (id === 'gorkem') {
    res = await dialog([{ ...say('gorkem', `${fill(chapter().goal)} Bütçe dar ama elimizden geleni yapacağız.`), choices: [locked('sponsor') ? { label: 'Sponsor arayalım', eff: lockMsg('sponsor'), value: 'lock' } : { label: 'Sponsor arayalım', eff: '1 mesai · şansa bağlı', value: 'sp' }, { label: 'Toplantı yapalım', eff: 'haftada 1', value: 'meet' }, { label: 'Türkhan\'dan haber var mı?', value: 'tk' }, { label: 'Tamam başkanım', value: null }] }], G);
    if (res === 'meet') { busy = false; return meeting(); }
    if (res === 'sp' && spend(1)) {
      if (Math.random() < .35 * D().luck + S.ig.followers / 5000) { const x = 500 + Math.round(Math.random() * 500); await dialog([say('gorkem', `Yerel bir firma ${fmt(x)} destek verdi! Logoları gövdeye gidecek, Burka sürtünme hesabını yapıyor.`)], G); apply({ budget: x, xp: 6 }); }
      else { await dialog([say('gorkem', 'Üç firmayı aradık. Biri "geçen yıl da aramıştınız" dedi. Bu da bir ilerleme sayılır.')], G); apply({ morale: -4 }); }
      busy = false; await afterAction(); return;
    }
    if (res === 'lock') await dialog([say('gorkem', 'Önce bir sonuç göstermemiz lazım. Firmalar "geçen yıl ne yaptınız" diye soruyor. 2. bölümde tekrar deneriz.')], G);
    if (res === 'tk') await dialog([{ text: TURKHAN_POSTCARDS[Math.floor(Math.random() * TURKHAN_POSTCARDS.length)] }], G);
  } else if (id === 'burka') {
    if (!S.flags.metBurka) { S.flags.metBurka = true; await dialog([say('burka', `Sen ${S.name} olmalısın! Hoş geldin. Kanatla ilgili her şey bende, gövdeyle ilgili her şey de bana sorulmadan yapılıyor.`)], G); }
    res = await dialog([{ ...say('burka', ['Bu kanadı XFLR5\'te 40 kez çözdüm. 41. seferde uçacak.', 'Hücum açısını 2 derece kıs, sürüklemeden kurtul kanka.', 'Tahtadaki profil NACA değil, BURKA serisi. Patent başvurusu yakında.'][Math.floor(Math.random() * 3)]), choices: [{ label: 'Kanadı birlikte hesaplayalım', eff: 'aerodinamik yükseltme', value: 'aero' }, { label: 'Kolay gelsin', value: null }] }], G);
    if (res === 'aero') { busy = false; return station('aero'); }
  } else if (id === 'ufuk' && heist) { busy = false; return catchUfuk();
  } else if (id === 'ufuk') {
    res = await dialog([{ ...say('ufuk', 'Hayırdır? Ben bir şey yapmadım. Daha.'), choices: [{ label: 'Cebini göster Ufuk', value: 'coat' }, { label: 'Malzeme bul bize', eff: '1 mesai', value: 'find' }, { label: 'Yok bir şey', value: null }] }], G);
    if (res === 'coat') await dialog([say('ufuk', S.coat.length ? 'Cebim mi? Sadece... birkaç şey. Kendi paramla aldım. Sanırım.' : 'Bak, bomboş. Şimdilik.')], G);
    if (res === 'find' && spend(1)) { const ok = Math.random() < .55; await dialog([say('ufuk', ok ? 'Buldum! Nereden bulduğumu sorma.' : 'Bulamadım. Ama birinin çekmecesinde gördüm...')], G); if (ok) toast(apply({ parts: 1 }), 'ok'); busy = false; await afterAction(); return; }
  } else if (id === 'yusuf') {
    const R = nextReel();
    res = await dialog([{ ...say('yusuf', R.pitch), choices: [{ label: 'Göster bakalım', eff: 'şansa bağlı', value: 'v' }, { label: 'Telefonu bırak Yusuf', value: 'n' }] }], G);
    if (res === 'v') {
      await yusufReels(G, R.title);
      if (Math.random() < R.p) { await dialog([say('yusuf', R.win)], G); toast('Reels işe yaradı: ' + apply(R.eff), 'ok'); }
      else { await dialog([say('yusuf', R.lose)], G); toast(R.loseToast || 'Reels izlendi. Hiçbir şey öğrenilmedi.', ''); }
    }
    if (res === 'n') await dialog([say('yusuf', ['Tamam tamam. Son bir video.', 'Peki. Ama bu algoritma beni anlıyor, sen anlamıyorsun.', 'Bırakıyorum. Bildirim gelirse bakarım ama.'][Math.floor(Math.random() * 3)])], G);
  } else if (id === 'bahakan') {
    res = await dialog([{ ...say('bahakan', 'Sanayiye mi? Arabanın bugün keyfi yerinde mi bilmiyorum ama.'), choices: [{ label: 'Anahtarı ver, sanayiye gidelim', eff: '1 mesai · %50', value: 'car' }, { label: 'Sonra', value: null }] }], G);
    if (res === 'car' && spend(1)) {
      if (Math.random() < .5) { await dialog([say('bahakan', 'Çalıştı! Usta da tanıdık çıktı, motorları ucuza verdi.')], G); toast(apply({ parts: 2, budget: -120, morale: 10 }), 'ok'); }
      else { await dialog([say('bahakan', 'Akü bitmiş. Dolmuşla gidin, ben arabayı bekleyeyim.'), { text: '40 derecede dolmuş bekledin. Sanayi kapanmak üzereydi.' }], G); toast(apply({ parts: 1, budget: -40, morale: -12 }), 'bad'); }
      busy = false; await afterAction(); return;
    }
  } else if (id === 'ela') {
    res = await dialog([{ ...say('ela', 'Atölye vlogu çekelim mi? Işık tam şu an güzel.'), choices: [{ label: 'Çekelim', eff: '1 mesai · takipçi', value: 'v' }, { label: 'Sonra', value: null }] }], G);
    if (res === 'v' && spend(1)) {
      const gain = Math.round((30 + Math.random() * 90) * (.6 + S.morale / 100) * (S.flags.osmoBought ? 1.6 : 1)); const before = S.ig.followers; apply({ followers: gain, xp: 5 });
      toast(`Vlog yayında: <b>+${gain} takipçi</b>`, 'ok');
      for (const m of [500, 1000, 2000, 4000]) if (before < m && S.ig.followers >= m) { await dialog([say('ela', `${m} takipçiyi geçtik! Bir marka iş birliği teklif etti.`)], G); toast(apply({ budget: m / 2 }), 'ok'); }
      busy = false; await afterAction(); return;
    }
  } else if (id === 'yigit' && locked('yigit')) {
    await dialog([say('yigit', 'Konuşmamı en zor güne saklıyorum. O gün gelince hepiniz duyacaksınız. (2. bölümde açılır)')], G);
  } else if (id === 'yigit') {
    const used = S.flags.yigitCh === S.chapter;
    res = await dialog([{ ...say('yigit', used ? 'Konuşmamı bu bölüm yaptım. Ses tellerim dinleniyor.' : 'Ekip toplansın mı? Söyleyeceklerim var.'), choices: used ? [{ label: 'Tamam', value: null }] : [{ label: 'Topla herkesi', eff: 'bölümde 1 kez', value: 'go' }, { label: 'Sonra', value: null }] }], G);
    if (res === 'go') {
      S.flags.yigitCh = S.chapter; const yg = W.get('yigit'); yg.anim.state = 'punch'; G.audio.tone(90, .25, 'sine', .5); setTimeout(() => G.audio.tone(80, .25, 'sine', .5), 700);
      await dialog([say('yigit', 'Arkadaşlar! (masaya yumruk) Bu atölyede gece 3\'e kadar lehim yapan bizdik! (yumruk) Kimse bizi depoya çeviremez!'), say('yigit', 'KAAN! KAAN! KAAN!')], G);
      yg.anim.state = 'idle';
      const crack = Math.random() < .2; toast('Motivasyon konuşması: ' + apply({ morale: 30, ...(crack ? { budget: -100 } : {}) }) + (crack ? ' · masa çatladı' : ''), 'ok');
    }
  } else if (id === 'sksbaskan') {
    const angry = S.sks.petitions >= 3;
    res = await dialog([{ who: a.name, role: a.role, look: a.look, text: angry ? 'Yine mi siz? Bu dönem kapımı aşındırdınız. Bir dilekçe daha görürsem...' : S.chapter >= 3 ? 'Atölye konusu kesin. Derece yoksa depo. Ben kural koymuyorum, uyguluyorum.' : 'Buyurun. Kısa olsun, toplantım var. Toplantım hep var.', choices: [{ label: 'Atölyemizi neden depo yapıyorsunuz?', value: 'why' }, { label: 'Ödenek konusunu konuşalım', eff: 'memur bankosuna dilekçe', value: 'pet' }, { label: 'İyi günler', value: null }] }], G);
    if (res === 'why') await dialog([{ who: a.name, look: a.look, text: 'Kampüste yer yok, evladım. Sonuç alan kulüp kalır, almayan depo olur. Bana bir kupa getirin, size rafları kaldırayım.' }, say('gorkem', S.name + ', duydun. Kupayı getireceğiz.')], G);
    if (res === 'pet') { busy = false; return station('memur'); }
  } else if (id === 'memur') {
    await dialog([{ who: a.name, role: a.role, look: a.look, text: S.flags.nazmiFriend ? 'Ooo atölyenin çaycısı! Gel gel, kaşeyi buldum bugün.' : 'Numara aldınız mı? Kaşe de yok zaten. Yarın gelin. Ya da öbür gün.' }], G);
  } else if (id === 'ogrenci2') {
    res = await dialog([{ who: a.name, role: a.role, look: a.look, text: 'Ooo KAAN\'cılar! Adana sıcağında erimediniz mi hâlâ? Bizim pervaneler Alman malı, haberin olsun.', choices: [{ label: 'Pistte görüşürüz Kerem', eff: '+moral', value: 'cool' }, { label: 'Pervanelerin Alman, kafan Adana\'da yanar', eff: 'laf sok', value: 'burn' }] }], G);
    if (res === 'cool') toast('Soğukkanlılığın ekibe geçti: ' + apply({ morale: 4 }), 'ok');
    if (res === 'burn') { const ok = Math.random() < .6; await dialog([{ who: a.name, look: a.look, text: ok ? '...Bunu Instagram\'a koyma.' : 'Hah! Bu laf bizim grupta 1 hafta konuşulur. Sağ ol.' }], G); toast(ok ? 'Laf yerini buldu: ' + apply({ morale: 8 }) : 'Kerem güldü geçti: ' + apply({ morale: -3 }), ok ? 'ok' : 'bad'); }
  } else if (id === 'ogrenci1') {
    await dialog([{ who: a.name, role: a.role, look: a.look, text: 'Kaşarlı mı karışık mı? Sizin atölyeye tost götüren çocuk geçen hafta drone\'a çarptı, ona göre.' }], G);
  } else if (id === 'ogrenci3') {
    await dialog([{ who: a.name, role: a.role, look: a.look, text: 'Hurdalığa girmek yasak. Gece 2\'den sonra çay molası veriyorum ama... bunu ben söylemedim.' }], G);
    S.flags.rizaTip = true;
  } else {
    await dialog([say(id, 'Selam!')], G);
  }
  busy = false; hud(); G.save();
}

// ---------- hafta ----------
async function endWeek(force = false) {
  if (busy || hasLayer('panel') || hasLayer('dialog') || hasLayer('event')) return;
  G.audio.click(); busy = true;
  if (S.ap > 0 && !force) {
    const go = await dialog([{ text: `Hâlâ <b>${S.ap} mesain</b> var. Yine de haftayı bitirelim mi?`, choices: [{ label: 'Bitir', value: 1 }, { label: 'Devam et', value: 0 }] }], G);
    if (!go) { busy = false; return; }
  }
  await weeklyEvent(G, S, { apply, say });
  const decay = S.morale > 60 ? -6 : -3;
  S.week++; S.ap = S.apMax; S.hour = S.hourSlot = 9; W.hour = 9; apply({ morale: decay, budget: 100 }, true);
  toast('💳 Üye aidatları geldi: <b>+₺100</b>', 'ok');
  if (S.morale <= 0) { S.ap = Math.max(1, S.apMax - 2); toast('Ekip tükenmiş. Bu hafta sadece 2 mesai var.', 'bad'); }
  const ch = chapter();
  if (S.chapter < CHAPTERS.length && S.week === ch.weeks + 1) await dialog([say('gorkem', `Hazırlık süresi doldu. ${missionLabel(ch.mission)} zamanı! Hazır olunca arka kapıdan uçuş alanına çık.`)], G);
  else if (S.chapter < CHAPTERS.length && S.week > ch.weeks + 1) toast('Görev bekliyor: arka kapıdan <b>uçuş alanına</b> çık.', 'warn');
  else toast(`<b>${S.week}. hafta</b> başladı. ${S.ap} mesain var.`, '');
  await runBeat(ctx(), `${S.chapter}:${S.week}`);
  if (S.week === 2) await runTeamBeat(ctx());
  if (S.chapter === 1 && S.week === 2 && !S.flags.ertugrulAsked) {
    S.flags.ertugrulAsked = true;
    const r = await dialog([{ who: 'ERTUĞRUL İDA ekibi', role: 'Kulübün deniz takımı', text: 'Selam komşular! İnsansız deniz aracımızın havuz testi var ama dümenci hasta. Bir saatliğine kumandaya geçer misin? Karşılığında depodan parça veririz.', choices: [{ label: 'Kumandayı ver, geliyorum', eff: 'mesai harcamaz', value: 1 }, { label: 'Bu hafta olmaz', value: 0 }] }], G);
    if (r) { busy = false; G.save(); G.go('flight', { mission: 'ertugrul' }); return; }
  }
  busy = false; hud(); G.save();
  if (S.room === 'atolye' && Math.random() < .22) setTimeout(courierVisit, 2500);
}

// ---------- görev dönüşü ----------
async function afterMission(r) {
  busy = true;
  if (r.mission === 'practice') { toast(`Antrenman bitti: ${apply({ xp: 8 + Math.round(r.score / 10) })}`, r.crash ? 'bad' : 'ok'); busy = false; await afterAction(); return; }
  if (r.mission === 'ertugrul') {
    S.flags.ertugrulDone = true; S.flags.ertugrulScore = Math.max(S.flags.ertugrulScore || 0, r.score);
    await dialog([{ who: 'ERTUĞRUL İDA ekibi', role: 'Deniz takımı', text: r.score >= 60 ? 'Tekne rotayı tutturdu! Havuz görevlisi bile alkışladı. Bu iyiliği unutmayacağız.' : 'Tekne biraz şamandıra öptü ama yüzüyor. Yine de sağ olun.' }, say('mehmet', 'Ben de suda dans edebilirim aslında.')], G);
    toast('ERTUĞRUL ekibinin teşekkürü: ' + apply(r.score >= 60 ? { parts: 2, morale: 12, xp: 20 } : { parts: 1, morale: 5, xp: 10 }), 'ok');
    busy = false; G.save(); hud(); return;
  }
  const good = await mehmetDance(G, { seconds: 8, reason: 'Görevden dönüş dansı. Mehmet sonucu umursamıyor.' });
  toast(good ? 'Dans tuttu: ' + apply({ morale: 15 }) : 'Mehmet pervaneye çarptı: ' + apply({ morale: -8, budget: -80 }), good ? 'ok' : 'bad');
  S.results.push({ chapter: S.chapter, mission: r.mission, score: r.score, rank: r.rank ?? null });
  const prize = r.prize || 0; if (prize) apply({ budget: prize, xp: r.xp || 20 });
  if (S.flags.rivalBet === S.chapter && r.rivalBeat != null) {
    const T = TEAM_STORY[S.team]; S.flags.rivalBet = null;
    await dialog([{ text: r.rivalBeat ? `İddia senin! ${T.rivalCap} bir gün boyunca KAAN standında çay demledi. Ela hepsini çekti.` : `İddiayı kaybettin. Bir gün boyunca ${T.rival} standında çay demledin. Çayın güzel olduğunu kabul ettiler, en azından.` }], G);
    toast(r.rivalBeat ? apply({ morale: 15, followers: 120 }) : apply({ morale: -5, xp: 10 }), r.rivalBeat ? 'ok' : '');
  }
  if (r.mission === 'teknofest' && S.chapter === 3) {
    const key = r.rank <= 3 ? 'best' : r.rank <= 7 ? 'mid' : 'bad', E = ENDINGS[key];
    S.flags.ending = key;
    await dialog([...(key !== 'bad' ? [{ text: TEAM_STORY[S.team].finale }] : []), { text: `<b style="font-family:Barlow Condensed;font-size:26px">Son: ${E.title}</b><br>${E.text}` },
      say('gorkem', key === 'best' ? `${S.name}, sen olmasan olmazdı. Atölye bizim!` : 'Bitmedi. Gelecek sezon daha güçlü geleceğiz.'),
      say('mehmet', 'Hikâye bitti mi? O zaman serbest sezon dansı!')], G);
  }
  S.chapter = Math.min(4, S.chapter + 1); S.week = 1; S.ap = S.apMax; S.sks.petitions = 0;
  if (S.chapter === 4) { S.flags.season = (S.flags.season || 0) + 1; S.flags.intro4 = S.flags.season > 1; }
  const bump = Math.round(500 * D().budget); apply({ budget: bump });
  toast(`Yeni dönem bütçesi geldi: +${fmt(bump)}`, 'ok');
  busy = false; G.save(); setTimeout(() => { if (!S.flags['intro' + S.chapter]) playIntro(); }, 500);
}

export function drag(game, dx) { W.pan(dx); }
let goalsT = 0;
// ---------- Yusuf'un reels'leri (sırayla, tekrar etmeden) ----------
const REELS = [
  { pitch: 'Bak şu videoya, adam PID\'i 30 saniyede ayarlamış!', title: '🔧 PID\'i 30 saniyede ayarla', p: .25, eff: { xp: 20, morale: 5 }, win: 'Gördün mü? Hintli abi haklıymış!', lose: 'Bizim drone\'da işe yaramadı. Onunki simülasyonmuş zaten.' },
  { pitch: 'Bu adam karton kutudan VTOL yapmış, uçuyor da!', title: '📦 Karton kutudan VTOL', p: .3, eff: { parts: 1 }, win: 'Karton kanat fikri fena değilmiş. Bir parça kurtardık bile.', lose: 'Bizimki ıslandı. Adana\'da yağmur yağar mı ya?' },
  { pitch: 'Lehim yaparken bu hileyi biliyor muydun? 10 saniye sürüyor.', title: '🔥 Lehimde tek hile', p: .35, eff: { xp: 15 }, win: 'Bak, artık lehimler parlıyor!', lose: 'Hile, "lehimi iyi yap" demekmiş. 10 saniye gitti.' },
  { pitch: 'Kedisi drone\'u havada yakalıyor. İzle, izle!', title: '🐈 Kedi drone avcısı', p: .6, eff: { morale: 8 }, win: 'Bizim kedi de yapar bunu. Değil mi pisi?', lose: 'Bizim kedi uyuyor. Hiç ilgilenmedi.' },
  { pitch: 'TEKNOFEST jüri sorularını sızdırmışlar, bak!', title: '⚖️ Jüri soruları SIZDI (değil)', p: .3, eff: { xp: 25 }, win: 'Üç soru gerçekten çıkmış geçen sene! Not aldım.', lose: 'Videonun sonunda "Abone olun, sorular ikinci kısımda" diyor.' },
  { pitch: 'Adam 3D yazıcıyla pervane basmış, 20 bin devirde dönüyor!', title: '🖨️ 3D baskı pervane, 20 bin devir', p: .25, eff: { parts: 1, xp: 5 }, win: 'Ayarlarını kopyaladım. Bizim yazıcı da bastı!', lose: 'Bizimki 2 bin devirde dağıldı. Tavanda bir iz var artık.' },
  { pitch: 'Mehmet\'in dans videosu Brezilya\'da viral olmuş!', title: '🕺 Mehmet Brezilya\'da viral', p: .7, eff: { followers: 60, morale: 4 }, win: 'Yorumların yarısı Portekizce. Hepsi "KAAN" yazmış!', lose: 'Viral olan Mehmet değil, arkada geçen kediymiş.' },
  { pitch: 'Bu abla SKS\'ye dilekçe yazmayı anlatıyor. Hayat kurtarır.', title: '📝 Dilekçe nasıl yazılır?', p: .35, eff: { budget: 100 }, win: 'Taktiği denedim, SKS 100 lira fazla verdi!', lose: '"Saygılarımla" yerine "Sevgilerimle" yazmışım. Reddedildi.' },
  { pitch: 'Karadenizli abi rüzgârda uçuş taktiklerini anlatıyor.', title: '🌬️ Rüzgârda uçuş, Karadeniz usulü', p: .3, eff: { xp: 20 }, win: 'Rüzgârı arkaya al diyor. Mantıklı aslında.', lose: 'Yarısını anlamadım, uşağum dedi bir de.' },
  { pitch: 'Adam batarya ömrünü iki katına çıkarmış, tek ayarla!', title: '🔋 Batarya ömrü ×2 (?)', p: .2, eff: { xp: 15, morale: 4 }, win: 'Gerçekten çalıştı! Ufuk inanmadı.', lose: 'Tek ayar: "daha büyük batarya al". Teşekkürler abi.' },
  { pitch: 'Bak bu yapay zekâ kanat profili tasarlıyor, Burka işsiz kalır!', title: '🤖 YZ kanat profili çizdi', p: .3, eff: { xp: 15 }, win: 'Burka bile "fena değil" dedi. Sonra yine kendi bildiğini yaptı.', lose: 'Burka baktı, "Bu uçmaz kanka" dedi. Haklıymış.' },
  { pitch: 'Bu sefer gerçekten son video. Söz.', title: '⏳ Son video (değil)', p: .1, eff: { morale: 3 }, win: 'Gerçekten son videoydu. İnanamıyorum ben de.', lose: 'Bir tane daha açıldı kendi kendine. Algoritma bırakmıyor.', loseToast: 'Yusuf 6. "son video"da.' }
];
function nextReel() {
  if (!S.flags.reelBag?.length) { const bag = REELS.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[0] === S.flags.reelLast) bag.push(bag.shift()); S.flags.reelBag = bag; }
  const i = S.flags.reelBag.shift(); S.flags.reelLast = i; return REELS[i];
}

// ---------- Ufuk'un gezerken yürüttükleri ----------
const LOOT = ['lehim teli', 'multimetre', 'LiPo', 'pense', 'pervane', 'cırt cırt', 'Burka\'nın cetveli'];
const HEIST_SPOTS = [[3, 1], [7, 3], [9, 4], [10, 3], [2, 4], [8, 6]];
let heist = null, heistCd = 40 + Math.random() * 40;
function heistTick(dt) {
  if (W.room.id !== 'atolye' || blocked()) return;
  const u = W.get('ufuk'); if (!u) { heist = null; return; }
  if (!heist) {
    heistCd -= dt; if (heistCd > 0) return;
    heistCd = (55 + Math.random() * 50) / D().events;
    if (!(S.parts > 0 || S.budget > 150) || S.chapter === 0 && S.week === 1) return;
    const ok = HEIST_SPOTS.filter(t => W.walkable(...t)), spot = ok[Math.floor(Math.random() * ok.length)] || u.home;
    heist = { item: LOOT[Math.floor(Math.random() * LOOT.length)], t: 0, phase: 'go' };
    u.special = () => true; u.path = []; u.anim.state = 'idle';
    W.walkTo(u, spot, () => { if (!heist) return; heist.phase = 'grab'; heist.t = 0; u.anim.state = 'sneak'; u.bubble = '👀'; });
    toast('👀 Ufuk masaların etrafında şüpheli dolaşıyor. Ona yaklaşıp <b>yakala!</b>', 'warn'); goalsCard();
    return;
  }
  heist.t += dt;
  if (heist.phase === 'go' && heist.t > 12) { heist.phase = 'grab'; heist.t = 0; u.anim.state = 'sneak'; u.bubble = '👀'; }
  if (heist.phase === 'grab' && heist.t > 7) {
    const it = heist.item; heist = null; u.bubble = null; u.anim.state = 'walk'; delete u.special;
    S.coat.push(it); G.audio.bad(); goalsCard();
    toast(`Ufuk <b>${it}</b> ile sıvıştı. ` + apply(S.parts > 0 ? { parts: -1 } : { budget: -120 }), 'bad');
    u.wait = 6; W.walkTo(u, u.home);
  }
}
async function catchUfuk() {
  const u = W.get('ufuk'), it = heist?.item; heist = null; if (u) { u.bubble = null; u.anim.state = 'idle'; delete u.special; u.path = []; u.wait = 8; }
  S.stats.ufukCaught++; G.audio.ok(); goalsCard();
  await dialog([say('ufuk', `Ne? Bu ${it} mi? Kanka montumun cebine düşmüş ya. Tesadüf. Yerine koyuyordum zaten.`)], G);
  toast('Ufuk suçüstü yakalandı! ' + apply({ morale: 6 }), 'ok'); checkAch();
}

let clockT = 0;
export function update(game, dt) {
  keyboardMove(dt); W.update(dt);
  if (!blocked() && S.hour < (S.hourSlot ?? 9) + SLOT_H - .3) S.hour += dt / 40;
  W.hour = S.hour;
  if ((clockT += dt) > 2) { clockT = 0; const el = document.querySelector('.hud .clk'); if (el) el.textContent = clock(S.hour); }
  if (S.flags.mehmetMode) { const m = W.get('mehmet'); if (m && !m.path.length) { m.anim.state = 'dance'; m.danceT = 5; } }
  const n = blocked() ? null : nearest(), nid = n ? n.kind + n.id : null;
  W.near = n && n.kind !== 'actor' ? n.id : null;
  // yaklaşınca isim + kısa laf
  const pl = W.get('player'), now = performance.now();
  let close = null, cd = 2.2;
  if (pl) for (const a of W.actors) {
    if (a === pl || !a.name) continue; const d = Math.hypot(a.x - pl.x, a.y - pl.y);
    if (d < cd) { cd = d; close = a; }
    if (d < 1.7 && !blocked() && !a.bubble && (a.greetT || 0) < now) {
      a.greetT = now + 20000 + Math.random() * 15000;
      let lines = APPROACH[a.id] || []; if (a.id === 'mehmet' && (S.flags.osmo || 0) > 0 && !S.flags.osmoBought) lines = ['Osmo kumbarası dolmak üzere', 'Kasaya bakma, ben bakmadım', ...lines];
      if (a.id === 'mehmet' && a.anim.state === 'dance') lines = ['Önüm açık olsun!', 'Sahne benim!'];
      if (lines.length) { a.bubble = lines[Math.floor(Math.random() * lines.length)]; setTimeout(() => { a.bubble = null; }, 2600); }
    }
  }
  W.nearActor = close?.id || null;
  if (nid !== nearId) {
    nearId = nid;
    if (n && (usedKeys || game.vw > 700)) layer('near', h('div', { class: 'hint', style: 'bottom:calc(64px + var(--safe-b))' }, h('b', { style: 'color:#e0b21c' }, 'E'), '  ' + n.label));
    else removeLayer('near');
  }
  if ((goalsT += dt) > 1) { goalsT = 0; if (!blocked()) goalsCard(); }
  gossipTick(dt); heistTick(dt);
  if (!blocked()) chatTick(dt, S, G);
}
export function draw(game, ctx) { W.draw(ctx); }
export function resize(game) { W.resize(); }
