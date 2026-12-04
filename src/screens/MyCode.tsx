import { useEffect, useState } from 'react'
import { MapPin, MessageCircle, Pencil, QrCode, ScanLine, ShieldCheck, X } from 'lucide-react'
import QRCode from 'qrcode'
import { encodeCard } from '../lib/card-code'
import { go, usePage } from '../lib/router'
import { useStore } from '../lib/store'

/** My code: a QR that carries only my small card. Drawn on the phone, never uploaded. */
export default function MyCode() {
  usePage('My code')
  const card = useStore((s) => s.card)
  const [svg, setSvg] = useState('')

  useEffect(() => {
    QRCode.toString(encodeCard(card), { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#14161b', light: '#ffffff' } }).then(setSvg)
  }, [card])

  return (
    <main id="main" className="scanner dark mycode">
      <header className="scanner-top">
        <button className="icon-btn scanner-close" onClick={() => go('/')} aria-label="Close">
          <X size={22} aria-hidden="true" />
        </button>
        <div className="scanner-title">
          <h1 tabIndex={-1}>My code</h1>
          <p>Let someone scan this to save your card</p>
        </div>
      </header>

      <section className="code-card" aria-label="My card">
        <div className="qr-box" role="img" aria-label={`QR code with your card: ${card.name}, ${card.role}`} dangerouslySetInnerHTML={{ __html: svg }} />
        <div className="code-info">
          <h2>{card.name}</h2>
          <p className="meta">{card.role}</p>
          {card.from && (
            <p className="meta" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <MapPin size={14} aria-hidden="true" /> {card.from}
            </p>
          )}
          {card.askMeAbout && (
            <p style={{ display: 'flex', gap: 6, fontSize: '0.9375rem' }}>
              <MessageCircle size={16} aria-hidden="true" style={{ flex: 'none', marginTop: 3 }} />
              Ask me about: {card.askMeAbout}
            </p>
          )}
        </div>
        <a className="btn btn-soft btn-sm" href="#/me">
          <Pencil size={16} aria-hidden="true" /> Edit my card
        </a>
        <p className="meta" style={{ display: 'flex', gap: 6, fontSize: '0.8125rem' }}>
          <ShieldCheck size={16} aria-hidden="true" style={{ flex: 'none' }} />
          Only this card is in the code. Nothing is stored on a server.
        </p>
      </section>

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
