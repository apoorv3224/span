import { useEffect, useState } from 'react'
import { Pencil, Share, ShieldCheck } from 'lucide-react'
import QRCode from 'qrcode'
import { encodeCard } from '../lib/card-code'
import { usePage } from '../lib/router'
import { ScanBar } from '../components/ScanSwitch'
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

  const country = card.from.split(',').pop()?.trim()
  const facts = [card.role, card.org, country].filter(Boolean)

  return (
    <main id="main" className="scanner dark mycode">
      <ScanBar current="code" />

      <section className="code-sheet" aria-label="My card">
        <div className="code-who">
          <Avatar name={card.name} />
          <h2>{card.name}</h2>
          <ul className="code-facts">
            {facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
        <div className="qr-box" role="img" aria-label={`QR code with your card, ${card.name}`} dangerouslySetInnerHTML={{ __html: svg }} />
        <p className="code-hint">
          <ShieldCheck size={15} aria-hidden="true" /> Only your card is in the code
        </p>
      </section>

      <div className="code-actions">
        <a className="btn btn-light btn-block" href="#/me">
          <Pencil size={18} aria-hidden="true" /> Edit my profile
        </a>
        <button className="link-btn code-share" onClick={share}>
          <Share size={16} aria-hidden="true" /> Share QR as image
        </button>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {note}
      </p>
    </main>
  )
}
