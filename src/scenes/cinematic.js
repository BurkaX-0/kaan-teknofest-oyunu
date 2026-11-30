// İlk kez oynayanlar için tanıtım sinematiği: oyunun kendi dünyasında kamera turu + altyazı kartları.
import { h, layer, removeLayer } from '../ui/ui.js';
import { populate } from './cast.js';
import { TEAMS } from '../data/characters.js';

let G, W, k = 0, t = 0, shots = [], done = false, onEnd = null;
const SEEN = 'kaan_v2_seenIntro';
export const seenIntro = () => { try { return localStorage.getItem(SEEN) === '1'; } catch (e) { return true; } };

function makeShots(S) {
  const T = TEAMS[S?.team] || TEAMS.BARKAN;
  return [
    { room: 'kampus', at: [7, 6], hour: 21.5, dur: 5.5, kick: 'ATÜ · Sarıçam, Adana', title: 'Adana\'nın Teknoloji Takımı: KAAN', text: 'Adana Alparslan Türkeş Bilim ve Teknoloji Üniversitesi. Gece yarısı. Bir binanın altında ışık hâlâ yanıyor.' },
    { room: 'kampus', at: [3, 3], hour: 10, dur: 6, kick: 'Kampüs', title: 'Her şey burada', text: 'Arkada KAAN Teknoloji Atölyesi. Solda Rektörlük binasında SKS ve Öğrenci İşleri. Sağda yemekhane, yolun karşısında ring durağı ve tel örgünün arkasında yasak hurdalık.' },
    { room: 'atolye', at: [6, 6], hour: 10, dur: 6, kick: 'Atölye', title: 'Kulübün kalbi', text: 'Masalara git, insanlarla konuş. Montaj tezgâhı, yazılım masası, 3D yazıcı, Burka\'nın aerodinamik köşesi, çay ocağı ve toplantı masası.' },
    { room: 'atolye', at: [9, 2], hour: 12, dur: 6.5, kick: 'Aracın', title: `${T.vehicle} · ${T.tag}`, text: `${T.desc} Gövde, otopilot, aerodinamik ve batarya geliştirdikçe araç değişir. Geliştirmek için para ve yedek parça lazım.` },
    { room: 'atolye', at: [3, 9], hour: 16, dur: 6, kick: 'Hafta', title: 'Her haftanın 4 mesaisi var', text: 'Her iş bir mesai yer ve saat ilerler. Akşam olur, kampüs kararır. Mesai bitince haftayı bitir. Ekranın üstündeki hedef kartı ne yapacağını söyler; yapman gereken yerlerde sarı ünlem çıkar.' },
    { room: 'sks', at: [3, 3], hour: 11, dur: 5.5, kick: 'SKS', title: 'Para mı lazım?', text: 'SKS\'ye ödenek dilekçesi verebilirsin. Ama aynı bölümde dördüncü dilekçede azar yersin. Ela ile vlog, sponsor ve ocak nöbeti de para getirir.' },
    { room: 'ogrenci', at: [4, 2], hour: 11, dur: 5, kick: 'Öğrenci İşleri', title: 'Belge mi lazım?', text: 'Sevim Hanım ile Nurten Hanım çok meşgul. Dedikodu çok önemli. Sabırlı ol.' },
    { room: 'kampus', at: [10, 8], hour: 22, dur: 5.5, kick: 'Ring', title: 'Yurda dönüş', text: 'Mesai bitince ring durağından otobüse bin, yurda dön; yeni hafta başlar. Son ring 23.00\'te. Gece hurdalığa sızmak da mümkün... bekçiye yakalanmazsan.' },
    { room: 'festival', at: [7, 5], hour: 11, dur: 6.5, kick: 'Hedef', title: 'ODTÜ VTOL ve TEKNOFEST', text: 'Yıl sonunda TEKNOFEST finali var. Derece alamazsak SKS atölyeyi depo yapacak. Rakiplerin hazır. Ya sen?' },
    { room: 'atolye', at: [6, 10], hour: 9, dur: 7, kick: 'Kontroller', title: 'Nasıl oynanır', text: '<b>Bilgisayar:</b> ok tuşları ya da WASD ile yürü, <b>E</b> ile etkileşim, <b>boşluk</b> ile konuşmaları geç.<br><b>Telefon:</b> gideceğin yere dokun, haritayı parmağınla kaydır.', last: true }
  ];
}

export function enter(game, { next } = {}) {
  G = game; W = game.world; k = -1; t = 0; done = false; onEnd = next || (() => G.go('workshop'));
  shots = makeShots(game.state);
  W.showMarkers = false; W.follow = null; W.goals = null;
  layer('cine', h('div', { class: 'cine' },
    h('div', { class: 'bar top' }), h('div', { class: 'bar bot' }),
    h('button', { class: 'skip', onclick: () => finish() }, 'Atla ▸▸'),
    h('div', { class: 'cap', id: 'cineCap' }),
    h('div', { class: 'dots', id: 'cineDots' }, shots.map(() => h('i')))));
  next1();
}
function show(s) {
  if (W.room.id !== s.room) { W.setRoom(s.room); populate(W, null, s.room); }
  W.hour = s.hour; W.manual = false; const [wx] = W.tileToWorld(...s.at);
  const half = W.viewW() / 2, lo = W.B.x0 + half, hi = W.B.x1 - half;
  W.cam.tx = lo > hi ? (W.B.x0 + W.B.x1) / 2 : Math.max(lo, Math.min(hi, wx));
  if (k === 0 || s.room !== shots[k - 1]?.room) W.cam.x = W.cam.tx + (k % 2 ? 60 : -60);
  const cap = document.getElementById('cineCap'); if (!cap) return;
  cap.classList.remove('in'); void cap.offsetWidth;
  cap.innerHTML = `<small>${s.kick}</small><h2>${s.title}</h2><p>${s.text}</p><em>${s.last ? 'Başlamak için dokun ya da boşluğa bas' : 'devam · boşluk'}</em>`;
  cap.classList.add('in');
  document.querySelectorAll('#cineDots i').forEach((d, i) => d.classList.toggle('on', i <= k));
  G.audio.whoosh?.();
}
function next1() {
  if (done) return; k++; t = 0;
  if (k >= shots.length) return finish();
  show(shots[k]);
}
function finish() {
  if (done) return; done = true;
  try { localStorage.setItem(SEEN, '1'); } catch (e) {}
  const f = h('div', { style: 'position:fixed;inset:0;background:#16140f;opacity:0;transition:opacity .4s;z-index:60;pointer-events:none' }); layer('fade', f);
  requestAnimationFrame(() => f.style.opacity = 1);
  setTimeout(() => { removeLayer('cine'); W.hour = 9; onEnd(); setTimeout(() => { f.style.opacity = 0; setTimeout(() => removeLayer('fade'), 450); }, 50); }, 420);
}
export function exit() { removeLayer('cine'); }
export function update(game, dt) {
  W.update(dt); if (done) return;
  t += dt; if (!shots[k]?.last && t > shots[k].dur) next1();
  W.cam.tx += dt * 6; // yavaş kaydırma
}
export function draw(game, ctx) { W.draw(ctx); }
export function resize() { W.resize(); show(shots[k] || shots[0]); }
export function pointer() { shots[k]?.last ? finish() : next1(); }
export function key(game, e) {
  if (e.code === 'Escape') { e.preventDefault(); return finish(); }
  if (['Space', 'Enter', 'ArrowRight', 'KeyE'].includes(e.code)) { e.preventDefault(); shots[k]?.last ? finish() : next1(); }
}
