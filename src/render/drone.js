// Geliştirmeleri üstünde görünen izometrik drone modeli.
// d = { frame, soft, aero, battery } (1..6). İleri yönü +x (ekranda sağ-aşağı).
import { shade } from './iso.js';

export function drawDroneModel(P, a, b, z, d, col = '#2f5f9e', t = 0) {
  const x = P.x, I = (p, q, r) => P.I(a + p, b + q, z + r);
  const F = d.frame, S = d.soft, A = d.aero, B = d.battery;
  const armCol = F >= 3 ? '#1d1f22' : F === 2 ? '#5f666c' : '#9aa0a6', armW = 2.2 + F * .55;
  const seg = (p1, p2, w, c) => { x.lineCap = 'round'; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]); x.stroke(); };
  const poly = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fill(); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = .6; x.stroke(); };
  // gölge
  const g = I(0, 0, -z); x.fillStyle = 'rgba(20,15,10,.22)'; x.beginPath(); x.ellipse(g[0], g[1], 40 + A * 6, 16 + A * 2, 0, 0, 7); x.fill();
  // kanatlar (aerodinamik): VTOL sabit kanat
  const span = [0, .55, 1.05, 1.15, 1.2, 1.45][A - 1];
  if (A >= 2) {
    const ch = A >= 6 ? .32 : .38, wz = 9;
    poly([I(.18, -span, wz), I(.18 + ch, -span, wz), I(.18 + ch, span, wz), I(.18, span, wz)], A >= 6 ? '#e8e4d8' : '#d6d1c4');
    poly([I(.18, -span, wz), I(.18 + ch, -span, wz), I(.18 + ch, -span, wz - 2), I(.18, -span, wz - 2)], '#a9a396');
    if (A >= 6) { poly([I(.2, -span + .1, wz + .3), I(.26, -span + .1, wz + .3), I(.26, span - .1, wz + .3), I(.2, span - .1, wz + .3)], col); }
    if (A >= 4) for (const sg of [-1, 1]) poly([I(.2, sg * span, wz), I(.18 + ch, sg * span, wz), I(.18 + ch, sg * span, wz + 9), I(.32, sg * span, wz + 9)], shade(col, .9));
  }
  // kuyruk (aero 5+)
  if (A >= 5) { seg(I(-.15, 0, 7), I(-.95, 0, 9), 3, armCol); for (const sg of [-1, 1]) poly([I(-.85, 0, 9), I(-1.05, 0, 9), I(-1.05, sg * .3, 20), I(-.92, sg * .3, 20)], '#cfcabd'); }
  // kollar ve motorlar (arka ikisi önce)
  const corners = [[-.55, -.55], [-.55, .55], [.55, -.55], [.55, .55]];
  const order = corners.map(c => c).sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
  const drawArm = ([p, q]) => {
    seg(I(0, 0, 6), I(p, q, 6), armW, armCol);
    if (F >= 3) seg(I(p * .3, q * .3, 6.3), I(p * .9, q * .9, 6.3), 1, 'rgba(255,255,255,.12)');
    P.box(a + p - .07, b + q - .07, z + 4, .14, .14, 7, '#3a3d42');
  };
  const drawProp = ([p, q]) => {
    const c = I(p, q, 12.5), r = 17 + F * .6;
    x.fillStyle = 'rgba(35,35,35,.22)'; x.beginPath(); x.ellipse(c[0], c[1], r, r * .5, 0, 0, 7); x.fill();
    const ang = t * 30 + p * 3; x.strokeStyle = 'rgba(20,20,20,.75)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(c[0] - Math.cos(ang) * r, c[1] - Math.sin(ang) * r * .5); x.lineTo(c[0] + Math.cos(ang) * r, c[1] + Math.sin(ang) * r * .5); x.stroke();
    if (F >= 5) { x.strokeStyle = F >= 6 ? col : '#6b7075'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(c[0], c[1] + 1, r + 3, (r + 3) * .5, 0, 0, 7); x.stroke(); }
  };
  order.slice(0, 2).forEach(drawArm);
  // iniş takımı (frame 4+)
  if (F >= 4) for (const sg of [-1, 1]) { seg(I(-.15, sg * .22, 2), I(-.15, sg * .3, -z + 1), 2, '#2a2d31'); seg(I(.2, sg * .22, 2), I(.2, sg * .3, -z + 1), 2, '#2a2d31'); seg(I(-.3, sg * .3, -z + 1), I(.35, sg * .3, -z + 1), 2.4, '#2a2d31'); }
  // batarya (altta)
  const bl = [.36, .44, .44, .5, .54, .6][B - 1], bh = [5, 6, 6, 7, 8, 9][B - 1];
  P.box(a - bl / 2, b - .14, z - bh + 2, bl, .28, bh, B >= 5 ? '#2f6fb0' : '#e07a2e');
  if (B >= 3) P.box(a - bl / 2, b + .16, z - bh + 2, bl, .2, bh - 1, B >= 5 ? '#2f6fb0' : '#e07a2e');
  if (B >= 4) for (let k = 0; k < 4; k++) seg(I(-bl / 2 + .06 + k * .1, .3, -bh + 4), I(-bl / 2 + .06 + k * .1, .3, 0), .8, 'rgba(0,0,0,.35)');
  // gövde
  P.box(a - .3, b - .2, z + 2, .6, .4, 9, F >= 3 ? '#26292d' : '#6d7378');
  P.box(a - .3, b - .2, z + 11, .6, .4, 1.6, col);
  if (F >= 6) { const c = I(0, 0, 16); x.fillStyle = shade(col, 1.1); x.beginPath(); x.ellipse(c[0], c[1], 18, 9, 0, Math.PI, 0); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.ellipse(c[0] - 5, c[1] - 4, 6, 2.5, 0, 0, 7); x.fill(); }
  // otopilot donanımı
  P.box(a - .1, b - .1, z + 12.6, .2, .2, 1.4, '#1f7a3a');
  const led = Math.sin(t * 6) > 0;
  x.fillStyle = led ? '#7bff8a' : '#1d5a2a'; const lp = I(.05, .05, 14.5); x.fillRect(lp[0] - 1, lp[1] - 1, 2, 2);
  if (S >= 2) { seg(I(-.2, 0, 13), I(-.2, 0, 26), 1.6, '#444'); const gp = I(-.2, 0, 27); x.fillStyle = '#2a2d31'; x.beginPath(); x.ellipse(gp[0], gp[1], 6, 3, 0, 0, 7); x.fill(); x.fillStyle = '#ddd'; x.fillRect(gp[0] - 2, gp[1] - 1.5, 4, 1.5); }
  if (S >= 3) { seg(I(-.28, .15, 12), I(-.45, .28, 30), 1.2, '#222'); const ap = I(-.45, .28, 31); x.fillStyle = '#c8231f'; x.beginPath(); x.arc(ap[0], ap[1], 1.8, 0, 7); x.fill(); }
  if (S >= 4) { const cp = I(.3, 0, -1); x.fillStyle = '#1b1b1b'; x.beginPath(); x.arc(cp[0], cp[1], 5, 0, 7); x.fill(); x.fillStyle = '#4aa3b8'; x.beginPath(); x.arc(cp[0] + 1.5, cp[1] + .5, 2, 0, 7); x.fill(); }
  if (S >= 5) { seg(I(-.28, -.15, 12), I(-.45, -.28, 30), 1.2, '#222'); const ap = I(-.45, -.28, 31); x.fillStyle = '#e0b21c'; x.beginPath(); x.arc(ap[0], ap[1], 1.8, 0, 7); x.fill(); }
  if (S >= 6) { const c = I(0, 0, 13); x.strokeStyle = `rgba(80,200,255,${.4 + .3 * Math.sin(t * 4)})`; x.lineWidth = 1.5; x.beginPath(); x.ellipse(c[0], c[1], 14, 7, 0, 0, 7); x.stroke(); }
  order.slice(2).forEach(drawArm);
  order.forEach(drawProp);
}

// Bir tuvale ortalanmış canlı drone (araç ekranı için)
export function droneStage(cv, getD, col) {
  const x = cv.getContext('2d'); let raf, t = 0, last = performance.now();
  const loop = now => {
    t += (now - last) / 1000; last = now;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
    const k = cv.width / 210; x.setTransform(k, 0, 0, k, 0, 0);
    // platform
    x.fillStyle = 'rgba(22,20,15,.07)'; x.beginPath(); x.moveTo(105, 46); x.lineTo(201, 94); x.lineTo(105, 142); x.lineTo(9, 94); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(224,178,28,.5)'; x.setLineDash([4, 4]); x.stroke(); x.setLineDash([]);
    const P = { x, I: (p, q, r) => [105 + (p - q) * 32, 98 + (p + q) * 16 - r + Math.sin(t * 2) * 1.5], box(a, b, c, w, d, h, colr) { const I = this.I.bind(this); const f = (pts, cc) => { x.fillStyle = cc; x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fill(); x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = .5; x.stroke(); };
      f([I(a, b + d, c), I(a + w, b + d, c), I(a + w, b + d, c + h), I(a, b + d, c + h)], shade(colr, .8)); f([I(a + w, b, c), I(a + w, b + d, c), I(a + w, b + d, c + h), I(a + w, b, c + h)], shade(colr, .63)); f([I(a, b, c + h), I(a + w, b, c + h), I(a + w, b + d, c + h), I(a, b + d, c + h)], colr); } };
    drawDroneModel(P, 0, 0, 22, getD(), col, t);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}
