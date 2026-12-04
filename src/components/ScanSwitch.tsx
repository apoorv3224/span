import { QrCode, ScanLine, X } from 'lucide-react'
import { go } from '../lib/router'

/** Top bar for the scan pages: close, plus the Scan / My code switch that doubles as the page title. */
export function ScanBar({ current }: { current: 'scan' | 'code' }) {
  return (
    <header className="scanner-bar">
      <h1 className="sr-only" tabIndex={-1}>
        {current === 'scan' ? 'Scan a code' : 'My code'}
      </h1>
      <button className="icon-btn scanner-close" onClick={() => go('/')} aria-label="Close">
        <X size={22} aria-hidden="true" />
      </button>
      <nav className="scanner-switch" aria-label="Scan or show my code">
        <a href="#/scan/camera" aria-current={current === 'scan' ? 'page' : undefined}>
          <ScanLine size={18} aria-hidden="true" /> Scan
        </a>
        <a href="#/scan/code" aria-current={current === 'code' ? 'page' : undefined}>
          <QrCode size={18} aria-hidden="true" /> My code
        </a>
      </nav>
    </header>
  )
}
