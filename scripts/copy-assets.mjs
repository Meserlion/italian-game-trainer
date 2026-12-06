// Copies the cm-chessboard sprites and CSS into public/ so Vite serves them as-is.
// Only what the app uses: CSS and the Wikimedia piece set (CC BY-SA). The Staunty set
// (CC BY-NC-SA) and SCSS sources are left out.
import { cpSync, mkdirSync, rmSync } from 'node:fs'
import { basename } from 'node:path'

const SKIP = (file) => /\.(scss|map)$/.test(file) || basename(file) === 'staunty.svg'

rmSync('public/cm-assets', { recursive: true, force: true })
mkdirSync('public', { recursive: true })
cpSync('node_modules/cm-chessboard/assets', 'public/cm-assets', { recursive: true, filter: (src) => !SKIP(src) })
console.log('cm-chessboard assets copied to public/cm-assets')
