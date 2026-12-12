import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import fs from 'fs'
import path from 'path'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import matter from 'gray-matter'
import SiteBar from '../../SiteBar'
import SiteFoot from '../../SiteFoot'
import BigA from '../../BigA'
import { getPosts, bandColors } from '../../posts'

type PostProps = { params: { id: string } }

function readPost(id: string) {
  if (!/^[\w-]+$/.test(id)) return null
  const filePath = path.join(process.cwd(), 'posts', `${id}.md`)
  if (!fs.existsSync(filePath)) return null
  return matter(fs.readFileSync(filePath, 'utf8'))
}

export async function generateMetadata({ params }: PostProps): Promise<Metadata> {
  const { id } = params
  const post = readPost(id)
  if (!post) return { title: 'Post Not Found' }
  const postTitle = post.data.title || id.replace(/-/g, ' ')
  return {
    metadataBase: new URL('https://www.alialmutawajr.com'),
    title: postTitle,
    openGraph: {
      title: postTitle,
      description: post.data.description || 'Check out my latest blog post!',
      images: [`/images/compressed_${id}.png`],
    },
    twitter: { card: 'summary_large_image', images: [`/images/compressed_${id}.png`] },
  }
}

export default async function Post({ params }: PostProps) {
  const { id } = params
  const post = readPost(id)
  if (!post) notFound()
  const { data, content } = post

  const all = getPosts()
  const i = all.findIndex(p => p.id === id)
  const newer = i > 0 ? all[i - 1] : null
  const older = i >= 0 && i < all.length - 1 ? all[i + 1] : null
  const cover = all[i]?.image
  const band = bandColors(data.color)

  return (
    <>
      <SiteBar />
      <section className="band post-head" style={{ '--band': band.color, '--on': band.ink } as React.CSSProperties}>
        <BigA />
        <div className="wrap">
          <Link href="/blog" className="back">← All writing</Link>
          <h1>{String(data.title || '').replace(/!$/, '')}</h1>
          {data.description && <p className="lede">{data.description}</p>}
        </div>
      </section>
      <main className="wrap">
        {cover && <img className="cover" src={cover} alt="" />}
        <article className="prose">
          <ReactMarkdown>{content}</ReactMarkdown>
        </article>
        {(newer || older) && (
          <nav className="more" aria-label="More posts">
            <p className="kicker">Keep reading</p>
            <ul className="rows">
              {[older, newer].filter(Boolean).map(p => (
                <li key={p!.id}>
                  <Link href={`/blog/${p!.id}`}><b>{p!.title}</b><span>{p!.description}</span><em>↗</em></Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </main>
      <SiteFoot />
    </>
  )
}
