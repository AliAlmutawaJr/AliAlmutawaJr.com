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
