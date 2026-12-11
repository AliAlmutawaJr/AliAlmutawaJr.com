import SiteBar from '../SiteBar'
import SiteFoot from '../SiteFoot'
import BigA from '../BigA'
import PostList from '../PostList'
import { getPosts } from '../posts'

export default function Blog() {
  const posts = getPosts()
  return (
    <>
      <SiteBar />
      <section className="band">
        <BigA />
        <div className="wrap">
          <p className="kicker">Writing</p>
          <h1>Notes from building a language</h1>
          <p className="lede">Problems, dead ends and design decisions from building Pie.</p>
        </div>
      </section>
      <main className="wrap list">
        <PostList posts={posts} />
      </main>
      <SiteFoot />
    </>
  )
}
