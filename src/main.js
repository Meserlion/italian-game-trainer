import './styles.css'
import { Board } from './ui/board.js'
import { $, $$ } from './ui/dom.js'
import { repertoire } from './lib/tree.js'
import { Progress } from './lib/progress.js'
import { soundEnabled, setSound } from './ui/sound.js'
import { LearnMode } from './modes/learn.js'
import { DrillMode } from './modes/drill.js'
import { ExploreMode } from './modes/explore.js'
import { ProgressMode } from './modes/progress.js'
import { PuzzleMode } from './modes/puzzles.js'
import { PlayMode } from './modes/play.js'
import { GamesMode } from './modes/games.js'
import { LastGameMode } from './modes/lastgame.js'

const SIDE_KEY = 'italian-trainer.side'

const app = {
  rep: repertoire,
  progress: new Progress(),
  board: new Board($('#board')),
  side: localStorage.getItem(SIDE_KEY) === 'b' ? 'b' : 'w',
  panel: $('#panel'),
  controls: $('#board-controls'),
  mode: null,
  modeName: '',
  /** Switch mode, optionally passing options (e.g. {lineId}). */
  go(name, opts = {}) {
    app.pendingOpts = opts
    if (location.hash !== `#${name}`) location.hash = name
    else route()
  },
  setSide(side) {
    if (side === app.side) return
    app.side = side
    localStorage.setItem(SIDE_KEY, side)
    syncSideButtons()
    app.mode?.onSideChange?.()
  },
}

const MODES = { learn: LearnMode, drill: DrillMode, explore: ExploreMode, puzzles: PuzzleMode, play: PlayMode, progress: ProgressMode, games: GamesMode, last: LastGameMode }

function route() {
  const name = location.hash.slice(1).split('/')[0] || 'learn'
  const Mode = MODES[name] || LearnMode
  const opts = app.pendingOpts || {}
  app.pendingOpts = null
  app.mode?.unmount?.()
  app.board.disableInput()
  app.board.clearAnnotations()
  app.panel.innerHTML = ''
  app.controls.innerHTML = ''
  app.modeName = name
  document.body.dataset.mode = name
  $$('.tabs a').forEach((a) => a.classList.toggle('active', a.dataset.mode === name))
  app.mode = new Mode(app, opts)
  app.mode.mount()
}

function syncSideButtons() {
  $$('.side-toggle button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.side === app.side)))
}

function syncSound() {
  const b = $('#sound-toggle')
  b.textContent = soundEnabled() ? '🔊' : '🔇'
  b.setAttribute('aria-pressed', String(soundEnabled()))
}

$$('.side-toggle button').forEach((b) => b.addEventListener('click', () => app.setSide(b.dataset.side)))
$('#sound-toggle').addEventListener('click', () => {
  setSound(!soundEnabled())
  syncSound()
})

document.addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, select, textarea') || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'm' || e.key === 'M') {
    setSound(!soundEnabled())
    syncSound()
    return
  }
  if (e.key === 'f' || e.key === 'F') {
    app.board.flip()
    return
  }
  if (e.key === '?' || (e.key === '/' && e.shiftKey)) return toggleHelp()
  if (e.key === 'Escape' && !$('#help').hidden) return toggleHelp(false)
  const n = { 1: 'learn', 2: 'drill', 3: 'explore', 4: 'puzzles', 5: 'play', 6: 'progress', 7: 'games', 8: 'last' }[e.key]
  if (n) return app.go(n)
  app.mode?.onKey?.(e)
})

function toggleHelp(show) {
  const el = $('#help')
  el.hidden = show === undefined ? !el.hidden : !show
}
$('#help-btn').addEventListener('click', () => toggleHelp())
$('#help').addEventListener('click', (e) => {
  if (e.target.id === 'help' || e.target.closest('[data-close]')) toggleHelp(false)
})

window.addEventListener('hashchange', route)
syncSideButtons()
syncSound()
route()

// Offline support and "Add to home screen". Only in the built site: in development
// a cache would serve stale files.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}

// Exposed for debugging in the console.
window.__app = app
