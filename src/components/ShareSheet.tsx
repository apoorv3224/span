import { useEffect, useState } from 'react'
import { Download, Share2 } from 'lucide-react'
import { Sheet } from './Sheet'
import { days } from '../lib/data'
import { planDay, type PlannedBlock } from '../lib/planner'
import { useStore } from '../lib/store'

type Row = { time: string; title: string; sub: string; kind: 'pick' | 'plenary' | 'break' | 'rest' }

function rowsFor(blocks: PlannedBlock[]): Row[] {
  const out: Row[] = []
  for (const b of blocks) {
    const time = b.block.start
    if (b.block.kind === 'break' || b.block.kind === 'lunch') {
      out.push({ time, title: b.block.title ?? (b.block.kind === 'lunch' ? 'Lunch' : 'Coffee break'), sub: '', kind: 'break' })
      continue
    }
    if (b.block.kind === 'evening') {
      for (const s of b.extras) out.push({ time, title: s.title, sub: s.room, kind: 'pick' })
      continue
    }
    if (b.rest) out.push({ time, title: 'Slot off, a breather', sub: '', kind: 'rest' })
    else if (b.plenary) out.push({ time, title: b.plenary.title, sub: b.plenary.room, kind: 'plenary' })
    else if (b.options[0]) out.push({ time, title: b.options[0].session.title, sub: b.options[0].session.room, kind: 'pick' })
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
    return 40 + n * 48 + (r.sub ? 44 : 0) + 24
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
    if (r.sub) {
      ctx.fillStyle = '#5f6573'
      ctx.font = `500 30px ${font}`
      ctx.fillText(r.sub, tx, y + 30 + lines.length * 48 + 4)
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

  return (
    <Sheet title="Share your plan" onClose={onClose}>
      <p className="meta">Pick a day. Span makes an image of it on your phone, ready to share or save.</p>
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
      <div className="share-actions">
        {canShare && (
          <button className="btn btn-dark" onClick={share}>
            <Share2 size={18} aria-hidden="true" /> Share image
          </button>
        )}
        <a className={`btn ${canShare ? 'btn-soft' : 'btn-dark'}`} href={img?.url} download={name} aria-disabled={!img} onClick={() => setMsg(`Saved ${day.label} as an image.`)}>
          <Download size={18} aria-hidden="true" /> Download {day.short}
        </a>
      </div>
      <p className="sr-only" role="status">
        {msg}
      </p>
    </Sheet>
  )
}
