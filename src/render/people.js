// Karakter çizimi + animasyon. Koordinatlar ayak noktasına göre (dünya temel pikseli).

function L(x, x1, y1, x2, y2, w, c) { x.lineCap = 'round'; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); }
function E(x, cx, cy, rx, ry, c) { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 7); x.fill(); }

// a: { state:'idle'|'walk'|'dance'|'punch'|'phone'|'film'|'sneak', t, facing: 1|-1, back: bool }
export function drawPerson(x, sx, sy, o, a) {
  const t = a.t || 0, st = a.state || 'idle', k = o.scale || 1;
  // gölge
  x.fillStyle = 'rgba(20,15,10,.28)'; x.beginPath(); x.ellipse(sx + 3, sy, 14 * k, 6 * k, 0, 0, 7); x.fill();
  x.save(); x.translate(sx, sy); x.scale((a.facing || 1) * k, k);
  const walk = st === 'walk' || st === 'sneak', dance = st === 'dance';
  const sw = walk ? Math.sin(t * (st === 'sneak' ? 7 : 11)) : 0;
  const bob = walk ? Math.abs(Math.cos(t * 11)) * 1.6 : dance ? Math.abs(Math.sin(t * 8)) * 5 : Math.sin(t * 2) * .6;
  const crouch = st === 'sneak' ? 6 : 0;
  const Y = -bob + crouch;
  const skin = o.skin || '#d39b76', shirt = o.shirt, pants = o.pants || '#2b2f38';
  // bacaklar
  let l1 = [-4, -2], l2 = [4, -2];
  if (walk) { l1 = [-4 + sw * 6, -2]; l2 = [4 - sw * 6, -2]; }
  if (dance) { const d = Math.sin(t * 8); l1 = [-9 - d * 3, -3 + Math.max(0, d) * -6]; l2 = [9 - d * 3, -3 + Math.max(0, -d) * -6]; }
  L(x, -4, Y - 34, l1[0], l1[1], 7, pants); L(x, 4, Y - 34, l2[0], l2[1], 7, pants);
  E(x, l1[0] - 1, l1[1], 5, 2.6, o.shoes || '#1e1e1e'); E(x, l2[0] + 1, l2[1], 5, 2.6, o.shoes || '#1e1e1e');
  // kollar
  let back = [-21, -46], front = [21, -46];
  if (st === 'idle') { back = [-12, -33 + Math.sin(t * 2) * .5]; front = [12, -33]; }
  if (walk) { back = [-11 - sw * 5, -33]; front = [11 + sw * 5, -33]; }
  if (dance) { const d = Math.sin(t * 8); back = [-22, -76 + d * 8]; front = [22, -48 - d * 12]; }
  if (st === 'punch') { const p = Math.max(0, Math.sin(t * 6)); back = [-12, -34]; front = [16 + p * 8, -62 + p * 30]; }
  if (st === 'phone' || st === 'film') { back = [-10, -34]; front = [6, -62]; }
  if (st === 'sneak') { back = [-16, -40]; front = [18, -44]; }
  const arm = (sx0, e) => { L(x, sx0, Y - 54, e[0], Y + e[1] + bob * .3, 5.5, o.coat || shirt); E(x, e[0], Y + e[1] + bob * .3, 2.8, 2.8, skin); };
  arm(-8, back);
  // gövde (mont varsa uzun)
  const bodyBottom = o.coat ? -22 : -31;
  const top = o.coat || shirt;
  x.fillStyle = top; x.beginPath(); x.moveTo(-10, Y - 59); x.lineTo(10, Y - 59); x.lineTo(o.coat ? 11 : 9, Y + bodyBottom); x.lineTo(o.coat ? -11 : -9, Y + bodyBottom); x.closePath(); x.fill();
  x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.moveTo(2, Y - 59); x.lineTo(10, Y - 59); x.lineTo(o.coat ? 11 : 9, Y + bodyBottom); x.lineTo(2, Y + bodyBottom); x.closePath(); x.fill();
  if (o.coat) { x.fillStyle = shirt; x.fillRect(-3, Y - 58, 6, 22); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(-9, Y - 38, 6, 5); }
  if (o.stripe) { x.fillStyle = o.stripe; x.fillRect(-10, Y - 48, 20, 3); }
  if (o.tie) { x.fillStyle = o.tie; x.beginPath(); x.moveTo(0, Y - 58); x.lineTo(2, Y - 44); x.lineTo(0, Y - 40); x.lineTo(-2, Y - 44); x.closePath(); x.fill(); }
  arm(8, front);
  // aksesuar
  if (o.item === 'phone' || st === 'phone') { x.fillStyle = '#111'; x.fillRect(front[0] - 2, Y + front[1] - 9, 5, 8); x.fillStyle = '#6cc4ff'; x.fillRect(front[0] - 1, Y + front[1] - 8, 3, 6); }
  if (o.item === 'camera' || st === 'film') { x.fillStyle = '#222'; x.fillRect(front[0] - 4, Y + front[1] - 8, 10, 7); E(x, front[0] + 6, Y + front[1] - 4.5, 2.5, 2.5, '#4a4a4a'); }
  if (o.item === 'keys') { x.strokeStyle = '#d8c27a'; x.lineWidth = 1.2; x.beginPath(); x.arc(front[0], Y + front[1] + 4, 2.5, 0, 7); x.stroke(); }
  // boyun + baş
  L(x, 0, Y - 60, 0, Y - 63, 4, skin);
  E(x, 0, Y - 69, 7, 8, skin);
  if (!a.back) {
    x.fillStyle = '#1b1b1b'; x.fillRect(1.5, Y - 71, 1.6, 2); x.fillRect(5, Y - 71, 1.6, 2);
    if (o.beard) { x.fillStyle = o.hair; x.beginPath(); x.ellipse(1, Y - 64, 6.5, 4, 0, 0, Math.PI); x.fill(); }
    if (o.glasses) { x.strokeStyle = '#111'; x.lineWidth = 1; x.strokeRect(.5, Y - 72.5, 3.6, 3); x.strokeRect(4.4, Y - 72.5, 3.6, 3); }
  }
  // saç
  x.fillStyle = o.hair || '#2a1d14';
  const hs = o.hairStyle || 'short';
  if (hs === 'long') { x.beginPath(); x.ellipse(-1, Y - 70, 8.2, 7.5, 0, Math.PI, 0); x.fill(); x.fillRect(-8.2, Y - 70, 5, 13); if (a.back) x.fillRect(-8, Y - 70, 16, 14); }
  else if (hs === 'curly') { for (const [hx, hy] of [[-5, -74], [0, -77], [5, -74], [-6, -69], [6, -70]]) E(x, hx, Y + hy, 4, 4, o.hair); }
  else if (hs === 'cap') { x.beginPath(); x.ellipse(0, Y - 72, 7.8, 6, 0, Math.PI, 0); x.fill(); x.fillRect(a.back ? -12 : 2, Y - 73, 10, 2.6); }
  else if (hs === 'buzz') { x.beginPath(); x.ellipse(0, Y - 71.5, 7.2, 5.5, 0, Math.PI, 0); x.fill(); }
  else { x.beginPath(); x.ellipse(0, Y - 71, 7.6, 6.8, 0, Math.PI, 0); x.fill(); x.fillRect(-7.6, Y - 72, 4, 5); if (a.back) E(x, 0, Y - 68, 7, 6, o.hair); }
  x.restore();
}

export function drawCat(x, sx, sy, a) {
  const t = a.t || 0, st = a.state || 'idle';
  x.fillStyle = 'rgba(20,15,10,.25)'; x.beginPath(); x.ellipse(sx + 2, sy, 13, 4, 0, 0, 7); x.fill();
  x.save(); x.translate(sx, sy); x.scale(a.facing || 1, 1);
  const c = '#161616', walk = st === 'walk', step = walk ? Math.sin(t * 12) * 2 : 0;
  if (st === 'sit') {
    E(x, 0, -9, 7, 9, c); E(x, 3, -20, 5, 4.5, c);
    x.fillStyle = c; x.beginPath(); x.moveTo(0, -23); x.lineTo(1, -29); x.lineTo(4, -23); x.fill(); x.beginPath(); x.moveTo(4, -23); x.lineTo(7, -29); x.lineTo(8, -22); x.fill();
    x.strokeStyle = c; x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-6, -2); x.quadraticCurveTo(-14, 0, -12 + Math.sin(t * 2) * 2, -8); x.stroke();
    x.fillStyle = '#e8c23a'; x.fillRect(5, -21, 1.8, 1.8);
  } else {
    L(x, -6, -5, -6 + step, 0, 2.5, c); L(x, 6, -5, 6 - step, 0, 2.5, c);
    E(x, 0, -7, 11, 5.5, c); E(x, 10, -12, 5, 4.5, c);
    x.fillStyle = c; x.beginPath(); x.moveTo(6, -15); x.lineTo(8, -21); x.lineTo(10, -15); x.fill(); x.beginPath(); x.moveTo(10, -15); x.lineTo(13, -21); x.lineTo(14, -14); x.fill();
    x.strokeStyle = c; x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, -7); x.quadraticCurveTo(-21, -8 + Math.sin(t * 3) * 3, -17, -21); x.stroke();
    x.fillStyle = '#e8c23a'; x.fillRect(11, -13, 1.8, 1.8);
  }
  x.restore();
}

// Konuşan karakterin portresi (diyalog kutusu için)
export function drawPortrait(cv, o) {
  const x = cv.getContext('2d'), s = cv.width / 64;
  x.clearRect(0, 0, cv.width, cv.height); x.save(); x.scale(s * 1.45, s * 1.45);
  drawPerson(x, 22, 88, { ...o, scale: 1 }, { state: 'idle', t: 0, facing: 1 });
  x.restore();
}
