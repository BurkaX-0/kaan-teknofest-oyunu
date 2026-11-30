// Ana menü, kayıt yuvaları, ayarlar, yeni oyun (isim + takım)
import { h, layer, panel, toast, removeLayer } from '../ui/ui.js';
import { listSlots, latestSlot, loadSlot, deleteSlot, newGameState, saveSlot, saveSettings, SLOTS, DIFFICULTY } from '../core/state.js';
import { TEAMS } from '../data/characters.js';
import { populate } from './cast.js';
import { seenIntro } from './cinematic.js';

let t = 0;
export function enter(game) {
  t = 0; game.audio.setMode('menu');
  if (game.world.room.id !== 'atolye') game.world.setRoom('atolye');
  populate(game.world, null); game.world.follow = null; game.world.cam.ty = 40;
  render(game);
}

function render(game) {
  const last = latestSlot(), s = last >= 0 ? loadSlot(last) : null;
  const list = h('div', { class: 'list' });
  if (s) list.append(h('button', { class: 'btn red', onclick: () => start(game, last, s) }, 'Devam et', h('small', {}, `${s.name} · ${s.team} · ${chapterName(s)}`)));
  list.append(
    h('button', { class: 'btn' + (s ? '' : ' red'), onclick: () => newGame(game) }, 'Yeni oyun'),
    h('button', { class: 'btn ghost', onclick: () => slots(game) }, 'Kayıtlar'),
    h('button', { class: 'btn ghost', onclick: () => settings(game) }, 'Ayarlar'),
    h('button', { class: 'btn ghost', onclick: () => { game.audio.click(); game.go('cinematic', { next: () => game.go('menu') }); } }, 'Oyun tanıtımı'),
    h('button', { class: 'btn ghost', onclick: () => credits(game) }, 'Emeği geçenler'));
  layer('menu', h('div', { class: 'menu' },
    h('div', { class: 'title' }, h('div', { class: 'kicker' }, 'Adana\'nın Teknoloji Takımı'), h('h1', { html: '<span>KAAN</span>' })),
    list, h('div', { class: 'foot' }, 'Geliştirici: Ahmet Burka Karakış · KAAN Teknoloji Kulübü')));
}

export function chapterName(s) {
  return ['Prolog', '1. Bölüm', '2. Bölüm', '3. Bölüm', '4. Bölüm', 'Serbest sezon'][Math.min(s.chapter, 5)] + ` · ${s.week}. hafta`;
}

function start(game, slot, state) { game.slot = slot; game.state = state; game.audio.click(); game.go('workshop'); }

function newGame(game) {
  game.audio.click();
  let team = 'BARKAN', diff = 'normal', gender = 'erkek';
  const input = h('input', { type: 'text', maxlength: 16, placeholder: 'Örn. Deniz', autocomplete: 'off', 'aria-label': 'Karakter adı' });
  const err = h('div', { class: 'err', role: 'alert' });
  input.addEventListener('input', () => { err.textContent = ''; });
  const teams = h('div', { class: 'grid' }, Object.values(TEAMS).map(T => {
    const b = h('button', { class: 'team' + (T.name === team ? ' sel' : ''), type: 'button' },
      h('div', { class: 'sw', style: `background:${T.color}` }),
      h('div', {}, h('h3', {}, T.name), h('p', {}, T.tag + ' · ' + T.desc)));
    b.addEventListener('click', () => { team = T.name; teams.querySelectorAll('.team').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); game.audio.click(); });
    return b;
  }));
  const chips = h('div', { class: 'chips' }, Object.entries(DIFFICULTY).map(([k, D]) => {
    const c = h('button', { class: 'chip' + (k === diff ? ' sel' : ''), type: 'button' }, D.name);
    c.addEventListener('click', () => { diff = k; chips.querySelectorAll('.chip').forEach(x => x.classList.remove('sel')); c.classList.add('sel'); });
    return c;
  }));
  const genders = h('div', { class: 'chips' }, [['erkek', '👦 Erkek'], ['kiz', '👧 Kız']].map(([k, label]) => {
    const c = h('button', { class: 'chip' + (k === gender ? ' sel' : ''), type: 'button', 'aria-pressed': String(k === gender) }, label);
    c.addEventListener('click', () => { gender = k; genders.querySelectorAll('.chip').forEach(x => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); }); c.classList.add('sel'); c.setAttribute('aria-pressed', 'true'); game.audio.click(); });
    return c;
  }));
  const go = () => {
    const name = input.value.trim().replace(/\s+/g, ' ');
    if (!name) { err.textContent = 'Önce karakterine bir isim ver.'; input.focus(); return; }
    if (name.length < 2) { err.textContent = 'İsim en az 2 harf olmalı.'; input.focus(); return; }
    const all = listSlots(); let slot = all.findIndex(x => !x);
    if (slot < 0) { err.textContent = 'Kayıt yuvaları dolu. "Kayıtlar"dan birini sil.'; return; }
    const st = newGameState(name, team, diff, gender); saveSlot(slot, st);
    removeLayer('panel');
    if (!seenIntro()) { game.slot = slot; game.state = st; game.audio.click(); game.go('cinematic'); }
    else start(game, slot, st);
  };
  input.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  panel({ tape: 'Yeni üye kaydı', title: 'Kulübe hoş geldin', sub: 'Atölyeye girmeden önce birkaç bilgi lazım.',
    body: [h('label', {}, 'Adın'), input, err, h('label', {}, 'Karakterin'), genders, h('label', {}, 'Takımın'), teams, h('label', {}, 'Zorluk'), chips],
    actions: [{ label: 'Atölyeye gir', cls: 'red', onClick: go, close: false }, { label: 'Vazgeç', cls: 'ghost' }] });
}

function slots(game) {
  game.audio.click();
  const all = listSlots();
  panel({ title: 'Kayıtlar', sub: `${SLOTS} kayıt yuvası var. Oyun her 15 saniyede bir ve önemli anlarda kendiliğinden kaydedilir.`,
    body: all.map((s, i) => h('div', { class: 'slot' },
      h('button', { class: 'btn', disabled: s ? false : 'disabled', onclick: () => { removeLayer('panel'); start(game, i, s); } },
        s ? `${s.name} · ${s.team}` : `Yuva ${i + 1} · boş`, h('small', {}, s ? `${chapterName(s)} · ${new Date(s.updatedAt).toLocaleString('tr-TR')}` : '—')),
      s ? h('button', { class: 'btn ghost', style: 'width:auto', 'aria-label': 'Kaydı sil', onclick: () => confirmDelete(game, i, s) }, 'Sil') : null)),
    actions: [{ label: 'Kapat', cls: 'ghost', onClick: () => render(game) }] });
}
function confirmDelete(game, i, s) {
  panel({ title: 'Kayıt silinsin mi?', sub: `<b>${s.name}</b> kaydı kalıcı olarak silinecek. Bu geri alınamaz.`,
    actions: [{ label: 'Evet, sil', cls: 'red', onClick: () => { deleteSlot(i); toast('Kayıt silindi.', 'warn'); render(game); slots(game); } }, { label: 'Vazgeç', cls: 'ghost', onClick: () => slots(game) }] });
}

export function settings(game, onClose) {
  game.audio.click();
  const S = game.settings;
  const range = (k, label) => { const r = h('input', { type: 'range', min: 0, max: 1, step: .05, value: S[k], 'aria-label': label, style: 'width:100%' }); r.addEventListener('input', () => { S[k] = +r.value; game.audio.apply(); if (k === 'music') { S.music > 0 ? (game.audio.init(), game.audio.startMusic()) : game.audio.stopMusic(); } saveSettings(S); }); return [h('label', {}, label), r]; };
  panel({ title: 'Ayarlar', body: [...range('music', 'Müzik'), ...range('sfx', 'Efektler')], actions: [{ label: 'Tamam', cls: 'red', onClick: onClose }], onClose });
}

function credits(game) {
  game.audio.click();
  panel({ tape: 'Emeği geçenler', title: 'Adana\'nın Teknoloji Takımı: KAAN',
    sub: 'KAAN Teknoloji Kulübü\'nün atölye hayatından esinlenen, gayriresmî bir hayran oyunudur.',
    body: [h('div', { html: '<b>Geliştirici:</b> Ahmet Burka Karakış<br><b>Takımlar:</b> KORAL · BARLAS · BARKAN · ERTUĞRUL İDA · TÜRKHAN<br><b>Atölye sakinleri:</b> Görkem Kemal, Mehmet Kuyucu, Ufuk Çana, Yusuf Pıtırlı, Bahakan, Ela, Yiğit Ünlütürk, Burka ve kara kedi<br><br>Resmî bir TEKNOFEST ürünü değildir.' })],
    actions: [{ label: 'Kapat', cls: 'ghost' }] });
}

export function update(game, dt) {
  t += dt; game.world.update(dt);
  game.world.cam.tx = Math.sin(t * .08) * 90 + (game.vw > 900 ? -60 : 0);
}
export function draw(game, ctx) { game.world.draw(ctx); }
export function resize(game) { game.world.resize(); }
