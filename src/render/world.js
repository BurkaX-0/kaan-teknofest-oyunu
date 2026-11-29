// Atölye dünyası: kamera, derinlik sıralı çizim, yürüme ızgarası, karakterler.
import { bakeRoom, ROOM, PROPS, blockedGrid, MARKERS } from './room.js';
import { drawPerson, drawCat } from './people.js';
import { Painter } from './iso.js';

const ROOM_BOUNDS = { x0: -290, x1: 320, y0: -195, y1: 290 };
const DOOR_POLYS = T => ({
  ucus: [T(7.2, 0), T(8.25, 0), T(8.25, 0, 104), T(7.2, 0, 104)],
  cikis: [T(0, 6.2), T(0, 7.45), T(0, 7.45, 104), T(0, 6.2, 104)]
});
function inPoly(x, y, p) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (((p[i][1] > y) !== (p[j][1] > y)) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
}

export class World {
  constructor(game) {
    this.g = game; this.actors = []; this.baked = null; this.zoom = 1; this.cam = { x: 16, y: 48, tx: 16, ty: 48 };
    this.grid = blockedGrid(); this.fx = []; this.time = 0; this.follow = null; this.highlight = null;
  }
  resize() {
    const { vw, vh, dpr } = this.g;
    const fit = Math.min(vw / (ROOM_BOUNDS.x1 - ROOM_BOUNDS.x0), (vh - 30) / (ROOM_BOUNDS.y1 - ROOM_BOUNDS.y0));
    this.zoom = vw < vh ? Math.min(1.15, Math.max(fit, vh * .7 / 485)) : Math.min(1.6, fit);
    this.baked = bakeRoom(this.zoom, dpr, this.g.assets);
  }
  viewW() { return this.g.vw / this.zoom; }
  // ekran <-> dünya
  toScreen(wx, wy) { return [(wx - this.cam.x) * this.zoom + this.g.vw / 2, (wy - this.cam.y) * this.zoom + this.g.vh / 2]; }
  toWorld(sx, sy) { return [(sx - this.g.vw / 2) / this.zoom + this.cam.x, (sy - this.g.vh / 2) / this.zoom + this.cam.y]; }
  tileToWorld(a, b, c = 0) { return [(a - b) * 32, (a + b) * 16 - c]; }
  worldToTile(wx, wy) { return [(wx / 32 + wy / 16) / 2, (wy / 16 - wx / 32) / 2]; }
  walkable(i, j) { return i >= 0 && j >= 0 && i < ROOM.W && j < ROOM.D && !this.grid[i][j]; }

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
    const half = this.viewW() / 2, lo = ROOM_BOUNDS.x0 + half, hi = ROOM_BOUNDS.x1 - half;
    if (this.follow && !this.manual) this.cam.tx = this.tileToWorld(this.follow.x, this.follow.y)[0];
    if (this.follow) this.cam.tx = lo > hi ? (ROOM_BOUNDS.x0 + ROOM_BOUNDS.x1) / 2 : Math.max(lo, Math.min(hi, this.cam.tx));
    this.cam.x += (this.cam.tx - this.cam.x) * Math.min(1, dt * 4);
    this.cam.y += (this.cam.ty - this.cam.y) * Math.min(1, dt * 4);
    this.fx = this.fx.filter(f => (f.life -= dt) > 0);
  }

  // Derinlik sıralaması: kutu A, B'nin önündeyse B önce çizilir
  sorted() {
    const items = [];
    for (const p of this.baked.props) { const [a, b, w, d] = p.fp; items.push({ kind: 'prop', p, x0: a, x1: a + w, y0: b, y1: b + d }); }
    for (const a of this.actors) items.push({ kind: 'actor', a, x0: a.x - .2, x1: a.x + .2, y0: a.y - .2, y1: a.y + .2 });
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
      if (it.kind === 'prop') { const sp = it.p.sprite; ctx.drawImage(sp.cv, sp.x, sp.y, sp.w, sp.h); this.animProp(P, it.p.id); }
      else { const a = it.a, [wx, wy] = this.tileToWorld(a.x, a.y); a.kind === 'cat' ? drawCat(ctx, wx, wy, a.anim) : drawPerson(ctx, wx, wy, a.look, a.anim); }
    }
    for (const f of this.fx) f.draw(ctx, f);
    if (this.showMarkers) { this.drawNames(ctx); this.drawMarkers(ctx); }
    for (const a of this.actors) if (a.bubble) { const [wx, wy] = this.tileToWorld(a.x, a.y); this.drawBubble(ctx, wx, wy - (a.kind === 'cat' ? 30 : 92 * (a.look?.scale || 1)), a.bubble); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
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
    ctx.fillText('KAAN TEKNOLOJİ KULÜBÜ · ATÖLYE PLANI · ÖLÇEK 1:50', -270, 300);
    ctx.fillText('ADANA', 250, -170);
    const g = ctx.createRadialGradient(16, 60, 200, 16, 60, 700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  drawNames(ctx) {
    ctx.textAlign = 'center';
    for (const a of this.actors) {
      if (a.id === 'player' || !a.name) continue;
      const [wx, wy] = this.tileToWorld(a.x, a.y), near = this.nearActor === a.id;
      const label = a.kind === 'cat' ? 'Kedi' : a.name.split(' ')[0];
      ctx.font = `${near ? 700 : 600} ${near ? 11 : 9.5}px Barlow, sans-serif`;
      const w = ctx.measureText(label).width + 10, y = wy + 9;
      ctx.fillStyle = near ? 'rgba(243,239,230,.97)' : 'rgba(24,22,18,.62)';
      ctx.beginPath(); ctx.roundRect(wx - w / 2, y, w, near ? 15 : 13, 6); ctx.fill();
      ctx.fillStyle = near ? '#16140f' : 'rgba(243,239,230,.92)'; ctx.fillText(label, wx, y + (near ? 11 : 9.6));
      if (near && a.role) { ctx.font = '500 9px Barlow, sans-serif'; ctx.fillStyle = 'rgba(243,239,230,.85)'; ctx.fillText(a.role, wx, y + 26); }
    }
    ctx.textAlign = 'start';
  }
  drawMarkers(ctx) {
    const small = this.g.vw < 700;
    for (const m of MARKERS) {
      const [wx, wy] = this.tileToWorld(...m.at), goal = this.goals?.has(m.id), near = this.near === m.id;
      const bob = goal ? Math.sin(this.time * 4) * 2.5 : 0, y = wy + bob;
      ctx.font = '600 11px Barlow, sans-serif';
      const label = (small && !near && !goal) ? '' : m.label;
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
  animProp(P, id) {
    const t = this.time, x = P.x;
    if (id === 'yazici') { const p = P.I(4.85, .9, 96); x.fillStyle = Math.sin(t * 5) > 0 ? '#7bff8a' : '#2a5'; x.fillRect(p[0] - 3, p[1], 3, 2); const n = P.I(4.5 + Math.sin(t * 2.3) * .2, .55, 66); x.fillStyle = '#ddd'; x.fillRect(n[0] - 3, n[1], 6, 3); }
    if (id === 'cay') { x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.5; for (let k = 0; k < 2; k++) { const p = P.I(8.42, 4.42, 58), o = ((t * 18 + k * 12) % 24); x.beginPath(); x.moveTo(p[0] + k * 3, p[1] - o); x.quadraticCurveTo(p[0] + 4 + k * 3, p[1] - o - 5, p[0] + k * 3, p[1] - o - 10); x.stroke(); } }
    if (id === 'yazilim') { const p = P.I(2.4, .25, 62); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(p[0] + 2, p[1] + 2 + ((t * 8) | 0) % 8, 10, 1); }
  }
  drawBubble(ctx, x, y, text) {
    ctx.font = '600 11px Barlow, sans-serif'; const w = Math.min(160, ctx.measureText(text).width + 14);
    ctx.fillStyle = 'rgba(243,239,230,.96)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 22, w, 20, 6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 4, y - 2); ctx.lineTo(x, y + 4); ctx.lineTo(x + 4, y - 2); ctx.fill();
    ctx.fillStyle = '#16140f'; ctx.textAlign = 'center'; ctx.fillText(text, x, y - 8, 150); ctx.textAlign = 'start';
  }
  // ekran noktasında ne var?
  pick(sx, sy) {
    const [wx, wy] = this.toWorld(sx, sy);
    const hitActors = this.actors.filter(a => { const [ax, ay] = this.tileToWorld(a.x, a.y), sc = a.look?.scale || 1; return a.kind === 'cat' ? Math.abs(wx - ax) < 16 && wy < ay + 4 && wy > ay - 26 : Math.abs(wx - ax) < 14 * sc && wy < ay + 4 && wy > ay - 80 * sc; });
    if (hitActors.length) return { type: 'actor', actor: hitActors.sort((A, B) => (B.x + B.y) - (A.x + A.y))[0] };
    const [a, b] = this.worldToTile(wx, wy);
    const T = this.tileToWorld.bind(this);
    for (const p of [...PROPS].sort((A, B) => (B.fp[0] + B.fp[1]) - (A.fp[0] + A.fp[1]))) {
      if (!p.station) continue; const [px, py, w, d] = p.fp, hh = Math.min(p.h, 80);
      const poly = [T(px, py, hh), T(px + w, py, hh), T(px + w, py), T(px + w, py + d), T(px, py + d), T(px, py + d, hh)];
      if (inPoly(wx, wy, poly)) return { type: 'prop', prop: p };
    }
    for (const [id, poly] of Object.entries(DOOR_POLYS(T))) if (inPoly(wx, wy, poly)) return { type: 'door', id };
    if (a >= 0 && b >= 0 && a < ROOM.W && b < ROOM.D) return { type: 'floor', tile: [Math.floor(a), Math.floor(b)] };
    return null;
  }
}
