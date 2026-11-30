// Sahte-3D uçuş görevi (takip kamerası). Kapılar, tarama hedefleri, kargo bırakma.
import { h, layer, removeLayer, panel, hasLayer } from '../ui/ui.js';
import { TEAMS } from '../data/characters.js';
import { makeRng } from '../render/iso.js';

const MISSIONS = {
  practice: { name: 'Antrenman uçuşu', gates: 6, targets: 1, drops: 1, wind: .3, weather: 'clear', place: 'kampus' },
  test: { name: 'İlk test uçuşu', gates: 5, targets: 0, drops: 0, wind: 0, weather: 'clear', place: 'kampus' },
  kis: { name: 'Kış testi', gates: 8, targets: 1, drops: 1, wind: 1.2, weather: 'rain', place: 'kampus' },
  odtu: { name: 'ODTÜ VTOL', gates: 8, targets: 3, drops: 1, wind: .7, weather: 'clear', place: 'odtu', comp: true },
  teknofest: { name: 'TEKNOFEST finali', gates: 10, targets: 4, drops: 2, wind: .9, weather: 'heat', place: 'fest', comp: true },
  ertugrul: { name: 'ERTUĞRUL İDA havuz testi', gates: 7, targets: 0, drops: 0, wind: .8, weather: 'clear', place: 'sea', boat: true }
};
const SPACING = 46, F = 1.15; // nesneler arası mesafe, odak katsayısı

let G, S, M, st, ctrl, raf;

export function enter(game, { mission = 'practice', preflight = 2 }) {
  G = game; S = game.state; M = { ...MISSIONS[mission], id: mission };
  const d = S.drone, T = S.team, rnd = makeRng(Math.floor(Math.random() * 1e6));
  const season = S.flags.season || 0;
  // Sahne nesneleri: kapı / hedef / kargo sırayla dizilir
  const seq = [];
  for (let i = 0; i < M.gates; i++) seq.push('gate');
  for (let i = 0; i < M.targets; i++) seq.splice(2 + Math.floor(rnd() * (seq.length - 2)), 0, 'scan');
  for (let i = 0; i < M.drops; i++) seq.splice(3 + Math.floor(rnd() * (seq.length - 3)), 0, 'drop');
  const tight = 1 - Math.min(.35, (M.comp ? .12 : 0) + season * .04);
  const objs = seq.map((k, i) => ({ k, z: 60 + i * SPACING, x: (rnd() - .5) * (k === 'gate' ? 14 : 18), y: k === 'gate' ? (M.boat ? .6 : 2.6 + rnd() * 3.2) : 0,
    w: k === 'gate' ? 7 * tight : 3.2 * (T === 'KORAL' ? 1.35 : 1), h: 5 * tight, done: false, hit: null }));
  const scenery = []; for (let i = 0; i < 140; i++) scenery.push({ z: i * 9 + rnd() * 6, x: (rnd() < .5 ? -1 : 1) * (16 + rnd() * 40), k: rnd() < .7 ? 'tree' : 'pole', s: .8 + rnd() * .7 });
  const pfBonus = preflight === 3 ? .92 : 1;
  st = {
    t: 0, x: 0, y: 2.5, z: 0, vx: 0, vy: 0, roll: 0, pitch: 0,
    speed: 11 + d.frame * 1.1 + (T === 'BARKAN' ? 2.2 : 0),
    battery: [85, 95, 100, 100][preflight] ?? 100, drain: (2.9 - d.aero * .2 - d.battery * .18 - (T === 'BARLAS' ? .45 : 0)) * (M.weather === 'heat' ? 1.15 : 1) * pfBonus,
    hp: 60 + d.frame * 10 + (S.flags.composite || 0), ctrlK: .55 + d.soft * .09, windK: M.wind * (1.25 - d.aero * .1) * (T === 'BARLAS' ? .7 : 1),
    gust: 0, gustT: 2, objs, scenery, end: objs.at(-1).z + 40, rnd,
    gates: 0, scans: 0, drops: [], hits: 0, msg: null, msgT: 0, done: false, crashed: false, started: false, countdown: 3, rain: []
  };
  ctrl = { ax: 0, ay: 0, drop: false, keys: {} };
  G.audio.setMode('ucus');
  ui();
}
export function exit() { removeLayer('fhud'); removeLayer('pad'); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); }

// ---------- arayüz ----------
const kd = e => { ctrl.keys[e.code] = true; if (e.code === 'Space') { e.preventDefault(); ctrl.drop = true; } if (e.code === 'Escape') pause(); };
const ku = e => { ctrl.keys[e.code] = false; };
function ui() {
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  layer('fhud', h('div', { class: 'hud' }, h('div', { class: 'stats', id: 'fstats' }), h('button', { class: 'iconbtn', 'aria-label': 'Duraklat', onclick: () => pause() }, '❚❚')));
  // sanal kol
  const knob = h('div', { style: 'position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;background:rgba(243,239,230,.9);box-shadow:0 3px 10px rgba(0,0,0,.4)' });
  const pad = h('div', { 'data-boat': M.boat ? 1 : 0, style: 'position:fixed;left:calc(18px + env(safe-area-inset-left,0px));bottom:calc(18px + var(--safe-b));width:150px;height:150px;border-radius:50%;background:rgba(24,22,18,.45);border:1.5px solid rgba(255,255,255,.2);touch-action:none', 'aria-label': 'Yön kolu' }, knob);
  let pid = null; const move = e => { const r = pad.getBoundingClientRect(); let dx = (e.clientX - r.left - 75) / 60, dy = (e.clientY - r.top - 75) / 60; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } ctrl.ax = dx; ctrl.ay = -dy; knob.style.transform = `translate(${dx * 48}px,${dy * 48}px)`; };
  pad.addEventListener('pointerdown', e => { pid = e.pointerId; pad.setPointerCapture(pid); move(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === pid) move(e); });
  const rel = () => { pid = null; ctrl.ax = 0; ctrl.ay = 0; knob.style.transform = ''; };
  pad.addEventListener('pointerup', rel); pad.addEventListener('pointercancel', rel);
  const dropBtn = h('button', { class: 'btn red', style: 'position:fixed;right:calc(18px + env(safe-area-inset-right,0px));bottom:calc(36px + var(--safe-b));width:110px;height:110px;border-radius:50%;text-align:center;font-size:20px;line-height:1.05', 'aria-label': 'Kargo bırak' }, 'KARGO', h('br'), 'BIRAK');
  dropBtn.addEventListener('pointerdown', e => { e.preventDefault(); ctrl.drop = true; });
  setTimeout(() => document.querySelector('[data-layer=pad] .hint')?.remove(), 6000);
  layer('pad', h('div', {}, pad, M.drops ? dropBtn : null, h('div', { class: 'hint', style: 'bottom:calc(178px + var(--safe-b))' }, M.boat ? 'Kol / A-D: dümen' : 'Kol / WASD: yön ve irtifa · Boşluk: kargo')));
}
function stats() {
  const el = document.getElementById('fstats'); if (!el) return;
  const bc = st.battery < 25 ? '#ff8a73' : st.battery < 50 ? '#f3c043' : '#9fe0a8', hc = st.hp < 40 ? '#ff8a73' : '#f3efe6';
  el.innerHTML = `<div class="stat week fl"><span class="k">${M.name}</span>${TEAMS[S.team].vehicle}</div>
  <div class="stat"><span class="k">${M.boat ? 'Şamandıra' : 'Kapı'}</span><span class="ic">🚧</span>${st.gates}/${M.gates}</div>
  ${M.targets ? `<div class="stat"><span class="k">Tarama</span><span class="ic">📷</span>${st.scans}/${M.targets}</div>` : ''}
  ${M.drops ? `<div class="stat"><span class="k">Kargo</span><span class="ic">📦</span>${st.drops.length}/${M.drops}</div>` : ''}
  <div class="stat"><span class="k">Batarya</span><span class="ic">🔋</span><span style="color:${bc}">%${Math.max(0, Math.round(st.battery))}</span></div>
  <div class="stat"><span class="k">Gövde</span><span class="ic">🛡️</span><span style="color:${hc}">${Math.max(0, Math.round(st.hp))}</span></div>`;
}
function pause() {
  if (hasLayer('panel') || st.done) return; st.paused = true;
  panel({ title: 'Uçuş duraklatıldı', sub: M.name, dismiss: false, actions: [
    { label: 'Devam et', cls: 'red', onClick: () => { st.paused = false; } },
    { label: 'Uçuşu bitir', sub: 'Şu ana kadarki puanla', cls: 'ghost', onClick: () => finish('Uçuş yarıda bırakıldı.') }] });
}
function say(m, good = true) { st.msg = m; st.msgT = 1.6; st.msgGood = good; }

// ---------- fizik ----------
export function update(game, dt) {
  if (!st || st.done || st.paused) return;
  st.t += dt;
  if (!st.started) { st.countdown -= dt; if (st.countdown <= 0) { st.started = true; say('KALKIŞ!'); G.audio.whoosh(); } stats(); return; }
  const k = ctrl.keys;
  const ix = ctrl.ax + ((k.KeyD || k.ArrowRight) ? 1 : 0) - ((k.KeyA || k.ArrowLeft) ? 1 : 0);
  const iy = ctrl.ay + ((k.KeyW || k.ArrowUp) ? 1 : 0) - ((k.KeyS || k.ArrowDown) ? 1 : 0);
  // rüzgâr
  st.gustT -= dt; if (st.gustT < 0) { st.gust = (st.rnd() - .5) * 2 * st.windK * 6; st.gustT = 1.5 + st.rnd() * 2.5; }
  const wind = st.gust + Math.sin(st.t * .7) * st.windK * 1.2;
  const acc = 18 * st.ctrlK;
  st.vx += (Math.max(-1, Math.min(1, ix)) * acc + wind) * dt; st.vy += Math.max(-1, Math.min(1, iy)) * acc * .8 * dt;
  const damp = Math.pow(.15 + (1 - st.ctrlK) * .3, dt); st.vx *= damp; st.vy *= damp;
  if (M.boat) { st.vy = 0; st.y = .6; st.speed = 10 + S.drone.frame * .6; }
  st.x += st.vx * dt; st.y += st.vy * dt; st.z += st.speed * dt;
  st.x = Math.max(-22, Math.min(22, st.x)); if (st.y > 11) { st.y = 11; st.vy = 0; }
  st.roll += ((-st.vx * .06) - st.roll) * Math.min(1, dt * 6); st.pitch += ((st.vy * .03) - st.pitch) * Math.min(1, dt * 6);
  st.battery -= st.drain * dt * (1 + Math.abs(ix) * .15 + Math.max(0, iy) * .25);
  if (st.y < .35 && !M.boat) { if (!st.crashed) { st.hp -= 30; st.hits++; G.audio.bad(); say('YERE ÇARPTIN!', false); st.y = 1.4; st.vy = 4; } }
  // nesneler
  for (const o of st.objs) {
    if (o.done || st.z < o.z) continue;
    o.done = true;
    if (o.k === 'gate') {
      const dx = Math.abs(st.x - o.x), dy = Math.abs(st.y - o.y);
      if (dx < o.w / 2 - .15 && dy < o.h / 2 - .15) { st.gates++; o.hit = true; G.audio.coin(); say(dx < .8 && dy < .8 ? 'TAM ORTADAN!' : 'KAPI GEÇİLDİ'); if (dx < .8 && dy < .8) st.bonus = (st.bonus || 0) + 1; }
      else if (dx < o.w / 2 + .35 && dy < o.h / 2 + .35) { o.hit = false; st.hp -= 12; st.hits++; G.audio.bad(); say('ÇERÇEVEYE SÜRTTÜN', false); }
      else { o.hit = false; say('KAPI KAÇTI', false); G.audio.tone(200, .2, 'triangle', .15); }
    } else if (o.k === 'scan') {
      const ok = Math.abs(st.x - o.x) < 3.2 && st.y < 4.2;
      o.hit = ok; if (ok) { st.scans++; G.audio.ok(); say('HEDEF TANINDI'); } else say('HEDEF ALÇAKTAN TARANMALI', false);
    } else if (o.k === 'drop' && !o.dropped) { o.hit = false; say('KARGO BÖLGESİ KAÇTI', false); }
  }
  // kargo bırakma
  if (ctrl.drop) {
    ctrl.drop = false;
    const zone = st.objs.find(o => o.k === 'drop' && !o.dropped && Math.abs(o.z - st.z - 1) < 7);
    if (st.drops.length < M.drops) {
      if (zone) { const dist = Math.hypot(st.x - zone.x, (zone.z - st.z - 1) * .5); const acc2 = Math.max(0, 1 - dist / (zone.w * 1.6)) * (st.y < 4.5 ? 1 : .6); zone.dropped = true; zone.hit = acc2 > .2; st.drops.push(acc2); G.audio.ok(); say(acc2 > .75 ? 'TAM İSABET!' : acc2 > .3 ? 'KARGO TESLİM' : 'KARGO KENARA DÜŞTÜ', acc2 > .3); }
      else say('ALTINDA BÖLGE YOK', false);
    }
  }
  // hava efektleri
  if (M.weather === 'rain') { for (let i = 0; i < 4; i++) st.rain.push({ x: Math.random(), y: -0.05, v: .9 + Math.random() * .5 }); st.rain = st.rain.filter(r => (r.y += r.v * dt) < 1.05).slice(-220); }
  st.msgT -= dt;
  if (st.hp <= 0) { st.crashed = true; return finish('Araç düştü! Gövde dayanmadı.'); }
  if (st.battery <= 0) return finish('Batarya bitti, acil iniş.');
  if (st.z > st.end) return finish('Parkur tamamlandı.');
  stats();
}

function score() {
  const g = st.gates / M.gates, sc = M.targets ? st.scans / M.targets : 1, dr = M.drops ? st.drops.reduce((a, b) => a + b, 0) / M.drops : 1;
  let s = 100 * (g * .5 + sc * .2 + dr * .2 + Math.max(0, st.battery) / 100 * .1) + (st.bonus || 0) * 1.5 - st.hits * 4;
  if (st.crashed) s *= .45;
  return Math.max(0, Math.min(100, Math.round(s)));
}

function finish(reason) {
  if (st.done) return; st.done = true; G.audio.setMode('atolye');
  const sc = score(); S.stats.flights++; S.flags.composite = 0; if (st.crashed) S.stats.crashes++;
  removeLayer('pad');
  const rows = [['Kapılar', `${st.gates}/${M.gates}`], ...(M.targets ? [['Tarama', `${st.scans}/${M.targets}`]] : []), ...(M.drops ? [['Kargo isabeti', `%${Math.round(st.drops.reduce((a, b) => a + b, 0) / M.drops * 100)}`]] : []), ['Kalan batarya', `%${Math.max(0, Math.round(st.battery))}`], ['Çarpma', st.hits]];
  const body = h('div', { html: rows.map(([a, b]) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #e2dacb"><span>${a}</span><b>${b}</b></div>`).join('') + `<div style="display:flex;justify-content:space-between;padding:10px 0;font:800 26px Barlow Condensed"><span>UÇUŞ PUANI</span><span>${sc}</span></div>` });
  const back = () => {
    if (M.comp) G.go('jury', { mission: M.id, flight: sc, crashed: st.crashed });
    else G.go('workshop', { result: { mission: M.id, score: sc, crash: st.crashed, prize: ['practice', 'ertugrul'].includes(M.id) ? 0 : Math.round(sc * 4), xp: 15 + Math.round(sc / 5) } });
  };
  setTimeout(() => panel({ tape: M.name, title: st.crashed ? 'Düştün' : sc >= 70 ? 'Harika uçuş' : 'Uçuş bitti', sub: reason, body: [body], dismiss: false,
    actions: [{ label: M.comp ? 'Jüriye geç' : 'Atölyeye dön', cls: 'red', onClick: back }] }), 500);
}

// ---------- çizim ----------
const SKY = { clear: ['#7fb3d9', '#d9e6ec'], rain: ['#6f7c88', '#b4bcc2'], heat: ['#8ab6d6', '#f0dcb6'] };
const GROUND = { kampus: ['#7d9a4f', '#86a356'], odtu: ['#8a9c5a', '#93a663'], fest: ['#a39a6a', '#aca374'], sea: ['#2f6f8f', '#357a9b'] };
export function draw(game, ctx) {
  if (!st) return;
  const W = game.vw, H = game.vh, dpr = game.dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const portrait = H > W * 1.1, camX = st.x * .8, camY = st.y + 2.4, camZ = st.z - 10, hor = H * (portrait ? .36 : .42) - st.pitch * 120, f = (portrait ? H * .95 : Math.min(W, H * 1.4)) * F;
  const P = (x, y, z) => { const dz = z - camZ; if (dz < .5) return null; return [W / 2 + (x - camX) / dz * f, hor + (camY - y) / dz * f, f / dz]; };
  // gökyüzü
  const sk = SKY[M.weather], g1 = ctx.createLinearGradient(0, 0, 0, hor); g1.addColorStop(0, sk[0]); g1.addColorStop(1, sk[1]); ctx.fillStyle = g1; ctx.fillRect(0, 0, W, hor + 2);
  if (M.weather !== 'rain') { const sg = ctx.createRadialGradient(W * .78, hor * .35, 4, W * .78, hor * .35, 160); sg.addColorStop(0, 'rgba(255,248,220,.9)'); sg.addColorStop(1, 'rgba(255,248,220,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, hor); }
  // uzak tepeler + şehir
  ctx.fillStyle = M.weather === 'rain' ? '#8d969c' : '#9fb0b0'; ctx.beginPath(); ctx.moveTo(0, hor);
  for (let i = 0; i <= 24; i++) { const x = i / 24 * W; ctx.lineTo(x, hor - 22 - Math.sin(i * 1.7 + 2) * 12 - Math.sin(i * .6) * 14); } ctx.lineTo(W, hor); ctx.fill();
  ctx.fillStyle = M.weather === 'rain' ? '#7c858b' : '#8a9a9c';
  for (let i = 0; i < 26; i++) { const bx = ((i * 97) % 100) / 100 * W, bw = 8 + (i * 13) % 16, bh = 8 + (i * 29) % 26; ctx.fillRect(bx, hor - bh, bw, bh); }
  if (M.place === 'fest') { ctx.fillStyle = '#c8231f'; for (let i = 0; i < 9; i++) { const bx = W * (.08 + i * .1); ctx.beginPath(); ctx.moveTo(bx, hor); ctx.lineTo(bx + 14, hor - 14); ctx.lineTo(bx + 28, hor); ctx.fill(); } }
  // zemin bantları
  const gc = GROUND[M.place]; ctx.fillStyle = gc[0]; ctx.fillRect(0, hor, W, H - hor);
  const band = 6, z0 = Math.floor(camZ / band) * band;
  for (let z = z0 + 160; z > z0; z -= band) {
    const a = P(0, 0, z), b = P(0, 0, z + band); if (!a || !b) continue;
    if (((z / band) | 0) % 2) { ctx.fillStyle = gc[1]; ctx.fillRect(0, b[1], W, a[1] - b[1] + 1); }
    if (M.boat) { const a2 = P(-40 + Math.sin(z * .3 + st.t) * 6, 0, z); if (a2) { ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, a2[1]); ctx.lineTo(W, a2[1] + Math.sin(z + st.t * 2) * 2); ctx.stroke(); } continue; }
    // pist
    const l1 = P(-3.2, 0, z), r1 = P(3.2, 0, z), l2 = P(-3.2, 0, z + band), r2 = P(3.2, 0, z + band);
    if (l1 && l2) { ctx.fillStyle = M.place === 'fest' ? '#7d7b74' : '#6c6a63'; ctx.beginPath(); ctx.moveTo(l1[0], l1[1]); ctx.lineTo(r1[0], r1[1]); ctx.lineTo(r2[0], r2[1]); ctx.lineTo(l2[0], l2[1]); ctx.fill();
      if (((z / band) | 0) % 2) { const c1 = P(-.15, 0, z), c2 = P(.15, 0, z + band * .6); ctx.fillStyle = '#e8e4d8'; ctx.fillRect(c1[0], c2[1], c2[0] - c1[0], c1[1] - c2[1]); } }
  }
  // sis
  const fog = ctx.createLinearGradient(0, hor, 0, hor + H * .18); fog.addColorStop(0, sk[1]); fog.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = fog; ctx.fillRect(0, hor, W, H * .18);
  // nesneleri uzaktan yakına çiz
  const list = [];
  for (const s of st.scenery) { if (M.boat && s.k === 'tree') continue; if (s.z > camZ + 1 && s.z < camZ + 170) list.push({ z: s.z, d: () => drawScenery(ctx, P, s) }); }
  for (const o of st.objs) { if (o.z > camZ + 1 && o.z < camZ + 200) list.push({ z: o.z, d: () => drawObj(ctx, P, o) }); }
  list.sort((a, b) => b.z - a.z).forEach(o => o.d());
  // nişangâh: araç bir sonraki kapıdan nereden geçecek
  const next = st.objs.find(o => !o.done && o.k === 'gate' && o.z > st.z);
  if (next && !M.boat) { const r = P(st.x, st.y, next.z); if (r) { const inside = Math.abs(st.x - next.x) < next.w / 2 - .15 && Math.abs(st.y - next.y) < next.h / 2 - .15; const rr = Math.max(5, r[2] * .5); ctx.strokeStyle = inside ? 'rgba(120,230,140,.95)' : 'rgba(255,120,100,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r[0], r[1], rr, 0, 7); ctx.moveTo(r[0] - rr * 1.6, r[1]); ctx.lineTo(r[0] - rr * .6, r[1]); ctx.moveTo(r[0] + rr * .6, r[1]); ctx.lineTo(r[0] + rr * 1.6, r[1]); ctx.moveTo(r[0], r[1] - rr * 1.6); ctx.lineTo(r[0], r[1] - rr * .6); ctx.moveTo(r[0], r[1] + rr * .6); ctx.lineTo(r[0], r[1] + rr * 1.6); ctx.stroke(); } }
  // gölge + drone
  const sh = M.boat ? null : P(st.x, 0, st.z); if (sh) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(sh[0], sh[1], sh[2] * 1.1, sh[2] * .3, 0, 0, 7); ctx.fill(); }
  const dp = P(st.x, st.y, st.z); if (dp) drawDrone(ctx, dp[0], dp[1], dp[2]);
  // yağmur / sıcak
  if (M.weather === 'rain') { ctx.strokeStyle = 'rgba(230,236,240,.45)'; ctx.lineWidth = 1; ctx.beginPath(); for (const r of st.rain) { ctx.moveTo(r.x * W, r.y * H); ctx.lineTo(r.x * W - 4, r.y * H + 14); } ctx.stroke(); }
  if (M.weather === 'heat') { ctx.fillStyle = 'rgba(255,200,120,.06)'; ctx.fillRect(0, 0, W, H); }
  // mesaj
  if (!st.started) bigText(ctx, W, H, Math.ceil(st.countdown).toString(), '#f3efe6');
  else if (st.msgT > 0) bigText(ctx, W, H, st.msg, st.msgGood ? '#f3efe6' : '#ffb4a2', Math.min(1, st.msgT * 2));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function bigText(ctx, W, H, t, col, a = 1) {
  ctx.globalAlpha = a; ctx.font = `800 ${Math.min(64, W / 10)}px "Barlow Condensed", "Arial Narrow", sans-serif`; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillText(t, W / 2 + 2, H * .3 + 3); ctx.fillStyle = col; ctx.fillText(t, W / 2, H * .3); ctx.textAlign = 'start'; ctx.globalAlpha = 1;
}
function drawScenery(ctx, P, s) {
  const b = P(s.x, 0, s.z); if (!b) return; const k = b[2] * s.s;
  if (s.k === 'tree') { ctx.fillStyle = '#5a4a36'; ctx.fillRect(b[0] - k * .12, b[1] - k * 1.4, k * .24, k * 1.4); ctx.fillStyle = '#4f6e3a'; ctx.beginPath(); ctx.ellipse(b[0], b[1] - k * 2.1, k * .9, k * 1.1, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(b[0] + k * .25, b[1] - k * 2.4, k * .4, k * .5, 0, 0, 7); ctx.fill(); }
  else { ctx.fillStyle = '#d9d6cc'; ctx.fillRect(b[0] - k * .05, b[1] - k * 3, k * .1, k * 3); ctx.fillStyle = '#c8231f'; ctx.fillRect(b[0], b[1] - k * 3, k * .7, k * .35); }
}
function drawObj(ctx, P, o) {
  if (o.k === 'gate' && M.boat) {
    for (const sx of [-1, 1]) { const b = P(o.x + sx * o.w / 2, 0, o.z); if (!b) continue; const k = b[2]; ctx.fillStyle = o.hit === false ? '#9a5040' : o.hit ? '#3f9a5c' : '#e07a2e'; ctx.beginPath(); ctx.ellipse(b[0], b[1] - k * .3, k * .35, k * .45, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f3efe6'; ctx.fillRect(b[0] - k * .35, b[1] - k * .35, k * .7, k * .1); }
    return;
  }
  if (o.k === 'gate') {
    const tl = P(o.x - o.w / 2, o.y + o.h / 2, o.z), br = P(o.x + o.w / 2, o.y - o.h / 2, o.z), bl = P(o.x - o.w / 2, 0, o.z), brg = P(o.x + o.w / 2, 0, o.z); if (!tl || !br) return;
    const t = Math.max(2, tl[2] * .35), col = o.hit === true ? '#3f9a5c' : o.hit === false ? '#9a5040' : '#e07a2e';
    ctx.fillStyle = '#4a4a48'; ctx.fillRect(tl[0] - t * .3, br[1], t * .6, bl[1] - br[1]); ctx.fillRect(br[0] - t * .3, br[1], t * .6, brg[1] - br[1]);
    ctx.strokeStyle = col; ctx.lineWidth = t; ctx.strokeRect(tl[0], tl[1], br[0] - tl[0], br[1] - tl[1]);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = t * .25; ctx.setLineDash([t * 1.2, t * 1.2]); ctx.strokeRect(tl[0], tl[1], br[0] - tl[0], br[1] - tl[1]); ctx.setLineDash([]);
  } else {
    const c = P(o.x, 0, o.z); if (!c) return; const r = c[2] * o.w * (o.k === 'drop' ? 1 : .9);
    ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(1, .28);
    if (o.k === 'drop') { [[1, '#f3efe6'], [.72, '#c8231f'], [.44, '#f3efe6'], [.18, '#c8231f']].forEach(([m, col]) => { ctx.fillStyle = o.dropped ? (o.hit ? '#3f9a5c' : '#888') : col; ctx.beginPath(); ctx.arc(0, 0, r * m, 0, 7); ctx.fill(); }); }
    else { ctx.fillStyle = o.hit ? '#3f9a5c' : o.done ? '#888' : '#2f5f9e'; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.fillStyle = '#f3efe6'; ctx.fillRect(-r * .6, -r * .6, r * .5, r * .5); ctx.fillRect(r * .1, -r * .6, r * .5, r * .5); ctx.fillRect(-r * .6, r * .1, r * .5, r * .5); }
    ctx.restore();
    if (!o.done) { const top = P(o.x, 3.2, o.z); if (top) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(top[0], top[1]); ctx.stroke(); ctx.setLineDash([]); } }
  }
}
function drawDrone(ctx, x, y, k) {
  const col = TEAMS[S.team].color, s = Math.max(12, Math.min(70, k * .55));
  if (M.boat) { ctx.save(); ctx.translate(x, y); ctx.rotate(st.roll * .5); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(0, s * .25, s * 1.3, s * .25, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8e4d8'; ctx.beginPath(); ctx.moveTo(-s, -s * .1); ctx.lineTo(s, -s * .1); ctx.lineTo(s * .7, s * .3); ctx.lineTo(-s * .7, s * .3); ctx.fill(); ctx.fillStyle = '#c8231f'; ctx.fillRect(-s, -s * .1, s * 2, s * .12);
    ctx.fillStyle = '#2c2f33'; ctx.fillRect(-s * .35, -s * .55, s * .7, s * .45); ctx.fillStyle = '#9fd0ff'; ctx.fillRect(-s * .25, -s * .48, s * .5, s * .14); ctx.restore(); return; }
  ctx.save(); ctx.translate(x, y); ctx.rotate(st.roll);
  const A = S.drone.aero; if (A >= 2) { const sp = s * [0, 1.1, 2, 2.2, 2.3, 2.7][A - 1]; ctx.fillStyle = '#d6d1c4'; ctx.fillRect(-sp, -s * .05, sp * 2, s * .14); ctx.fillStyle = col; if (A >= 6) ctx.fillRect(-sp, -s * .05, sp * 2, s * .04); if (A >= 4) { ctx.fillStyle = col; ctx.fillRect(-sp, -s * .3, s * .08, s * .3); ctx.fillRect(sp - s * .08, -s * .3, s * .08, s * .3); } }
  if (S.drone.soft >= 3) { ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-s * .2, -s * .45); ctx.lineTo(-s * .35, -s * 1.1); ctx.stroke(); ctx.fillStyle = '#c8231f'; ctx.beginPath(); ctx.arc(-s * .35, -s * 1.1, 2, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#2a2d31'; ctx.lineWidth = s * .12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 1.3, -s * .1); ctx.lineTo(s * 1.3, -s * .1); ctx.stroke();
  for (const sx of [-1.3, 1.3]) { ctx.fillStyle = '#3a3d42'; ctx.fillRect(sx * s - s * .12, -s * .35, s * .24, s * .3); ctx.fillStyle = 'rgba(30,30,30,.28)'; ctx.beginPath(); ctx.ellipse(sx * s, -s * .4, s * .75, s * .14, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(sx * s, -s * .4, s * .75 * Math.abs(Math.sin(st.t * 40)), s * .1, 0, 0, 7); ctx.stroke(); }
  ctx.fillStyle = '#2c2f33'; ctx.beginPath(); ctx.roundRect(-s * .45, -s * .45, s * .9, s * .7, s * .15); ctx.fill();
  ctx.fillStyle = col; ctx.fillRect(-s * .45, -s * .12, s * .9, s * .14);
  ctx.fillStyle = '#e07a2e'; ctx.fillRect(-s * .15, s * .22, s * .3, s * .14);
  ctx.fillStyle = Math.sin(st.t * 8) > 0 ? '#ff4b3a' : '#7a1d16'; ctx.beginPath(); ctx.arc(-s * .3, -s * .3, s * .05, 0, 7); ctx.fill();
  ctx.fillStyle = Math.sin(st.t * 8) > 0 ? '#4bff7a' : '#165a2a'; ctx.beginPath(); ctx.arc(s * .3, -s * .3, s * .05, 0, 7); ctx.fill();
  ctx.restore();
}
export function resize() {}
