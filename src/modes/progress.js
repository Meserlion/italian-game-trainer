import { esc, levelPips, sideName, toast, $$ } from '../ui/dom.js'
import { linesForSide, START_FEN } from '../lib/tree.js'
import { LEVEL_NAMES, describeDue, dayKey } from '../lib/progress.js'

/** Mastery overview for the current side. */
export class ProgressMode {
  constructor(app) {
    this.app = app
    this.confirmReset = false
  }

  mount() {
    this.app.board.setOrientation(this.app.side)
    this.app.board.show(START_FEN, { animated: false })
    this.render()
  }

  onSideChange() {
    this.app.board.setOrientation(this.app.side, true)
    this.render()
  }

  render() {
    const { app } = this
    const lines = linesForSide(app.side)
    const s = app.progress.summary(app.side, lines)
    const act = app.progress.activity()
    const pct = Math.round((lines.reduce((a, l) => a + app.progress.get(app.side, l.id).level, 0) / (lines.length * 5)) * 100)
    app.panel.innerHTML = `
      <div class="panel-head">
        <p class="eyebrow">Progress · as ${sideName(app.side)}</p>
        <h2>Your repertoire</h2>
      </div>
      <div class="stats">
        <div class="stat"><b>${pct}%</b><span>overall mastery</span></div>
        <div class="stat"><b>${act.streak}${act.streak ? ' 🔥' : ''}</b><span>day streak</span></div>
        <div class="stat"><b>${s.mastered}/${s.total}</b><span>lines strong</span></div>
        <div class="stat"><b>${s.due}</b><span>due for review</span></div>
      </div>
      <div class="meter" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      ${app.rep.groups
        .map((g) => {
          const ls = lines.filter((l) => l.group === g.id)
          if (!ls.length) return ''
          return `<section class="group"><h3>${esc(g.name)}</h3>
            <table class="progress-table">
              <tbody>${ls
                .map((l) => {
                  const p = app.progress.get(app.side, l.id)
                  const acc = p.runs ? Math.round((p.clean / p.runs) * 100) + '%' : '—'
                  return `<tr>
                    <td class="pt-name"><button class="link" data-line="${l.id}">${esc(l.name)}</button></td>
                    <td>${levelPips(p.level)}<small>${LEVEL_NAMES[p.level]}</small></td>
                    <td class="pt-num" title="Runs · perfect rate">${p.runs} · ${acc}</td>
                    <td class="pt-due ${p.runs && p.due <= Date.now() ? 'due' : ''}">${p.runs ? describeDue(p.due) : 'new'}</td>
                  </tr>`
                })
                .join('')}</tbody>
            </table></section>`
        })
        .join('')}
      <div class="panel-actions">
        <button class="btn primary" data-act="drill">Drill due lines</button>
        <button class="btn danger-ghost" data-act="reset">${this.confirmReset ? 'Click again to erase all progress' : 'Reset progress'}</button>
      </div>
      <div class="backup">
        <p class="muted small">Progress is saved in this browser only. Back it up to move it to another device or keep it safe.</p>
        <div class="panel-actions">
          <button class="btn" data-act="export">Download backup</button>
          <button class="btn" data-act="import">Restore from file</button>
          <input type="file" accept=".json,application/json" data-ref="file" hidden>
        </div>
      </div>`
    $$('[data-line]', app.panel).forEach((b) => b.addEventListener('click', () => app.go('learn', { lineId: b.dataset.line })))
    app.panel.querySelector('[data-act=drill]').addEventListener('click', () => app.go('drill'))
    app.panel.querySelector('[data-act=export]').addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([app.progress.export()], { type: 'application/json' }))
      const a = Object.assign(document.createElement('a'), { href: url, download: `italian-trainer-progress-${dayKey(Date.now())}.json` })
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    })
    const file = app.panel.querySelector('[data-ref=file]')
    app.panel.querySelector('[data-act=import]').addEventListener('click', () => file.click())
    file.addEventListener('change', async () => {
      const f = file.files[0]
      if (!f) return
      try {
        const n = app.progress.import(await f.text())
        toast(`Progress restored: ${n} line${n === 1 ? '' : 's'}`, 'good')
        this.render()
      } catch (err) {
        toast(err.message, 'bad')
      }
    })
    app.panel.querySelector('[data-act=reset]').addEventListener('click', () => {
      if (this.confirmReset) {
        app.progress.reset()
        this.confirmReset = false
      } else {
        this.confirmReset = true
        setTimeout(() => {
          if (this.confirmReset) {
            this.confirmReset = false
            if (app.mode === this) this.render()
          }
        }, 4000)
      }
      this.render()
    })
  }
}
