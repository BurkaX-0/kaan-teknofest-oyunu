// İzometrik çizim çekirdeği (C1: gerçekçi ışık + doku).
// Dünya birimi: 1 karo = 64x32 "temel piksel". Kamera zoom ile ölçekler.

export const TW = 64, TH = 32;

export function makeRng(seed = 7) {
  let s = seed % 2147483647; if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function shade(hex, f) {
  if (hex[0] !== '#') return hex;
  const n = parseInt(hex.slice(1), 16);
  return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f)))).join(',') + ')';
}

export class Painter {
  constructor(ctx, ox = 0, oy = 0, seed = 7) {
    this.x = ctx; this.ox = ox; this.oy = oy; this.rnd = makeRng(seed); this.texture = true;
  }
  I(a, b, c = 0) { return [this.ox + (a - b) * TW / 2, this.oy + (a + b) * TH / 2 - c]; }
  path(p) { const x = this.x; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); }
  poly(p, c, tex = false, edge = true) {
    const x = this.x; x.fillStyle = c; this.path(p); x.fill();
    if (tex && this.texture) this.noise(p);
    if (edge) { x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = .6; this.path(p); x.stroke(); }
  }
  noise(p, density = 30) {
    const x = this.x, r = this.rnd; x.save(); this.path(p); x.clip();
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const n = Math.min(4000, (x1 - x0) * (y1 - y0) / density);
    for (let i = 0; i < n; i++) {
      x.fillStyle = r() < .5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.06)';
      x.fillRect(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 1 + r() * 2, 1);
    }
    x.restore();
  }
  box(a, b, c, w, d, h, col, tex = false) {
    const I = this.I.bind(this);
    this.poly([I(a, b + d, c), I(a + w, b + d, c), I(a + w, b + d, c + h), I(a, b + d, c + h)], shade(col, .8), tex);
    this.poly([I(a + w, b, c), I(a + w, b + d, c), I(a + w, b + d, c + h), I(a + w, b, c + h)], shade(col, .63), tex);
    this.poly([I(a, b, c + h), I(a + w, b, c + h), I(a + w, b + d, c + h), I(a, b + d, c + h)], col, tex);
  }
  floorShadow(a, b, w, d, alpha = .3) {
    const I = this.I.bind(this), x = this.x;
    x.fillStyle = `rgba(20,15,10,${alpha})`;
    this.path([I(a, b), I(a + w + .25, b), I(a + w + .25, b + d + .2), I(a, b + d + .2)]); x.fill();
  }
  blob(a, b, rx, ry, alpha = .28) {
    const p = this.I(a, b), x = this.x; x.fillStyle = `rgba(20,15,10,${alpha})`;
    x.beginPath(); x.ellipse(p[0] + 3, p[1], rx, ry, 0, 0, 7); x.fill();
  }
  seg(x1, y1, x2, y2, w, c) {
    const x = this.x; x.lineCap = 'round'; x.strokeStyle = c; x.lineWidth = w;
    x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  }
  ell(cx, cy, rx, ry, c) { const x = this.x; x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 7); x.fill(); }
  // Duvar düzlemine yerel çizim: dir=1 arka duvar (x boyunca), dir=-1 sol duvar (y boyunca, ekranda soldan sağa okunur)
  onWall(pt, dir, fn) { const x = this.x; x.save(); x.translate(pt[0], pt[1]); x.transform(1, dir * .5, 0, 1, 0, 0); fn(x); x.restore(); }
  desk(a, b, w, d, h, col, legCol = '#5f666c') {
    [[a + .06, b + .06], [a + w - .16, b + .06], [a + .06, b + d - .16], [a + w - .16, b + d - .16]]
      .forEach(q => this.box(q[0], q[1], 0, .1, .1, h - 5, legCol));
    this.box(a, b, h - 5, w, d, 5, col, true);
  }
}

// Bir nesneyi kendi görünmez tuvaline bir kez çizer (önbellek).
export function bakeSprite({ footprint, height, zoom, dpr, draw, seed = 3, pad = 40 }) {
  const [a, b, w, d] = footprint;
  const tmp = new Painter(null, 0, 0);
  const pts = [];
  for (const [p, q] of [[a, b], [a + w, b], [a, b + d], [a + w, b + d]]) for (const z of [0, height]) pts.push(tmp.I(p, q, z));
  const minX = Math.min(...pts.map(p => p[0])) - pad, maxX = Math.max(...pts.map(p => p[0])) + pad;
  const minY = Math.min(...pts.map(p => p[1])) - pad, maxY = Math.max(...pts.map(p => p[1])) + pad * .6;
  const s = zoom * dpr;
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.ceil((maxX - minX) * s)); cv.height = Math.max(1, Math.ceil((maxY - minY) * s));
  const ctx = cv.getContext('2d'); ctx.scale(s, s);
  const P = new Painter(ctx, -minX, -minY, seed);
  draw(P);
  return { cv, x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}
