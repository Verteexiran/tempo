import fs from 'node:fs'
import path from 'node:path'

function walk(directory: string): string[] {
  const entries: string[] = []
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name)
    if (entry.isDirectory()) entries.push(...walk(full))
    else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) entries.push(full)
  }
  return entries
}

describe('mobile source guards', () => {
  test('source avoids raw colors, logical-property violations, Persian literals, and explicit any', () => {
    const src = path.resolve(__dirname, '..')
    const violations: string[] = []
    for (const file of walk(src)) {
      const relative = path.relative(src, file).replace(/\\/g, '/')
      if (
        relative === 'theme/tokens.ts' ||
        relative === 'i18n/fa.ts' ||
        relative.includes('__tests__/') ||
        relative.includes('/generated/')
      ) {
        continue
      }
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
      lines.forEach((line, index) => {
        const trimmed = line.trim()
        if (/\/\/|\/\*/.test(trimmed) && !trimmed.includes('http')) return
        if (/#[0-9A-Fa-f]{3,8}|rgba?\(/.test(line)) {
          violations.push(`${relative}:${index + 1}: raw color`)
        }
        if (
          /marginLeft|marginRight|paddingLeft|paddingRight|borderLeftWidth|borderRightWidth|\bleft\s*:|\bright\s*:/.test(
            line,
          )
        ) {
          violations.push(`${relative}:${index + 1}: non-logical property`)
        }
        if (/: any\b|\bas any\b|<any>|\bany\[\]/.test(line)) {
          violations.push(`${relative}:${index + 1}: explicit any`)
        }
        if (
          (relative.startsWith('components/') ||
            relative.startsWith('features/') ||
            relative.startsWith('app/')) &&
          /[\u0600-\u06FF]/.test(line)
        ) {
          violations.push(`${relative}:${index + 1}: Persian source literal`)
        }
      })
    }
    expect(violations).toEqual([])
  })
})
