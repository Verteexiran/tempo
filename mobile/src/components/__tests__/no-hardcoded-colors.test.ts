import { readFileSync, readdirSync } from 'fs'
import { join, extname } from 'path'

const componentsDir = join(__dirname, '..')

const hexRegex = /#([0-9a-fA-F]{3,8})\b/
const rgbRegex = /\brg?ba?\(/

function collectFiles(dir: string): string[] {
  let results: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      results = results.concat(collectFiles(full))
    } else if (extname(full) === '.ts' || extname(full) === '.tsx') {
      results.push(full)
    }
  }
  return results
}

test('no hardcoded hex/rgb colors in src/components; tokens are the only source', () => {
  const files = collectFiles(componentsDir).filter(
    (file) => !file.endsWith('no-hardcoded-colors.test.ts'),
  )
  const violations: string[] = []
  for (const file of files) {
    const content = readFileSync(file, 'utf8')
    content.split('\n').forEach((line, index) => {
      if (hexRegex.test(line) || rgbRegex.test(line)) {
        violations.push(`${file}:${index + 1}`)
      }
    })
  }
  expect(violations).toEqual([])
})
