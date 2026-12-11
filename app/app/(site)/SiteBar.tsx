import Link from 'next/link'

export default function SiteBar() {
  return (
    <header className="bar">
      <Link href="/" className="pill name">Ali Almutawa</Link>
      <nav className="pill links" aria-label="Site">
        <Link href="/blog">Writing</Link>
        <a href="https://youtube.com/playlist?list=PLDHYmr2pTG4LUtPLCTp8MkSsHBAG-AJNs">Talks</a>
        <a href="https://github.com/AliAlmutawaJr">GitHub</a>
      </nav>
    </header>
  )
}
