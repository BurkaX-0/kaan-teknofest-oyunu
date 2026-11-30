// KAAN atölyesi: yerleşim, statik katman, mobilyalar ve istasyonlar.
import { Painter, bakeSprite, shade } from './iso.js';
import { drawDroneModel } from './drone.js';
import { TEAMS } from '../data/characters.js';

export const ROOM = { W: 12, D: 13, H: 170 };
export const PAL = {
  floorA: '#a39d93', floorB: '#9b958b', back: '#ddd6c7', left: '#c8c0af', ply: '#c99c66',
  metal: '#5f666c', red: '#c8231f', sky: '#b9d6e8', card: '#b98c58', dark: '#2c2f33'
};

// --- Duvar ve zemin (bir kez çizilir) ---
export function drawStatic(P, assets) {
  const I = P.I.bind(P), x = P.x, { W, D, H } = ROOM;
  P.poly([I(0, 0), I(W, 0), I(W, 0, H), I(0, 0, H)], PAL.back, true);
  P.poly([I(0, 0), I(0, D), I(0, D, H), I(0, 0, H)], PAL.left, true);
  // süpürgelik
  P.poly([I(0, 0), I(W, 0), I(W, 0, 8), I(0, 0, 8)], '#8c857a');
  P.poly([I(0, 0), I(0, D), I(0, D, 8), I(0, 0, 8)], '#7f786d');
  for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) {
    const v = (i * 7 + j * 13) % 5;
    P.poly([I(i, j), I(i + 1, j), I(i + 1, j + 1), I(i, j + 1)], v === 0 ? PAL.floorB : shade(PAL.floorA, .97 + v * .012), true);
  }
  // duvar dibi gölgesi
  x.fillStyle = 'rgba(0,0,0,.13)';
  P.path([I(0, 0), I(W, 0), I(W, .3), I(.3, .3), I(.3, D), I(0, D)]); x.fill();
  // yağ lekesi + bant
  x.fillStyle = 'rgba(30,25,20,.18)'; const o = I(2.2, 2.4); x.beginPath(); x.ellipse(o[0], o[1], 16, 6, .2, 0, 7); x.fill();
  for (let k = 0; k < 6; k++) {
    P.poly([I(9.9 + k * .2, 1.05), I(10.0 + k * .2, 1.05), I(10.0 + k * .2, 1.2), I(9.9 + k * .2, 1.2)], k % 2 ? '#222' : '#e0b21c', false, false);
  }
  // dinlenme köşesi halısı
  P.poly([I(5, 11.2), I(8.4, 11.2), I(8.4, 12.9), I(5, 12.9)], '#7a3b2e', true);
  P.poly([I(5.15, 11.35), I(8.25, 11.35), I(8.25, 12.75), I(5.15, 12.75)], 'rgba(224,178,28,.18)', false, false);
  // pencere (sol duvar)
  P.poly([I(0, 1.3, 140), I(0, 3.0, 140), I(0, 3.0, 72), I(0, 1.3, 72)], PAL.sky);
  P.poly([I(0, 1.3, 140), I(0, 3.0, 140), I(0, 3.0, 118), I(0, 1.3, 118)], 'rgba(255,255,255,.18)', false, false);
  let a = I(0, 2.15, 140), b = I(0, 2.15, 72); P.seg(a[0], a[1], b[0], b[1], 2.4, '#f2f2ee');
  a = I(0, 1.3, 106); b = I(0, 3.0, 106); P.seg(a[0], a[1], b[0], b[1], 2.4, '#f2f2ee');
  P.poly([I(0, 1.3, 72), I(0, 3.0, 72), I(.12, 3.0, 70), I(.12, 1.3, 70)], '#e9e6de');
  // güneş huzmesi
  x.fillStyle = 'rgba(255,232,180,.22)';
  P.path([I(0, 1.3), I(0, 3.0), I(3.0, 4.3), I(3.0, 2.6)]); x.fill();
  // pegboard (montaj üstü)
  P.onWall(I(.25, 0, 148), 1, c => {
    c.fillStyle = '#c8a676'; c.fillRect(0, 0, 52, 64); c.fillStyle = 'rgba(0,0,0,.25)';
    for (let i = 4; i < 52; i += 6) for (let j = 4; j < 64; j += 6) c.fillRect(i, j, 1.2, 1.2);
    c.fillStyle = '#1d1d1d'; c.beginPath(); c.ellipse(16, 18, 14, 2.4, .35, 0, 7); c.fill();
    c.beginPath(); c.ellipse(34, 42, 14, 2.4, -.4, 0, 7); c.fill();
    c.strokeStyle = '#8a9096'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(42, 6); c.lineTo(46, 28); c.stroke();
    c.strokeStyle = '#c0392b'; c.beginPath(); c.moveTo(8, 38); c.lineTo(14, 58); c.moveTo(14, 38); c.lineTo(8, 58); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(52, 2, 3, 64);
  });
  // kulüp logosu (gerçek logo görseli)
  P.onWall(I(2.2, 0, 160), 1, c => {
    c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(4, 4, 104, 66);
    c.fillStyle = '#f6f4ef'; c.fillRect(0, 0, 104, 66);
    if (assets.logo) c.drawImage(assets.logo, 6, 4, 92, 58);
  });
  // raf (başkan masası üstü)
  P.box(5.35, 0, 100, 1.5, .35, 4, '#b88a58');
  P.box(5.45, .03, 104, .45, .28, 18, PAL.card, true); P.box(6.0, .05, 104, .3, .22, 9, '#e07a2e'); P.box(6.4, .05, 104, .3, .22, 9, '#3d7fc1');
  P.box(5.35, 0, 134, 1.5, .35, 4, '#b88a58');
  P.box(5.5, .05, 138, .25, .25, 16, '#2e8b57'); P.box(5.85, .05, 138, .25, .25, 16, '#e8e8e8'); P.box(6.2, .05, 138, .25, .25, 16, PAL.red);
  // kupa
  P.box(6.55, .08, 138, .16, .16, 14, '#d4a017');
  // "Departures" yarışma panosu (kapıdaki gerçek panodan)
  P.onWall(I(7.35, 0, 156), 1, c => {
    c.fillStyle = '#102a4a'; c.fillRect(0, 0, 72, 46); c.fillStyle = '#e0b21c'; c.fillRect(3, 3, 30, 6); c.fillStyle = '#102a4a'; c.font = 'bold 4.5px Arial'; c.fillText('✈ DEPARTURES', 4, 7.6);
    const rows = [['ODTÜ VTOL', 'ANKARA', 'FİNALİST'], ['TEKNOFEST', 'BURSA', 'FİNALİST'], ['TEKNOFEST', 'K.MARAŞ', 'PERFORMANS'], ['ODTÜ VTOL', 'ESKİŞEHİR', '2.LİK'], ['TEKNOFEST', 'ADANA', 'BOARDING']];
    c.font = '3.6px monospace'; rows.forEach((r, i) => { c.fillStyle = '#cfe3ee'; c.fillText(r[0], 4, 15 + i * 6.4); c.fillText(r[1], 28, 15 + i * 6.4); c.fillStyle = i === 4 ? '#7bff8a' : '#e0b21c'; c.fillText(r[2], 48, 15 + i * 6.4); });
  });
  // uçuş alanı kapısı (arka duvar)
  P.poly([I(10.2, 0), I(11.25, 0), I(11.25, 0, 104), I(10.2, 0, 104)], '#6f7a82', true);
  P.poly([I(10.28, 0, 4), I(11.17, 0, 4), I(11.17, 0, 98), I(10.28, 0, 98)], '#8a959d', true);
  P.poly([I(10.35, 0, 62), I(11.1, 0, 62), I(11.1, 0, 88), I(10.35, 0, 88)], '#cfe3ee');
  P.onWall(I(10.3, 0, 124), 1, c => { c.fillStyle = '#1d6b3a'; c.fillRect(0, 0, 30, 12); c.fillStyle = '#fff'; c.font = 'bold 6px Arial'; c.fillText('UÇUŞ ALANI', 2, 8.5); });
  // beyaz tahta (sol duvar, Burka köşesi)
  P.onWall(I(0, 5.55, 140), -1, c => {
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(3, 3, 72, 54);
    c.fillStyle = '#f8f8f4'; c.fillRect(0, 0, 72, 54); c.strokeStyle = '#9aa0a6'; c.lineWidth = 2; c.strokeRect(0, 0, 72, 54);
    c.strokeStyle = '#1f4fa0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(8, 26); c.bezierCurveTo(16, 12, 44, 12, 62, 24); c.bezierCurveTo(44, 26, 20, 30, 8, 26);
    c.moveTo(34, 18); c.lineTo(34, 6); c.moveTo(31, 9); c.lineTo(34, 6); c.lineTo(37, 9); c.stroke();
    c.font = 'italic 9px "Segoe Print","Comic Sans MS",cursive'; c.fillStyle = '#1f4fa0'; c.fillText('CL/CD?', 38, 45);
    c.fillStyle = PAL.red; c.fillText('SKS!!', 6, 46);
  });
  // haftalık plan panosu (sol duvar)
  P.onWall(I(0, 7.7, 132), -1, c => { c.fillStyle = '#2b2f33'; c.fillRect(0, 0, 48, 36); c.fillStyle = '#f3efe6'; c.font = 'bold 5px Arial'; c.fillText('HAFTALIK PLAN', 4, 7);
    [['#e0b21c', 'KORAL'], ['#3f9a5c', 'BARLAS'], ['#4a7fc1', 'BARKAN']].forEach(([col, t], i) => { c.fillStyle = col; c.fillRect(4, 11 + i * 8, 8, 5); c.fillStyle = '#ddd'; c.fillText(t, 15, 15.5 + i * 8); }); });
  // çıkış kapısı (sol duvar)
  P.poly([I(0, 11.2), I(0, 12.45), I(0, 12.45, 104), I(0, 11.2, 104)], '#7a5236', true);
  P.poly([I(0, 11.28), I(0, 12.37), I(0, 12.37, 98), I(0, 11.28, 98)], '#8d6141', true);
  a = I(0, 11.45, 50); P.ell(a[0], a[1], 2.2, 2.2, '#d8c27a');
  P.onWall(I(0, 12.35, 124), -1, c => { c.fillStyle = '#1d6b3a'; c.fillRect(0, 0, 30, 12); c.fillStyle = '#fff'; c.font = 'bold 6px Arial'; c.fillText('ÇIKIŞ ➜', 4, 8.5); });
  // kablolar
  x.lineCap = 'round';
  x.strokeStyle = '#1c1c1c'; x.lineWidth = 1.8; a = I(.8, .9); b = I(1.6, 2.6); let c3 = I(0, 2.9);
  x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(b[0], b[1], c3[0], c3[1]); x.stroke();
  x.strokeStyle = '#e0782a'; a = I(11.2, 4.4); b = I(10.4, 8.6); c3 = I(9.6, 10.6);
  x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(b[0], b[1], c3[0], c3[1]); x.stroke();
}

// --- Mobilyalar ---
export function drone(P, a, b, z, col = '#30343a') {
  const e = [[-.42, -.42], [.42, -.42], [.42, .42], [-.42, .42]].map(q => P.I(a + q[0], b + q[1], z + 4));
  P.seg(e[0][0], e[0][1], e[2][0], e[2][1], 3.2, '#2a2d31'); P.seg(e[1][0], e[1][1], e[3][0], e[3][1], 3.2, '#2a2d31');
  e.forEach(q => { P.ell(q[0], q[1] - 3, 3, 2, '#555'); P.x.fillStyle = 'rgba(25,25,25,.3)'; P.x.beginPath(); P.x.ellipse(q[0], q[1] - 5, 12, 6, 0, 0, 7); P.x.fill(); });
  P.box(a - .14, b - .14, z, .28, .28, 7, col); P.box(a - .08, b + .15, z + 7, .16, .1, 4, '#e07a2e');
}
export function laptop(P, a, b, z, glow = '#4aa3b8') {
  P.box(a, b, z, .5, .35, 2, '#8d939a');
  P.poly([P.I(a, b, z + 2), P.I(a + .5, b, z + 2), P.I(a + .5, b, z + 22), P.I(a, b, z + 22)], '#22272d');
  P.poly([P.I(a + .04, b, z + 5), P.I(a + .46, b, z + 5), P.I(a + .46, b, z + 19), P.I(a + .04, b, z + 19)], glow);
}
export function chair(P, a, b, col = '#2f3e4e') {
  [[a + .02, b + .02], [a + .38, b + .02], [a + .02, b + .38], [a + .38, b + .38]].forEach(q => P.box(q[0], q[1], 0, .06, .06, 20, PAL.metal));
  P.box(a, b, 20, .46, .46, 4, col);
}

export const PROPS = [
  { id: 'montaj', fp: [.15, .15, 1.8, .8], h: 120, station: { stand: [1, 1], label: 'Montaj tezgâhı' },
    draw: P => { P.floorShadow(.15, .15, 1.8, .8); P.desk(.15, .15, 1.8, .8, 46, PAL.ply); P.box(1.45, .3, 46, .35, .3, 9, '#3a3d40'); P.box(1.52, .35, 55, .08, .08, 3, PAL.red); P.box(1.75, .6, 46, .12, .1, 8, '#9b2d1c'); } },
  { id: 'yazilim', fp: [2.15, .15, 1.7, .75], h: 70, station: { stand: [3, 1], label: 'Yazılım masası' },
    draw: P => { P.floorShadow(2.15, .15, 1.7, .75); P.desk(2.15, .15, 1.7, .75, 46, PAL.ply); laptop(P, 2.35, .25, 46); laptop(P, 3.1, .25, 46, '#7bd389'); P.box(2.95, .65, 46, .1, .1, 8, '#9b2d1c'); } },
  { id: 'yazici', fp: [4.1, .15, .85, .8], h: 120, station: { stand: [4, 1], label: '3D yazıcı' },
    draw: P => { P.floorShadow(4.1, .15, .85, .8); P.desk(4.1, .15, .85, .8, 46, PAL.ply); P.box(4.15, .2, 46, .75, .7, 58, '#34373c');
      P.box(4.35, .45, 52, .3, .3, 10, '#e07a2e'); P.poly([P.I(4.2, .9, 52), P.I(4.85, .9, 52), P.I(4.85, .9, 100), P.I(4.2, .9, 100)], 'rgba(170,205,225,.35)'); } },
  { id: 'baskan', fp: [5.2, .15, 1.75, .8], h: 80, station: { stand: [6, 1], label: 'Başkan masası' },
    draw: P => { P.floorShadow(5.2, .15, 1.75, .8); P.desk(5.2, .15, 1.75, .8, 48, '#8a5a34');
      for (let i = 0; i < 3; i++) P.box(5.4 + i * .05, .35, 48 + i * 2, .42, .3, 2, '#f1efe8'); laptop(P, 6.15, .3, 48, '#9fb8e8'); P.box(5.95, .6, 48, .1, .1, 8, '#9b2d1c'); } },
  { id: 'aero', fp: [.12, 3.1, .85, 1.8], h: 70, station: { stand: [1, 4], label: 'Burka\'nın aerodinamik köşesi' },
    draw: P => { P.floorShadow(.12, 3.1, .85, 1.8); P.desk(.12, 3.1, .85, 1.8, 46, '#b7895a');
      P.box(.3, 3.4, 46, .2, .5, 3, '#222'); P.poly([P.I(.4, 3.3, 52), P.I(.4, 4.1, 52), P.I(.4, 4.1, 80), P.I(.4, 3.3, 80)], '#1a1f25');
      P.poly([P.I(.4, 3.36, 55), P.I(.4, 4.04, 55), P.I(.4, 4.04, 77), P.I(.4, 3.36, 77)], '#2f6f8f');
      P.box(.35, 4.4, 46, .4, .3, 6, '#d8d2c2'); P.box(.6, 4.6, 46, .12, .1, 8, '#9b2d1c'); } },
  { id: 'ada', fp: [3.15, 3.15, 2.7, 1.7], h: 70, station: { stand: [4, 5], label: 'Parça masası' },
    draw: P => { P.floorShadow(3.15, 3.15, 2.7, 1.7, .25); P.desk(3.15, 3.15, 2.7, 1.7, 44, '#c69a62');
      drone(P, 3.9, 3.9, 44, '#5a2d2d'); P.box(4.7, 3.4, 44, .5, .4, 14, PAL.card, true); P.box(5.3, 4.2, 44, .3, .2, 8, '#e07a2e');
      P.box(4.6, 4.3, 44, .35, .25, 3, '#2a5d8f'); P.box(3.4, 4.45, 44, .1, .1, 8, '#9b2d1c'); P.box(3.55, 4.5, 44, .1, .1, 8, '#9b2d1c'); } },
  { id: 'ela', fp: [11.1, 2.1, .8, .8], h: 110, station: { stand: [10, 2], label: 'Medya köşesi (Ela)' },
    draw: P => { const c = P.I(11.5, 2.5, 0); P.blob(11.5, 2.5, 14, 6, .22); P.seg(c[0], c[1], c[0], c[1] - 70, 2, '#333'); P.seg(c[0], c[1], c[0] - 10, c[1] + 4, 2, '#333'); P.seg(c[0], c[1], c[0] + 10, c[1] + 4, 2, '#333');
      P.x.strokeStyle = '#f6f2e6'; P.x.lineWidth = 4; P.x.beginPath(); P.x.ellipse(c[0], c[1] - 84, 14, 14, 0, 0, 7); P.x.stroke(); P.x.strokeStyle = '#999'; P.x.lineWidth = 1; P.x.stroke(); } },
  { id: 'cay', fp: [11.05, 4.05, .85, 1.8], h: 70, station: { stand: [10, 4], label: 'Çay ocağı' },
    draw: P => { P.floorShadow(11.05, 4.05, .85, 1.8); P.desk(11.05, 4.05, .85, 1.8, 34, '#7a5236'); P.box(11.25, 4.25, 34, .34, .34, 14, '#b8bdc2'); P.box(11.3, 4.3, 48, .24, .24, 10, '#b8bdc2');
      [[11.2, 4.9], [11.5, 5.0], [11.25, 5.3], [11.55, 5.45]].forEach(q => P.box(q[0], q[1], 34, .09, .09, 8, '#9b2d1c')); P.box(11.2, 5.55, 34, .4, .2, 6, '#e8e1cc'); } },
  { id: 'karton', fp: [11.1, 7.15, .85, 2.7], h: 70, station: null,
    draw: P => { P.box(11.12, 7.2, 0, .78, .7, 28, PAL.card, true); P.box(11.2, 7.3, 28, .55, .5, 20, '#a97d4b', true); P.box(11.15, 8.05, 0, .7, .7, 22, '#b48552', true); P.box(11.2, 8.95, 0, .6, .8, 34, '#b98c58', true); } },
  { id: 'kompozit', fp: [.15, 6.15, .9, 1.4], h: 70, station: { stand: [1, 6], label: 'Kompozit masası' },
    draw: P => { P.floorShadow(.15, 6.15, .9, 1.4); P.desk(.15, 6.15, .9, 1.4, 42, '#8d939a'); P.box(.25, 6.3, 42, .7, 1.1, 2, '#1d1f22');
      P.x.strokeStyle = 'rgba(255,255,255,.15)'; P.x.lineWidth = .7; for (let k = 0; k < 8; k++) { const a = P.I(.25, 6.3 + k * .14, 44), b = P.I(.95, 6.3 + k * .14, 44); P.x.beginPath(); P.x.moveTo(a[0], a[1]); P.x.lineTo(b[0], b[1]); P.x.stroke(); }
      P.box(.35, 7.2, 42, .25, .25, 18, '#3f6f8f'); } },
  { id: 'kanepe', fp: [5.4, 12.0, 2.6, .85], h: 60, station: { stand: [6, 11], label: 'Dinlenme köşesi' },
    draw: P => { P.floorShadow(5.4, 11.9, 2.6, .9, .25); P.box(5.4, 11.9, 0, 2.6, .9, 16, '#5a3d6b', true); P.box(5.4, 12.5, 16, 2.6, .3, 22, '#4c3359', true);
      P.box(5.4, 11.9, 16, .25, .6, 10, '#4c3359'); P.box(7.75, 11.9, 16, .25, .6, 10, '#4c3359'); P.box(6.2, 12.0, 16, .5, .35, 7, '#e0b21c'); } },
  { id: 'kupa', fp: [7.4, .15, 2, .55], h: 110, station: { stand: [8, 1], label: 'Kupa dolabı' },
    draw: P => { P.floorShadow(7.4, .15, 2, .55); P.box(7.4, .15, 0, 2, .55, 70, '#6b4a2f', true); P.poly([P.I(7.48, .7, 6), P.I(9.32, .7, 6), P.I(9.32, .7, 66), P.I(7.48, .7, 66)], 'rgba(190,220,235,.35)');
      for (const z of [26, 46]) P.box(7.45, .2, z, 1.9, .5, 2, '#8a6a45'); } },
  { id: 'toplanti', fp: [4.2, 6.85, 3.6, 2.15], h: 60, station: { stand: [6, 9], label: 'Toplantı masası' },
    draw: P => { P.floorShadow(4.2, 7.3, 3.6, 1.2, .25);
      for (let k = 0; k < 4; k++) { chair(P, 4.45 + k * .85, 6.85, '#2f3e4e'); }
      P.desk(4.2, 7.3, 3.6, 1.2, 44, '#c2925c');
      P.box(4.6, 7.6, 44, .5, .35, 2, '#f1efe8'); P.box(5.6, 7.9, 44, .1, .1, 8, '#9b2d1c'); P.box(6.3, 7.5, 44, .1, .1, 8, '#9b2d1c'); P.box(7.0, 7.8, 44, .4, .3, 3, '#2a5d8f');
      for (let k = 0; k < 4; k++) chair(P, 4.45 + k * .85, 8.55, '#2f3e4e'); } }
];

export const MARKERS = [
  { id: 'montaj', icon: '🔧', label: 'Gövde', at: [.5, .3, 112] },
  { id: 'yazilim', icon: '💻', label: 'Otopilot', at: [3, .5, 82] },
  { id: 'yazici', icon: '🖨️', label: 'Parça bas', at: [4.5, .55, 120] },
  { id: 'baskan', icon: '📋', label: 'Başkan', at: [6.1, .55, 84] },
  { id: 'aero', icon: '🌀', label: 'Aerodinamik', at: [.55, 4, 96] },
  { id: 'ada', icon: '🔋', label: 'Batarya', at: [4.5, 4, 74] },
  { id: 'ela', icon: '📷', label: 'Vlog', at: [11.5, 2.5, 120] },
  { id: 'cay', icon: '☕', label: 'Çay ocağı', at: [11.45, 4.9, 74] },
  { id: 'kupa', icon: '🏆', label: 'Kupa dolabı', at: [8.4, .4, 110] },
  { id: 'toplanti', icon: '🗣️', label: 'Toplantı', at: [6, 7.9, 70] },
  { id: 'kompozit', icon: '🧵', label: 'Kompozit', at: [.6, 6.85, 76] },
  { id: 'kanepe', icon: '🛋️', label: 'Dinlen', at: [6.7, 12.3, 60] },
  { id: 'ucus', icon: '🛫', label: 'Uçuş alanı', at: [10.7, 0, 132], door: true },
  { id: 'cikis', icon: '🚪', label: 'Kampüse çık', at: [0, 11.8, 132], door: true }
];

export const DOORS = {
  ucus: { stand: [10, 0], label: 'Uçuş alanı', poly: T => [T(10.2, 0), T(11.25, 0), T(11.25, 0, 104), T(10.2, 0, 104)] },
  cikis: { stand: [0, 11], label: 'Kampüse çık', to: 'kampus', arrive: 'atolye', poly: T => [T(0, 11.2), T(0, 12.45), T(0, 12.45, 104), T(0, 11.2, 104)] }
};

// Yürünemez karolar
export function blockedGrid(room) {
  const g = Array.from({ length: room.W }, () => Array(room.D).fill(false));
  for (const p of room.props) {
    const [a, b, w, d] = p.fp;
    if (p.walk) continue;
    for (let i = Math.floor(a); i < Math.ceil(a + w - .05); i++) for (let j = Math.floor(b); j < Math.ceil(b + d - .05); j++) if (g[i] && j >= 0 && j < room.D) g[i][j] = true;
  }
  for (const [i, j] of room.extraBlocked || []) g[i][j] = true;
  return g;
}

export function bakeRoom(room, zoom, dpr, assets) {
  const sprites = room.props.map((p, k) => ({ ...p, sprite: bakeSprite({ footprint: p.fp, height: p.h, zoom, dpr, draw: p.draw, seed: 11 + k }) }));
  const st = bakeSprite({ footprint: [0, 0, room.W, room.D], height: room.H, zoom, dpr, draw: P => room.drawStatic(P, assets), seed: 5, pad: 10 });
  return { props: sprites, stat: st };
}

function animAtolye(P, id, t, world) {
  const x = P.x;
  if (id === 'montaj') {
    const st = world?.g?.state, c = P.I(.95, .55, 46);
    x.save(); x.translate(c[0], c[1]); x.scale(.55, .55);
    drawDroneModel(new Painter(x, 0, 0), 0, 0, 20, st?.drone || { frame: 1, soft: 1, aero: 1, battery: 1 }, TEAMS[st?.team]?.color || '#2f5f9e', t);
    x.restore();
  }
  if (id === 'yazici') { const p = P.I(4.85, .9, 96); x.fillStyle = Math.sin(t * 5) > 0 ? '#7bff8a' : '#2a5'; x.fillRect(p[0] - 3, p[1], 3, 2); const n = P.I(4.5 + Math.sin(t * 2.3) * .2, .55, 66); x.fillStyle = '#ddd'; x.fillRect(n[0] - 3, n[1], 6, 3); }
  if (id === 'kupa') {
    const res = (world?.g?.state?.results || []).filter(r => r.rank && r.rank <= 3).slice(-8);
    res.forEach((r, i) => { const a = 7.65 + (i % 4) * .45, z = i < 4 ? 28 : 48, c = P.I(a, .42, z), col = r.rank === 1 ? '#e0b21c' : r.rank === 2 ? '#c9ccd1' : '#c07a3a';
      x.fillStyle = col; x.beginPath(); x.moveTo(c[0] - 4, c[1] - 12); x.lineTo(c[0] + 4, c[1] - 12); x.lineTo(c[0] + 2, c[1] - 6); x.lineTo(c[0] - 2, c[1] - 6); x.fill(); x.fillRect(c[0] - 1, c[1] - 6, 2, 4); x.fillRect(c[0] - 3, c[1] - 2, 6, 2); });
  }
  if (id === 'cay') { x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.5; for (let k = 0; k < 2; k++) { const p = P.I(11.42, 4.42, 58), o = ((t * 18 + k * 12) % 24); x.beginPath(); x.moveTo(p[0] + k * 3, p[1] - o); x.quadraticCurveTo(p[0] + 4 + k * 3, p[1] - o - 5, p[0] + k * 3, p[1] - o - 10); x.stroke(); } }
  if (id === 'yazilim') { const p = P.I(2.4, .25, 62); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(p[0] + 2, p[1] + 2 + ((t * 8) | 0) % 8, 10, 1); }
}

export const ATOLYE = { id: 'atolye', name: 'KAAN Atölyesi', W: ROOM.W, D: ROOM.D, H: ROOM.H, drawStatic, props: PROPS, doors: DOORS, markers: MARKERS, anim: animAtolye, start: [6.5, 10.5] };

export { Painter };
