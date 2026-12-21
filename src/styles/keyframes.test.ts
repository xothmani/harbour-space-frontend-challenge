import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

/**
 * CSS modules rename animation names per file, so `animation: spin` only works when the same
 * file declares `@keyframes spin`. jsdom can't run animations, so this guards that at the source.
 */
const SRC = join(__dirname, '..')
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })

const CSS_KEYWORDS = new Set([
  'none', 'infinite', 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'forwards', 'backwards', 'both',
  'normal', 'reverse', 'alternate', 'alternate-reverse', 'running', 'paused', 'initial', 'inherit', 'unset',
])

const animationNames = (css: string): string[] => {
  const names: string[] = []
  for (const [, value] of css.matchAll(/animation(?:-name)?\s*:\s*([^;}]+)/g)) {
    for (const layer of value.replace(/[\w-]+\([^)]*\)/g, '').split(',')) {
      for (const token of layer.trim().split(/\s+/)) {
        if (token && !/^[\d.]+m?s$/.test(token) && !/^\d+$/.test(token) && !CSS_KEYWORDS.has(token)) names.push(token)
      }
    }
  }
  return names
}

describe('CSS module animations', () => {
  const modules = walk(SRC).filter((f) => f.endsWith('.module.css'))

  it('finds the CSS modules', () => {
    expect(modules.length).toBeGreaterThan(5)
  })

  it.each(modules.map((f) => [f.replace(SRC, 'src'), f]))('%s declares every keyframe it uses', (_label, file) => {
    const css = readFileSync(file, 'utf8')
    const declared = new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]))
    const missing = animationNames(css).filter((n) => !declared.has(n))
    expect(missing).toEqual([])
  })
})
