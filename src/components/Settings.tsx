import { useCallback, useState } from 'react'
import { Settings } from 'lucide-react'
import { Sheet } from './Sheet'

/** Placeholder settings: the choices show, but do not change the app yet. */
export function SettingsButton() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const [theme, setTheme] = useState('Light')
  const [lang, setLang] = useState('English')
  return (
    <>
      <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Settings" aria-haspopup="dialog">
        <Settings size={20} aria-hidden="true" />
      </button>
      {open && (
        <Sheet title="Settings" onClose={close}>
          <fieldset className="set-group">
            <legend>Theme</legend>
            {['Light', 'Dark'].map((t) => (
              <button key={t} className={`btn ${theme === t ? 'btn-dark' : 'btn-soft'}`} aria-pressed={theme === t} onClick={() => setTheme(t)}>
                {t} mode
              </button>
            ))}
          </fieldset>
          <label className="set-group set-lang">
            <span>Language</span>
            <select className="input" value={lang} onChange={(e) => setLang(e.target.value)}>
              {['English', 'हिन्दी', '한국어', '中文', 'Español'].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <p className="meta">Preview only. Dark mode and other languages are coming soon.</p>
        </Sheet>
      )}
    </>
  )
}
