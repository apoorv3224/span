import { useEffect, useState } from 'react'
import { CalendarPlus, ChevronDown, Download, ExternalLink, Share2 } from 'lucide-react'
import { Sheet } from './Sheet'
import { days } from '../lib/data'
import { planDay, type PlannedBlock } from '../lib/planner'
import { useStore } from '../lib/store'

type Row = { time: string; end: string; title: string; sub: string; alt?: string[]; kind: 'pick' | 'plenary' | 'break' | 'rest' }

function rowsFor(blocks: PlannedBlock[]): Row[] {
  const out: Row[] = []
  for (const b of blocks) {
    const time = b.block.start
    const end = b.block.end
    if (b.block.kind === 'break' || b.block.kind === 'lunch') {
      out.push({ time, end, title: b.block.title ?? (b.block.kind === 'lunch' ? 'Lunch' : 'Coffee break'), sub: '', kind: 'break' })
      continue
    }
    if (b.block.kind === 'evening') {
      for (const s of b.extras) out.push({ time, end, title: s.title, sub: s.room, kind: 'pick' })
      continue
    }
    if (b.rest) out.push({ time, end, title: 'Slot off, a breather', sub: '', kind: 'rest' })
    else if (b.plenary) out.push({ time, end, title: b.plenary.title, sub: b.plenary.room, kind: 'plenary' })
    else if (b.options[0]) out.push({ time, end, title: b.options[0].session.title, sub: b.options[0].session.room, alt: b.options.slice(1).map((o) => `${o.session.title} (${o.session.room})`), kind: 'pick' })
  }
  return out
}

const NAVY = '#10173a'
const YELLOW = '#fdc52c'

/** Wraps text into at most `max` lines that fit `w`. */
function wrap(ctx: CanvasRenderingContext2D, text: string, w: number, max: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const t = line ? `${line} ${word}` : word
    if (ctx.measureText(t).width > w && line) {
      lines.push(line)
      line = word
    } else line = t
  }
  if (line) lines.push(line)
  if (lines.length > max) {
    const cut = lines.slice(0, max)
    let last = cut[max - 1]
    while (ctx.measureText(`${last}…`).width > w && last.length) last = last.slice(0, -1)
    cut[max - 1] = `${last.trimEnd()}…`
    return cut
  }
  return lines
}

function drawMascot(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.lineCap = 'round'
  ctx.strokeStyle = NAVY
  ctx.lineWidth = 4
  for (const d of ['M25 58 Q14 57 7 64', 'M95 58 Q108 52 110 36']) ctx.stroke(new Path2D(d))
  ctx.fillStyle = NAVY
  for (const [cx, cy] of [[7, 64], [110, 36]]) {
    ctx.beginPath()
    ctx.arc(cx, cy, 4, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = YELLOW
  ctx.fill(new Path2D('M12 78 Q60 -6 108 78 L88 78 Q60 34 32 78 Z'))
  ctx.globalAlpha = 0.55
  ctx.strokeStyle = '#e9a800'
  ctx.lineWidth = 3
  ctx.stroke(new Path2D('M32 78 Q60 34 88 78'))
  ctx.globalAlpha = 1
  ctx.strokeStyle = NAVY
  ctx.lineWidth = 3
  for (const d of ['M47 40 q4 -5 8 0', 'M65 40 q4 -5 8 0', 'M54 47 q6 5 12 0']) ctx.stroke(new Path2D(d))
  ctx.fillStyle = '#f28ab8'
  for (const cx of [43, 77]) {
    ctx.beginPath()
    ctx.arc(cx, 47, 3.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = NAVY
  ctx.beginPath()
  ctx.roundRect(4, 76, 112, 9, 4.5)
  ctx.fill()
  ctx.restore()
}

/** Draws one day of the plan as a 1080 wide image, sized for a phone story or chat. */
async function drawDay(dayLabel: string, rows: Row[]): Promise<Blob | null> {
  await document.fonts?.ready
  const font = getComputedStyle(document.body).fontFamily
  const W = 1080
  const P = 72
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  // measure first, then draw
  ctx.font = `700 38px ${font}`
  const heights = rows.map((r) => {
    ctx.font = `700 38px ${font}`
    const n = wrap(ctx, r.title, W - P * 2 - 200, 2).length
    ctx.font = `500 28px ${font}`
    const a = r.alt?.length ? wrap(ctx, `Backups: ${r.alt.join(' · ')}`, W - P * 2 - 200, 2).length : 0
    return 40 + n * 48 + (r.sub ? 44 : 0) + a * 38 + (a ? 8 : 0) + 24
  })
  const H = 380 + heights.reduce((a, b) => a + b, 0) + 150
  c.width = W
  c.height = H

  ctx.fillStyle = '#fff4cc'
  ctx.fillRect(0, 0, W, H)
  drawMascot(ctx, W - P - 190, 70, 1.6)
  ctx.fillStyle = NAVY
  ctx.font = `600 34px ${font}`
  ctx.fillText('My CHI 2027 plan', P, 120)
  ctx.font = `800 76px ${font}`
  ctx.fillText(dayLabel, P, 205)
  ctx.font = `500 34px ${font}`
  ctx.fillStyle = '#474c59'
  ctx.fillText('Pittsburgh', P, 260)

  // white card holding the timeline
  const top = 320
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.roundRect(P - 24, top, W - (P - 24) * 2, H - top - 130, 36)
  ctx.fill()

  let y = top + 40
  const lineX = P + 150
  rows.forEach((r, i) => {
    const h = heights[i]
    // dotted line down to the next row
    if (i < rows.length - 1) {
      ctx.save()
      ctx.setLineDash([4, 10])
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#cfccc3'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(lineX, y + 28)
      ctx.lineTo(lineX, y + h + 8)
      ctx.stroke()
      ctx.restore()
    }
    ctx.fillStyle = r.kind === 'rest' || r.kind === 'break' ? '#fcefd6' : r.kind === 'plenary' ? YELLOW : '#4436c9'
    ctx.strokeStyle = r.kind === 'break' || r.kind === 'rest' ? '#b26b00' : NAVY
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(lineX, y + 16, 12, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#5f6573'
    ctx.font = `600 32px ${font}`
    ctx.fillText(r.time, P, y + 28)

    const tx = lineX + 44
    ctx.fillStyle = r.kind === 'break' || r.kind === 'rest' ? '#5a4a2e' : NAVY
    ctx.font = `${r.kind === 'break' || r.kind === 'rest' ? 600 : 700} 38px ${font}`
    const lines = wrap(ctx, r.title, W - tx - P, 2)
    lines.forEach((l, n) => ctx.fillText(l, tx, y + 30 + n * 48))
    let ly = y + 30 + lines.length * 48 + 4
    if (r.sub) {
      ctx.fillStyle = '#5f6573'
      ctx.font = `500 30px ${font}`
      ctx.fillText(r.sub, tx, ly)
      ly += 44
    }
    if (r.alt?.length) {
      // backups: quieter than the 1st choice
      ctx.fillStyle = '#8a8f9a'
      ctx.font = `500 28px ${font}`
      wrap(ctx, `Backups: ${r.alt.join(' · ')}`, W - tx - P, 2).forEach((l, n) => ctx.fillText(l, tx, ly + 4 + n * 38))
    }
    y += h
  })

  ctx.fillStyle = NAVY
  ctx.font = `700 32px ${font}`
  ctx.fillText('Planned with Span', P, H - 60)
  ctx.fillStyle = '#474c59'
  ctx.font = `500 30px ${font}`
  const tag = 'CHI 2027 · 10 to 14 May'
  ctx.fillText(tag, W - P - ctx.measureText(tag).width, H - 60)

  return new Promise((res) => c.toBlob(res, 'image/png'))
}

const isIOS = typeof navigator !== 'undefined' && /iP(hone|ad|od)/.test(navigator.userAgent)
const notSafari = typeof navigator !== 'undefined' && /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(navigator.userAgent)
const pad = (n: number) => String(n).padStart(2, '0')
/** Pittsburgh in May is UTC-4 (EDT). Writes a UTC time for the calendar file. */
function utc(date: string, hhmm: string) {
  const [y, m, d] = date.split('-').map(Number)
  const [h, mi] = hhmm.split(':').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d, h + 4, mi))
  return `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}T${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}00Z`
}
const esc = (v: string) => v.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')

/** A Google Calendar "add event" link for one session. Opens only when the user taps it. */
function gcalUrl(date: string, r: Row): string {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: r.title,
    dates: `${utc(date, r.time)}/${utc(date, r.end)}`,
    location: `${r.sub}, David L. Lawrence Convention Center, Pittsburgh`,
    details: [r.alt?.length ? `Backups: ${r.alt.join(', ')}` : '', 'Planned with Span'].filter(Boolean).join('\n'),
  })
  return `https://calendar.google.com/calendar/render?${q.toString()}`
}

/** A calendar file (.ics) with one event per planned session. Phones open it in Apple Calendar or Google Calendar. */
function icsFor(date: string, dayId: string, rows: Row[]): string {
  const stamp = utc('2026-12-05', '00:00')
  const ev = rows
    .filter((r) => r.kind === 'pick' || r.kind === 'plenary')
    .map((r, i) => {
      const desc = [r.alt?.length ? `Backups: ${r.alt.join(', ')}` : '', 'Planned with Span'].filter(Boolean).join('\n')
      return [
        'BEGIN:VEVENT',
        `UID:span-${dayId}-${r.time.replace(':', '')}-${i}@span.chi2027`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${utc(date, r.time)}`,
        `DTEND:${utc(date, r.end)}`,
        `SUMMARY:${esc(r.title)}`,
        `LOCATION:${esc(`${r.sub}, David L. Lawrence Convention Center, Pittsburgh`)}`,
        `DESCRIPTION:${esc(desc)}`,
        'END:VEVENT',
      ].join('\r\n')
    })
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Span//CHI 2027//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:CHI 2027', ...ev, 'END:VCALENDAR'].join('\r\n')
}

/** Share or save one day of the plan as an image. Drawn on the phone; nothing is uploaded. */
export function ShareSheet({ dayId, onClose }: { dayId: string; onClose: () => void }) {
  const prefs = useStore((s) => s.prefs)
  const plan = useStore((s) => s.plan)
  const mine = days.filter((d) => prefs.days.includes(d.id))
  const list = mine.length ? mine : days
  const [sel, setSel] = useState(list.some((d) => d.id === dayId) ? dayId : list[0].id)
  const day = list.find((d) => d.id === sel) ?? list[0]
  const [img, setImg] = useState<{ url: string; blob: Blob } | null>(null)
  const [msg, setMsg] = useState('')
  const rows = rowsFor(planDay(day, prefs, plan))
  const summary = rows.map((r) => `${r.time} ${r.title}`).join('. ')
  const key = `${day.id}|${summary}`

  useEffect(() => {
    let url = ''
    let live = true
    setImg(null)
    drawDay(day.label, rows).then((blob) => {
      if (!blob || !live) return
      url = URL.createObjectURL(blob)
      setImg({ url, blob })
    })
    return () => {
      live = false
      if (url) URL.revokeObjectURL(url)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const name = `span-chi-2027-${day.id}.png`
  const file = img ? new File([img.blob], name, { type: 'image/png' }) : null
  const canShare = !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })

  const share = async () => {
    if (!file) return
    try {
      await navigator.share({ files: [file], title: `My CHI 2027 plan, ${day.label}` })
    } catch {
      /* closed the share menu */
    }
  }

  // A real file download works on iPhone too: Safari asks to download it, then opening it offers "Add all" in Calendar.
  // (A data: link does nothing on iPhone, which is why the first version failed there.)
  const addToCalendar = () => {
    const blob = new Blob([icsFor(day.date, day.id, rows)], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `chi-2027-${day.id}.ics`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 60000)
    setMsg(isIOS ? 'Tap Download, then open the file and tap Add all.' : 'Calendar file downloaded. Open it to add the sessions.')
  }

  return (
    <Sheet title="Share your plan" onClose={onClose} className="share-sheet">
      <p className="meta">Pick a day to share as an image or add to your calendar.</p>
      <div className="share-days" role="group" aria-label="Day to share">
        {list.map((d) => (
          <button key={d.id} className="chip" aria-pressed={d.id === day.id} onClick={() => setSel(d.id)}>
            {d.short}
          </button>
        ))}
      </div>
      <div className="share-preview">
        {img ? <img src={img.url} alt={`Your plan for ${day.label}: ${summary}.`} /> : <p className="meta">Making the image…</p>}
      </div>
      <p className="meta share-note">Add to calendar puts your 1st choices in your phone&rsquo;s calendar, with backups in the notes.</p>
      <div className="share-actions">
        {canShare ? (
          <button className="btn btn-dark" onClick={share}>
            <Share2 size={18} aria-hidden="true" /> Share image
          </button>
        ) : (
          <a className="btn btn-dark" href={img?.url} download={name} aria-disabled={!img} onClick={() => setMsg(`Saved ${day.label} as an image.`)}>
            <Download size={18} aria-hidden="true" /> Save image
          </a>
        )}
        <button className="btn btn-soft" onClick={addToCalendar}>
          <CalendarPlus size={18} aria-hidden="true" /> Add to calendar
        </button>
      </div>

      {/* iPhone Chrome and other non-Safari browsers on iPhone can only save the file to Files, not open it in Calendar. */}
      {isIOS && notSafari && <p className="meta share-status warn">In Chrome on iPhone the file only saves to Files. Open Span in Safari to add it to Calendar, or use Google Calendar below.</p>}
      <details className="gcal" open={isIOS && notSafari}>
        <summary>
          <CalendarPlus size={16} aria-hidden="true" /> Add to Google Calendar, one by one
          <ChevronDown size={18} aria-hidden="true" className="chev" />
        </summary>
        <ul>
          {rows
            .filter((r) => r.kind === 'pick' || r.kind === 'plenary')
            .map((r) => (
              <li key={r.time + r.title}>
                <a href={gcalUrl(day.date, r)} target="_blank" rel="noopener noreferrer">
                  <span className="gcal-time">{r.time}</span>
                  <span className="gcal-title">{r.title}</span>
                  <ExternalLink size={14} aria-hidden="true" />
                  <span className="sr-only">(opens Google Calendar in a new tab)</span>
                </a>
              </li>
            ))}
        </ul>
      </details>
      <p className={msg ? 'meta share-status' : 'sr-only'} role="status">
        {msg}
      </p>
    </Sheet>
  )
}
