// Adana'nın Teknoloji Takımı: KAAN — giriş noktası
import { Audio } from './core/audio.js';
import { loadSettings, saveSlot } from './core/state.js';
import { clearUI } from './ui/ui.js';
import * as boot from './scenes/boot.js';
import * as menu from './scenes/menu.js';
import * as workshop from './scenes/workshop.js';
import * as flight from './scenes/flight.js';
import * as jury from './scenes/jury.js';
import * as cinematic from './scenes/cinematic.js';

const SCENES = { boot, menu, workshop, flight, jury, cinematic };

const canvas = document.getElementById('game');
const game = {
  canvas, ctx: canvas.getContext('2d'), dpr: 1, vw: 0, vh: 0,
  settings: loadSettings(), assets: {}, scene: null, sceneName: '', state: null, slot: -1, world: null, paused: false,
  go(name, params = {}) {
    if (this.scene?.exit) this.scene.exit(this);
    clearUI(['toasts']);
    this.sceneName = name; this.scene = SCENES[name];
    this.scene.enter(this, params);
  },
  save() { if (this.state && this.slot >= 0) saveSlot(this.slot, this.state); }
};
game.audio = new Audio(game.settings);
window.KAAN = game; // hata ayıklama için

function resize() {
  game.dpr = Math.min(2, window.devicePixelRatio || 1);
  game.vw = window.innerWidth; game.vh = window.innerHeight;
  canvas.width = Math.round(game.vw * game.dpr); canvas.height = Math.round(game.vh * game.dpr);
  game.scene?.resize?.(game);
}
let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
resize();

// Ses: ilk dokunuşta başlat (tarayıcı kuralı)
window.addEventListener('pointerdown', () => { game.audio.init(); if (game.settings.music > 0) game.audio.startMusic(); }, { once: true });

// İşaretçi olayları sahneye
// Dokun = tıkla, sürükle = kamerayı kaydır
let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, lx: e.clientX, drag: false, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => {
  if (!down || e.pointerId !== down.id) return;
  if (!down.drag && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) down.drag = true;
  if (down.drag) { game.scene?.drag?.(game, e.clientX - down.lx); down.lx = e.clientX; }
});
canvas.addEventListener('pointerup', e => { if (down && !down.drag) game.scene?.pointer?.(game, e.clientX, e.clientY, e); down = null; });
canvas.addEventListener('pointercancel', () => { down = null; });
window.addEventListener('keydown', e => game.scene?.key?.(game, e));
window.addEventListener('keyup', e => game.scene?.keyup?.(game, e));
window.addEventListener('blur', () => game.scene?.keyup?.(game, null));

// Oyun süresi ve otomatik kayıt
setInterval(() => { if (game.state && !document.hidden) { game.state.playMs += 15000; game.save(); } }, 15000);
document.addEventListener('visibilitychange', () => { if (document.hidden) game.save(); });

let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!document.hidden && game.scene) {
    game.scene.update?.(game, dt);
    const c = game.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#16140f'; c.fillRect(0, 0, canvas.width, canvas.height);
    game.scene.draw?.(game, c);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
game.go('boot');
