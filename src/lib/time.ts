import { conference, days, toMin } from './data'

/**
 * CHI is in May 2027. Before then, the app runs on a demo clock so anyone can see
 * how Home changes through the week. During CHI week it uses the real time.
 */
export type DemoTime = { id: string; label: string; date: string; time: string }

export const demoTimes: DemoTime[] = [
  { id: 'before', label: 'Day 0', date: '2027-05-09', time: '18:00' },
  { id: 'mon', label: 'Day 1', date: '2027-05-10', time: '08:30' },
  { id: 'tue', label: 'Day 2', date: '2027-05-11', time: '10:50' },
  { id: 'wed', label: 'Day 3', date: '2027-05-12', time: '13:45' },
  { id: 'thu', label: 'Day 4', date: '2027-05-13', time: '10:40' },
  { id: 'fri', label: 'Day 5', date: '2027-05-14', time: '15:50' },
  { id: 'post', label: 'Post CHI', date: '2027-05-15', time: '10:00' },
]

export type Now = { date: string; time: string; minutes: number; dayIndex: number; phase: 'before' | 'during' | 'after'; demo: boolean }

const pad = (n: number) => String(n).padStart(2, '0')

export function resolveNow(demoId: string): Now {
  const real = new Date()
  const realDate = `${real.getFullYear()}-${pad(real.getMonth() + 1)}-${pad(real.getDate())}`
  const dayBefore = '2027-05-09'
  const useReal = realDate >= dayBefore && realDate <= conference.end
  const d = useReal
    ? { date: realDate, time: `${pad(real.getHours())}:${pad(real.getMinutes())}` }
    : demoTimes.find((t) => t.id === demoId) ?? demoTimes[2]
  const dayIndex = days.findIndex((x) => x.date === d.date)
  const phase = d.date < conference.start ? 'before' : d.date > conference.end ? 'after' : 'during'
  return { date: d.date, time: d.time, minutes: toMin(d.time), dayIndex, phase, demo: !useReal }
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function prettyDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return `${WEEKDAYS[dt.getDay()]} ${d} ${MONTHS[m - 1]}`
}

export function greeting(minutes: number) {
  if (minutes < 12 * 60) return 'Good morning'
  if (minutes < 17 * 60) return 'Good afternoon'
  return 'Good evening'
}

export function inLabel(mins: number) {
  if (mins <= 0) return 'now'
  if (mins < 60) return `in ${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `in ${h} h${m ? ` ${m} min` : ''}`
}
