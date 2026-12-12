import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

export type PostMeta = { id: string; title: string; description: string; image: string | null }

const dir = path.join(process.cwd(), 'posts')

// Every published post in /posts (top level only; /posts/wip is ignored), newest first.
export function getPosts(): PostMeta[] {
  return fs
    .readdirSync(dir)
    .filter(f => f.endsWith('.md'))
    .map(f => {
      const id = f.replace(/\.md$/, '')
      const { data } = matter(fs.readFileSync(path.join(dir, f), 'utf8'))
      const img = `/images/compressed_${id}.png`
      const image = fs.existsSync(path.join(process.cwd(), 'public', img)) ? img : null
      return { id, title: String(data.title || '').replace(/!$/, ''), description: String(data.description || ''), image }
    })
    .filter(p => p.title.trim() !== '')
    .sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }))
}

export function bandColors(color?: unknown) {
  const c = typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color : '#ff8fc7'
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return { color: c, ink: lum < 0.2 ? '#ffffff' : '#111111' }
}
