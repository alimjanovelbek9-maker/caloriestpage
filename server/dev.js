import { spawn } from 'node:child_process'

const children = [
  spawn(process.execPath, ['--env-file-if-exists=.env', 'server/index.js'], { stdio: 'inherit' }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1'], { stdio: 'inherit' })
]
let stopping = false

function stop(code) {
  if (stopping) return
  stopping = true
  process.exitCode = code
  for (const child of children) if (!child.killed) child.kill()
}

for (const child of children) {
  child.on('error', error => {
    console.error('Development process failed:', error.message)
    stop(1)
  })
  child.on('exit', (code, signal) => {
    if (!stopping) {
      console.error(`Development process stopped (${signal || code})`)
      stop(code || 1)
    }
  })
}

process.once('SIGINT', () => stop(0))
process.once('SIGTERM', () => stop(0))
