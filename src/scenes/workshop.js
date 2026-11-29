// İzometrik atölye: yürüme, istasyonlar, karakterler, hafta döngüsü
import { h, layer, panel, dialog, toast, fmt, hasLayer, removeLayer } from '../ui/ui.js';
import { timing, mehmetDance, ufukAlarm, yusufReels } from '../ui/mini.js';
import { populate } from './cast.js';
import { PEOPLE, TEAMS } from '../data/characters.js';
import { CHAPTERS, TURKHAN_POSTCARDS, ENDINGS } from '../data/story.js';
import { DIFFICULTY, clamp } from '../core/state.js';
import { DOORS } from '../render/room.js';
import { settings as openSettings, chapterName } from './menu.js';
import { weeklyEvent, randomInterrupt } from './events.js';

let G, S, W, busy = false;

export const UPG = {
  frame: { label: 'Gövde', base: 420, verb: 'Gövdeyi güçlendir', mini: { title: 'Lehim', sub: 'İşaretçi yeşil alandayken lehimle.', label: 'LEHİMLE' } },
  soft: { label: 'Otopilot', base: 380, verb: 'Otopilotu ayarla', mini: { title: 'PID ayarı', sub: 'Salınım yeşil banda girince kilitle.', label: 'KİLİTLE' } },
  aero: { label: 'Aerodinamik', base: 300, verb: 'Kanadı yeniden hesapla', mini: { title: 'Kanat analizi', sub: 'Hücum açısını doğru anda sabitle.', label: 'SABİTLE' } },
  battery: { label: 'Batarya', base: 360, verb: 'Batarya paketini yenile', mini: { title: 'Hücre dengeleme', sub: 'Voltajı yeşil aralıkta durdur.', label: 'DURDUR' } }
};
export const upgCost = (k, lv) => Math.round(UPG[k].base * Math.pow(1.45, lv - 1));
const D = () => DIFFICULTY[S.difficulty] || DIFFICULTY.normal;
const chapter = () => CHAPTERS[Math.min(S.chapter, CHAPTERS.length - 1)];
const fill = t => t.replaceAll('{name}', S.name).replaceAll('{team}', S.team);
const say = (id, text) => ({ who: PEOPLE[id]?.name || id, role: PEOPLE[id]?.role, look: PEOPLE[id]?.look, text: fill(text) });

export function enter(game, params = {}) {
  G = game; S = game.state; W = game.world; busy = false;
  game.audio.setMode('atolye');
  populate(W, S); W.cam.ty = 52;
  hud();
  if (params.result) afterMission(params.result);
  else if (!S.flags['intro' + S.chapter] && S.chapter < CHAPTERS.length) setTimeout(() => playIntro(), 400);
}
export function exit() { W.follow = null; W.highlight = null; }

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
  S.ap -= n; hud(); return true;
}
async function afterAction() {
  hud(); G.save();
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
      h('div', { class: 'stat week' }, h('span', { class: 'k' }, chapterName(S).split(' · ')[0]), `${S.week}. hafta`, ap),
      h('div', { class: 'stat' }, h('span', { class: 'k' }, 'Bütçe'), fmt(S.budget)),
      h('div', { class: 'stat' }, h('span', { class: 'k' }, 'Moral'), h('span', { style: `color:${moraleCol}` }, S.morale)),
      h('div', { class: 'stat' }, h('span', { class: 'k' }, 'Parça'), S.parts)),
    h('button', { class: 'iconbtn', 'aria-label': 'Görev ve araç durumu', onclick: () => status() }, '🛸'),
    h('button', { class: 'iconbtn', 'aria-label': 'Menü', onclick: () => pauseMenu() }, '☰')));
  layer('dock', h('div', { class: 'dock' },
    h('button', { class: 'btn ' + (S.ap <= 0 ? 'red flash' : 'ghost'), style: 'background:' + (S.ap <= 0 ? '' : 'rgba(24,22,18,.85)'), onclick: () => endWeek() }, 'Haftayı bitir')));
}

function status() {
  G.audio.click(); const ch = chapter(), T = TEAMS[S.team];
  const row = (k) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #e2dacb"><span>${UPG[k].label}</span><b>Sv. ${S.drone[k]} / 6</b></div>`;
  panel({ tape: ch.title, title: T.vehicle, sub: `<b>Hedef:</b> ${fill(ch.goal)}<br>${S.chapter < 4 ? `Görev haftası: ${ch.weeks}. hafta sonunda` : ''}`,
    body: [h('div', { html: Object.keys(UPG).map(row).join('') + `<div style="padding:8px 0;color:#6d6656;font-size:14px">${T.tag}: ${T.desc}<br>XP: ${S.xp} · Instagram: ${S.ig.followers} takipçi</div>` })],
    actions: [{ label: 'Kapat', cls: 'ghost' }] });
}

function pauseMenu() {
  G.audio.click();
  panel({ title: 'Duraklatıldı', sub: `${S.name} · ${S.team} · ${chapterName(S)}`,
    actions: [{ label: 'Devam et', cls: 'red' }, { label: 'Ayarlar', cls: 'ghost', onClick: () => openSettings(G) },
      { label: 'Kaydet ve ana menüye dön', cls: 'ghost', onClick: () => { G.save(); G.state = null; G.go('menu'); } }] });
}

// ---------- hikâye ----------
async function playIntro() {
  if (busy) return; busy = true;
  const ch = chapter();
  await dialog([{ text: `<b style="font-family:Barlow Condensed;font-size:26px">${ch.title}</b><br><span style="color:#6d6656">${ch.season}</span>` }, ...ch.intro.map(([id, t]) => say(id, t))], G);
  S.flags['intro' + S.chapter] = true;
  if (S.chapter === 0) { await mehmetDance(G, { seconds: 6, reason: 'Hoş geldin dansı. Bu bir kulüp geleneği.' }); toast('Mehmet\'in hoş geldin dansı: <b>+10 moral</b>', 'ok'); apply({ morale: 10 }); }
  busy = false; G.save();
  toast(`<b>Hedef:</b> ${fill(ch.goal)}`, 'warn');
}

// ---------- girdi ----------
export function pointer(game, sx, sy) {
  if (busy || hasLayer('panel') || hasLayer('dialog') || hasLayer('event')) return;
  game.audio.init();
  const hit = W.pick(sx, sy), pl = W.get('player'); if (!hit || !pl) return;
  if (hit.type === 'floor') { if (W.walkTo(pl, hit.tile)) W.highlight = hit.tile; return; }
  if (hit.type === 'prop') return goThen(hit.prop.station.stand, () => station(hit.prop.id));
  if (hit.type === 'door') return goThen(DOORS[hit.id].stand, () => door(hit.id));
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
export function key(game, e) {
  if (e.key === 'Escape' && !hasLayer('panel')) pauseMenu();
}

// ---------- istasyonlar ----------
function upgradeAction(k) {
  const lv = S.drone[k], cost = upgCost(k, lv), need = lv >= 4 ? 2 : 1;
  if (lv >= 6) return { label: `${UPG[k].label} en üst seviyede`, sub: 'Sv. 6 / 6', cls: 'ghost' };
  return { label: `${UPG[k].verb}`, sub: `Sv. ${lv} → ${lv + 1} · ${fmt(cost)} · ${need} parça · 1 mesai`, onClick: () => doUpgrade(k) };
}
async function doUpgrade(k) {
  const lv = S.drone[k], cost = upgCost(k, lv), need = lv >= 4 ? 2 : 1;
  if (S.budget < cost) return toast(`Bütçe yetmiyor: ${fmt(cost)} lazım.`, 'bad');
  if (S.parts < need) return toast(`${need} yedek parça lazım. 3D yazıcı, sanayi ya da hurdalık...`, 'bad');
  if (S.morale < 8) return toast('Ekipte kimsenin hali yok. Önce moral topla.', 'bad');
  if (!spend(1)) return;
  busy = true;
  const q = await timing(G, UPG[k].mini);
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
    montaj: () => panel({ tape: 'Montaj tezgâhı', title: 'Gövde ve montaj', sub: 'Lehim kokusu, karbon tozu ve yarım kalmış bir kahve.', actions: [upgradeAction('frame'), { label: 'Kapat', cls: 'ghost' }] }),
    yazilim: () => panel({ tape: 'Yazılım masası', title: 'Otopilot', sub: 'İki laptop, biri derliyor, diğeri derlemeyi bekliyor.', actions: [upgradeAction('soft'), { label: 'Kapat', cls: 'ghost' }] }),
    aero: () => panel({ tape: 'Burka\'nın köşesi', title: 'Aerodinamik', sub: 'Tahtada bir kanat profili ve kırmızı kalemle "SKS!!" yazısı.', actions: [upgradeAction('aero'), { label: 'Burka ile konuş', cls: 'ghost', onClick: () => talk(W.get('burka')) }, { label: 'Kapat', cls: 'ghost' }] }),
    ada: () => panel({ tape: 'Parça masası', title: 'Batarya ve parçalar', sub: `Depoda <b>${S.parts}</b> yedek parça var.`, actions: [upgradeAction('battery'), ...(S.coat.length >= 3 ? [{ label: 'Ufuk\'un montunu silkele', sub: 'Bir şeyler şıngırdıyor...', onClick: () => shakeCoat() }] : []), { label: 'Kapat', cls: 'ghost' }] }),
    yazici: () => panel({ tape: '3D yazıcı', title: 'Parça bas', sub: '8 saatlik baskı. Sabah tabla ya parça dolu olur ya spagetti.', actions: [{ label: 'Parça bas', sub: `${fmt(80)} filament · 1 mesai`, onClick: () => printPart() }, { label: 'Kapat', cls: 'ghost' }] }),
    baskan: () => talk(W.get('gorkem')),
    ela: () => talk(W.get('ela')),
    cay: () => panel({ tape: 'Çay ocağı', title: 'Demlik hazır', sub: 'Toplantı çay demlenmeden başlamaz. Kulübün anayasası.', actions: [
      { label: 'Çay demle', sub: `${fmt(30)} · mesai harcamaz · haftada 2 kez`, onClick: () => tea() },
      { label: 'Ocak nöbeti tut', sub: `5 saat semaver başı · +${fmt(160)} · −10 moral · 1 mesai`, onClick: () => ocak() }, { label: 'Kapat', cls: 'ghost' }] })
  };
  P[id]?.();
}

async function printPart() {
  if (S.budget < 80) return toast('Filament parası yok.', 'bad');
  if (!spend(1)) return;
  if (Math.random() < .82) { apply({ budget: -80, parts: 1, xp: 4 }); toast('Baskı tuttu: <b>+1 parça</b>.', 'ok'); G.audio.ok(); }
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
function shakeCoat() {
  const items = S.coat.splice(0); const n = Math.ceil(items.length / 2);
  dialog([say('ufuk', 'Abi ne yapıyorsun, o mont benim!'), { text: `Montun ceplerinden düşenler: <b>${items.join(', ')}</b>... ve kayıp lehim havyası.` }, say('ufuk', 'Ben bunları... korumaya almıştım.')], G)
    .then(() => toast('Ufuk\'un montu: ' + apply({ parts: n, morale: 8, xp: 10 }), 'ok'));
}

// ---------- kapılar ----------
function door(id) {
  G.audio.click(); const ch = chapter();
  if (id === 'cikis') return panel({ tape: 'Kampüs', title: 'Atölyeden çık', sub: 'Nereye gidiyorsun?', actions: [
    { label: 'SKS\'ye dilekçe ver', sub: `Ödenek iste · 1 mesai · bu bölüm ${S.sks.petitions} dilekçe`, onClick: () => petition() },
    { label: 'Sanayiye git', sub: 'Bahakan\'ın arabası lazım · 1 mesai', onClick: () => talk(W.get('bahakan')) },
    { label: 'Gece hurdalığa sız', sub: 'Parça bulabilirsin. Bekçi de seni bulabilir. · 1 mesai', onClick: () => junkyard() },
    { label: 'Kapat', cls: 'ghost' }] });
  if (id === 'ucus') {
    const ready = S.chapter === 0 ? S.flags.intro0 : S.week > ch.weeks;
    const acts = [];
    if (S.chapter < CHAPTERS.length && ready) acts.push({ label: 'Bölüm görevine çık', sub: missionLabel(ch.mission), cls: 'red', onClick: () => G.go('flight', { mission: ch.mission }) });
    acts.push({ label: 'Antrenman uçuşu', sub: '1 mesai · XP ve tecrübe kazanırsın', onClick: () => { if (spend(1)) G.go('flight', { mission: 'practice' }); } });
    if (S.chapter < CHAPTERS.length && !ready) acts.push({ label: 'Görev henüz açılmadı', sub: `${ch.weeks}. haftanın sonunda açılır. Şu an ${S.week}. hafta.`, cls: 'ghost' });
    acts.push({ label: 'Kapat', cls: 'ghost' });
    return panel({ tape: 'Uçuş alanı', title: TEAMS[S.team].vehicle + ' hazır mı?', sub: 'Pist, rüzgâr çorabı ve uzaktan bakan güvenlik görevlisi.', actions: acts });
  }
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
    const p = (.55 - S.sks.petitions * .1) * D().luck;
    if (Math.random() < p) { const x = 350 + Math.round(Math.random() * 350); toast('Dilekçe onaylandı! ' + apply({ budget: x, morale: -6 }), 'ok'); G.audio.coin(); }
    else { toast('"Ödenek kalmadı." Damga basıldı, kâğıt geri verildi. ' + apply({ morale: -8 }), 'bad'); }
  }
  await afterAction();
}
async function junkyard() {
  if (!spend(1)) return;
  if (Math.random() < .6 * D().luck) { toast('Hurdalıktan sağ salim döndün: ' + apply({ parts: 2, xp: 8 }), 'ok'); G.audio.ok(); }
  else { toast('Bekçi yakaladı! Tutanak tutuldu: ' + apply({ budget: -250, morale: -12 }), 'bad'); G.audio.alarm(); }
  await afterAction();
}

// ---------- karakterler ----------
async function talk(a) {
  if (!a) return; G.audio.click(); busy = true;
  const id = a.id, wk = S.chapter + ':' + S.week;
  const once = key => { if (S.flags[key] === wk) return false; S.flags[key] = wk; return true; };
  let res;
  if (id === 'kedi') {
    if (once('cat')) { toast('Kara kedi mırladı: ' + apply({ morale: 4 }), 'ok'); } else toast('Kedi seni görmezden geliyor. Klasik.', '');
    busy = false; return;
  }
  if (id === 'mehmet') {
    res = await dialog([say('mehmet', 'Moral mi düştü? Benim bir figürüm var, daha önce kimse görmedi.'), { ...say('mehmet', 'Şov yapayım mı?'), choices: [{ label: 'Sahne senin Mehmet', eff: 'haftada 1 · %50 şans', value: 'dance' }, { label: 'Sonra', value: null }] }], G);
    if (res === 'dance') {
      if (!once('dance')) { toast('Mehmet bu hafta zaten dans etti. Dizleri izin vermiyor.', 'warn'); }
      else { const good = await mehmetDance(G); S.stats.dances++; toast(good ? 'Dans tuttu! ' + apply({ morale: 25, budget: 150 }) : 'Mehmet takla atarken masayı devirdi. ' + apply({ morale: -12, budget: -120 }), good ? 'ok' : 'bad'); }
    }
  } else if (id === 'gorkem') {
    res = await dialog([{ ...say('gorkem', `${fill(chapter().goal)} Bütçe dar ama elimizden geleni yapacağız.`), choices: [{ label: 'Sponsor arayalım', eff: '1 mesai · şansa bağlı', value: 'sp' }, { label: 'Türkhan\'dan haber var mı?', value: 'tk' }, { label: 'Tamam başkanım', value: null }] }], G);
    if (res === 'sp' && spend(1)) {
      if (Math.random() < .35 * D().luck + S.ig.followers / 5000) { const x = 500 + Math.round(Math.random() * 500); await dialog([say('gorkem', `Yerel bir firma ${fmt(x)} destek verdi! Logoları gövdeye gidecek, Burka sürtünme hesabını yapıyor.`)], G); apply({ budget: x, xp: 6 }); }
      else { await dialog([say('gorkem', 'Üç firmayı aradık. Biri "geçen yıl da aramıştınız" dedi. Bu da bir ilerleme sayılır.')], G); apply({ morale: -4 }); }
      busy = false; await afterAction(); return;
    }
    if (res === 'tk') await dialog([{ text: TURKHAN_POSTCARDS[Math.floor(Math.random() * TURKHAN_POSTCARDS.length)] }], G);
  } else if (id === 'burka') {
    res = await dialog([{ ...say('burka', ['Bu kanadı XFLR5\'te 40 kez çözdüm. 41. seferde uçacak.', 'Hücum açısını 2 derece kıs, sürüklemeden kurtul kanka.', 'Tahtadaki profil NACA değil, BURKA serisi. Patent başvurusu yakında.'][Math.floor(Math.random() * 3)]), choices: [{ label: 'Kanadı birlikte hesaplayalım', eff: 'aerodinamik yükseltme', value: 'aero' }, { label: 'Kolay gelsin', value: null }] }], G);
    if (res === 'aero') { busy = false; return station('aero'); }
  } else if (id === 'ufuk') {
    res = await dialog([{ ...say('ufuk', 'Hayırdır? Ben bir şey yapmadım. Daha.'), choices: [{ label: 'Cebini göster Ufuk', value: 'coat' }, { label: 'Malzeme bul bize', eff: '1 mesai', value: 'find' }, { label: 'Yok bir şey', value: null }] }], G);
    if (res === 'coat') await dialog([say('ufuk', S.coat.length ? 'Cebim mi? Sadece... birkaç şey. Kendi paramla aldım. Sanırım.' : 'Bak, bomboş. Şimdilik.')], G);
    if (res === 'find' && spend(1)) { const ok = Math.random() < .55; await dialog([say('ufuk', ok ? 'Buldum! Nereden bulduğumu sorma.' : 'Bulamadım. Ama birinin çekmecesinde gördüm...')], G); if (ok) toast(apply({ parts: 1 }), 'ok'); busy = false; await afterAction(); return; }
  } else if (id === 'yusuf') {
    res = await dialog([{ ...say('yusuf', 'Bak şu videoya, adam PID\'i 30 saniyede ayarlamış!'), choices: [{ label: 'Göster bakalım', eff: 'şansa bağlı', value: 'v' }, { label: 'Telefonu bırak Yusuf', value: 'n' }] }], G);
    if (res === 'v') { await yusufReels(G); if (Math.random() < .2) { await dialog([say('yusuf', 'Gördün mü? Hintli abi haklıymış!')], G); toast('Reels taktiği işe yaradı: ' + apply({ xp: 20, morale: 5 }), 'ok'); } else toast('20 dakika reels izlendi. Hiçbir şey öğrenilmedi.', ''); }
    if (res === 'n') await dialog([say('yusuf', 'Tamam tamam. Son bir video.')], G);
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
      const gain = Math.round((30 + Math.random() * 90) * (.6 + S.morale / 100)); const before = S.ig.followers; apply({ followers: gain, xp: 5 });
      toast(`Vlog yayında: <b>+${gain} takipçi</b>`, 'ok');
      for (const m of [500, 1000, 2000, 4000]) if (before < m && S.ig.followers >= m) { await dialog([say('ela', `${m} takipçiyi geçtik! Bir marka iş birliği teklif etti.`)], G); toast(apply({ budget: m / 2 }), 'ok'); }
      busy = false; await afterAction(); return;
    }
  } else if (id === 'yigit') {
    const used = S.flags.yigitCh === S.chapter;
    res = await dialog([{ ...say('yigit', used ? 'Konuşmamı bu bölüm yaptım. Ses tellerim dinleniyor.' : 'Ekip toplansın mı? Söyleyeceklerim var.'), choices: used ? [{ label: 'Tamam', value: null }] : [{ label: 'Topla herkesi', eff: 'bölümde 1 kez', value: 'go' }, { label: 'Sonra', value: null }] }], G);
    if (res === 'go') {
      S.flags.yigitCh = S.chapter; const yg = W.get('yigit'); yg.anim.state = 'punch'; G.audio.tone(90, .25, 'sine', .5); setTimeout(() => G.audio.tone(80, .25, 'sine', .5), 700);
      await dialog([say('yigit', 'Arkadaşlar! (masaya yumruk) Bu atölyede gece 3\'e kadar lehim yapan bizdik! (yumruk) Kimse bizi depoya çeviremez!'), say('yigit', 'KAAN! KAAN! KAAN!')], G);
      yg.anim.state = 'idle';
      const crack = Math.random() < .2; toast('Motivasyon konuşması: ' + apply({ morale: 30, ...(crack ? { budget: -100 } : {}) }) + (crack ? ' · masa çatladı' : ''), 'ok');
    }
  } else {
    await dialog([say(id, 'Selam!')], G);
  }
  busy = false; hud(); G.save();
}

// ---------- hafta ----------
async function endWeek() {
  if (busy || hasLayer('panel') || hasLayer('dialog') || hasLayer('event')) return;
  G.audio.click(); busy = true;
  if (S.ap > 0) {
    const go = await dialog([{ text: `Hâlâ <b>${S.ap} mesain</b> var. Yine de haftayı bitirelim mi?`, choices: [{ label: 'Bitir', value: 1 }, { label: 'Devam et', value: 0 }] }], G);
    if (!go) { busy = false; return; }
  }
  await weeklyEvent(G, S, { apply, say });
  const decay = S.morale > 60 ? -6 : -3;
  S.week++; S.ap = S.apMax; apply({ morale: decay }, true);
  if (S.morale <= 0) { S.ap = Math.max(1, S.apMax - 2); toast('Ekip tükenmiş. Bu hafta sadece 2 mesai var.', 'bad'); }
  const ch = chapter();
  if (S.chapter < CHAPTERS.length && S.week === ch.weeks + 1) await dialog([say('gorkem', `Hazırlık süresi doldu. ${missionLabel(ch.mission)} zamanı! Hazır olunca arka kapıdan uçuş alanına çık.`)], G);
  else if (S.chapter < CHAPTERS.length && S.week > ch.weeks + 1) toast('Görev bekliyor: arka kapıdan <b>uçuş alanına</b> çık.', 'warn');
  else toast(`<b>${S.week}. hafta</b> başladı. ${S.ap} mesain var.`, '');
  busy = false; hud(); G.save();
}

// ---------- görev dönüşü ----------
async function afterMission(r) {
  busy = true;
  if (r.mission === 'practice') { toast(`Antrenman bitti: ${apply({ xp: 8 + Math.round(r.score / 10) })}`, r.crash ? 'bad' : 'ok'); busy = false; await afterAction(); return; }
  const good = await mehmetDance(G, { seconds: 8, reason: 'Görevden dönüş dansı. Mehmet sonucu umursamıyor.' });
  toast(good ? 'Dans tuttu: ' + apply({ morale: 15 }) : 'Mehmet pervaneye çarptı: ' + apply({ morale: -8, budget: -80 }), good ? 'ok' : 'bad');
  S.results.push({ chapter: S.chapter, mission: r.mission, score: r.score, rank: r.rank ?? null });
  const prize = r.prize || 0; if (prize) apply({ budget: prize, xp: r.xp || 20 });
  if (r.mission === 'teknofest' && S.chapter === 3) {
    const key = r.rank <= 3 ? 'best' : r.rank <= 7 ? 'mid' : 'bad', E = ENDINGS[key];
    S.flags.ending = key;
    await dialog([{ text: `<b style="font-family:Barlow Condensed;font-size:26px">Son: ${E.title}</b><br>${E.text}` },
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
export function update(game, dt) { W.update(dt); }
export function draw(game, ctx) { W.draw(ctx); }
export function resize(game) { W.resize(); }
