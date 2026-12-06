export const $ = (sel, root = document) => root.querySelector(sel)
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)]

/** Escapes text for HTML attributes (exact characters kept). */
export function attr(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

/** Escapes display text. Castling gets non-breaking hyphens so it never wraps. */
export function esc(s) {
  return attr(s).replace(/O-O(-O)?/g, (m) => m.replace(/-/g, '‑'))
}

/** Piece letters in SAN become figurines: Nf3 -> ♘f3. */
const FIG = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' }
export function figurine(san) {
  return esc(san).replace(/^[KQRBN]/, (p) => `<span class="fig">${FIG[p]}</span>`)
}

let toastTimer
export function toast(msg, kind = '') {
  const el = $('#toast')
  el.textContent = msg
  el.className = `toast show ${kind}`
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (el.className = 'toast'), 2200)
}

/**
 * Renders a move list. `plies` = [{san, annotation}], `current` = number of plies played,
 * `onPick(i)` jumps to after ply i (1-based). `startPly` lets lists begin mid-game.
 */
export function moveListHtml(plies, current, { clickable = true, hideFrom = Infinity } = {}) {
  let html = ''
  plies.forEach((p, i) => {
    if (i % 2 === 0) html += `<span class="mv-num">${i / 2 + 1}.</span>`
    const hidden = i >= hideFrom
    const cls = ['mv', i + 1 === current ? 'current' : '', i >= current ? 'future' : '', hidden ? 'hidden' : '', clickable ? 'click' : '']
      .filter(Boolean)
      .join(' ')
    const text = hidden ? '…' : figurine(p.san) + (p.annotation ? `<span class="ann">${esc(p.annotation)}</span>` : '')
    html += `<span class="${cls}" data-ply="${i + 1}">${text}</span>`
  })
  return `<div class="movelist">${html || '<span class="muted">No moves yet</span>'}</div>`
}

export function levelPips(level, max = 5) {
  let s = '<span class="pips" title="Mastery level ' + level + ' of ' + max + '">'
  for (let i = 1; i <= max; i++) s += `<i class="${i <= level ? 'on' : ''}"></i>`
  return s + '</span>'
}

export const sideName = (s) => (s === 'w' ? 'White' : 'Black')
