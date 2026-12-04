import type { ReactNode } from 'react'
import { Check, ChevronLeft, X } from 'lucide-react'

/** Shared frame for step-by-step flows: back, progress, count, Skip, and a sticky Continue. */
export function StepperShell({
  label, step, total, onBack, onSkip, onNext, nextLabel, children,
}: { label: string; step: number; total: number; onBack: () => void; onSkip: () => void; onNext: () => void; nextLabel: string; children: ReactNode }) {
  return (
    <main id="main" className="setup">
      <header className="setup-top">
        <button className="icon-btn setup-back" onClick={onBack} aria-label={step === 0 ? 'Close' : 'Back'}>
          {step === 0 ? <X size={20} aria-hidden="true" /> : <ChevronLeft size={22} aria-hidden="true" />}
        </button>
        <div className="setup-progress" role="progressbar" aria-label={label} aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}>
          <i style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
        <span className="setup-count" aria-hidden="true">
          {step + 1}/{total}
        </span>
        <button className="link-btn setup-skip" onClick={onSkip}>
          Skip
        </button>
      </header>
      <div className="setup-body">{children}</div>
      <footer className="setup-foot">
        <button className="btn btn-dark btn-block" onClick={onNext}>
          {nextLabel}
        </button>
        <p className="meta">Change this anytime. It stays on this phone.</p>
      </footer>
    </main>
  )
}

export function Step({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <>
      <div className="setup-head">
        <h1 tabIndex={-1}>{title}</h1>
        <p className="meta">{hint}</p>
      </div>
      {children}
    </>
  )
}

export function Field({ id, label, optional, children }: { id: string; label: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {optional && <span className="meta">(optional)</span>}
      </label>
      {children}
    </div>
  )
}

export function Option({ on, onClick, icon, children }: { on: boolean; onClick: () => void; icon: ReactNode; children: ReactNode }) {
  return (
    <button className="option-row" role="radio" aria-checked={on} onClick={onClick}>
      <span className="option-icon" aria-hidden="true">
        {icon}
      </span>
      <span style={{ flex: 1 }}>{children}</span>
      <span className="option-dot" aria-hidden="true">
        {on && <Check size={14} strokeWidth={3} />}
      </span>
    </button>
  )
}

export function Success({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div className="sheet-backdrop center" role="presentation">
      <div className="success" role="dialog" aria-modal="true" aria-labelledby="success-title">
        <span className="success-badge" aria-hidden="true">
          <Check size={34} strokeWidth={3} />
        </span>
        <h2 id="success-title" tabIndex={-1} ref={(el) => el?.focus()}>
          {title}
        </h2>
        <p className="meta">{body}</p>
        <div className="success-actions">{children}</div>
      </div>
    </div>
  )
}

export const focusTitle = () => requestAnimationFrame(() => document.querySelector<HTMLElement>('main h1')?.focus())
