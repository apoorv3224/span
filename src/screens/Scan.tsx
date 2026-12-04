import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, ExternalLink, MapPin, MessageCircle, Sparkles } from 'lucide-react'
import jsQR from 'jsqr'
import { decodeCode, demoBadgePerson } from '../lib/card-code'
import { usePage } from '../lib/router'
import { ScanBar } from '../components/ScanSwitch'
import { savePerson, type SavedPerson } from '../lib/store'
import { Avatar, OpenToWork } from '../components/ui'

type BarcodeDetectorLike = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> }
type Status = 'starting' | 'scanning' | 'denied' | 'nocamera' | 'found'

/** Full-screen camera scanner. Uses the browser's BarcodeDetector where it exists, otherwise jsQR. */
export default function Scan() {
  usePage('Scan a code')
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const [status, setStatus] = useState<Status>('starting')
  const [found, setFound] = useState<SavedPerson | null>(null)

  const stop = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
  }, [])

  const handle = useCallback(
    (raw: string) => {
      const d = decodeCode(raw)
      const card = d.kind === 'span' ? d.card : demoBadgePerson(d.raw)
      const p = savePerson({ ...card, source: d.kind === 'span' ? 'span' : 'badge', metAt: 'Scanned at CHI 2027' })
      stop()
      navigator.vibrate?.(60)
      setFound(p)
      setStatus('found')
    },
    [stop],
  )

  useEffect(() => {
    if (status !== 'starting') return
    let raf = 0
    let alive = true
    const Detector = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => BarcodeDetectorLike }).BarcodeDetector
    const detector = Detector ? new Detector({ formats: ['qr_code'] }) : null

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) return setStatus('nocamera')
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        if (!alive) return s.getTracks().forEach((t) => t.stop())
        stream.current = s
        const v = video.current!
        v.srcObject = s
        await v.play()
        setStatus('scanning')
        let last = 0
        const tick = async (t: number) => {
          if (!alive) return
          if (t - last > 180 && v.readyState >= 2) {
            last = t
            const code = await read(v)
            if (code && alive) return handle(code)
          }
          raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      } catch (e) {
        const name = (e as DOMException)?.name
        setStatus(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'nocamera')
      }
    }

    async function read(v: HTMLVideoElement): Promise<string | null> {
      if (detector) {
        try {
          const r = await detector.detect(v)
          return r[0]?.rawValue ?? null
        } catch {
          /* fall through to jsQR */
        }
      }
      const c = canvas.current!
      const w = (c.width = Math.min(640, v.videoWidth))
      const h = (c.height = Math.round((v.videoHeight / v.videoWidth) * w))
      const ctx = c.getContext('2d', { willReadFrequently: true })!
      ctx.drawImage(v, 0, 0, w, h)
      const img = ctx.getImageData(0, 0, w, h)
      return jsQR(img.data, w, h, { inversionAttempts: 'dontInvert' })?.data ?? null
    }

    start()
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      stop()
    }
  }, [status, handle, stop])

  const again = () => {
    setFound(null)
    setStatus('starting')
  }

  return (
    <main id="main" className="scanner dark">
      <video ref={video} className="scanner-video" playsInline muted aria-hidden="true" />
      <canvas ref={canvas} hidden />
      <div className="scanner-shade" aria-hidden="true" />

      <ScanBar current="scan" />
      <p className="scanner-hint">Place the code inside the box</p>

      <div className="scan-frame" aria-hidden="true">
        <span className="corner tl" />
        <span className="corner tr" />
        <span className="corner bl" />
        <span className="corner br" />
        {status === 'scanning' && <span className="scan-ray" />}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {status === 'scanning' ? 'Camera on. Point it at a Span code or a CHI badge.' : ''}
      </p>

      {(status === 'denied' || status === 'nocamera') && (
        <div className="scanner-msg" role="alert">
          <p>
            <strong>{status === 'denied' ? 'Camera is blocked' : 'No camera found'}</strong>
          </p>
          <p className="meta">
            {status === 'denied' ? 'Allow camera access for this site in your browser settings, then try again.' : 'Open Span on a phone to scan, or try a demo scan.'}
          </p>
          {status === 'denied' && (
            <button className="btn btn-light btn-sm" onClick={again}>
              Try again
            </button>
          )}
        </div>
      )}

      <footer className="scanner-bottom">
        <button className="btn btn-ghost-dark btn-sm" onClick={() => handle('CHI2027-BADGE-DEMO-' + Date.now() % 3)}>
          <Sparkles size={16} aria-hidden="true" /> Demo scan
        </button>
      </footer>

      {found && (
        <div className="sheet-backdrop" role="presentation">
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="found-title">
            <div className="card-head">
              <span className="done-circle" aria-hidden="true">
                <Check size={20} strokeWidth={3} />
              </span>
              <span className="meta">{found.source === 'span' ? 'Span code' : 'CHI badge (demo)'}</span>
            </div>
            <h2 id="found-title" tabIndex={-1} ref={(el) => el?.focus()}>
              Saved {found.name}
            </h2>
            <div className="found-card">
              <Avatar name={found.name} />
              <div>
                <strong>{found.name}</strong>
                <p className="meta">{[found.role, found.org].filter(Boolean).join(', ')}</p>
                {(found.openToWork || found.linkedin) && (
                  <div className="chips" style={{ marginTop: 6 }}>
                    {found.openToWork && <OpenToWork />}
                    {found.linkedin && (
                      <a className="chip chip-link" href={found.linkedin} target="_blank" rel="noopener noreferrer">
                        LinkedIn <ExternalLink size={13} aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                )}
                {found.from && (
                  <p className="meta" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <MapPin size={14} aria-hidden="true" /> {found.from}
                  </p>
                )}
                {found.languages && found.languages.length > 0 && <p className="meta">Speaks {found.languages.join(', ')}</p>}
                {found.askMeAbout && (
                  <p style={{ display: 'flex', gap: 6, marginTop: 6, fontSize: '0.9375rem' }}>
                    <MessageCircle size={16} aria-hidden="true" style={{ flex: 'none', marginTop: 3 }} />
                    Ask about: {found.askMeAbout}
                  </p>
                )}
              </div>
            </div>
            <div className="sheet-actions">
              <button className="btn btn-soft" onClick={again}>
                Scan another
              </button>
              <a className="btn btn-dark" href="#/saved">
                See saved
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
