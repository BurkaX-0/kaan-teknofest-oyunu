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
export function yusufReels(game) {
  return new Promise(res => {
    const vids = ['🐈 Kedi drone\'u yakalıyor', '🔧 "Bu PID ayarını bilmeyen kalmasın"', '🌶️ Adana\'da 45 derece yumurta', '🛸 Hintli abi 10 dolara VTOL yaptı', '😂 Mühendis vs. SKS'];
    const feed = h('div', { style: 'height:180px;overflow:hidden;border-radius:10px;background:#111;color:#fff;position:relative;margin:10px 0' });
    let k = Math.floor(Math.random() * vids.length);
    const show = () => { feed.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-items:center;padding:16px;font:600 18px Barlow;text-align:center;animation:up .25s">${vids[k++ % vids.length]}</div>`; };
    show(); const iv = setInterval(show, 800);
    const left = h('b', {}, 4);
    layer('event', h('div', { class: 'event' }, h('div', { class: 'card' }, h('div', { class: 'tape' }, 'Dikkat dağıldı'), h('h2', { style: 'font-size:24px' }, 'Yusuf reels kaydırıyor'), feed, h('p', { style: 'margin:0;color:#6d6656' }, 'Herkes ekrana kilitlendi. ', left, ' sn'))));
    let s = 4; const cd = setInterval(() => { s--; left.textContent = s; if (s <= 0) { clearInterval(cd); clearInterval(iv); removeLayer('event'); res(); } }, 1000);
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
