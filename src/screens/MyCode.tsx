import { useEffect, useState } from 'react'
import { Pencil, QrCode, ScanLine, Share, ShieldCheck, X } from 'lucide-react'
import QRCode from 'qrcode'
import { encodeCard } from '../lib/card-code'
import { go, usePage } from '../lib/router'
import { useStore } from '../lib/store'
import { Avatar } from '../components/ui'

/** My code: a QR that carries only my small card. Drawn on the phone, never uploaded. */
export default function MyCode() {
  usePage('My code')
  const card = useStore((s) => s.card)
  const [svg, setSvg] = useState('')
  const [note, setNote] = useState('')

  useEffect(() => {
    QRCode.toString(encodeCard(card), { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#14161b', light: '#ffffff' } }).then(setSvg)
  }, [card])

  /** Share the QR as an image with the phone's share sheet, or download it where sharing files isn't supported. */
  const share = async () => {
    const url = await QRCode.toDataURL(encodeCard(card), { width: 720, margin: 2, errorCorrectionLevel: 'M' })
    const blob = await (await fetch(url)).blob()
    const file = new File([blob], `${card.name.replace(/\s+/g, '-')}-span-code.png`, { type: 'image/png' })
    const data = { files: [file], title: `${card.name} on Span`, text: 'Scan this in Span to save my card.' }
    try {
      if (navigator.canShare?.(data)) {
        await navigator.share(data)
        return
      }
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return
    }
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.click()
    setNote('QR saved as an image.')
  }

  return (
    <main id="main" className="scanner dark mycode">
      <header className="scanner-top">
        <button className="icon-btn scanner-close" onClick={() => go('/')} aria-label="Close">
          <X size={22} aria-hidden="true" />
        </button>
      </header>

      <section className="code-who" aria-labelledby="code-name">
        <Avatar name={card.name} />
        <h1 id="code-name" tabIndex={-1}>
          {card.name}
        </h1>
        {card.role && <p className="code-role">{card.role}</p>}
        {card.org && <p className="code-org">{card.org}</p>}
      </section>

      <section className="code-card" aria-label="My Span code">
        <div className="qr-box" role="img" aria-label={`QR code with your card, ${card.name}`} dangerouslySetInnerHTML={{ __html: svg }} />
        <p className="meta code-hint">Let someone scan this to save your card</p>
      </section>

      <div className="code-actions">
        <a className="btn btn-ghost-dark" href="#/me">
          <Pencil size={18} aria-hidden="true" /> Edit profile
        </a>
        <button className="btn btn-light" onClick={share}>
          <Share size={18} aria-hidden="true" /> Share QR
        </button>
      </div>
      <p className="code-privacy">
        <ShieldCheck size={16} aria-hidden="true" />
        Only your card is in the code. Nothing is stored on a server.
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {note}
      </p>

      <footer className="scanner-bottom">
        <nav className="scanner-switch" aria-label="Scanner mode">
          <a href="#/scan/camera">
            <ScanLine size={18} aria-hidden="true" /> Scan
          </a>
          <a href="#/scan/code" aria-current="page">
            <QrCode size={18} aria-hidden="true" /> My code
          </a>
        </nav>
      </footer>
    </main>
  )
}
