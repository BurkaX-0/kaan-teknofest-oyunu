// Atölye dışındaki mekânlar: kampüs avlusu ve SKS Daire Başkanlığı
import { ATOLYE, laptop, chair } from './room.js';
import { shade } from './iso.js';

const tex = (P, pts, c) => P.poly(pts, c, true);

// ---------------- KAMPÜS (ATÜ Sarıçam, KAAN atölyesinin önü — Google Haritalar görsellerinden) ----------------
const K = { W: 14, D: 13, H: 150 };
export const ROAD = { y0: 9.2, y1: 11.2, cross: 6 };
const isRoad = (i, j) => j >= 9 && j <= 10;
const isSidewalk = (i, j) => j === 8 || j === 11;
const isPark = (i, j) => i >= 5 && i <= 12 && j >= 2 && j <= 5;
const isPath = (i, j) => (i >= 2 && i <= 4 && j <= 7) || (j >= 6 && j <= 7 && i <= 6) || i === ROAD.cross;
function streetLamp(P, a, b) {
  P.floorShadow(a - .1, b - .1, .2, .2); P.box(a - .04, b - .04, 0, .08, .08, 80, '#3e4246', true);
  P.box(a - .04, b - .04, 80, .5, .08, 3, '#3e4246'); P.box(a + .3, b - .07, 76, .2, .14, 5, '#e9e4d2');
}
function kampusStatic(P) {
  const I = P.I.bind(P), x = P.x, { W, D, H } = K;
  // arka: atölyenin bulunduğu beyaz bina
  tex(P, [I(0, 0), I(W, 0), I(W, 0, H), I(0, 0, H)], '#eceae4');
  P.poly([I(0, 0, H - 6), I(W, 0, H - 6), I(W, 0, H), I(0, 0, H)], '#d9d6ce', false, false);
  // üst kat cam bandı
  for (let k = 0; k < 6; k++) { const a0 = 4.6 + k * 1.55; P.poly([I(a0, 0, 82), I(a0 + 1.4, 0, 82), I(a0 + 1.4, 0, 128), I(a0, 0, 128)], '#1f2a33'); P.poly([I(a0 + .05, 0, 86), I(a0 + 1.35, 0, 86), I(a0 + 1.35, 0, 124), I(a0 + .05, 0, 124)], 'rgba(140,175,200,.45)', false, false); }
  P.poly([I(.3, 0, 90), I(4.2, 0, 90), I(4.2, 0, 122), I(.3, 0, 122)], '#1f2a33'); P.poly([I(.35, 0, 93), I(4.15, 0, 93), I(4.15, 0, 119), I(.35, 0, 119)], 'rgba(140,175,200,.45)', false, false);
  // alt kat pencereler
  for (const a0 of [7.0, 8.8, 10.6, 12.4]) P.poly([I(a0, 0, 20), I(a0 + 1.1, 0, 20), I(a0 + 1.1, 0, 58), I(a0, 0, 58)], '#2a3540');
  // KAAN Teknoloji Atölyesi: kapalı (garaj gibi) giriş + siyah tabela
  P.poly([I(1.9, 0), I(4.1, 0), I(4.1, 0, 74), I(1.9, 0, 74)], '#2a2b2d');
  P.poly([I(2.05, 0), I(3.95, 0), I(3.95, 0, 66), I(2.05, 0, 66)], '#3b3d40');
  for (let k = 0; k < 4; k++) P.poly([I(2.4 + k * .4, 0, 10), I(2.6 + k * .4, 0, 10), I(2.6 + k * .4, 0, 40), I(2.4 + k * .4, 0, 40)], '#46494d', false, false);
  P.onWall(I(1.85, 0, 86), 1, c => {
    c.fillStyle = '#16181a'; c.fillRect(0, 0, 72, 15); c.fillStyle = '#c8231f'; c.beginPath(); c.arc(7, 7.5, 5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 3px Arial'; c.fillText('ATÜ', 4.6, 8.6);
    c.font = 'bold 5.2px Arial'; c.fillText('KAAN TEKNOLOJİ', 16, 7); c.fillText('ATÖLYESİ', 25, 12.5);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 7.5, 5.5, 0, 7); c.fill(); c.fillStyle = '#c8231f'; c.font = 'bold 3.2px Arial'; c.fillText('KAAN', 60, 8.6);
  });
  // yan cam kapı (posterler + Departures)
  P.poly([I(4.7, 0), I(5.6, 0), I(5.6, 0, 66), I(4.7, 0, 66)], '#2e3338');
  P.onWall(I(4.75, 0, 62), 1, c => { for (const ox of [0, 14]) { c.fillStyle = '#123a6a'; c.fillRect(ox, 0, 13, 30); c.fillStyle = '#c8231f'; c.font = 'bold 3px Arial'; c.fillText('KAAN', ox + 3, 12); c.fillStyle = '#cfe3ee'; c.font = '2px Arial'; c.fillText('UFUKLARIN', ox + 2, 5); c.fillText('ÖTESİNE', ox + 3, 7.5); c.fillStyle = '#e0b21c'; c.fillRect(ox + 1, 18, 11, 2); c.fillStyle = '#9fc6d9'; for (let r = 0; r < 4; r++) c.fillRect(ox + 1, 22 + r * 2, 11, 1); } });
  P.poly([I(4.55, -.4, 74), I(5.75, -.4, 74), I(5.75, 0, 74), I(4.55, 0, 74)], 'rgba(40,45,50,.8)');
  // sol: Rektörlük (gri, uzun pencere bantlı) — SKS ve Öğrenci İşleri girişleri
  tex(P, [I(0, 0), I(0, D), I(0, D, H), I(0, 0, H)], '#c9ccd0');
  for (const z of [30, 70, 110]) P.poly([I(0, .3, z), I(0, D - .3, z), I(0, D - .3, z + 24), I(0, .3, z + 24)], '#2a3540');
  for (const z of [30, 70, 110]) for (let k = 0; k < 12; k++) { const y0 = .4 + k * 1.05; P.poly([I(0, y0, z + 2), I(0, y0 + .95, z + 2), I(0, y0 + .95, z + 22), I(0, y0, z + 22)], 'rgba(140,175,200,.4)', false, false); }
  for (const [y0, label, col] of [[4.0, 'SKS', '#1d3d5c'], [7.0, 'ÖĞRENCİ İŞLERİ', '#5a2d5a']]) {
    P.poly([I(0, y0), I(0, y0 + 1.3), I(0, y0 + 1.3, 64), I(0, y0, 64)], '#3d4a55', true);
    P.poly([I(0, y0 + .08), I(0, y0 + 1.22), I(0, y0 + 1.22, 58), I(0, y0 + .08, 58)], 'rgba(170,205,225,.6)');
    P.onWall(I(0, y0 + 1.5, 82), -1, c => { c.fillStyle = col; c.fillRect(0, 0, 50, 10); c.fillStyle = '#fff'; c.font = 'bold 5px Arial'; c.fillText(label, 3, 7); });
  }
  P.onWall(I(0, 12.4, 140), -1, c => { c.fillStyle = '#1d3d5c'; c.font = 'bold 8px Arial'; c.fillText('ATÜ REKTÖRLÜK', 0, 0); });
  // zemin
  for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) {
    const v = (i * 5 + j * 11) % 4; let col;
    if (isRoad(i, j)) col = v ? '#5d5e5f' : '#58595a'; else if (isSidewalk(i, j)) col = v ? '#cfc8ba' : '#c7c0b1';
    else if (isPark(i, j)) col = v ? '#7e7f80' : '#79797a'; else if (isPath(i, j) && j < 9) col = v ? '#d8d1c2' : '#d0c9b9';
    else col = j > 11 ? (v ? '#a59b72' : '#9d9369') : (v ? '#7a9a4c' : '#729346');
    P.poly([I(i, j), I(i + 1, j), I(i + 1, j + 1), I(i, j + 1)], col, true, !isRoad(i, j));
  }
  // yol çizgileri + yaya geçidi
  x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.4;
  for (let a0 = 0; a0 < W; a0 += 1) { if (Math.abs(a0 + .25 - ROAD.cross - .5) < .9) continue; const a = I(a0 + .1, 10), b = I(a0 + .6, 10); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
  for (let k = 0; k < 7; k++) { const yy = 9.05 + k * .3; P.poly([I(ROAD.cross + .1, yy), I(ROAD.cross + .9, yy), I(ROAD.cross + .9, yy + .16), I(ROAD.cross + .1, yy + .16)], 'rgba(245,245,240,.9)', false, false); }
  // kaldırım kenarı
  for (const yy of [9, 11]) P.poly([I(0, yy - .06), I(W, yy - .06), I(W, yy + .06), I(0, yy + .06)], '#b7b0a2', false, false);
  // otopark çizgileri
  x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1;
  for (let a0 = 5; a0 <= 13; a0 += 1.1) { const a = I(a0, 2.1), b = I(a0, 3.7); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
  x.fillStyle = 'rgba(0,0,0,.14)'; P.path([I(0, 0), I(W, 0), I(W, .35), I(.35, .35), I(.35, D), I(0, D)]); x.fill();
  x.fillStyle = 'rgba(255,240,205,.1)'; P.path([I(0, 0), I(W, 0), I(W, D), I(0, D)]); x.fill();
}
function tree(P, a, b, s = 1) {
  P.blob(a, b, 26 * s, 11 * s, .25);
  const c = P.I(a, b); P.x.fillStyle = '#5a4430'; P.x.fillRect(c[0] - 3, c[1] - 46 * s, 6, 46 * s);
  for (const [dx, dy, r, col] of [[0, -70, 26, '#4c6f35'], [-14, -58, 18, '#567a3b'], [14, -60, 19, '#466831'], [4, -82, 16, '#5e8442']]) P.ell(c[0] + dx * s, c[1] + dy * s, r * s, r * .85 * s, col);
}
function cypress(P, a, b, s = 1) {
  P.blob(a, b, 14 * s, 6 * s, .25); const c = P.I(a, b), x = P.x;
  for (const [dy, rx, ry, col] of [[-30, 11, 26, '#2f4f2a'], [-52, 9, 24, '#36592f'], [-74, 6.5, 18, '#2f4f2a'], [-90, 3.5, 10, '#3d6634']]) { x.fillStyle = col; x.beginPath(); x.ellipse(c[0], c[1] + dy * s, rx * s, ry * s, 0, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.ellipse(c[0] + 3 * s, c[1] - 55 * s, 3 * s, 20 * s, 0, 0, 7); x.fill();
}
function bareTree(P, a, b, s = 1) {
  P.blob(a, b, 10 * s, 4 * s, .2); const c = P.I(a, b), x = P.x; x.strokeStyle = '#6b5a48'; x.lineCap = 'round';
  x.lineWidth = 3 * s; x.beginPath(); x.moveTo(c[0], c[1]); x.lineTo(c[0], c[1] - 50 * s); x.stroke(); x.lineWidth = 1.4 * s;
  for (const [dx, dy] of [[-14, -70], [12, -74], [-6, -84], [18, -58], [-18, -56]]) { x.beginPath(); x.moveTo(c[0], c[1] - 40 * s); x.lineTo(c[0] + dx * s, c[1] + dy * s); x.stroke(); }
}
function olive(P, a, b, s = 1) { P.blob(a, b, 16 * s, 6 * s, .2); const c = P.I(a, b); P.x.fillStyle = '#6b5a48'; P.x.fillRect(c[0] - 2, c[1] - 18 * s, 4, 18 * s); P.ell(c[0], c[1] - 28 * s, 16 * s, 12 * s, '#7d8f5a'); P.ell(c[0] + 6 * s, c[1] - 32 * s, 9 * s, 7 * s, '#8a9c66'); }
export function carSprite(P, a, b, col = '#e8e8e8', z = 0) {
  P.floorShadow(a, b, 1.7, .85, .3);
  P.box(a, b, z + 7, 1.7, .85, 16, col, false);
  P.box(a + .35, b + .07, z + 23, .95, .71, 13, shade(col, .95), false);
  P.poly([P.I(a + .4, b + .78, z + 24), P.I(a + 1.25, b + .78, z + 24), P.I(a + 1.25, b + .78, z + 34), P.I(a + .4, b + .78, z + 34)], 'rgba(60,80,95,.85)');
  P.poly([P.I(a + 1.3, b + .1, z + 24), P.I(a + 1.3, b + .78, z + 24), P.I(a + 1.3, b + .78, z + 34), P.I(a + 1.3, b + .1, z + 34)], 'rgba(60,80,95,.85)');
  for (const [p, q] of [[a + .3, b + .85], [a + 1.35, b + .85]]) { const c = P.I(p, q, z + 6); P.ell(c[0], c[1], 6, 6, '#1b1b1b'); P.ell(c[0], c[1], 2.5, 2.5, '#999'); }
}
const KAMPUS = {
  id: 'kampus', name: 'ATÜ kampüsü', ...K, outdoor: true, drawStatic: kampusStatic, start: [3.5, 1.5],
  extraBlocked: Array.from({ length: K.W }, (_, i) => i).filter(i => i !== ROAD.cross).flatMap(i => [[i, 9], [i, 10]]),
  traffic: { lanes: [{ y: 9.25, dir: 1 }, { y: 10.2, dir: -1 }], cross: ROAD.cross },
  props: [
    ...[[4.55, 8.45], [8.55, 8.45], [12.55, 8.45], [4.55, 5.6], [12.6, 6.2]].map(([a, b], k) => ({ id: 'lamba' + k, fp: [a - .08, b - .08, .16, .16], h: 96, walk: true, draw: P => streetLamp(P, a, b) })),
    { id: 'selvi1', fp: [1.3, .5, .4, .4], h: 110, draw: P => cypress(P, 1.5, .7, 1) },
    { id: 'selvi2', fp: [6.3, .5, .4, .4], h: 110, draw: P => cypress(P, 6.5, .7, 1.05) },
    { id: 'selvi3', fp: [7.6, .5, .4, .4], h: 110, draw: P => cypress(P, 7.8, .7, .95) },
    { id: 'selvi4', fp: [9.4, .5, .4, .4], h: 110, draw: P => cypress(P, 9.6, .7, 1.1) },
    { id: 'kurutrsa', fp: [10.9, 6.5, .3, .3], h: 100, draw: P => bareTree(P, 11, 6.6, 1.1) },
    { id: 'kurutrsa2', fp: [7.9, 6.5, .3, .3], h: 100, draw: P => bareTree(P, 8, 6.6, .9) },
    { id: 'zeytin1', fp: [4.3, 12.2, .4, .4], h: 60, draw: P => olive(P, 4.5, 12.4, 1) },
    { id: 'zeytin2', fp: [8.3, 12.2, .4, .4], h: 60, draw: P => olive(P, 8.5, 12.4, .9) },
    { id: 'park1', fp: [5.2, 2.2, 1.7, .85], h: 50, draw: P => carSprite(P, 5.2, 2.2, '#e8e8e8') },
    { id: 'park2', fp: [7.4, 2.2, 1.7, .85], h: 50, draw: P => carSprite(P, 7.4, 2.2, '#2c2f33') },
    { id: 'park3', fp: [9.6, 2.2, 1.7, .85], h: 50, draw: P => carSprite(P, 9.6, 2.2, '#9aa0a6') },
    { id: 'araba', fp: [11.1, 4.0, 1.7, .85], h: 50, station: { stand: [10, 4], label: 'Bahakan\'ın arabası' }, draw: P => { carSprite(P, 11.1, 4.0, '#f4f4f2'); const pl = P.I(12.8, 4.45, 14); P.x.fillStyle = '#f1efe8'; P.x.fillRect(pl[0] - 7, pl[1] - 3, 14, 5); P.x.fillStyle = '#111'; P.x.font = 'bold 4px Arial'; P.x.fillText('01 KAAN', pl[0] - 6, pl[1] + 1); } },
    { id: 'bank', fp: [1.2, 4.2, 1.4, .45], h: 30, draw: P => { P.box(1.2, 4.2, 0, .08, .45, 12, '#444'); P.box(2.52, 4.2, 0, .08, .45, 12, '#444'); P.box(1.15, 4.2, 12, 1.5, .45, 3, '#8a5a34', true); P.box(1.15, 4.2, 15, 1.5, .08, 14, '#8a5a34', true); } },
    { id: 'tabela', fp: [1.0, 8.05, 3, .4], h: 60, station: { stand: [2, 7], label: 'Üniversite tabelası' },
      draw: P => { P.box(1.0, 8.05, 0, 3, .4, 26, '#d7d2c6', true); P.box(.95, 8.0, 26, 3.1, .5, 3, '#c8231f');
        P.onWall(P.I(1.1, 8.45, 22), 1, c => { c.fillStyle = '#1d3d5c'; c.font = 'bold 6.2px Arial'; c.fillText('ADANA ALPARSLAN TÜRKEŞ', 2, 0); c.font = 'bold 5.2px Arial'; c.fillText('BİLİM VE TEKNOLOJİ ÜNİVERSİTESİ', 2, 8); }); } },
    { id: 'yon', fp: [4.75, 6.05, .2, .2], h: 90, station: { stand: [5, 7], label: 'Yön tabelası' },
      draw: P => { P.box(4.78, 6.07, 0, .1, .1, 70, '#555');
        [['Havacılık ve Uzay Bil. Fak.', -1, '#1d3d5c'], ['Mühendislik Fak. 2. Etap', 1, '#2e7d5b'], ['Rektörlük · SKS', -1, '#7a3b2e'], ['Yemekhane', 1, '#5f666c']].forEach(([t, dir, col], k) =>
          P.onWall(P.I(4.83, 6.12, 66 - k * 9), dir, c => { c.fillStyle = col; c.beginPath(); c.moveTo(0, -6); c.lineTo(44, -6); c.lineTo(49, -2.5); c.lineTo(44, 1); c.lineTo(0, 1); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 3.6px Arial'; c.fillText(t, 2, -1.4); })); } },
    { id: 'ring', fp: [9.2, 8.05, 2, .5], h: 70, station: { stand: [10, 7], label: 'Ring durağı' },
      draw: P => { [[9.25, 8.1], [11.1, 8.1]].forEach(q => P.box(q[0], q[1], 0, .08, .08, 46, '#5f666c')); P.box(9.15, 8.0, 46, 2.1, .6, 4, '#2e7d5b');
        P.poly([P.I(9.3, 8.1, 4), P.I(11.15, 8.1, 4), P.I(11.15, 8.1, 44), P.I(9.3, 8.1, 44)], 'rgba(170,205,225,.4)'); P.box(9.5, 8.2, 0, 1.3, .3, 12, '#8a5a34'); } },
    { id: 'kantin', fp: [12.2, .2, 1.7, 1.6], h: 100, station: { stand: [11, 1], label: 'Yemekhane' },
      draw: P => { P.floorShadow(12.2, .2, 1.7, 1.6); P.box(12.2, .2, 0, 1.7, 1.6, 60, '#e4e2dc', true); P.box(12.15, .15, 60, 1.8, 1.7, 5, '#5f666c');
        P.poly([P.I(12.2, .5, 8), P.I(12.2, 1.5, 8), P.I(12.2, 1.5, 48), P.I(12.2, .5, 48)], '#3a3d40'); P.onWall(P.I(12.2, 1.6, 56), -1, c => { c.fillStyle = '#c8231f'; c.font = 'bold 6px Arial'; c.fillText('YEMEKHANE', 2, 0); }); } },
    { id: 'pano', fp: [.3, 2.2, .25, .9], h: 80, station: { stand: [1, 2], label: 'İlan panosu' },
      draw: P => { P.box(.35, 2.25, 0, .06, .06, 40, '#555'); P.box(.35, 3.0, 0, .06, .06, 40, '#555'); P.box(.3, 2.2, 40, .12, .9, 34, '#9a6b3f', true);
        P.onWall(P.I(.43, 3.05, 72), -1, c => { [['#f3efe6', 2, 3], ['#f3c043', 12, 6], ['#e6a6a0', 4, 16], ['#bfe0c8', 16, 18]].forEach(([col, xx, yy]) => { c.fillStyle = col; c.fillRect(xx, yy, 10, 9); }); }); } },
    { id: 'sit', fp: [.5, 11.9, 2.6, 1], h: 50, station: { stand: [4, 11], label: 'Sit alanı' },
      draw: P => { P.poly([P.I(.5, 11.9), P.I(3.1, 11.9), P.I(3.1, 12.9), P.I(.5, 12.9)], '#b9a982', true);
        for (const [a, b, h] of [[.8, 12.1, 22], [1.4, 12.5, 14], [2.2, 12.2, 28], [2.7, 12.6, 9]]) P.box(a, b, 0, .22, .22, h, '#d8cdb0', true);
        P.box(1.6, 12.0, 0, .9, .2, 6, '#cfc3a4', true); for (const [a, b] of [[.6, 11.95], [3.0, 11.95], [.6, 12.85], [3.0, 12.85]]) P.box(a, b, 0, .05, .05, 12, '#c8231f'); } },
    { id: 'hurdalik', fp: [11.2, 11.9, 2.7, 1], h: 70, station: { stand: [10, 12], label: 'Hurdalık kapısı' },
      draw: P => { for (let k = 0; k <= 5; k++) P.box(11.2 + k * .53, 11.95, 0, .06, .06, 44, '#6b6f73'); P.x.strokeStyle = 'rgba(80,85,90,.8)'; P.x.lineWidth = .7;
        for (let k = 0; k < 11; k++) { const a = P.I(11.2 + k * .25, 11.98, 0), b = P.I(11.2 + k * .25 + .5, 11.98, 44); P.x.beginPath(); P.x.moveTo(a[0], a[1]); P.x.lineTo(b[0], b[1]); P.x.stroke(); }
        P.box(11.6, 12.3, 0, .5, .45, 18, '#7a6a55', true); P.box(12.6, 12.35, 0, .6, .5, 12, '#5d6b74', true); P.box(13.3, 12.2, 0, .4, .4, 22, '#6b4a2f', true);
        P.onWall(P.I(11.4, 11.98, 54), 1, c => { c.fillStyle = '#d9b31c'; c.fillRect(0, 0, 30, 11); c.fillStyle = '#111'; c.font = 'bold 5px Arial'; c.fillText('GİRİLMEZ', 4, 7.5); }); } }
  ],
  doors: {
    atolye: { stand: [3, 0], label: 'Atölyeye gir', to: 'atolye', arrive: 'cikis', poly: T => [T(1.9, 0), T(4.1, 0), T(4.1, 0, 74), T(1.9, 0, 74)] },
    sks: { stand: [0, 4], label: 'SKS', to: 'sks', arrive: 'cikis', poly: T => [T(0, 4.0), T(0, 5.3), T(0, 5.3, 64), T(0, 4.0, 64)] },
    ogrenci: { stand: [0, 7], label: 'Öğrenci İşleri', to: 'ogrenci', arrive: 'cikis', poly: T => [T(0, 7.0), T(0, 8.3), T(0, 8.3, 64), T(0, 7.0, 64)] }
  },
  markers: [
    { id: 'atolye', icon: '🔧', label: 'KAAN Atölyesi', at: [3, 0, 104], door: true },
    { id: 'sks', icon: '🏛️', label: 'SKS', at: [0, 4.65, 92], door: true },
    { id: 'ogrenci', icon: '🗂️', label: 'Öğrenci İşleri', at: [0, 7.65, 92], door: true },
    { id: 'araba', icon: '🚗', label: 'Sanayi', at: [12, 4.4, 56] },
    { id: 'kantin', icon: '🍽️', label: 'Yemekhane', at: [13, 1, 90] },
    { id: 'pano', icon: '📌', label: 'Pano', at: [.4, 2.65, 90] },
    { id: 'hurdalik', icon: '🔩', label: 'Hurdalık', at: [12.5, 12.2, 70] },
    { id: 'ring', icon: '🚌', label: 'Ring · yurda dön', at: [10.2, 8.3, 66] },
    { id: 'tabela', icon: '🎓', label: 'ATÜ', at: [2.5, 8.1, 40] },
    { id: 'yon', icon: '🧭', label: 'Yön tabelası', at: [4.83, 6.12, 84] },
    { id: 'sit', icon: '🏺', label: 'Sit alanı', at: [1.8, 12.4, 40] }
  ],
  lights: [
    ...[[4.55, 8.45], [8.55, 8.45], [12.55, 8.45], [4.55, 5.6], [12.6, 6.2]].flatMap(([a, b]) => [{ at: [a + .4, b, 0], r: 78, col: '255,214,140', pool: true, a: .55 }, { at: [a + .4, b, 78], r: 16, col: '255,230,170', a: .9 }]),
    { at: [3, .1, 60], r: 60, col: '255,220,150', a: .45 }, { at: [3, .4, 0], r: 70, col: '255,220,150', pool: true, a: .4 },
    ...[7.5, 9.3, 11.1, 12.9].map(a => ({ at: [a, .05, 40], r: 22, col: '255,210,130', a: .55 })),
    ...[1.5, 3.2, 5.2].map(b => ({ at: [.05, b + 1, 105], r: 26, col: '200,225,255', a: .35 })),
    { at: [13, 1.0, 40], r: 34, col: '255,214,140', a: .5 }
  ],
  anim: () => {}
};

// ---------------- ÖĞRENCİ İŞLERİ ----------------
const O = { W: 8, D: 6, H: 150 };
function ogrStatic(P) {
  const I = P.I.bind(P), x = P.x, { W, D, H } = O;
  tex(P, [I(0, 0), I(W, 0), I(W, 0, H), I(0, 0, H)], '#e3d9c6'); tex(P, [I(0, 0), I(0, D), I(0, D, H), I(0, 0, H)], '#d4c9b3');
  P.poly([I(0, 0), I(W, 0), I(W, 0, 50), I(0, 0, 50)], 'rgba(120,90,60,.15)', false, false);
  for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) P.poly([I(i, j), I(i + 1, j), I(i + 1, j + 1), I(i, j + 1)], (i + j) % 2 ? '#b9b2a2' : '#c4bdad', true);
  x.fillStyle = 'rgba(0,0,0,.12)'; P.path([I(0, 0), I(W, 0), I(W, .3), I(.3, .3), I(.3, D), I(0, D)]); x.fill();
  P.onWall(I(1.6, 0, 136), 1, c => { c.fillStyle = '#5a2d5a'; c.fillRect(0, 0, 100, 16); c.fillStyle = '#fff'; c.font = 'bold 7px Arial'; c.fillText('ÖĞRENCİ İŞLERİ DAİRE BAŞKANLIĞI', 4, 10.5); });
  P.onWall(I(5.4, 0, 108), 1, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 34, 22); c.fillStyle = '#333'; c.font = 'bold 4px Arial'; c.fillText('BELGELERİNİZİ', 3, 7); c.fillText('E-DEVLET\'TEN', 3, 12); c.fillText('ALABİLİRSİNİZ', 3, 17); });
  P.onWall(I(6.9, 0, 132), 1, c => { c.fillStyle = '#f3efe6'; c.beginPath(); c.arc(8, 8, 8, 0, 7); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.moveTo(8, 8); c.lineTo(8, 3); c.moveTo(8, 8); c.lineTo(11, 10); c.stroke(); });
  P.onWall(I(.6, 0, 110), 1, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 24, 28); c.fillStyle = '#c8231f'; c.fillRect(0, 0, 24, 6); c.fillStyle = '#333'; c.font = '3px Arial'; for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) c.fillText(String(r * 6 + q + 1), 2 + q * 3.6, 11 + r * 4.5); });
  P.poly([I(0, 3.6), I(0, 4.8), I(0, 4.8, 100), I(0, 3.6, 100)], '#6f5137', true);
  P.onWall(I(0, 4.75, 122), -1, c => { c.fillStyle = '#1d6b3a'; c.fillRect(0, 0, 30, 12); c.fillStyle = '#fff'; c.font = 'bold 6px Arial'; c.fillText('ÇIKIŞ ➜', 4, 8.5); });
}
const OGRENCI = {
  id: 'ogrenci', name: 'Öğrenci İşleri', ...O, drawStatic: ogrStatic, start: [1.5, 4.2],
  props: [
    { id: 'oi_dolap', fp: [.15, .15, 1.2, .6], h: 110, draw: P => { P.box(.15, .15, 0, 1.2, .6, 96, '#8d969c', true); for (let k = 0; k < 4; k++) P.box(.2, .74, 8 + k * 22, 1.1, .02, 2, '#5f666c'); } },
    { id: 'oi_masa1', fp: [2.2, .8, 1.6, .9], h: 80, draw: P => { P.floorShadow(2.2, .8, 1.6, .9); P.desk(2.2, .8, 1.6, .9, 44, '#8a6a45'); P.box(2.6, .9, 44, .5, .3, 3, '#222'); P.poly([P.I(2.6, 1.2, 47), P.I(3.2, 1.2, 47), P.I(3.2, 1.2, 66), P.I(2.6, 1.2, 66)], '#1a1f25'); P.box(3.4, 1.2, 44, .25, .2, 3, '#f1efe8'); P.box(2.3, 1.4, 44, .1, .1, 7, '#9b2d1c'); } },
    { id: 'oi_masa2', fp: [4.6, .8, 1.6, .9], h: 80, draw: P => { P.floorShadow(4.6, .8, 1.6, .9); P.desk(4.6, .8, 1.6, .9, 44, '#8a6a45'); P.box(5.0, .9, 44, .5, .3, 3, '#222'); P.poly([P.I(5.0, 1.2, 47), P.I(5.6, 1.2, 47), P.I(5.6, 1.2, 66), P.I(5.0, 1.2, 66)], '#1a1f25'); P.box(4.7, 1.3, 44, .35, .25, 6, '#e8e1cc'); P.box(5.9, 1.4, 44, .1, .1, 7, '#9b2d1c'); } },
    { id: 'oi_banko', fp: [1.8, 2.5, 4.6, .6], h: 70, station: { stand: [4, 3], label: 'Öğrenci İşleri bankosu' },
      draw: P => { P.floorShadow(1.8, 2.5, 4.6, .6); P.box(1.8, 2.5, 0, 4.6, .6, 40, '#a78b6a', true); P.box(1.75, 2.45, 40, 4.7, .7, 4, '#d8d2c2'); P.box(3.6, 2.6, 44, .5, .35, 2, '#f6f4ef'); P.box(4.3, 2.65, 44, .12, .12, 6, '#2a5d8f'); } },
    { id: 'oi_saksi', fp: [7.3, .2, .5, .5], h: 90, draw: P => { P.box(7.35, .25, 0, .4, .4, 20, '#9a5a34'); const c = P.I(7.55, .45, 20); for (const [dx, dy, r] of [[0, -18, 12], [-8, -10, 9], [8, -12, 9]]) P.ell(c[0] + dx, c[1] + dy, r, r * .8, '#4c6f35'); } },
    { id: 'oi_semaver', fp: [6.9, 2.2, .7, .5], h: 70, draw: P => { P.desk(6.9, 2.2, .7, .5, 36, '#6b4a2f'); P.box(7.05, 2.3, 36, .3, .3, 14, '#b8bdc2'); P.box(7.4, 2.5, 36, .08, .08, 7, '#9b2d1c'); } }
  ],
  doors: { cikis: { stand: [0, 4], label: 'Kampüse çık', to: 'kampus', arrive: 'ogrenci', poly: T => [T(0, 3.6), T(0, 4.8), T(0, 4.8, 100), T(0, 3.6, 100)] } },
  markers: [
    { id: 'oi_banko', icon: '🗂️', label: 'Belge iste', at: [4.1, 2.8, 62] },
    { id: 'cikis', icon: '🚪', label: 'Kampüs', at: [0, 4.2, 126], door: true }
  ],
  anim: (P, id, t) => { if (id === 'oi_masa1' || id === 'oi_masa2') { const p = P.I(id === 'oi_masa1' ? 2.7 : 5.1, 1.2, 62); P.x.fillStyle = 'rgba(160,220,255,.35)'; P.x.fillRect(p[0] + 2, p[1] + ((t * 5) | 0) % 9, 10, 1); } }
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


// ---------------- TEKNOFEST FESTİVAL ALANI ----------------
const F = { W: 14, D: 11, H: 130 };
function tent(P, a, b, w, d, col, label, txt = '#fff') {
  const I = P.I.bind(P), H = 66, PK = 92, cx = a + w / 2, cy = b + d / 2;
  P.floorShadow(a, b, w, d);
  for (const [q, r] of [[a, b], [a + w - .08, b], [a, b + d - .08], [a + w - .08, b + d - .08]]) P.box(q, r, 0, .08, .08, H, '#d9d6ce');
  P.poly([I(a, b, H), I(a + w, b, H), I(a + w, b, H - 46), I(a, b, H - 46)], shade(col, .72));
  P.box(a + .2, b + d - .65, 0, w - .4, .5, 30, '#f3efe6', true); P.box(a + .15, b + d - .7, 30, w - .3, .6, 3, shade(col, .88));
  const pk = I(cx, cy, PK);
  P.poly([I(a, b, H), I(a + w, b, H), pk], shade(col, .82)); P.poly([I(a, b, H), I(a, b + d, H), pk], shade(col, .7));
  P.poly([I(a + w, b, H), I(a + w, b + d, H), pk], shade(col, .95)); P.poly([I(a, b + d, H), I(a + w, b + d, H), pk], shade(col, 1.06));
  for (let k = 0; k < w * 3; k++) { const q = a + k / 3; P.poly([I(q, b + d, H), I(q + 1 / 3, b + d, H), I(q + 1 / 6, b + d, H - 7)], k % 2 ? col : '#f3efe6'); }
  P.onWall(I(a + .15, b + d, H - 12), 1, c => { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, -9, w * 32 - 10, 12); c.fillStyle = txt; c.font = 'bold 7px Arial'; c.fillText(label, 3, 0); });
}
function festStatic(P) {
  const I = P.I.bind(P), x = P.x, { W, D, H } = F;
  // zemin: beton meydan + kenarda çim
  for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) { const g = j >= D - 1 || i >= W - 1; P.poly([I(i, j), I(i + 1, j), I(i + 1, j + 1), I(i, j + 1)], g ? ((i + j) % 2 ? '#7b9a4a' : '#86a453') : ((i + j) % 2 ? '#d8d3c6' : '#cfc9ba'), true); }
  // kırmızı halı yolu (otobüs kapısından meydana)
  P.poly([I(0, 8.2), I(9.8, 8.2), I(9.8, 9.4), I(0, 9.4)], '#a8322a', true);
  P.poly([I(0, 8.2), I(9.8, 8.2), I(9.8, 8.3), I(0, 8.3)], '#d4a017', false, false); P.poly([I(0, 9.3), I(9.8, 9.3), I(9.8, 9.4), I(0, 9.4)], '#d4a017', false, false);
  // arka: dev festival vinili
  tex(P, [I(0, 0), I(W, 0), I(W, 0, H), I(0, 0, H)], '#123a6b');
  P.poly([I(0, 0, 0), I(W, 0, 0), I(W, 0, 18), I(0, 0, 18)], '#0c2747', false, false);
  for (let k = 0; k < 7; k++) P.poly([I(k * 2, 0, 18), I(k * 2 + 1, 0, 18), I(k * 2 + 1.6, 0, H), I(k * 2 + .6, 0, H)], 'rgba(255,255,255,.04)', false, false);
  P.onWall(I(.8, 0, 120), 1, c => { c.fillStyle = '#fff'; c.font = 'bold 22px Arial'; c.fillText('TEKNOFEST', 4, 22); c.font = 'bold 7.5px Arial'; c.fillStyle = '#e0b21c'; c.fillText('HAVACILIK, UZAY VE TEKNOLOJİ FESTİVALİ', 6, 34); });
  P.onWall(I(8.2, 0, 116), 1, c => { c.fillStyle = '#c8231f'; c.fillRect(0, 0, 150, 26); c.fillStyle = '#fff'; c.font = 'bold 10px Arial'; c.fillText('ULUSLARARASI İHA YARIŞMASI', 6, 11); c.font = 'bold 7px Arial'; c.fillText('VTOL · FİNAL GÜNÜ', 6, 21); });
  // sol: uçuş pisti kapısı ve otobüs çıkışı olan çit
  tex(P, [I(0, 0), I(0, D), I(0, D, 70), I(0, 0, 70)], '#4b5560');
  for (let j = 0; j < D * 2; j++) P.poly([I(0, j / 2, 0), I(0, j / 2 + .05, 0), I(0, j / 2 + .05, 70), I(0, j / 2, 70)], '#3a434d', false, false);
  P.poly([I(0, 1.0), I(0, 2.6), I(0, 2.6, 62), I(0, 1.0, 62)], '#9cc4e0', true);
  P.poly([I(0, 1.0, 0), I(0, 2.6, 0), I(0, 2.6, 14), I(0, 1.0, 14)], '#5f8a3a', false, false);
  P.onWall(I(0, 2.55, 84), -1, c => { c.fillStyle = '#1d6b3a'; c.fillRect(0, 0, 50, 12); c.fillStyle = '#fff'; c.font = 'bold 6.5px Arial'; c.fillText('UÇUŞ PİSTİ ➜', 4, 8.5); });
  P.poly([I(0, 8.0), I(0, 9.6), I(0, 9.6, 62), I(0, 8.0, 62)], '#2a2d30', true);
  P.onWall(I(0, 9.55, 84), -1, c => { c.fillStyle = '#2e7d5b'; c.fillRect(0, 0, 50, 12); c.fillStyle = '#fff'; c.font = 'bold 6.5px Arial'; c.fillText('🚌 OTOBÜSLER', 4, 8.5); });
}
function balloonFlag(P, a, b, col) { P.box(a, b, 0, .06, .06, 74, '#aaa'); P.poly([P.I(a + .06, b, 74), P.I(a + .7, b, 68), P.I(a + .06, b, 58)], col); }
const FESTIVAL = {
  id: 'festival', name: 'TEKNOFEST alanı', city: 'FİNAL GÜNÜ', ...F, outdoor: true, drawStatic: festStatic, start: [1.5, 8.7],
  props: [
    { id: 'c_itu', fp: [1.4, .3, 2.6, 1.6], h: 110, draw: P => tent(P, 1.4, .3, 2.6, 1.6, '#e0b21c', 'İTÜ ArıDrone', '#fff') },
    { id: 'c_odtu', fp: [4.4, .3, 2.6, 1.6], h: 110, draw: P => tent(P, 4.4, .3, 2.6, 1.6, '#c8231f', 'ODTÜ Rüzgâr') },
    { id: 'c_sabanci', fp: [7.4, .3, 2.6, 1.6], h: 110, draw: P => tent(P, 7.4, .3, 2.6, 1.6, '#1d4e89', 'Sabancı Hawk') },
    { id: 'c_ktu', fp: [10.4, .3, 2.6, 1.6], h: 110, draw: P => tent(P, 10.4, .3, 2.6, 1.6, '#1f7a4d', 'KTÜ Karadeniz') },
    { id: 'kaanstand', fp: [5.2, 4.6, 3.2, 1.2], h: 90, station: { stand: [6, 6], label: 'KAAN standı' },
      draw: P => { P.floorShadow(5.2, 4.6, 3.2, 1.2); P.box(5.2, 4.6, 0, 3.2, .1, 70, '#16181a', true);
        P.onWall(P.I(5.3, 4.7, 64), 1, c => { c.fillStyle = '#c8231f'; c.fillRect(0, 0, 96, 26); c.fillStyle = '#fff'; c.font = 'bold 13px Arial'; c.fillText('KAAN', 6, 15); c.font = 'bold 5.5px Arial'; c.fillText('TEKNOLOJİ KULÜBÜ · ATÜ ADANA', 6, 23); });
        P.desk(5.5, 5.0, 2.6, .75, 34, '#f3efe6'); const c = P.I(6.8, 5.35, 38);
        P.box(6.6, 5.2, 34, .4, .3, 7, '#2f5f9e'); for (const [dx, dy] of [[-15, -2], [15, -2], [-7, 5], [7, -9]]) { P.x.strokeStyle = '#222'; P.x.lineWidth = 1.4; P.x.beginPath(); P.x.moveTo(c[0], c[1] - 6); P.x.lineTo(c[0] + dx, c[1] + dy - 6); P.x.stroke(); P.ell(c[0] + dx, c[1] + dy - 7, 6, 2, 'rgba(40,40,40,.35)'); }
        P.box(5.7, 5.1, 34, .5, .35, 3, '#d8d2c2'); P.box(7.5, 5.1, 34, .3, .3, 9, '#9b2d1c'); } },
    { id: 'juri', fp: [10.2, 5.4, 3.2, 2.2], h: 120, station: { stand: [11, 8], label: 'Jüri çadırı' }, draw: P => tent(P, 10.2, 5.4, 3.2, 2.2, '#eceae4', 'JÜRİ · TEKNİK KONTROL', '#16140f') },
    { id: 'durum', fp: [.6, 4.6, 2.6, 1.2], h: 90, station: { stand: [1, 6], label: 'Adana dürüm arabası' },
      draw: P => { P.floorShadow(.6, 4.6, 2.6, 1.2); P.box(.6, 4.6, 8, 2.6, 1.2, 52, '#e8e2d2', true); P.box(.55, 4.55, 60, 2.7, 1.3, 5, '#c8231f');
        for (const q of [.9, 2.8]) P.box(q, 5.7, 0, .2, .1, 10, '#222');
        P.poly([P.I(1.0, 5.8, 22), P.I(2.8, 5.8, 22), P.I(2.8, 5.8, 50), P.I(1.0, 5.8, 50)], '#3a3d40');
        P.onWall(P.I(.8, 5.8, 70), 1, c => { c.fillStyle = '#c8231f'; c.font = 'bold 8px Arial'; c.fillText('ADANA DÜRÜM', 2, 0); }); P.ell(P.I(1.4, 5.0, 66)[0], P.I(1.4, 5.0, 66)[1] - 10, 5, 8, 'rgba(240,240,240,.5)'); } },
    { id: 'cop1', fp: [4.2, 7.0, .4, .4], h: 30, draw: P => { P.box(4.25, 7.05, 0, .3, .3, 18, '#2e7d5b', true); } },
    { id: 'cop2', fp: [9.2, 4.2, .4, .4], h: 30, draw: P => { P.box(9.25, 4.25, 0, .3, .3, 18, '#2f5f9e', true); } },
    ...[[1.2, 3.0, '#c8231f'], [4.2, 3.0, '#f3efe6'], [7.2, 3.0, '#c8231f'], [10.2, 3.0, '#f3efe6'], [13.2, 3.0, '#c8231f'], [13.2, 6.0, '#f3efe6'], [9.9, 9.8, '#c8231f']].map(([a, b, col], k) => ({ id: 'bayrak' + k, fp: [a, b, .1, .1], h: 80, walk: true, draw: P => balloonFlag(P, a, b, col) }))
  ],
  doors: {
    pist: { stand: [0, 2], label: 'Uçuş pistine çık', poly: T => [T(0, 1.0), T(0, 2.6), T(0, 2.6, 62), T(0, 1.0, 62)] },
    otobus: { stand: [0, 8], label: 'Otobüsle atölyeye dön', to: 'atolye', arrive: 'cikis', poly: T => [T(0, 8.0), T(0, 9.6), T(0, 9.6, 62), T(0, 8.0, 62)] }
  },
  markers: [
    { id: 'pist', icon: '🛫', label: 'Uçuş pisti · final', at: [0, 1.8, 90], door: true },
    { id: 'otobus', icon: '🚌', label: 'Atölyeye dön', at: [0, 8.8, 90], door: true },
    { id: 'kaanstand', icon: '🛩️', label: 'KAAN standı', at: [6.8, 4.7, 96] },
    { id: 'juri', icon: '⚖️', label: 'Jüri çadırı', at: [11.8, 6.5, 124] },
    { id: 'durum', icon: '🌯', label: 'Adana dürüm', at: [1.9, 5.2, 80] }
  ],
  anim: (P, id, t) => { if (id === 'durum') { const c = P.I(1.4, 5.0, 70); P.x.fillStyle = 'rgba(235,235,235,.35)'; P.x.beginPath(); P.x.ellipse(c[0] + Math.sin(t * 2) * 3, c[1] - 14 - (t * 8 % 12), 4, 6, 0, 0, 7); P.x.fill(); } }
};

export const ROOMS = { atolye: ATOLYE, kampus: KAMPUS, sks: SKS, ogrenci: OGRENCI, festival: FESTIVAL };
