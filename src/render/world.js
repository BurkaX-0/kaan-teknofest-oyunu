// Atölye dünyası: kamera, derinlik sıralı çizim, yürüme ızgarası, karakterler.
import { bakeRoom, blockedGrid } from './room.js';
import { ROOMS, carSprite } from './rooms.js';
import { drawPerson, drawCat } from './people.js';
import { Painter } from './iso.js';

const boundsOf = R => ({ x0: -R.D * 32 - 34, x1: R.W * 32 + 32, y0: -R.H - 25, y1: (R.W + R.D) * 16 + 18 });
function inPoly(x, y, p) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (((p[i][1] > y) !== (p[j][1] > y)) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
}

export class World {
  constructor(game) {
    this.g = game; this.actors = []; this.baked = null; this.zoom = 1; this.cam = { x: 16, y: 48, tx: 16, ty: 48 };
    this.fx = []; this.time = 0; this.follow = null; this.highlight = null; this.cache = {};
    this.setRoom('atolye', false);
  }
  setRoom(id, bake = true) {
    this.room = ROOMS[id]; this.grid = blockedGrid(this.room); this.B = boundsOf(this.room); this.cars = []; this.carT = 2;
    this.cam.ty = (this.B.y0 + this.B.y1) / 2 + 8; this.cam.y = this.cam.ty;
    if (bake) this.resize();
  }
  resize() {
    const { vw, vh, dpr } = this.g, B = this.B;
    const fit = Math.min(vw / (B.x1 - B.x0), (vh - 30) / (B.y1 - B.y0));
    const bw = B.x1 - B.x0, bh = B.y1 - B.y0;
    if (vw < vh) this.zoom = Math.min(1.15, Math.max(fit, (vh - 190) / bh));
    else if (vw >= 900) this.zoom = Math.min(1.6, (vh - 30) / bh, Math.max(1.0, (vw - 560) / bw));
    else this.zoom = Math.min(1.6, fit);
    const key = this.room.id + ':' + this.zoom.toFixed(3) + ':' + dpr;
    this.baked = this.cache[key] || (this.cache[key] = bakeRoom(this.room, this.zoom, dpr, this.g.assets));
  }
  viewW() { return this.g.vw / this.zoom; }
  // ekran <-> dünya
  toScreen(wx, wy) { return [(wx - this.cam.x) * this.zoom + this.g.vw / 2, (wy - this.cam.y) * this.zoom + this.g.vh / 2]; }
  toWorld(sx, sy) { return [(sx - this.g.vw / 2) / this.zoom + this.cam.x, (sy - this.g.vh / 2) / this.zoom + this.cam.y]; }
  tileToWorld(a, b, c = 0) { return [(a - b) * 32, (a + b) * 16 - c]; }
  worldToTile(wx, wy) { return [(wx / 32 + wy / 16) / 2, (wy / 16 - wx / 32) / 2]; }
  walkable(i, j) { return i >= 0 && j >= 0 && i < this.room.W && j < this.room.D && !this.grid[i][j]; }

  add(actor) { this.actors.push(Object.assign({ x: 4.5, y: 5.5, path: [], speed: 2.2, anim: { state: 'idle', t: Math.random() * 10, facing: 1 } }, actor)); return this.actors.at(-1); }
  get(id) { return this.actors.find(a => a.id === id); }
  remove(id) { this.actors = this.actors.filter(a => a.id !== id); }

  // A* (8 yön, köşe kesmeyi engelle)
  findPath(from, to) {
    const [si, sj] = from.map(Math.floor), [ti, tj] = to;
    if (!this.walkable(ti, tj)) return null;
    const key = (i, j) => i * 100 + j, open = [[si, sj]], came = new Map(), g = new Map([[key(si, sj), 0]]);
    const hf = (i, j) => Math.hypot(i - ti, j - tj);
    while (open.length) {
      open.sort((A, B) => (g.get(key(...A)) + hf(...A)) - (g.get(key(...B)) + hf(...B)));
      const [ci, cj] = open.shift();
      if (ci === ti && cj === tj) { const out = []; let k = key(ci, cj); while (k !== undefined) { out.unshift([Math.floor(k / 100), k % 100]); k = came.get(k); } return out.slice(1); }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const ni = ci + di, nj = cj + dj; if (!this.walkable(ni, nj)) continue;
        if (di && dj && (!this.walkable(ci + di, cj) || !this.walkable(ci, cj + dj))) continue;
        const ng = g.get(key(ci, cj)) + (di && dj ? 1.414 : 1);
        if (ng < (g.get(key(ni, nj)) ?? Infinity)) { g.set(key(ni, nj), ng); came.set(key(ni, nj), key(ci, cj)); if (!open.some(o => o[0] === ni && o[1] === nj)) open.push([ni, nj]); }
      }
    }
    return null;
  }
  pan(dx) { this.manual = true; this.cam.tx -= dx / this.zoom; this.cam.x = this.cam.tx; }
  walkTo(actor, tile, onArrive) {
    if (actor === this.follow) this.manual = false;
    const p = this.findPath([actor.x, actor.y], tile);
    if (!p) return false; actor.path = p.map(([i, j]) => [i + .5, j + .5]); actor.onArrive = onArrive; if (!p.length) { actor.path = []; onArrive && onArrive(); } return true;
  }

  update(dt) {
    this.time += dt;
    for (const a of this.actors) {
      a.anim.t += dt;
      if (a.path.length) {
        const [tx, ty] = a.path[0], dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy), sp = a.speed * dt;
        const sdx = (dx - dy), sdy = (dx + dy);
        if (Math.abs(sdx) > .01) a.anim.facing = sdx > 0 ? 1 : -1;
        a.anim.back = sdy < -.01;
        if (a.anim.state !== 'sneak') a.anim.state = 'walk';
        if (d <= sp) { a.x = tx; a.y = ty; a.path.shift(); if (!a.path.length) { if (a.anim.state === 'walk') a.anim.state = 'idle'; const f = a.onArrive; a.onArrive = null; f && f(); } }
        else { a.x += dx / d * sp; a.y += dy / d * sp; }
      } else if (a.brain) a.brain(a, dt, this);
    }
    // kamera
    const half = this.viewW() / 2, lo = this.B.x0 + half, hi = this.B.x1 - half;
    if (this.follow && !this.manual) this.cam.tx = this.tileToWorld(this.follow.x, this.follow.y)[0];
    if (this.follow) this.cam.tx = lo > hi ? (this.B.x0 + this.B.x1) / 2 : Math.max(lo, Math.min(hi, this.cam.tx));
    this.cam.x += (this.cam.tx - this.cam.x) * Math.min(1, dt * 4);
    this.cam.y += (this.cam.ty - this.cam.y) * Math.min(1, dt * 4);
    this.fx = this.fx.filter(f => (f.life -= dt) > 0);
    this.updateTraffic(dt);
  }
  updateTraffic(dt) {
    const T = this.room.traffic; if (!T) return;
    this.carT -= dt;
    if (this.carT < 0) { this.carT = 4 + Math.random() * 7; const L = T.lanes[Math.floor(Math.random() * T.lanes.length)];
      const cols = ['#e8e8e8', '#9aa0a6', '#2c2f33', '#c8231f', '#2f5f9e', '#d8d2c2', '#f4f4f2'];
      this.cars.push({ x: L.dir > 0 ? -1.8 : this.room.W + .1, y: L.y, dir: L.dir, v: 2.4 + Math.random() * 1.6, col: cols[Math.floor(Math.random() * cols.length)], bus: !!this.busNext }); this.busNext = false; }
    const pl = this.get('player'), onCross = pl && Math.floor(pl.x) === T.cross && pl.y > 8.6 && pl.y < 11.4;
    for (const c of this.cars) {
      const front = c.dir > 0 ? c.x + 1.7 : c.x, gap = c.dir > 0 ? T.cross - front : front - (T.cross + 1);
      const stop = (onCross && gap > -.2 && gap < 1.4) || (c.stopAt != null && Math.abs(c.x - c.stopAt) < .1 && c.wait > 0);
      if (c.stopAt != null && Math.abs(c.x - c.stopAt) < .1) c.wait = (c.wait ?? 3) - dt;
      if (!stop) c.x += c.dir * c.v * dt;
      if (c.stopAt != null && c.wait > 0 && c.dir > 0 && c.x > c.stopAt) c.x = c.stopAt;
    }
    this.cars = this.cars.filter(c => c.x > -2.5 && c.x < this.room.W + 1);
  }
  callBus(stopX) { const L = this.room.traffic.lanes[0]; this.cars.push({ x: -3, y: L.y, dir: 1, v: 3.2, col: '#2e7d5b', bus: true, stopAt: stopX, wait: 2.5 }); }

  // Derinlik sıralaması: kutu A, B'nin önündeyse B önce çizilir
  sorted() {
    const items = [];
    for (const p of this.baked.props) { const [a, b, w, d] = p.fp; items.push({ kind: 'prop', p, x0: a, x1: a + w, y0: b, y1: b + d }); }
    for (const a of this.actors) items.push({ kind: 'actor', a, x0: a.x - .2, x1: a.x + .2, y0: a.y - .2, y1: a.y + .2 });
    for (const c of this.cars) { const len = c.bus ? 3.2 : 1.7; items.push({ kind: 'car', c, x0: c.x, x1: c.x + len, y0: c.y, y1: c.y + .85 }); }
    const behind = (A, B) => A.x1 <= B.x0 + .001 || A.y1 <= B.y0 + .001; // A, B'nin arkasında mı
    const n = items.length, deps = items.map(() => []);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && behind(items[j], items[i]) && !behind(items[i], items[j])) deps[i].push(j);
    const out = [], mark = new Array(n).fill(0);
    const visit = i => { if (mark[i]) return; mark[i] = 1; deps[i].forEach(visit); out.push(items[i]); };
    items.map((it, i) => [i, it.x0 + it.y0]).sort((A, B) => A[1] - B[1]).forEach(([i]) => visit(i));
    return out;
  }

  draw(ctx) {
    const { dpr, vw, vh } = this.g, z = this.zoom;
    ctx.setTransform(dpr * z, 0, 0, dpr * z, (vw / 2 - this.cam.x * z) * dpr, (vh / 2 - this.cam.y * z) * dpr);
    this.drawBackdrop(ctx);
    const s = this.baked.stat; ctx.drawImage(s.cv, s.x, s.y, s.w, s.h);
    const P = new Painter(ctx, 0, 0);
    if (this.highlight) this.drawHighlight(ctx, this.highlight);
    for (const it of this.sorted()) {
      if (it.kind === 'prop') { const sp = it.p.sprite; ctx.drawImage(sp.cv, sp.x, sp.y, sp.w, sp.h); this.room.anim?.(P, it.p.id, this.time, this); }
      else if (it.kind === 'car') { const c = it.c; if (c.x > -1.9 && c.x < this.room.W + .3) { ctx.save(); if (c.x < 0 || c.x + 1.7 > this.room.W) ctx.globalAlpha = .55; if (c.bus) this.drawBus(P, c); else carSprite(P, c.x, c.y, c.col); ctx.restore(); } }
      else { const a = it.a, [wx, wy] = this.tileToWorld(a.x, a.y); if (a.kind === 'cat') drawCat(ctx, wx, wy, a.anim); else if (a.kind === 'box') this.drawBox(P, a); else drawPerson(ctx, wx, wy, a.look, a.anim); }
    }
    this.drawNight(ctx);
    for (const f of this.fx) f.draw(ctx, f);
    if (this.showMarkers) { this.drawNames(ctx); this.drawMarkers(ctx); }
    for (const a of this.actors) if (a.bubble) { const [wx, wy] = this.tileToWorld(a.x, a.y); this.drawBubble(ctx, wx, wy - (a.kind === 'cat' ? 30 : 92 * (a.look?.scale || 1)), a.bubble); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  nightK() { const hr = this.hour ?? 9; return Math.max(0, Math.min(1, (hr - 17) / 2.5)); }
  drawNight(ctx) {
    const k = this.nightK(); if (!k) return;
    const kk = this.room.outdoor ? k : k * .3;
    const [x0, y0] = this.toWorld(0, 0), [x1, y1] = this.toWorld(this.g.vw, this.g.vh);
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgb(${255 - 165 * kk | 0},${255 - 145 * kk | 0},${255 - 80 * kk | 0})`; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.globalCompositeOperation = 'lighter';
    const L = [...(this.room.lights || [])];
    for (const c of this.cars) L.push({ at: [c.dir > 0 ? c.x + 2.4 : c.x - .7, c.y + .45, 0], r: 46, col: '255,236,180', pool: true, a: .5 });
    for (const l of L) {
      const [wx, wy] = this.tileToWorld(...l.at), r = l.r, a = (l.a ?? .4) * (this.room.outdoor ? k : k * .6);
      ctx.save(); ctx.translate(wx, wy); if (l.pool) ctx.scale(1, .5);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${l.col},${a})`); g.addColorStop(1, `rgba(${l.col},0)`);
      ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
    }
    ctx.restore();
  }
  drawBackdrop(ctx) {
    // odanın çevresi: teknik çizim kâğıdı hissi
    const [x0, y0] = this.toWorld(0, 0), [x1, y1] = this.toWorld(this.g.vw, this.g.vh);
    ctx.fillStyle = '#1a1813'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.strokeStyle = 'rgba(224,178,28,.05)'; ctx.lineWidth = 1 / this.zoom; ctx.beginPath();
    for (let gx = Math.floor(x0 / 32) * 32; gx < x1; gx += 32) { ctx.moveTo(gx, y0); ctx.lineTo(gx, y1); }
    for (let gy = Math.floor(y0 / 32) * 32; gy < y1; gy += 32) { ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(224,178,28,.09)'; ctx.beginPath();
    for (let gx = Math.floor(x0 / 160) * 160; gx < x1; gx += 160) { ctx.moveTo(gx, y0); ctx.lineTo(gx, y1); }
    for (let gy = Math.floor(y0 / 160) * 160; gy < y1; gy += 160) { ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); }
    ctx.stroke();
    ctx.font = '700 13px "Barlow Condensed", sans-serif'; ctx.fillStyle = 'rgba(224,178,28,.22)';
    if (innerWidth > 700) ctx.fillText('KAAN TEKNOLOJİ KULÜBÜ · KAMPÜS PLANI · ÖLÇEK 1:50', this.B.x0 + 20, this.B.y1 + 10);
    if (innerWidth > 700) ctx.fillText(this.room.name.toLocaleUpperCase('tr') + ' · ' + (this.room.city || 'ADANA'), this.B.x1 - 170, this.B.y1 + 10);
    const g = ctx.createRadialGradient(16, 60, 200, 16, 60, 700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  drawNames(ctx) {
    ctx.textAlign = 'center'; const pl = this.get('player');
    for (const a of this.actors) {
      if (a.id === 'player' || !a.name || a.kind === 'box') continue;
      const [wx, wy] = this.tileToWorld(a.x, a.y), near = this.nearActor === a.id;
      const dist = pl ? Math.hypot(a.x - pl.x, a.y - pl.y) : 0, goal = this.goals?.has(a.id);
      if (goal && !near) this.drawBang(ctx, wx, wy - 96 * (a.look?.scale || 1) - (a.bubble ? 26 : 0), '!');
      if (dist > 2.4 && !near) continue;
      ctx.textAlign = 'center';
      const label = a.kind === 'cat' ? 'Kedi' : near ? a.name : a.name.split(' ')[0], role = near && a.role ? a.role : '';
      ctx.font = `${near ? 700 : 600} ${near ? 11 : 9.5}px Barlow, sans-serif`; let w = ctx.measureText(label).width;
      if (role) { ctx.font = '500 9px Barlow, sans-serif'; w = Math.max(w, ctx.measureText(role).width); }
      w += 12; const y = wy + 9, hh = role ? 26 : near ? 15 : 13;
      ctx.fillStyle = near ? (goal ? 'rgba(224,178,28,.97)' : 'rgba(243,239,230,.97)') : 'rgba(24,22,18,.62)';
      ctx.beginPath(); ctx.roundRect(wx - w / 2, y, w, hh, 6); ctx.fill();
      ctx.font = `${near ? 700 : 600} ${near ? 11 : 9.5}px Barlow, sans-serif`; ctx.fillStyle = near ? '#16140f' : 'rgba(243,239,230,.92)'; ctx.fillText(label, wx, y + (near ? 11 : 9.6));
      if (role) { ctx.font = '500 9px Barlow, sans-serif'; ctx.fillStyle = '#5d5747'; ctx.fillText(role, wx, y + 22); }
    }
    ctx.textAlign = 'start';
  }
  drawBox(P, a) { P.blob(a.x, a.y, 14, 6, .25); P.box(a.x - .2, a.y - .18, 0, .4, .36, 16, '#b98c58', false); P.box(a.x - .2, a.y - .03, 16, .4, .06, .5, '#d9b31c'); const c = P.I(a.x, a.y, 30 + Math.sin(this.time * 4) * 2); if (!a.opened) { P.x.fillStyle = '#e0b21c'; P.x.font = '700 12px Barlow, sans-serif'; P.x.textAlign = 'center'; P.x.fillText('📦', c[0], c[1]); P.x.textAlign = 'start'; } }
  drawBus(P, c) { P.floorShadow(c.x, c.y, 3.2, .85, .3); P.box(c.x, c.y, 6, 3.2, .85, 38, '#2e7d5b', false); P.box(c.x, c.y, 44, 3.2, .85, 3, '#e8e4d8', false);
    for (let k = 0; k < 5; k++) P.poly([P.I(c.x + .2 + k * .6, c.y + .85, 22), P.I(c.x + .65 + k * .6, c.y + .85, 22), P.I(c.x + .65 + k * .6, c.y + .85, 38), P.I(c.x + .2 + k * .6, c.y + .85, 38)], 'rgba(60,80,95,.85)');
    for (const p of [c.x + .5, c.x + 2.6]) { const w = P.I(p, c.y + .85, 6); P.ell(w[0], w[1], 6, 6, '#1b1b1b'); }
    const s = P.I(c.x + 3.2, c.y + .4, 34); P.x.fillStyle = '#e0b21c'; P.x.font = 'bold 6px Arial'; P.x.fillText('RİNG', s[0] - 12, s[1]); }
  drawBang(ctx, x, y, t) {
    const bob = Math.sin(this.time * 4) * 2.5, yy = y + bob;
    ctx.fillStyle = 'rgba(224,178,28,.25)'; ctx.beginPath(); ctx.arc(x, yy - 9, 13 + Math.sin(this.time * 4) * 2, 0, 7); ctx.fill();
    ctx.fillStyle = '#e0b21c'; ctx.beginPath(); ctx.arc(x, yy - 9, 9, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 4, yy - 2); ctx.lineTo(x, yy + 4); ctx.lineTo(x + 4, yy - 2); ctx.fill();
    ctx.fillStyle = '#16140f'; ctx.font = '800 13px "Barlow Condensed", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, yy - 8.5); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'start';
  }
  drawMarkers(ctx) {
    const pl = this.get('player');
    for (const m of this.room.markers) {
      const [wx, wy] = this.tileToWorld(...m.at), goal = this.goals?.has(m.id), near = this.near === m.id;
      const dist = pl ? Math.hypot(m.at[0] - pl.x, m.at[1] - pl.y) : 0;
      if (!near && dist > 2.6) { if (goal) this.drawBang(ctx, wx, wy, '!'); continue; }
      const bob = goal ? Math.sin(this.time * 4) * 2.5 : 0, y = wy + bob;
      ctx.font = '600 11px Barlow, sans-serif';
      const label = m.label;
      const w = 22 + (label ? ctx.measureText(label).width + 6 : 0), hgt = 20;
      ctx.fillStyle = near ? 'rgba(243,239,230,.98)' : goal ? 'rgba(224,178,28,.95)' : 'rgba(24,22,18,.78)';
      ctx.beginPath(); ctx.roundRect(wx - w / 2, y - hgt, w, hgt, 10); ctx.fill();
      ctx.beginPath(); ctx.moveTo(wx - 4, y); ctx.lineTo(wx, y + 5); ctx.lineTo(wx + 4, y); ctx.fill();
      ctx.font = '12px sans-serif'; ctx.textBaseline = 'middle'; ctx.fillText(m.icon, wx - w / 2 + 5, y - hgt / 2 + 1);
      if (label) { ctx.font = '600 11px Barlow, sans-serif'; ctx.fillStyle = near || goal ? '#16140f' : '#f3efe6'; ctx.fillText(label, wx - w / 2 + 22, y - hgt / 2 + 1); }
      ctx.textBaseline = 'alphabetic';
    }
  }
  drawHighlight(ctx, [i, j]) {
    const P = new Painter(ctx, 0, 0), I = P.I.bind(P), pulse = .35 + Math.sin(this.time * 6) * .15;
    ctx.strokeStyle = `rgba(224,178,28,${pulse + .3})`; ctx.lineWidth = 2; P.path([I(i + .1, j + .1), I(i + .9, j + .1), I(i + .9, j + .9), I(i + .1, j + .9)]); ctx.stroke();
  }
  drawBubble(ctx, x, y, text) {
    ctx.font = '600 11px Barlow, sans-serif';
    const maxW = 150, words = String(text).split(' '), lines = [];
    let cur = '';
    for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; }
    if (cur) lines.push(cur);
    if (lines.length > 3) { lines.length = 3; lines[2] = lines[2].replace(/\s*\S*$/, '') + '…'; }
    const w = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width))) + 14, hh = lines.length * 13 + 7;
    // ekranın içinde tut (kuyruk konuşana bakmaya devam eder)
    const [lo] = this.toWorld(6, 0), [hi] = this.toWorld(this.g.vw - 6, 0);
    const bx = Math.max(lo, Math.min(hi - w, x - w / 2));
    ctx.fillStyle = 'rgba(243,239,230,.96)'; ctx.beginPath(); ctx.roundRect(bx, y - hh - 2, w, hh, 6); ctx.fill();
    const tx = Math.max(bx + 8, Math.min(bx + w - 8, x));
    ctx.beginPath(); ctx.moveTo(tx - 4, y - 2); ctx.lineTo(tx, y + 4); ctx.lineTo(tx + 4, y - 2); ctx.fill();
    ctx.fillStyle = '#16140f'; ctx.textAlign = 'center';
    lines.forEach((l, i) => ctx.fillText(l, bx + w / 2, y - hh + 10 + i * 13));
    ctx.textAlign = 'start';
  }
  // ekran noktasında ne var?
  pick(sx, sy) {
    const [wx, wy] = this.toWorld(sx, sy);
    const hitActors = this.actors.filter(a => { const [ax, ay] = this.tileToWorld(a.x, a.y), sc = a.look?.scale || 1; return (a.kind === 'cat' || a.kind === 'box') ? Math.abs(wx - ax) < 16 && wy < ay + 6 && wy > ay - 30 : Math.abs(wx - ax) < 14 * sc && wy < ay + 4 && wy > ay - 80 * sc; });
    if (hitActors.length) return { type: 'actor', actor: hitActors.sort((A, B) => (B.x + B.y) - (A.x + A.y))[0] };
    const [a, b] = this.worldToTile(wx, wy);
    const T = this.tileToWorld.bind(this);
    for (const p of [...this.room.props].sort((A, B) => (B.fp[0] + B.fp[1]) - (A.fp[0] + A.fp[1]))) {
      if (!p.station) continue; const [px, py, w, d] = p.fp, hh = Math.min(p.h, 80);
      const poly = [T(px, py, hh), T(px + w, py, hh), T(px + w, py), T(px + w, py + d), T(px, py + d), T(px, py + d, hh)];
      if (inPoly(wx, wy, poly)) return { type: 'prop', prop: p };
    }
    for (const [id, d] of Object.entries(this.room.doors)) if (inPoly(wx, wy, d.poly(T))) return { type: 'door', id };
    if (a >= 0 && b >= 0 && a < this.room.W && b < this.room.D) return { type: 'floor', tile: [Math.floor(a), Math.floor(b)] };
    return null;
  }
}
