// Giriş (logo + geliştirici) ve yükleme ekranı
import { h, layer, removeLayer } from '../ui/ui.js';
import { World } from '../render/world.js';
import { populate } from './cast.js';

const TIPS = [
  '<b>Mehmet</b> dans ederken masaya yaklaşma. Masa da dans etmeye başlayabilir.',
  '<b>Ufuk</b> montunun cebini kontrol etmeden atölyeden çıkmasına izin verme.',
  'SKS\'ye üst üste çok dilekçe verirsen <b>ödenek</b> değil <b>azar</b> çıkar.',
  'Kedi klavyenin üstünde yürüdüyse PID ayarlarını bir daha kontrol et.',
  '<b>Bahakan</b>\'ın arabası %50 ihtimalle çalışır. Diğer %50 dolmuş.',
  'Adana\'da ESC\'ler yazın 45 derecede ter atar. Soğutmayı ihmal etme.',
  'Çay demlenmeden toplantı başlamaz. Bu kulübün anayasasıdır.',
  'Burka\'nın tahtasındaki kanat profili gerçekten uçar. Muhtemelen.'
];

let st;
export function enter(game) {
  st = { phase: 'splash', t: 0, progress: 0, tip: 0, done: false };
  const el = h('div', { class: 'splash' },
    h('img', { class: 'logo', src: 'assets/logo.png', alt: 'KAAN Teknoloji Kulübü' }),
    h('div', { class: 'dev' }, 'Geliştirici', h('br'), h('b', {}, 'Ahmet Burka Karakış')));
  layer('splash', el);
  requestAnimationFrame(() => el.classList.add('on'));
  el.addEventListener('click', () => { st.t = Math.max(st.t, 2.4); });
  preload(game);
}

async function preload(game) {
  const img = new Image(); img.src = 'assets/logo.png';
  await new Promise(r => { img.onload = r; img.onerror = r; }); st.progress = .25;
  game.assets.logo = img;
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
  st.progress = .5;
  await new Promise(r => setTimeout(r, 30));
  game.world = new World(game); game.world.resize(); st.progress = .85;
  populate(game.world, null);
  await new Promise(r => setTimeout(r, 200)); st.progress = 1; st.done = true;
}

export function update(game, dt) {
  st.t += dt;
  if (st.phase === 'splash' && st.t > 2.6) {
    const sp = document.querySelector('[data-layer=splash]'); if (sp) { sp.style.opacity = 0; setTimeout(() => removeLayer('splash'), 600); }
    st.phase = 'loading'; st.t = 0; showLoading();
  }
  if (st.phase === 'loading') {
    const fill = document.querySelector('.loading .fill'), pl = document.querySelector('.loading .plane');
    const shown = Math.min(st.progress, st.t / 1.6);
    if (fill) { fill.style.width = (shown * 100) + '%'; pl.style.left = (shown * 100) + '%'; }
    if (st.t > (st.tip + 1) * 2.2) { st.tip++; const tp = document.querySelector('.loading .tip'); if (tp) tp.innerHTML = '💡 ' + TIPS[(st.seed + st.tip) % TIPS.length]; }
    if (st.done && shown >= 1 && st.t > 1.8) game.go('menu');
  }
  if (game.world && st.phase === 'loading') game.world.update(dt);
}
function showLoading() {
  st.seed = Math.floor(Math.random() * TIPS.length);
  const plane = '<svg class="plane" viewBox="0 0 30 22"><rect x="13" y="1" width="4" height="20" fill="#f3efe6"/><rect x="1" y="9" width="28" height="4" fill="#f3efe6"/><rect x="9" y="1" width="12" height="3" fill="#f3efe6"/></svg>';
  layer('loading', h('div', { class: 'loading' }, h('div', { class: 'bar', html: '<div class="fill"></div>' + plane }), h('div', { class: 'tip', html: '💡 ' + TIPS[st.seed] })));
}
export function draw(game, ctx) { if (st.phase === 'loading' && game.world?.baked) game.world.draw(ctx); }
export function resize(game) { game.world?.resize(); }
