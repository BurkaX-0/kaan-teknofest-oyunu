// Jüri: soru-cevap, puan dökümü, sıralama ve ödüller
import { h, layer, removeLayer, panel, toast, fmt } from '../ui/ui.js';
import { QUIZ, JURY_COMMENTS, RIVALS } from '../data/quiz.js';
import { DIFFICULTY } from '../core/state.js';
import { TEAMS } from '../data/characters.js';
import { TEAM_STORY } from '../data/story.js';
import { drawPerson } from '../render/people.js';
import { Painter } from '../render/iso.js';

let G, S, R, t = 0;
const JURY = [{ shirt: '#f1efe8', coat: '#3b3f46', tie: '#2f5f9e', hair: '#9a9a9a', hairStyle: 'buzz' }, { shirt: '#f1efe8', coat: '#5a2d2d', hair: '#2a1d14', hairStyle: 'long' }, { shirt: '#ddd', coat: '#2c3e50', hair: '#ccc', beard: true }];

export function enter(game, { mission, flight = 0, crashed = false }) {
  G = game; S = game.state; t = 0;
  R = { mission, flight, crashed, qi: 0, ok: 0, qs: [], timer: null }; R.qs = pick();
  G.audio.setMode('menu');
  panel({ tape: mission === 'odtu' ? 'ODTÜ VTOL' : 'TEKNOFEST', title: 'Jüri karşısında', dismiss: false,
    sub: 'Üç jüri üyesi, beş soru. Her soru için 15 saniyen var. Sonra puanlar ve sıralama açıklanacak.',
    actions: [{ label: 'Hazırım', cls: 'red', onClick: () => ask() }] });
}

function pick() {
  const lvl = R?.mission === 'teknofest' ? 2 : 1, pool = QUIZ.filter(q => q[4] <= lvl + 1);
  const used = new Set(S.flags.quizUsed || []); let fresh = pool.filter(q => !used.has(q[0])); if (fresh.length < 5) { fresh = pool; S.flags.quizUsed = []; }
  const qs = fresh.sort(() => Math.random() - .5).slice(0, 5); S.flags.quizUsed = [...(S.flags.quizUsed || []), ...qs.map(q => q[0])]; return qs;
}

function ask() {
  if (R.qi >= R.qs.length) return results();
  const [q, a, b, c] = R.qs[R.qi], opts = [[a, true], [b, false], [c, false]].sort(() => Math.random() - .5);
  let left = 15; const timeEl = h('b', {}, left);
  const answer = ok => {
    clearInterval(R.timer); removeLayer('panel');
    if (ok) { R.ok++; G.audio.coin(); toast('Doğru! Jüri başını salladı.', 'ok'); } else { G.audio.bad(); toast(`Doğrusu: <b>${a}</b>`, 'bad'); }
    R.qi++; setTimeout(ask, 500);
  };
  panel({ tape: `Soru ${R.qi + 1} / ${R.qs.length}`, title: '', sub: `<span style="font:600 19px Barlow;color:#16140f">${q}</span>`, dismiss: false,
    body: [h('div', { style: 'font-size:13px;color:#6d6656' }, 'Kalan süre: ', timeEl, ' sn')],
    actions: opts.map(([txt, ok]) => ({ label: txt, onClick: () => answer(ok), close: false })) });
  R.timer = setInterval(() => { left--; timeEl.textContent = left; if (left <= 0) { toast('Süre doldu.', 'warn'); answer(false); } }, 1000);
}

function results() {
  const D = DIFFICULTY[S.difficulty] || DIFFICULTY.normal, season = S.flags.season || 0;
  if (R.ok === R.qs.length) S.flags.quizPerfect = true;
  const lv = Object.values(S.drone).reduce((a, b) => a + b, 0);
  const design = Math.round((lv - 4) / 20 * 100), quiz = Math.round(R.ok / R.qs.length * 100);
  const moraleAdj = Math.round((S.morale - 50) / 10), fame = Math.min(3, Math.floor(S.ig.followers / 800));
  const intel = S.flags.intel && R.mission === 'odtu' ? 3 : 0;
  const total = Math.max(0, Math.min(100, Math.round(R.flight * .45 + design * .3 + quiz * .25 + moraleAdj + fame + intel)));
  const myRival = TEAM_STORY[S.team]?.rival;
  const rivals = RIVALS[R.mission].map(([name, base, note]) => ({ name: name === myRival ? name + ' ⚔️' : name, rival: name === myRival, note: name === myRival ? 'Ezeli rakibiniz' : note, score: Math.max(5, Math.min(99, Math.round(base + D.rival + season * 3 + (Math.random() * 12 - 6)))) }));
  const me = { name: `ATÜ KAAN · ${TEAMS[S.team].vehicle}`, score: total, me: true };
  const all = [...rivals, me].sort((a, b) => b.score - a.score || (a.me ? 1 : -1));
  const rank = all.indexOf(me) + 1, n = all.length;
  const prize = rank === 1 ? 3000 : rank <= 3 ? 1800 : rank <= 6 ? 900 : rank === n ? 300 : 500;
  const xp = rank === 1 ? 70 : rank <= 3 ? 50 : 30;
  const specials = [];
  if (design >= 60 && Math.random() < .55) specials.push(['En iyi tasarım ödülü', 600]);
  if (S.team === 'KORAL' && R.flight >= 60 && Math.random() < .5) specials.push(['En iyi kargo sistemi', 500]);
  if (S.team === 'BARLAS' && S.drone.battery >= 4 && R.flight >= 55 && Math.random() < .5) specials.push(['En dayanıklı araç', 500]);
  if (S.team === 'BARKAN' && R.flight >= 70 && Math.random() < .5) specials.push(['En hızlı tur', 500]);
  if (rank === n) specials.push(['"Asla pes etmeyenler" teselli ödülü', 250]);
  const cm = JURY_COMMENTS[total >= 75 ? 'high' : total >= 50 ? 'mid' : 'low'];
  const rows = [['Uçuş', R.flight, '%45'], ['Tasarım ve rapor', design, '%30'], ['Jüri soruları', quiz, '%25'], ['Ekip morali', (moraleAdj >= 0 ? '+' : '') + moraleAdj, ''], ['Sosyal medya', '+' + fame, '']];
  const breakdown = h('div', { html: rows.map(([a, b, w]) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #e2dacb"><span>${a} <span style="color:#8a8270;font-size:12px">${w}</span></span><b>${b}</b></div>`).join('') + `<div style="display:flex;justify-content:space-between;padding:8px 0;font:800 26px Barlow Condensed"><span>TOPLAM</span><span>${total}</span></div><p style="margin:4px 0 0;color:#5d5747;font-style:italic">${cm[Math.floor(Math.random() * cm.length)]}</p>` });
  panel({ tape: 'Puanlar', title: 'Jüri değerlendirmesi', body: [breakdown], dismiss: false, actions: [{ label: 'Sıralamayı gör', cls: 'red', onClick: () => board(all, rank, n, prize, xp, specials, total) }] });
}

function board(all, rank, n, prize, xp, specials, total) {
  const list = h('div', { style: 'display:grid;gap:4px;margin:6px 0' });
  all.forEach((c, i) => list.append(h('div', { style: `display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-radius:6px;font-size:15px;opacity:0;transition:opacity .25s ${(n - i) * .09}s;${c.me ? 'background:#16140f;color:#f3efe6;font-weight:700' : c.rival ? 'background:#fbe6d8;border:1px solid #d9603b' : 'background:#fff'}`, title: c.note || '' }, h('span', {}, `${i + 1}. ${c.name}`), h('b', {}, c.score))));
  const rvc = all.find(c => c.rival), beat = rvc && all.indexOf(rvc) > rank - 1;
  if (rvc) specials.push([beat ? `${TEAM_STORY[G.state.team].rival} ⚔️ geçildi` : `${TEAM_STORY[G.state.team].rival} ⚔️ önde`, beat ? 150 : 0]);
  const extra = specials.reduce((a, [, v]) => a + v, 0);
  const title = rank === 1 ? '🏆 Birincilik!' : rank <= 3 ? `🥈 ${rank}. sıra, kürsü!` : rank === n ? `Sonuncu (${rank}/${n})` : `${rank}. sıra`;
  panel({ tape: R.mission === 'odtu' ? 'ODTÜ VTOL sonuçları' : 'TEKNOFEST sonuçları', title,
    sub: `Ödül: <b>${fmt(prize)}</b>${specials.map(([s, v]) => ` · ${s}${v ? ` <b>+${fmt(v)}</b>` : ''}`).join('')}`, body: [list], dismiss: false,
    actions: [{ label: 'Atölyeye dön', cls: 'red', onClick: () => G.go('workshop', { result: { mission: R.mission, score: total, rank, prize: prize + extra, xp, rivalBeat: rvc ? beat : null } }) }] });
  setTimeout(() => list.querySelectorAll('div').forEach(d => d.style.opacity = 1), 50);
  if (rank <= 3) G.audio.ok(); else G.audio.tone(330, .4, 'triangle', .2);
}

export function update(game, dt) { t += dt; }
export function draw(game, ctx) {
  const { vw: W, vh: H, dpr } = game; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2620'); g.addColorStop(1, '#14120e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,230,180,.08)'; ctx.beginPath(); ctx.moveTo(W * .35, 0); ctx.lineTo(W * .65, 0); ctx.lineTo(W * .85, H); ctx.lineTo(W * .15, H); ctx.fill();
  const z = Math.min(1.6, W / 520); ctx.translate(W / 2, H * .34); ctx.scale(z, z);
  const P = new Painter(ctx, 0, 0); P.texture = false;
  JURY.forEach((look, i) => drawPerson(ctx, (i - 1) * 70, 30, look, { state: 'idle', t: t + i, facing: i === 0 ? 1 : i === 2 ? -1 : 1 }));
  ctx.fillStyle = '#5a3d27'; ctx.fillRect(-150, 0, 300, 44); ctx.fillStyle = '#6e4b31'; ctx.fillRect(-150, -6, 300, 8);
  ctx.fillStyle = '#c8231f'; ctx.fillRect(-60, 12, 120, 18); ctx.fillStyle = '#f3efe6'; ctx.font = '700 12px "Barlow Condensed", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('JÜRİ', 0, 25); ctx.textAlign = 'start';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
