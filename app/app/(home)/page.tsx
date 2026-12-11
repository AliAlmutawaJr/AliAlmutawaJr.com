import Script from 'next/script'
import { markup } from './markup'

export default function Home() {
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: markup }} />
      <Script src="/home.js?v=b21ad2a8" strategy="afterInteractive" />
    </>
  )
}
