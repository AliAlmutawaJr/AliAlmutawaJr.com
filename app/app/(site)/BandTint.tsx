'use client'
import { useLayoutEffect, useRef } from 'react'

// Fades a header band from the colour of the page you just came from (a post's colour,
// or the Writing pink) to its own colour. Works both ways: into a post and back out.
export default function BandTint({ color, ink }: { color: string; ink: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const band = ref.current?.closest('.band') as HTMLElement | null
    if (!band) return
    let prev: { color: string; ink: string; t: number } | null = null
    try { prev = JSON.parse(sessionStorage.getItem('band') || 'null') } catch {}
    try { sessionStorage.setItem('band', JSON.stringify({ color, ink, t: Date.now() })) } catch {}
    if (!prev || prev.color === color || Date.now() - prev.t > 60000) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    band.style.setProperty('--from-bg', prev.color)
    band.style.setProperty('--from-ink', prev.ink)
    band.classList.remove('tinting')
    void band.offsetWidth
    band.classList.add('tinting')
  }, [color, ink])
  return <span ref={ref} hidden />
}
