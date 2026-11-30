// Mini oyunlar ve tam ekran karakter olayları
import { h, layer, removeLayer } from './ui.js';
import { drawPerson } from '../render/people.js';
import { PEOPLE } from '../data/characters.js';

// Zamanlama mini oyunu: işaretçi gidip gelir, yeşil alanda dokun. 3 deneme → kalite 0..3
export function timing(game, { title, sub, label = 'ŞİMDİ', zone = .26, speed = .8, rounds = 3 }) {
  return new Promise(res => {
    let hits = 0, round = 0, pos = 0, dir = 1, zoneStart = .2 + Math.random() * .55, raf, last = performance.now(), locked = false;
    const marker = h('i', { style: 'position:absolute;top:-6px;width:4px;height:30px;background:#16140f;border-radius:2px' });
    const zoneEl = h('div', { style: `position:absolute;top:0;bottom:0;background:#3f9a5c;border-radius:3px` });
    const bar = h('div', { style: 'position:relative;height:18px;background:#e2dacb;border-radius:4px;margin:18px 0' }, zoneEl, marker);
    const dots = h('div', { style: 'font:700 18px Barlow Condensed;letter-spacing:.1em' });
    const btn = h('button', { class: 'btn red', style: 'width:100%;text-align:center' }, label);
    const card = h('div', { class: 'card' }, h('div', { class: 'tape' }, 'Mini oyun'), h('h2', { style: 'font-size:26px' }, title), h('p', { style: 'margin:6px 0 0;color:#5d5747' }, sub), bar, dots, btn,
      h('p', { style: 'font-size:12px;color:#8a8270;margin:8px 0 0' }, 'Boşluk tuşu da çalışır'));
    const setZone = () => { zoneStart = .1 + Math.random() * (.8 - zone); zoneEl.style.left = zoneStart * 100 + '%'; zoneEl.style.width = zone * 100 + '%'; };
    const draw = () => { dots.textContent = Array.from({ length: rounds }, (_, i) => i < round ? (i < hits ? '●' : '○') : '·').join(' '); };
    setZone(); draw();
    const tick = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!locked) { pos += dir * speed * (1 + round * .2) * dt; if (pos > 1) { pos = 1; dir = -1; } if (pos < 0) { pos = 0; dir = 1; } marker.style.left = `calc(${pos * 100}% - 2px)`; } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const hit = () => {
      if (locked) return; locked = true;
      marker.style.left = `calc(${pos * 100}% - 2px)`;
      const ok = pos >= zoneStart - .01 && pos <= zoneStart + zone + .01; if (ok) { hits++; game.audio.coin(); } else game.audio.bad();
      zoneEl.style.background = ok ? '#3f9a5c' : '#c8412f'; round++; draw();
      setTimeout(() => { if (round >= rounds) { cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); removeLayer('event'); res(hits); } else { zoneEl.style.background = '#3f9a5c'; setZone(); pos = 0; dir = 1; locked = false; } }, 700);
    };
    const key = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) hit(); } };
    btn.addEventListener('pointerdown', e => { e.preventDefault(); hit(); });
    btn.addEventListener('keydown', e => e.preventDefault());
    btn.tabIndex = -1; window.addEventListener('keydown', key, true);
    layer('event', h('div', { class: 'event' }, card));
  });
}

// Büyük karakter animasyonlu tam ekran kart (dans, azar, vs.)
function stageCanvas(look, state, scale = 3) {
  const cv = h('canvas', { width: 360, height: 360 }); const x = cv.getContext('2d'); let t = 0, raf, last = performance.now();
  const loop = now => { t += (now - last) / 1000; last = now; x.clearRect(0, 0, 360, 360); x.save(); x.scale(scale, scale);
    x.fillStyle = 'rgba(224,178,28,.25)'; x.beginPath(); x.ellipse(180 / scale, 330 / scale, 50, 10, 0, 0, 7); x.fill();
    drawPerson(x, 180 / scale, 330 / scale, look, { state, t, facing: Math.sin(t * 2) > 0 ? 1 : -1 }); x.restore(); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop); cv.stop = () => cancelAnimationFrame(raf); return cv;
}

// Mehmet Kuyucu'nun 8 saniyelik dansı. %50 iyi, %50 sakarlık.
export function mehmetDance(game, { seconds = 8, reason = '' } = {}) {
  return new Promise(res => {
    game.audio.setMode('ucus');
    const cv = stageCanvas(PEOPLE.mehmet.look, 'dance');
    const left = h('b', {}, seconds);
    const card = h('div', { class: 'card' }, h('div', { class: 'tape' }, 'Mehmet Kuyucu şov saati'), cv,
      h('p', { style: 'margin:0;font-size:17px' }, reason || 'Mehmet sahneye çıktı. Atölye nefesini tuttu.'), h('p', { style: 'margin:6px 0 0;color:#6d6656' }, 'Kalan: ', left, ' sn'));
    layer('event', h('div', { class: 'event' }, card));
    let s = seconds; const beat = setInterval(() => { game.audio.tone(s % 2 ? 392 : 523, .12, 'square', .08); }, 250);
    const iv = setInterval(() => {
      s--; left.textContent = s;
      if (s <= 0) {
        clearInterval(iv); clearInterval(beat); cv.stop(); game.audio.setMode('atolye');
        const good = Math.random() < .5; removeLayer('event'); res(good);
      }
    }, 1000);
  });
}

// Ufuk Çana alarmı: süre içinde yakala
export function ufukAlarm(game, item) {
  return new Promise(res => {
    const total = 5000, start = performance.now(); let done = false;
    const bar = h('i'); const cv = stageCanvas(PEOPLE.ufuk.look, 'sneak', 2);
    const btn = h('button', { class: 'btn red', style: 'width:100%;text-align:center;font-size:24px' }, 'HOP! UFUK!');
    const card = h('div', { class: 'card alarm' }, h('div', { class: 'tape' }, 'Alarm'), h('h2', { style: 'font-size:26px' }, `Ufuk ${item} montunun cebine koyuyor`), cv, h('div', { class: 'timer' }, bar), btn, h('p', { style: 'font-size:12px;color:#8a8270;margin:8px 0 0' }, 'Boşluk tuşu da çalışır'));
    layer('event', h('div', { class: 'event' }, card)); game.audio.alarm();
    const finish = caught => { if (done) return; done = true; cv.stop(); window.removeEventListener('keydown', key, true); removeLayer('event'); res(caught); };
    const key = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); finish(true); } };
    btn.addEventListener('pointerdown', e => { e.preventDefault(); finish(true); }); btn.tabIndex = -1; window.addEventListener('keydown', key, true);
    const tick = () => { if (done) return; const p = 1 - (performance.now() - start) / total; bar.style.width = Math.max(0, p * 100) + '%'; if (p <= 0) finish(false); else requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
}

// Yusuf reels kaydırıyor: ekran 4 sn kilitlenir
const FEED = ['🐈 Kedi drone\'u yakalıyor', '🌶️ Adana\'da 45 derece, kaputta yumurta', '🛸 Hintli abi 10 dolara VTOL yaptı', '😂 Mühendis vs. SKS', '🐕 Köpek pervaneye havlıyor', '🚁 Dünyanın en küçük dronu', '🍉 Karpuz kesme ASMR', '📉 Kripto çöktü (yine)', '🎓 Hoca derse 2 saat geç kaldı', '🧪 Mentos + kola, 100 litre', '🏎️ F1 pit stop 1,8 saniye', '🪿 Kaz, öğrenciyi kovalıyor', '🎤 Sokak röportajı: "Mühendis ne iş yapar?"', '🐟 Balık, drone\'a atladı'];
export function yusufReels(game, first) {
  return new Promise(res => {
    const vids = [...FEED].sort(() => Math.random() - .5).slice(0, 5); if (first) vids.unshift(first);
    const feed = h('div', { style: 'height:180px;overflow:hidden;border-radius:10px;background:#111;color:#fff;position:relative;margin:10px 0' });
    let k = 0;
    const show = () => { feed.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-items:center;padding:16px;font:600 18px Barlow;text-align:center;animation:up .25s">${vids[k++ % vids.length]}</div>`; };
    show(); let iv = null; const t0 = setTimeout(() => { show(); iv = setInterval(show, 800); }, first ? 1600 : 800);
    const left = h('b', {}, 4);
    layer('event', h('div', { class: 'event' }, h('div', { class: 'card' }, h('div', { class: 'tape' }, 'Dikkat dağıldı'), h('h2', { style: 'font-size:24px' }, 'Yusuf reels kaydırıyor'), feed, h('p', { style: 'margin:0;color:#6d6656' }, 'Herkes ekrana kilitlendi. ', left, ' sn'))));
    let s = 4; const cd = setInterval(() => { s--; left.textContent = s; if (s <= 0) { clearInterval(cd); clearTimeout(t0); clearInterval(iv); removeLayer('event'); res(); } }, 1000);
  });
}

// SKS denetimi: süre bitmeden yasak eşyaları sakla
export function hideItems(game, { title, sub, items, seconds = 6 }) {
  return new Promise(res => {
    let hidden = 0, done = false; const left = h('b', {}, seconds);
    const area = h('div', { style: 'position:relative;height:200px;background:#e6dfd0;border-radius:10px;margin:10px 0;overflow:hidden' });
    items.forEach(it => {
      const b = h('button', { style: `position:absolute;left:${8 + Math.random() * 70}%;top:${8 + Math.random() * 70}%;font-size:34px;background:none;border:0;cursor:pointer;transition:transform .15s`, 'aria-label': it[1] }, it[0]);
      b.addEventListener('click', () => { if (done || b.dataset.h) return; b.dataset.h = 1; hidden++; b.style.transform = 'scale(0)'; game.audio.coin(); if (hidden === items.length) end(); });
      area.append(b);
    });
    const end = () => { if (done) return; done = true; clearInterval(iv); removeLayer('event'); res(hidden); };
    layer('event', h('div', { class: 'event' }, h('div', { class: 'card alarm' }, h('div', { class: 'tape' }, 'Denetim'), h('h2', { style: 'font-size:24px' }, title), h('p', { style: 'margin:4px 0 0;color:#5d5747' }, sub), area, h('p', { style: 'margin:0;color:#6d6656' }, 'Kalan: ', left, ' sn'))));
    game.audio.alarm(); let s = seconds; const iv = setInterval(() => { s--; left.textContent = s; if (s <= 0) end(); }, 1000);
  });
}

// ---------- yeni mini oyunlar ----------
function miniShell(title, sub, tape = 'Mini oyun') {
  const body = h('div', {}); const foot = h('p', { style: 'font-size:12px;color:#8a8270;margin:8px 0 0' });
  const card = h('div', { class: 'card' }, h('div', { class: 'tape' }, tape), h('h2', { style: 'font-size:26px' }, title), h('p', { style: 'margin:6px 0 0;color:#5d5747' }, sub), body, foot);
  layer('event', h('div', { class: 'event' }, card));
  return { body, foot };
}
const q4 = (v, a, b, c) => v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0;

// PID / vakum: basılı tutarak çizgiyi yeşil bantta tut
export function holdGame(game, { title = 'PID ayarı', sub = 'Basılı tut: sinyal yükselir. Bırak: düşer. Yeşil bantta tut.', seconds = 6, label = 'BASILI TUT' } = {}) {
  return new Promise(res => {
    const { body, foot } = miniShell(title, sub);
    const cv = h('canvas', { width: 420, height: 140, style: 'width:100%;background:#16140f;border-radius:8px;margin:12px 0;display:block' });
    const btn = h('button', { class: 'btn red', style: 'width:100%;text-align:center;touch-action:none' }, label);
    body.append(cv, btn); foot.textContent = 'Boşluk tuşunu basılı tutabilirsin';
    const x = cv.getContext('2d'); let v = .3, vel = 0, hold = false, t = 0, inside = 0, last = performance.now(), band = .5, raf;
    const down = e => { e.preventDefault(); hold = true; }, up = () => { hold = false; };
    btn.addEventListener('pointerdown', down); btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up);
    const kd = e => { if (e.code === 'Space') { e.preventDefault(); e.stopImmediatePropagation(); hold = true; } }, ku = e => { if (e.code === 'Space') { e.stopImmediatePropagation(); hold = false; } };
    window.addEventListener('keydown', kd, true); window.addEventListener('keyup', ku, true);
    const hist = [];
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      band = .5 + Math.sin(t * .9) * .22; // hedef bant yavaşça kayar
      vel += (hold ? 1.5 : -1.2) * dt + (Math.random() - .5) * .25 * dt; vel *= .96; v = Math.max(0, Math.min(1, v + vel * dt * 2.2));
      if (Math.abs(v - band) < .1) inside += dt;
      hist.push([v, band]); if (hist.length > 210) hist.shift();
      x.clearRect(0, 0, 420, 140);
      x.fillStyle = 'rgba(63,154,92,.35)'; hist.forEach(([, b], i) => x.fillRect(i * 2, (1 - b - .1) * 130 + 5, 2, .2 * 130));
      x.strokeStyle = '#f3c043'; x.lineWidth = 2; x.beginPath(); hist.forEach(([vv], i) => i ? x.lineTo(i * 2, (1 - vv) * 130 + 5) : x.moveTo(0, (1 - vv) * 130 + 5)); x.stroke();
      x.fillStyle = '#f3efe6'; x.font = '600 13px Barlow'; x.fillText(`Süre ${Math.max(0, seconds - t).toFixed(1)} sn · bantta %${Math.round(inside / Math.max(t, .01) * 100)}`, 8, 18);
      if (t >= seconds) { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd, true); window.removeEventListener('keyup', ku, true); removeLayer('event'); const r = inside / seconds; game.audio[r > .55 ? 'ok' : 'bad'](); res(q4(r, .7, .5, .3)); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  });
}

// Hücum açısı: CL/CD'yi en yüksek yapan açıyı bul
export function angleGame(game, { title = 'Kanat analizi', sub = 'Açıyı değiştir, CL/CD değerini izle. En yüksek değerde sabitle.' } = {}) {
  return new Promise(res => {
    const { body, foot } = miniShell(title, sub);
    const peak = 3.5 + Math.random() * 5, eff = a => Math.max(0, 22 * Math.exp(-((a - peak) ** 2) / 18) - (a > peak + 4 ? (a - peak - 4) * 3 : 0));
    const cv = h('canvas', { width: 420, height: 150, style: 'width:100%;background:#e6f0f5;border-radius:8px;margin:12px 0 6px;display:block' });
    const range = h('input', { type: 'range', min: 0, max: 16, step: .1, value: 0, 'aria-label': 'Hücum açısı', style: 'width:100%' });
    const read = h('div', { style: 'display:flex;justify-content:space-between;font:700 18px Barlow Condensed;margin:4px 0 10px' });
    const left = h('b', {}, 12);
    const btn = h('button', { class: 'btn red', style: 'width:100%;text-align:center' }, 'SABİTLE');
    body.append(cv, range, read, btn); foot.append('Ok tuşları da çalışır · kalan ', left, ' sn');
    const x = cv.getContext('2d'); let t = 0, done = false, raf;
    const draw = () => {
      const a = +range.value, rad = a * Math.PI / 180; t += .016;
      x.clearRect(0, 0, 420, 150);
      // akış çizgileri (açı arttıkça kanat üstünde ayrılma)
      for (let k = 0; k < 9; k++) { const y0 = 20 + k * 14; x.strokeStyle = 'rgba(47,95,158,.45)'; x.lineWidth = 1.2; x.beginPath();
        for (let px = 0; px <= 420; px += 10) { const near = Math.exp(-((px - 210) ** 2) / 4000), above = y0 < 75; let dy = near * (above ? -a * 1.3 : -a * .6); if (above && a > peak + 4 && px > 210) dy += Math.sin(px * .2 + t * 12) * (a - peak - 4) * 1.6; px ? x.lineTo(px, y0 + dy) : x.moveTo(px, y0 + dy); } x.stroke(); }
      // kanat profili
      x.save(); x.translate(210, 75); x.rotate(-rad); x.fillStyle = '#2c2f33'; x.beginPath(); x.moveTo(-70, 0); x.bezierCurveTo(-50, -18, 30, -14, 75, 0); x.bezierCurveTo(30, 4, -50, 6, -70, 0); x.fill(); x.restore();
      read.innerHTML = `<span>Açı ${a.toFixed(1)}°</span><span>CL/CD ${eff(a).toFixed(1)}</span>`;
      if (!done) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const finish = () => { if (done) return; done = true; cancelAnimationFrame(raf); clearInterval(iv); window.removeEventListener('keydown', kd, true); const d = Math.abs(+range.value - peak); removeLayer('event'); game.audio[d < 1.2 ? 'ok' : 'bad'](); res(d < .6 ? 3 : d < 1.3 ? 2 : d < 2.6 ? 1 : 0); };
    const kd = e => { if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'ArrowUp') { range.value = Math.min(16, +range.value + .2); e.preventDefault(); e.stopImmediatePropagation(); } if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowDown') { range.value = Math.max(0, +range.value - .2); e.preventDefault(); e.stopImmediatePropagation(); } if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); finish(); } };
    window.addEventListener('keydown', kd, true); btn.addEventListener('click', finish);
    let s = 12; const iv = setInterval(() => { s--; left.textContent = s; if (s <= 0) finish(); }, 1000);
  });
}

// Hücre dengeleme: yüksek hücrelere dokunup deşarj et, hepsini eşitle
export function balanceGame(game, { title = 'Hücre dengeleme', sub = 'Yüksek hücrelere dokunup voltajlarını düşür. Hepsi aynı seviyede olsun.' } = {}) {
  return new Promise(res => {
    const { body, foot } = miniShell(title, sub);
    const cells = Array.from({ length: 4 }, () => 3.7 + Math.random() * .45); const minV = () => Math.min(...cells);
    const wrap = h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0' });
    const left = h('b', {}, 9); foot.append('1-2-3-4 tuşları da çalışır · kalan ', left, ' sn');
    const els = cells.map((v, i) => { const fill = h('i', { style: 'position:absolute;left:0;right:0;bottom:0;background:#3f9a5c;border-radius:4px;transition:height .1s' }); const lab = h('span', { style: 'position:absolute;top:4px;left:0;right:0;text-align:center;font:700 14px Barlow Condensed;color:#16140f' });
      const b = h('button', { style: 'position:relative;height:150px;border:2px solid #16140f;border-radius:8px;background:#fff;overflow:hidden;cursor:pointer', 'aria-label': `Hücre ${i + 1}` }, fill, lab);
      b.addEventListener('pointerdown', e => { e.preventDefault(); tap(i); }); wrap.append(b); return { fill, lab, b }; });
    const render = () => { const lo = minV(); els.forEach((e, i) => { const v = cells[i]; e.fill.style.height = ((v - 3.5) / .8 * 100) + '%'; e.fill.style.background = v - lo < .03 ? '#3f9a5c' : v - lo < .08 ? '#e0b21c' : '#c8412f'; e.lab.textContent = v.toFixed(2) + ' V'; }); };
    const tap = i => { cells[i] = Math.max(3.5, cells[i] - .025); game.audio.tone(500 + cells[i] * 100, .04, 'triangle', .08); render(); if (Math.max(...cells) - minV() < .02) end(); };
    body.append(wrap); render();
    let done = false;
    const end = () => { if (done) return; done = true; clearInterval(iv); window.removeEventListener('keydown', kd, true); removeLayer('event'); const sp = Math.max(...cells) - minV(); game.audio[sp < .06 ? 'ok' : 'bad'](); res(sp < .035 ? 3 : sp < .07 ? 2 : sp < .12 ? 1 : 0); };
    const kd = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= 4) { e.preventDefault(); e.stopImmediatePropagation(); tap(n - 1); } };
    window.addEventListener('keydown', kd, true);
    let s = 9; const iv = setInterval(() => { s--; left.textContent = s; if (s <= 0) end(); }, 1000);
  });
}

// Lazer CNC: komut sırasını ezberle ve tekrarla
export function sequenceGame(game, { title = 'Lazer CNC', sub = 'Kesim komutlarını izle, sonra aynı sırayla gir.' } = {}) {
  return new Promise(res => {
    const { body, foot } = miniShell(title, sub);
    const A = ['←', '↑', '→', '↓'], codes = { ArrowLeft: 0, KeyA: 0, ArrowUp: 1, KeyW: 1, ArrowRight: 2, KeyD: 2, ArrowDown: 3, KeyS: 3 };
    const screen = h('div', { style: 'height:90px;display:grid;place-items:center;background:#16140f;color:#e0b21c;border-radius:8px;margin:12px 0;font:800 54px Barlow Condensed' });
    const pad = h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px' }, A.map((s, i) => { const b = h('button', { class: 'btn', style: 'text-align:center;font-size:28px;padding:10px 0' }, s); b.addEventListener('pointerdown', e => { e.preventDefault(); input(i); }); return b; }));
    body.append(screen, pad); foot.textContent = 'Ok tuşları ya da WASD';
    let round = 0, score = 0, seq = [], pos = 0, accept = false;
    const play = async () => {
      seq = Array.from({ length: 4 + round }, () => Math.floor(Math.random() * 4)); pos = 0; accept = false;
      screen.textContent = `Tur ${round + 1}`; await new Promise(r => setTimeout(r, 700));
      for (const k of seq) { screen.textContent = A[k]; game.audio.tone(400 + k * 120, .15, 'square', .08); await new Promise(r => setTimeout(r, 520)); screen.textContent = ''; await new Promise(r => setTimeout(r, 140)); }
      screen.textContent = 'Sıra sende'; accept = true;
    };
    const input = k => {
      if (!accept) return; game.audio.tone(400 + k * 120, .08, 'square', .06);
      if (k !== seq[pos]) { accept = false; screen.textContent = '✗'; game.audio.bad(); next(false); return; }
      pos++; screen.textContent = A[k];
      if (pos >= seq.length) { accept = false; score++; screen.textContent = '✓'; game.audio.coin(); next(true); }
    };
    const next = () => { round++; setTimeout(() => { if (round >= 3) { window.removeEventListener('keydown', kd, true); removeLayer('event'); res(score); } else play(); }, 600); };
    const kd = e => { if (codes[e.code] !== undefined) { e.preventDefault(); e.stopImmediatePropagation(); input(codes[e.code]); } };
    window.addEventListener('keydown', kd, true);
    play();
  });
}

// Uçuş öncesi kontrol: kabloları eşleştir
export function wiresGame(game, { title = 'Uçuş öncesi kontrol', sub = 'ESC kablolarını doğru motorlara bağla: önce soldan, sonra sağdan seç.' } = {}) {
  return new Promise(res => {
    const { body, foot } = miniShell(title, sub);
    const cols = [['#c8231f', 'Kırmızı'], ['#2f5f9e', 'Mavi'], ['#e0b21c', 'Sarı'], ['#3f9a5c', 'Yeşil']];
    const right = [0, 1, 2, 3].sort(() => Math.random() - .5);
    let sel = null, ok = 0, done = 0, finished = false;
    const left = h('b', {}, 10); foot.append('Kalan ', left, ' sn');
    const L = h('div', { style: 'display:grid;gap:8px' }), R = h('div', { style: 'display:grid;gap:8px' });
    const lb = cols.map(([c, n], i) => { const b = h('button', { class: 'btn', style: `border-left:14px solid ${c}` }, 'ESC ' + (i + 1)); b.addEventListener('click', () => { if (b.disabled) return; lb.forEach(x => x.style.outline = ''); sel = i; b.style.outline = '3px solid #16140f'; }); return b; });
    const rb = right.map(ci => { const b = h('button', { class: 'btn', style: 'text-align:right' }, 'Motor ', h('span', { style: `display:inline-block;width:14px;height:14px;border-radius:50%;background:${cols[ci][0]};vertical-align:-2px` })); b.addEventListener('click', () => {
      if (sel === null || b.disabled) return; const good = sel === ci; lb[sel].disabled = true; b.disabled = true; lb[sel].style.outline = ''; lb[sel].style.opacity = b.style.opacity = good ? 1 : .5; b.style.background = lb[sel].style.background = good ? '#dff0e3' : '#f6dcd6';
      if (good) { ok++; game.audio.coin(); } else game.audio.bad(); sel = null; done++; if (done === 4) end(); }); return b; });
    L.append(...lb); R.append(...rb);
    body.append(h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:12px 0' }, L, R));
    const end = () => { if (finished) return; finished = true; clearInterval(iv); setTimeout(() => { removeLayer('event'); res(ok === 4 ? 3 : ok === 3 ? 2 : ok === 2 ? 1 : 0); }, 400); };
    let s = 10; const iv = setInterval(() => { s--; left.textContent = s; if (s <= 0) end(); }, 1000);
  });
}

// Hurdalık gece sızma: bekçinin fener ışığına yakalanmadan parça topla, çıkışa dön
export function sneakGame(game, { title = 'Gece hurdalığı', sub = 'Fener ışığına girme. Parçaları topla ve çıkışa (yeşil) geri dön.', seconds = 35 } = {}) {
  return new Promise(res => {
    const { body, foot } = miniShell(title, sub, 'Gizlilik');
    const C = 11, R = 8, S = 34;
    const map = [
      '...........',
      '.##..#..##.',
      '.#.......#.',
      '...##.##...',
      '.#.......#.',
      '.##.#.#.##.',
      '...........',
      'E....#.....'];
    const cv = h('canvas', { width: C * S, height: R * S, style: 'width:100%;max-width:374px;display:block;margin:10px auto;border-radius:8px;background:#0e1420;touch-action:none' });
    const pad = h('div', { style: 'display:grid;grid-template-columns:repeat(3,52px);gap:6px;justify-content:center;margin-top:6px' });
    const left = h('b', {}, seconds); foot.append('Ok tuşları / WASD · kalan ', left, ' sn');
    const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    [['', null], ['↑', 'up'], ['', null], ['←', 'left'], ['↓', 'down'], ['→', 'right']].forEach(([t, d]) => { const b = h('button', { class: d ? 'btn' : '', style: d ? 'text-align:center;font-size:22px;padding:8px 0' : 'visibility:hidden' }, t); if (d) b.addEventListener('pointerdown', e => { e.preventDefault(); move(...dirs[d]); }); pad.append(b); });
    body.append(cv, pad);
    const wall = (x, y) => x < 0 || y < 0 || x >= C || y >= R || map[y][x] === '#';
    const free = []; for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (map[y][x] === '.' && !(x < 3 && y > 5)) free.push([x, y]);
    const parts = free.sort(() => Math.random() - .5).filter(([x, y]) => y < 6).slice(0, 3).map(([x, y]) => ({ x, y, got: false }));
    const P = { x: 0, y: 7 }; let got = 0, done = false, caught = false, t = 0, last = performance.now(), raf;
    const route = [[10, 0], [10, 6], [6, 6], [6, 2], [2, 2], [2, 4], [4, 4], [4, 0]]; let gi = 0;
    const G2 = { x: 4, y: 0, ang: 0 };
    const sees = () => { const dx = P.x + .5 - G2.x, dy = P.y + .5 - G2.y, d = Math.hypot(dx, dy); if (d > 3.4) return false; let da = Math.atan2(dy, dx) - G2.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; if (Math.abs(da) > .55 && d > .9) return false;
      for (let k = 1; k < 10; k++) { const sx = G2.x + dx * k / 10, sy = G2.y + dy * k / 10; if (wall(Math.floor(sx), Math.floor(sy)) && map[Math.floor(sy)]?.[Math.floor(sx)] === '#') return false; } return true; };
    const move = (dx, dy) => { if (done) return; const nx = P.x + dx, ny = P.y + dy; if (wall(nx, ny)) return; P.x = nx; P.y = ny; game.audio.step2();
      for (const p of parts) if (!p.got && p.x === P.x && p.y === P.y) { p.got = true; got++; game.audio.coin(); }
      if (map[P.y][P.x] === 'E' && got > 0) end(false); };
    const end = c => { if (done) return; done = true; caught = c; cancelAnimationFrame(raf); clearInterval(iv); window.removeEventListener('keydown', kd, true); if (c) game.audio.alarm(); else game.audio.ok(); setTimeout(() => { removeLayer('event'); res({ parts: c ? 0 : got, caught: c }); }, c ? 900 : 400); };
    const kd = e => { const m = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }[e.code]; if (m) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat || Math.random() < .5) move(...m); } };
    window.addEventListener('keydown', kd, true);
    const x = cv.getContext('2d');
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      const [tx, ty] = route[gi], gx = tx + .5, gy = ty + .5, ddx = gx - G2.x, ddy = gy - G2.y, d = Math.hypot(ddx, ddy);
      if (d < .05) gi = (gi + 1) % route.length; else { const sp = 1.6 * dt; G2.x += ddx / d * Math.min(sp, d); G2.y += ddy / d * Math.min(sp, d); const ta = Math.atan2(ddy, ddx); let da = ta - G2.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; G2.ang += da * Math.min(1, dt * 5); }
      if (!done && sees()) end(true);
      // çizim
      x.fillStyle = '#0e1420'; x.fillRect(0, 0, C * S, R * S);
      for (let yy = 0; yy < R; yy++) for (let xx = 0; xx < C; xx++) { const ch = map[yy][xx];
        x.fillStyle = ch === 'E' ? '#1d4a2c' : ((xx + yy) % 2 ? '#141c2a' : '#121926'); x.fillRect(xx * S, yy * S, S, S);
        if (ch === '#') { x.fillStyle = '#3a3f46'; x.fillRect(xx * S + 3, yy * S + 6, S - 6, S - 9); x.fillStyle = '#4d535b'; x.fillRect(xx * S + 6, yy * S + 3, S - 14, 8); x.fillStyle = '#6b4a2f'; x.fillRect(xx * S + 18, yy * S + 14, 9, 6); } }
      // fener konisi
      x.save(); x.translate(G2.x * S, G2.y * S); x.rotate(G2.ang); const g = x.createRadialGradient(0, 0, 4, 0, 0, 3.4 * S); g.addColorStop(0, 'rgba(255,230,140,.55)'); g.addColorStop(1, 'rgba(255,230,140,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 3.4 * S, -.55, .55); x.closePath(); x.fill(); x.restore();
      for (const p of parts) if (!p.got) { x.fillStyle = '#e07a2e'; x.beginPath(); x.arc(p.x * S + S / 2, p.y * S + S / 2, 6 + Math.sin(t * 5) * 1.5, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 10px sans-serif'; x.textAlign = 'center'; x.fillText('⚙', p.x * S + S / 2, p.y * S + S / 2 + 4); }
      x.fillStyle = '#c8bf9a'; x.beginPath(); x.arc(G2.x * S, G2.y * S, 9, 0, 7); x.fill(); x.fillStyle = '#3d4a30'; x.fillRect(G2.x * S - 8, G2.y * S - 11, 16, 5);
      x.fillStyle = caught ? '#ff5a4a' : '#5aa0ff'; x.beginPath(); x.arc(P.x * S + S / 2, P.y * S + S / 2, 9, 0, 7); x.fill();
      x.fillStyle = '#e8e4d8'; x.font = 'bold 12px Barlow'; x.textAlign = 'left'; x.fillText(`Parça ${got}/3 ${got > 0 ? '· çıkışa dön' : ''}`, 6, 14);
      if (!done) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    let s = seconds; const iv = setInterval(() => { s--; left.textContent = s; if (s <= 0) end(true); }, 1000);
  });
}
