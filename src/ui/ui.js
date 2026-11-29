// DOM arayüz yardımcıları: panel, diyalog, bildirim.
import { drawPortrait } from '../render/people.js';

export const root = () => document.getElementById('ui');

export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}

export function clearUI(keep = []) { [...root().children].forEach(c => { if (!keep.includes(c.dataset.layer)) c.remove(); }); }
export function layer(name, el) { el.dataset.layer = name; root().querySelector(`[data-layer="${name}"]`)?.remove(); root().append(el); return el; }
export function removeLayer(name) { root().querySelector(`[data-layer="${name}"]`)?.remove(); }
export const hasLayer = name => !!root().querySelector(`[data-layer="${name}"]`);

let toastBox = null;
export function toast(msg, kind = '') {
  if (!toastBox || !toastBox.isConnected) { toastBox = h('div', { class: 'toasts', 'aria-live': 'polite' }); toastBox.dataset.layer = 'toasts'; root().append(toastBox); }
  const t = h('div', { class: 'toast ' + kind, html: msg }); toastBox.append(t);
  while (toastBox.children.length > 3) toastBox.firstChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 3200);
}

// Panel: { title, sub, body: Node|[], actions: [{label, sub, cls, onClick, close}] , onClose }
export function panel({ title, sub, tape, body = [], actions = [], onClose, dismiss = true }) {
  const close = () => { removeLayer('panel'); onClose && onClose(); };
  const box = h('div', { class: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': title || '' },
    tape ? h('div', { class: 'tape' }, tape) : null,
    title ? h('h2', {}, title) : null, sub ? h('div', { class: 'sub', html: sub }) : null,
    h('div', { class: 'grid' }, body, actions.map(a => {
      const b = h('button', { class: 'btn ' + (a.cls || ''), disabled: a.disabled ? 'disabled' : false }, a.label, a.sub ? h('small', {}, a.sub) : null);
      b.addEventListener('click', () => { if (a.close !== false) removeLayer('panel'); a.onClick && a.onClick(); });
      return b;
    })));
  const s = h('div', { class: 'scrim', onclick: e => { if (dismiss && e.target === s) close(); } }, box);
  layer('panel', s);
  setTimeout(() => { box.querySelector('input,button')?.focus({ preventScroll: true }); box.scrollTop = 0; }, 30);
  return { close, el: box };
}

// Diyalog: sırayla satırlar; son satırda seçenekler. Promise döner (seçilen değer).
export function dialog(lines, game) {
  return new Promise(res => {
    let i = 0, curChoices = null, advance = null;
    const onKey = e => {
      if (!document.querySelector('[data-layer=dialog]')) return;
      if (curChoices) { const n = parseInt(e.key, 10); if (n >= 1 && n <= curChoices.length) { e.preventDefault(); e.stopImmediatePropagation(); curChoices[n - 1].click(); } return; }
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); advance && advance(); }
    };
    window.addEventListener('keydown', onKey, true);
    const finish = v => { window.removeEventListener('keydown', onKey, true); removeLayer('dialog'); res(v); };
    const show = () => {
      const L = lines[i];
      const cv = h('canvas', { width: 140, height: 140 });
      if (L.look) drawPortrait(cv, L.look);
      const isLast = i === lines.length - 1;
      const ch = (isLast && L.choices) ? h('div', { class: 'ch' }, L.choices.map((c, k) => {
        const b = h('button', { class: 'btn', disabled: c.disabled ? 'disabled' : false }, h('span', { class: 'key' }, String(k + 1)), c.label, c.eff ? h('span', { class: 'eff' }, c.eff) : null);
        b.addEventListener('click', e => { e.stopPropagation(); game?.audio.click(); finish(c.value ?? k); });
        return b;
      })) : null;
      const box = h('div', { class: 'box' }, L.look ? cv : null,
        h('div', { class: 'who' }, L.who || '', L.role ? h('span', {}, L.role) : null),
        h('div', { class: 'txt', html: L.text }), ch,
        ch ? null : h('div', { class: 'more' }, (isLast ? 'kapat' : 'devam') + ' · boşluk ▸'));
      curChoices = ch ? [...ch.querySelectorAll('button')] : null;
      if (!L.look) box.style.paddingLeft = '16px';
      const wrap = h('div', { class: 'dlg', role: 'dialog' }, box);
      advance = ch ? null : () => { game?.audio.click(); i++; if (i < lines.length) show(); else finish(null); };
      if (!ch) wrap.addEventListener('click', advance);
      layer('dialog', wrap);
      setTimeout(() => box.querySelector('button')?.focus(), 30);
    };
    show();
  });
}

export const fmt = n => '₺' + Math.round(n).toLocaleString('tr-TR');
