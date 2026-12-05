import type { ReactNode } from 'react'
import { Check, ChevronLeft, Gift, X } from 'lucide-react'
import { Mascot } from './Mascot'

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
        <p className="meta">You can change this anytime</p>
      </footer>
    </main>
  )
}

export function Step({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <>
      <div className="setup-head">
        <h1 tabIndex={-1}>{title}</h1>
        {hint && <p className="meta">{hint}</p>}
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

/** A happy moment: the mascot cheers, and a 4-step bar shows how close the CHI surprise is. */
export function Success({ title, body, done, children }: { title: string; body?: string; done?: number; children: ReactNode }) {
  const total = 4
  return (
    <div className="sheet-backdrop center" role="presentation">
      <div className="success" role="dialog" aria-modal="true" aria-labelledby="success-title">
        <div className="success-hero" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} className={`confetti c${i}`} />
          ))}
          <Mascot pose="cheer" size={150} className="success-mascot" />
        </div>
        <h2 id="success-title" tabIndex={-1} ref={(el) => el?.focus()}>
          {title}
        </h2>
        {body && <p className="success-body">{body}</p>}
        {done !== undefined && (
          <div className="success-steps">
            <div className="steps-bar" aria-hidden="true">
              {Array.from({ length: total }, (_, i) => (
                <span key={i} className={i < done ? 'on' : ''}>
                  {i < done && <Check size={14} strokeWidth={3} />}
                </span>
              ))}
              <span className={`steps-gift${done >= total ? ' on' : ''}`}>
                <Gift size={18} />
              </span>
            </div>
            <p className="success-steps-text">
              {done >= total ? (
                <>
                  <strong>Surprise unlocked!</strong> Pick it up at the reception desk at CHI.
                </>
              ) : (
                <>
                  <strong>
                    {done} of {total} steps done.
                  </strong>{' '}
                  {total - done === 1 ? 'One more' : `${total - done} more`} to unlock your CHI surprise.
                </>
              )}
            </p>
          </div>
        )}
        <div className="success-actions">{children}</div>
      </div>
    </div>
  )
}

export const focusTitle = () => requestAnimationFrame(() => document.querySelector<HTMLElement>('main h1')?.focus())
