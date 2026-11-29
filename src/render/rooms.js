// Atölye dışındaki mekânlar: kampüs avlusu ve SKS Daire Başkanlığı
import { ATOLYE, laptop, chair } from './room.js';
import { shade } from './iso.js';

const tex = (P, pts, c) => P.poly(pts, c, true);

// ---------------- KAMPÜS AVLUSU (ATÜ Sarıçam yerleşkesinden esinlenildi) ----------------
const K = { W: 12, D: 10, H: 150 };
const PATH = (i, j) => (i >= 2 && i <= 3) || (j >= 5 && j <= 6) || (i >= 7 && j >= 7 && j <= 8);
function kampusStatic(P) {
  const I = P.I.bind(P), x = P.x, { W, D, H } = K;
  // arka: Mühendislik Fakültesi (açık taş cephe, kiremit rengi bantlar)
  tex(P, [I(0, 0), I(W, 0), I(W, 0, H), I(0, 0, H)], '#ddd2bb');
  for (const z of [56, 104]) P.poly([I(0, 0, z), I(W, 0, z), I(W, 0, z + 6), I(0, 0, z + 6)], '#b5694a', false, false);
  for (const wx of [.5, 4.2, 5.6, 7.0, 8.4, 9.8]) for (const z of [66, 114]) {
    P.poly([I(wx, 0, z), I(wx + 1.0, 0, z), I(wx + 1.0, 0, z + 28), I(wx, 0, z + 28)], '#2c3e50');
    P.poly([I(wx + .05, 0, z + 3), I(wx + .95, 0, z + 3), I(wx + .95, 0, z + 25), I(wx + .05, 0, z + 25)], 'rgba(160,200,225,.55)');
  }
  // çatıda güneş panelleri
  for (let k = 0; k < 10; k++) { const a0 = .4 + k * 1.1; P.poly([I(a0, 0, H), I(a0 + .95, 0, H), I(a0 + .95, -.35, H + 14), I(a0, -.35, H + 14)], '#1f3b5c'); P.poly([I(a0 + .05, 0, H + 1), I(a0 + .9, 0, H + 1), I(a0 + .9, -.3, H + 13), I(a0 + .05, -.3, H + 13)], 'rgba(120,170,220,.35)', false, false); }
  P.onWall(I(4.3, 0, 52), 1, c => { c.fillStyle = '#6b3a28'; c.font = 'bold 8px Arial'; c.fillText('MÜHENDİSLİK FAKÜLTESİ', 0, 0); });
  // atölye kapısı
  P.poly([I(2.15, 0), I(3.35, 0), I(3.35, 0, 96), I(2.15, 0, 96)], '#4a4f55', true);
  P.poly([I(2.25, 0, 3), I(3.25, 0, 3), I(3.25, 0, 90), I(2.25, 0, 90)], '#6f7a82', true);
  P.onWall(I(2.1, 0, 128), 1, c => { c.fillStyle = '#f6f4ef'; c.fillRect(0, 0, 42, 18); c.fillStyle = '#c8231f'; c.font = 'bold 9px Arial'; c.fillText('KAAN', 4, 9); c.fillStyle = '#111'; c.font = 'bold 5.5px Arial'; c.fillText('TEKNOLOJİ ATÖLYESİ', 4, 15); });
  // sol: Rektörlük ve SKS binası
  tex(P, [I(0, 0), I(0, D), I(0, D, H), I(0, 0, H)], '#e6ddc9');
  for (const z of [56, 104]) P.poly([I(0, 0, z), I(0, D, z), I(0, D, z + 6), I(0, 0, z + 6)], '#b5694a', false, false);
  for (const wy of [.7, 2.3, 3.9, 7.2, 8.6]) for (const z of [66, 114]) P.poly([I(0, wy, z), I(0, wy + 1.0, z), I(0, wy + 1.0, z + 28), I(0, wy, z + 28)], '#7f98a8');
  P.poly([I(0, 5.1), I(0, 6.4), I(0, 6.4, 100), I(0, 5.1, 100)], '#2f4f6a', true);
  P.poly([I(0, 5.18), I(0, 6.32), I(0, 6.32, 94), I(0, 5.18, 94)], 'rgba(170,205,225,.6)');
  P.onWall(I(0, 7.0, 134), -1, c => { c.fillStyle = '#1d3d5c'; c.fillRect(0, 0, 60, 16); c.fillStyle = '#fff'; c.font = 'bold 6px Arial'; c.fillText('REKTÖRLÜK · SKS', 6, 10.5); });
  // zemin: çim, taş yollar, otopark çizgileri
  for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) {
    const v = (i * 5 + j * 11) % 4, path = PATH(i, j);
    P.poly([I(i, j), I(i + 1, j), I(i + 1, j + 1), I(i, j + 1)], path ? (v ? '#bdb3a0' : '#b3a994') : (v ? '#6f9147' : '#688a41'), true, path);
  }
  x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.2;
  for (const pa of [7, 9.2]) { const a = I(pa, 7.1), b = I(pa, 8.9); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
  x.fillStyle = 'rgba(0,0,0,.14)'; P.path([I(0, 0), I(W, 0), I(W, .35), I(.35, .35), I(.35, D), I(0, D)]); x.fill();
  x.fillStyle = 'rgba(255,236,190,.12)'; P.path([I(0, 0), I(W, 0), I(W, D), I(0, D)]); x.fill();
}
function tree(P, a, b, s = 1) {
  P.blob(a, b, 26 * s, 11 * s, .25);
  const c = P.I(a, b); P.x.fillStyle = '#5a4430'; P.x.fillRect(c[0] - 3, c[1] - 46 * s, 6, 46 * s);
  for (const [dx, dy, r, col] of [[0, -70, 26, '#4c6f35'], [-14, -58, 18, '#567a3b'], [14, -60, 19, '#466831'], [4, -82, 16, '#5e8442']]) P.ell(c[0] + dx * s, c[1] + dy * s, r * s, r * .85 * s, col);
}
function palm(P, a, b, s = 1) {
  P.blob(a, b, 20 * s, 8 * s, .25);
  const c = P.I(a, b), x = P.x, top = [c[0] + 6 * s, c[1] - 92 * s];
  x.strokeStyle = '#8a6a45'; x.lineWidth = 6 * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(c[0], c[1]); x.quadraticCurveTo(c[0] - 4 * s, c[1] - 50 * s, top[0], top[1]); x.stroke();
  x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 1; for (let k = 1; k < 9; k++) { const y = c[1] - k * 10 * s; x.beginPath(); x.moveTo(c[0] - 3 * s, y); x.lineTo(c[0] + 3 * s, y - 2); x.stroke(); }
  for (let k = 0; k < 8; k++) { const ang = k / 8 * Math.PI * 2, ex = top[0] + Math.cos(ang) * 34 * s, ey = top[1] + Math.sin(ang) * 12 * s + 10 * s;
    x.strokeStyle = k % 2 ? '#3f6b2f' : '#4f7f38'; x.lineWidth = 5 * s; x.beginPath(); x.moveTo(top[0], top[1]); x.quadraticCurveTo((top[0] + ex) / 2, top[1] - 10 * s, ex, ey); x.stroke(); }
}
function car(P, a, b) {
  P.floorShadow(a, b, 2, 1, .35);
  P.box(a, b, 8, 2, 1, 22, '#9b2d24', false);
  P.box(a + .45, b + .08, 30, 1.1, .84, 16, '#a6342a', false);
  P.poly([P.I(a + .5, b + .92, 31), P.I(a + 1.5, b + .92, 31), P.I(a + 1.5, b + .92, 44), P.I(a + .5, b + .92, 44)], 'rgba(160,205,230,.75)');
  for (const [p, q] of [[a + .35, b + 1], [a + 1.55, b + 1]]) { const c = P.I(p, q, 6); P.ell(c[0], c[1], 7, 7, '#1b1b1b'); P.ell(c[0], c[1], 3, 3, '#999'); }
  const pl = P.I(a + 2, b + .5, 16); P.x.fillStyle = '#f1efe8'; P.x.fillRect(pl[0] - 7, pl[1] - 3, 14, 5); P.x.fillStyle = '#111'; P.x.font = 'bold 4px Arial'; P.x.fillText('01 KAAN', pl[0] - 6, pl[1] + 1);
}
const KAMPUS = {
  id: 'kampus', name: 'ATÜ kampüsü', ...K, outdoor: true, drawStatic: kampusStatic, start: [2.5, 1.5],
  props: [
    { id: 'palm1', fp: [4.9, 7.5, .4, .4], h: 130, draw: P => palm(P, 5.1, 7.7, 1.05) },
    { id: 'palm2', fp: [10.3, 4.8, .4, .4], h: 130, draw: P => palm(P, 10.5, 5.0, 1) },
    { id: 'palm3', fp: [4.3, 9.2, .4, .4], h: 130, draw: P => palm(P, 4.5, 9.4, .95) },
    { id: 'agac1', fp: [8.7, 2.7, .6, .6], h: 110, draw: P => tree(P, 9.0, 3.0, 1.05) },
    { id: 'agac2', fp: [.6, 8.2, .6, .6], h: 100, draw: P => tree(P, .9, 8.5, .9) },
    { id: 'bank', fp: [6.2, 3.4, 1.4, .45], h: 30, draw: P => { P.box(6.2, 3.4, 0, .08, .45, 12, '#444'); P.box(7.52, 3.4, 0, .08, .45, 12, '#444'); P.box(6.15, 3.4, 12, 1.5, .45, 3, '#8a5a34', true); P.box(6.15, 3.4, 15, 1.5, .08, 14, '#8a5a34', true); } },
    { id: 'tabela', fp: [.5, 9.25, 3, .55], h: 60, station: { stand: [1, 8], label: 'Üniversite tabelası' },
      draw: P => { P.box(.5, 9.25, 0, 3, .55, 26, '#cfc6b3', true); P.box(.45, 9.2, 26, 3.1, .65, 3, '#b5694a');
        P.onWall(P.I(.6, 9.8, 22), 1, c => { c.fillStyle = '#1d3d5c'; c.font = 'bold 6.2px Arial'; c.fillText('ADANA ALPARSLAN TÜRKEŞ', 2, 0); c.font = 'bold 5.2px Arial'; c.fillText('BİLİM VE TEKNOLOJİ ÜNİVERSİTESİ', 2, 8); c.fillStyle = '#b5694a'; c.fillRect(2, 11, 86, 1.5); }); } },
    { id: 'yon', fp: [4.75, 4.6, .2, .2], h: 90, station: { stand: [5, 4], label: 'Yön tabelası' },
      draw: P => { P.box(4.78, 4.62, 0, .1, .1, 70, '#555');
        [['Havacılık ve Uzay Bil. Fak.', -1, '#1d3d5c'], ['Bilgisayar ve Bilişim Fak.', 1, '#2e7d5b'], ['Mimarlık ve Tasarım Fak.', -1, '#7a3b2e'], ['Kütüphane', 1, '#5f666c']].forEach(([t, dir, col], k) =>
          P.onWall(P.I(4.83, 4.67, 66 - k * 9), dir, c => { c.fillStyle = col; c.beginPath(); c.moveTo(0, -6); c.lineTo(44, -6); c.lineTo(49, -2.5); c.lineTo(44, 1); c.lineTo(0, 1); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 3.6px Arial'; c.fillText(t, 2, -1.4); })); } },
    { id: 'ring', fp: [9.6, 9.05, 1.9, .7], h: 70, station: { stand: [10, 8], label: 'Ring durağı' },
      draw: P => { [[9.65, 9.1], [11.35, 9.1]].forEach(q => P.box(q[0], q[1], 0, .08, .08, 46, '#5f666c')); P.box(9.55, 9.0, 46, 2, .75, 4, '#2e7d5b');
        P.poly([P.I(9.7, 9.7, 4), P.I(11.4, 9.7, 4), P.I(11.4, 9.7, 44), P.I(9.7, 9.7, 44)], 'rgba(170,205,225,.4)'); P.box(9.9, 9.3, 0, 1.3, .3, 12, '#8a5a34');
      } },
    { id: 'araba', fp: [7.3, 7.2, 2, 1], h: 60, station: { stand: [7, 9], label: 'Bahakan\'ın arabası' }, draw: P => car(P, 7.3, 7.2) },
    { id: 'kantin', fp: [5.3, .25, 1.6, 1], h: 100, station: { stand: [6, 2], label: 'Kantin' },
      draw: P => { P.floorShadow(5.3, .25, 1.6, 1); P.box(5.3, .25, 0, 1.6, 1, 52, '#e8e2d2', true); P.box(5.25, .2, 52, 1.7, 1.1, 5, '#c8231f'); P.poly([P.I(5.4, 1.25, 26), P.I(6.8, 1.25, 26), P.I(6.8, 1.25, 46), P.I(5.4, 1.25, 46)], '#3a2a1c');
        P.onWall(P.I(5.5, 1.25, 60), 1, c => { c.fillStyle = '#c8231f'; c.font = 'bold 8px Arial'; c.fillText('KANTİN', 4, 0); }); P.box(5.5, 1.2, 26, .25, .08, 8, '#d9603b'); P.box(6.2, 1.2, 26, .25, .08, 10, '#9b2d1c'); } },
    { id: 'pano', fp: [4.0, .15, .9, .25], h: 80, station: { stand: [4, 1], label: 'İlan panosu' },
      draw: P => { P.box(4.05, .2, 0, .06, .06, 40, '#555'); P.box(4.8, .2, 0, .06, .06, 40, '#555'); P.box(4.0, .15, 40, .9, .12, 34, '#9a6b3f', true);
        P.onWall(P.I(4.03, .28, 72), 1, c => { [['#f3efe6', 2, 3], ['#f3c043', 12, 6], ['#e6a6a0', 4, 16], ['#bfe0c8', 16, 18]].forEach(([col, xx, yy]) => { c.fillStyle = col; c.fillRect(xx, yy, 10, 9); }); }); } },
    { id: 'hurdalik', fp: [11.2, .6, .8, 3], h: 70, station: { stand: [10, 2], label: 'Hurdalık kapısı' },
      draw: P => { for (let k = 0; k <= 6; k++) P.box(11.35, .6 + k * .5, 0, .06, .06, 44, '#6b6f73'); P.x.strokeStyle = 'rgba(80,85,90,.8)'; P.x.lineWidth = .7;
        for (let k = 0; k < 12; k++) { const a = P.I(11.38, .6 + k * .25, 0), b = P.I(11.38, .6 + k * .25 + .5, 44); P.x.beginPath(); P.x.moveTo(a[0], a[1]); P.x.lineTo(b[0], b[1]); P.x.stroke(); }
        P.box(11.5, 1.2, 0, .45, .5, 18, '#7a6a55', true); P.box(11.55, 2.2, 0, .4, .6, 12, '#5d6b74', true);
        P.onWall(P.I(11.38, 2.2, 54), -1, c => { c.fillStyle = '#d9b31c'; c.fillRect(0, 0, 30, 11); c.fillStyle = '#111'; c.font = 'bold 5px Arial'; c.fillText('GİRİLMEZ', 4, 7.5); }); } }
  ],
  doors: {
    atolye: { stand: [2, 0], label: 'Atölyeye gir', to: 'atolye', arrive: 'cikis', poly: T => [T(2.15, 0), T(3.35, 0), T(3.35, 0, 96), T(2.15, 0, 96)] },
    sks: { stand: [0, 5], label: 'SKS binasına gir', to: 'sks', arrive: 'cikis', poly: T => [T(0, 5.1), T(0, 6.4), T(0, 6.4, 100), T(0, 5.1, 100)] }
  },
  markers: [
    { id: 'atolye', icon: '🔧', label: 'Atölye', at: [2.75, 0, 124], door: true },
    { id: 'sks', icon: '🏛️', label: 'SKS', at: [0, 5.75, 124], door: true },
    { id: 'araba', icon: '🚗', label: 'Sanayi', at: [8.3, 7.7, 62] },
    { id: 'kantin', icon: '🥙', label: 'Kantin', at: [6.1, .75, 96] },
    { id: 'pano', icon: '📌', label: 'Pano', at: [4.45, .25, 90] },
    { id: 'hurdalik', icon: '🔩', label: 'Hurdalık', at: [11.4, 2.1, 70] },
    { id: 'ring', icon: '🚌', label: 'Ring', at: [10.5, 9.3, 66] },
    { id: 'tabela', icon: '🎓', label: 'ATÜ', at: [2, 9.5, 40] },
    { id: 'yon', icon: '🧭', label: 'Yön tabelası', at: [4.83, 4.67, 84] }
  ],
  anim: () => {}
};

// ---------------- SKS DAİRE BAŞKANLIĞI ----------------
const Q = { W: 8, D: 7, H: 160 };
function sksStatic(P) {
  const I = P.I.bind(P), x = P.x, { W, D, H } = Q;
  tex(P, [I(0, 0), I(W, 0), I(W, 0, H), I(0, 0, H)], '#c9d3d6');
  tex(P, [I(0, 0), I(0, D), I(0, D, H), I(0, 0, H)], '#b7c2c6');
  P.poly([I(0, 0), I(W, 0), I(W, 0, 55), I(0, 0, 55)], 'rgba(60,90,110,.18)', false, false);
  P.poly([I(0, 0), I(0, D), I(0, D, 55), I(0, 0, 55)], 'rgba(60,90,110,.2)', false, false);
  for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) P.poly([I(i, j), I(i + 1, j), I(i + 1, j + 1), I(i, j + 1)], (i + j) % 2 ? '#cfc8b8' : '#bdb5a4', true);
  x.fillStyle = 'rgba(0,0,0,.12)'; P.path([I(0, 0), I(W, 0), I(W, .3), I(.3, .3), I(.3, D), I(0, D)]); x.fill();
  // tabelalar
  P.onWall(I(2.4, 0, 140), 1, c => { c.fillStyle = '#1d3d5c'; c.fillRect(0, 0, 92, 18); c.fillStyle = '#fff'; c.font = 'bold 7px Arial'; c.fillText('SAĞLIK, KÜLTÜR VE SPOR', 6, 8); c.fillText('DAİRE BAŞKANLIĞI', 14, 15); });
  P.onWall(I(1.5, 0, 108), 1, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 30, 20); c.fillStyle = '#c8231f'; c.font = 'bold 6px Arial'; c.fillText('ÖDENEK', 3, 8); c.fillText('YOKTUR', 3, 16); c.fillStyle = 'rgba(224,178,28,.8)'; c.fillRect(-3, -2, 10, 4); c.fillRect(24, -2, 10, 4); });
  P.onWall(I(5.6, 0, 112), 1, c => { c.fillStyle = '#f6f4ef'; c.fillRect(0, 0, 34, 14); c.fillStyle = '#333'; c.font = 'bold 5.5px Arial'; c.fillText('SESSİZ OLUNUZ', 2, 9); });
  P.onWall(I(6.6, 0, 145), 1, c => { c.fillStyle = '#f3efe6'; c.beginPath(); c.arc(8, 8, 8, 0, 7); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.moveTo(8, 8); c.lineTo(8, 3); c.moveTo(8, 8); c.lineTo(12, 9); c.stroke(); });
  // pencere
  P.poly([I(0, 1.2, 130), I(0, 3.0, 130), I(0, 3.0, 72), I(0, 1.2, 72)], '#b9d6e8');
  // kapı
  P.poly([I(0, 5.4), I(0, 6.6), I(0, 6.6, 100), I(0, 5.4, 100)], '#6f5137', true);
  P.onWall(I(0, 6.55, 122), -1, c => { c.fillStyle = '#1d6b3a'; c.fillRect(0, 0, 30, 12); c.fillStyle = '#fff'; c.font = 'bold 6px Arial'; c.fillText('ÇIKIŞ ➜', 4, 8.5); });
}
const SKS = {
  id: 'sks', name: 'SKS Daire Başkanlığı', ...Q, drawStatic: sksStatic, start: [1.5, 5.8],
  props: [
    { id: 'dolap', fp: [.15, .15, 1.1, .6], h: 110, draw: P => { P.box(.15, .15, 0, 1.1, .6, 92, '#8d969c', true); for (let k = 0; k < 4; k++) P.box(.2, .74, 8 + k * 21, 1, .02, 2, '#5f666c'); } },
    { id: 'memur', fp: [1.6, 1.15, 3, .8], h: 80, station: { stand: [3, 2], label: 'Memur bankosu' },
      draw: P => { P.floorShadow(1.6, 1.15, 3, .8); P.box(1.6, 1.15, 0, 3, .8, 42, '#7a8f9a', true); P.box(1.55, 1.1, 42, 3.1, .9, 4, '#d8d2c2', true);
        for (let k = 0; k < 4; k++) P.box(1.8 + k * .08, 1.3, 46 + k * 2, .5, .4, 2, '#f6f4ef'); P.box(2.9, 1.4, 46, .14, .14, 10, '#222'); P.box(2.85, 1.35, 56, .24, .24, 3, '#c8231f');
        P.box(3.6, 1.3, 46, .6, .45, 3, '#2a5d8f'); laptop(P, 3.7, 1.2, 46, '#9fb8e8'); } },
    { id: 'baskanmasa', fp: [5.2, 1.0, 2, .85], h: 80, station: { stand: [6, 2], label: 'SKS Daire Başkanı' },
      draw: P => { P.floorShadow(5.2, 1.0, 2, .85); P.desk(5.2, 1.0, 2, .85, 48, '#5a3d27'); P.box(5.5, 1.6, 48, .6, .12, 8, '#d4a017'); P.box(6.5, 1.15, 48, .5, .4, 4, '#f6f4ef'); P.box(5.3, 1.1, 48, .14, .14, 14, '#2e7d5b'); } },
    { id: 'saksi', fp: [7.3, .2, .5, .5], h: 90, draw: P => { P.box(7.35, .25, 0, .4, .4, 20, '#9a5a34'); const c = P.I(7.55, .45, 20); for (const [dx, dy, r] of [[0, -18, 12], [-8, -10, 9], [8, -12, 9]]) P.ell(c[0] + dx, c[1] + dy, r, r * .8, '#4c6f35'); } },
    { id: 'sandalye', fp: [2.2, 5.6, 3.2, .5], h: 50, draw: P => { for (let k = 0; k < 5; k++) chair(P, 2.25 + k * .62, 5.6, '#3d5a7a'); } },
    { id: 'sira', fp: [7.2, 4.4, .45, .45], h: 80, station: { stand: [6, 4], label: 'Sıra numaratörü' },
      draw: P => { P.box(7.25, 4.45, 0, .35, .35, 50, '#c8231f'); P.box(7.25, 4.45, 50, .35, .35, 14, '#e8e2d2'); const c = P.I(7.42, 4.8, 58); P.x.fillStyle = '#111'; P.x.font = 'bold 6px Arial'; P.x.fillText('147', c[0] - 6, c[1]); } }
  ],
  doors: { cikis: { stand: [0, 5], label: 'Kampüse çık', to: 'kampus', arrive: 'sks', poly: T => [T(0, 5.4), T(0, 6.6), T(0, 6.6, 100), T(0, 5.4, 100)] } },
  markers: [
    { id: 'memur', icon: '📜', label: 'Dilekçe', at: [3.1, 1.55, 78] },
    { id: 'baskanmasa', icon: '🏛️', label: 'Başkan', at: [6.2, 1.4, 86] },
    { id: 'sira', icon: '🎫', label: 'Sıra al', at: [7.42, 4.62, 82] },
    { id: 'cikis', icon: '🚪', label: 'Kampüs', at: [0, 6, 126], door: true }
  ],
  anim: (P, id, t) => { if (id === 'memur') { const p = P.I(3.9, 1.2, 60); P.x.fillStyle = 'rgba(255,255,255,.25)'; P.x.fillRect(p[0] + 2, p[1] + ((t * 6) | 0) % 8, 9, 1); } }
};

export const ROOMS = { atolye: ATOLYE, kampus: KAMPUS, sks: SKS };
