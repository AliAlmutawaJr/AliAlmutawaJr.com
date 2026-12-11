'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { PostMeta } from './posts'

// Rows of posts. On a mouse, hovering a row brings up its cover on a springy card.
export default function PostList({ posts }: { posts: PostMeta[] }) {
  const card = useRef<HTMLDivElement>(null)
  const st = useRef({ px: 0, py: 0, vx: 0, vy: 0, tx: 0, ty: 0, rot: -3, raf: 0, on: false })
  const [img, setImg] = useState<string | null>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const s = st.current
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const step = () => {
      if (reduce) { s.px = s.tx; s.py = s.ty; s.vx = s.vy = 0 }
      else {
        s.vx = (s.vx + (s.tx - s.px) * 0.07) * 0.8; s.vy = (s.vy + (s.ty - s.py) * 0.07) * 0.8
        s.px += s.vx; s.py += s.vy
      }
      const sp = Math.hypot(s.vx, s.vy)
      s.rot += (-3 + Math.max(-16, Math.min(16, s.vx * 0.9)) - s.rot) * 0.25
      if (card.current) card.current.style.transform =
        `translate(${s.px + 36}px, ${s.py - 10}px) translateY(-50%) rotate(${s.rot}deg) scale(${1 + Math.min(sp * 0.005, 0.09)})`
      s.raf = sp > 0.05 || Math.abs(s.tx - s.px) + Math.abs(s.ty - s.py) > 0.4 ? requestAnimationFrame(step) : 0
    }
    const move = (e: PointerEvent) => { s.tx = e.clientX; s.ty = e.clientY; if (s.on && !s.raf) s.raf = requestAnimationFrame(step) }
    const hide = () => { s.on = false; setOn(false) }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('scroll', hide, { passive: true })
    ;(st.current as any).start = (x: number, y: number) => {
      if (!s.on) { s.px = s.tx = x; s.py = s.ty = y; s.vx = s.vy = 0 }
      s.on = true; setOn(true)
      if (!s.raf) s.raf = requestAnimationFrame(step)
    }
    posts.forEach(p => { if (p.image) { const i = new Image(); i.src = p.image } })
    return () => { removeEventListener('pointermove', move); removeEventListener('scroll', hide); cancelAnimationFrame(s.raf) }
  }, [posts])

  const pop = useRef<HTMLImageElement>(null)
  const enter = (p: PostMeta) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !p.image) return
    if (img !== p.image && on && pop.current?.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      pop.current.animate([{ transform: 'scale(.82)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.3,1.9,.45,1)' })
    setImg(p.image)
    ;(st.current as any).start(e.clientX, e.clientY)
  }
  const leave = () => { st.current.on = false; setOn(false) }

  return (
    <>
      <ul className="rows">
        {posts.map(p => (
          <li key={p.id}>
            <Link href={`/blog/${p.id}`} onPointerEnter={enter(p)} onPointerLeave={leave}>
              <b>{p.title}</b>
              <span>{p.description}</span>
              <em>↗</em>
            </Link>
          </li>
        ))}
      </ul>
      <div className={on ? 'peek on' : 'peek'} ref={card} aria-hidden="true">
        {img && <img ref={pop} src={img} alt="" />}
      </div>
    </>
  )
}
