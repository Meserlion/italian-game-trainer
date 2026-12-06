// Copies the cm-chessboard sprites and CSS into public/ so Vite serves them as-is.
import { cpSync, mkdirSync } from 'node:fs'
mkdirSync('public', { recursive: true })
cpSync('node_modules/cm-chessboard/assets', 'public/cm-assets', { recursive: true })
console.log('cm-chessboard assets copied to public/cm-assets')
