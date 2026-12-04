// Generates realistic DEMO data for Span: data/programme.json.
// The CHI 2027 programme is not published yet, so every session, talk and person here is invented.
// Run: node scripts/make-programme.mjs
import { writeFileSync } from 'node:fs'

let seed = 2027
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const pick = (a) => a[Math.floor(rand() * a.length)]
const take = (a, n) => { const c = [...a], out = []; while (out.length < n && c.length) out.push(c.splice(Math.floor(rand() * c.length), 1)[0]); return out }

const topics = [
  { id: 'ai', name: 'AI and LLMs' },
  { id: 'health', name: 'Health and wellbeing' },
  { id: 'learn', name: 'Learning and education' },
  { id: 'sustain', name: 'Sustainability and climate' },
  { id: 'privacy', name: 'Privacy, security, safety' },
  { id: 'xr', name: 'VR, AR and XR' },
  { id: 'access', name: 'Accessibility and disability' },
  { id: 'fab', name: 'Haptics, wearables, making' },
  { id: 'games', name: 'Games and play' },
  { id: 'viz', name: 'Data visualisation' },
  { id: 'older', name: 'Older adults' },
  { id: 'design', name: 'Design methods', hidden: true },
]

const sessionTitles = {
  access: ['Blind and low-vision navigation', 'Sign language and Deaf communities', 'Accessible creative tools', 'Ageing and independence', 'Neurodiversity at work and school', 'Accessible data and charts', 'Captioning and audio access', 'Disability-led design'],
  ai: ['Writing with AI', 'Trust and reliance on AI', 'AI for creative work', 'Explaining AI decisions', 'Agents that act for us', 'Coding with AI assistants', 'Evaluating large language models with people', 'AI in everyday life'],
  health: ['Mental health and support', 'Living with chronic illness', 'Sleep, stress and rest', 'Care work and caregivers', 'Digital health in the Global South', 'Wearables and the body', 'Clinicians and AI tools', 'Reproductive and family health'],
  viz: ['Charts people trust', 'Visual analytics at scale', 'Data stories and journalism', 'Uncertainty you can see', 'Personal data dashboards', 'Maps and spatial data'],
  learn: ['Learning to program', 'AI in the classroom', 'Children and families', 'Teaching HCI', 'Informal and museum learning', 'Language learning tools'],
  older: ['Ageing in place', 'Older adults and technology', 'Care and connection in later life', 'Memory and everyday tools', 'Designing with older adults', 'Grandparents online'],
  xr: ['Haptics in virtual reality', 'Mixed reality at work', 'Avatars and presence', 'Locomotion and motion sickness', 'AR in public space'],
  privacy: ['Privacy in the smart home', 'Online harassment and safety', 'Security that people use', 'Children and teen safety online', 'Data rights and consent'],
  sustain: ['Climate and energy at home', 'Repair, reuse and longevity', 'Food systems and farming', 'Designing for more than humans'],
  design: ['Research through design', 'Participatory and co-design', 'Speculative futures', 'Methods for studying AI products', 'Design practice in industry'],
  games: ['Play and wellbeing', 'Game design and players', 'Esports and streaming', 'Playful public spaces'],
  fab: ['Shape-changing interfaces', 'Textiles and soft electronics', 'Personal fabrication', 'Craft and computing'],
}

const talkBits = {
  access: ['a talking map for blind travellers', 'audio descriptions of charts', 'screen reader shortcuts for code editors', 'tactile graphics made on demand', 'sign language avatars', 'captions people can trust in meetings', 'smart canes in busy stations', 'accessible video games for low vision players'],
  ai: ['how writers keep their voice with AI', 'when people over-trust chatbots', 'AI feedback on design sketches', 'showing why a model said no', 'browser agents that book travel', 'pair programming with an assistant', 'measuring helpfulness with real users', 'AI help in family group chats'],
  health: ['peer support apps for anxiety', 'tracking pain with a body map', 'a calm wind-down routine for sleep', 'tools for family caregivers', 'community health workers and phones', 'smart rings and stress', 'doctors reviewing AI notes', 'period tracking and privacy'],
  viz: ['charts that admit what they do not know', 'dashboards for city budgets', 'scrollytelling in the newsroom', 'error bars people read correctly', 'step counts that motivate', 'maps of flood risk'],
  learn: ['first-year students debugging', 'teachers grading with AI help', 'parents and kids coding together', 'studio teaching for HCI', 'museum guides on the phone', 'speaking practice with a tutor bot'],
  older: ['smart speakers for people living alone', 'video calls with grandchildren', 'fall alerts people actually wear', 'memory aids for early dementia', 'older adults learning to spot scams', 'co-designing a tablet for care homes'],
  xr: ['feeling textures in VR', 'mixed reality for surgeons', 'avatars that look like you', 'walking in VR without feeling sick', 'AR signs in train stations'],
  privacy: ['smart speakers and guests', 'blocking tools for harassment', 'passkeys for older adults', 'teens and location sharing', 'consent screens people read'],
  sustain: ['home energy feedback', 'repair cafes and phones', 'farmers and weather apps', 'designing with bees and trees'],
  design: ['diaries as a design method', 'co-design with care home residents', 'design fiction about cities', 'testing AI features before launch', 'how designers work with data scientists'],
  games: ['games for recovery after surgery', 'players who build their own levels', 'what streamers want from chat', 'playful bus stops'],
  fab: ['furniture that changes shape', 'knitted touch sensors', 'printing your own phone grip', 'weaving with conductive thread'],
}
const verbs = ['Understanding', 'Designing', 'Exploring', 'Supporting', 'Rethinking', 'Studying', 'Building', 'Evaluating']
const cap = (s) => s[0].toUpperCase() + s.slice(1)

const first = ['Aisha', 'Mateo', 'Priya', 'Lukas', 'Nomvula', 'Wei', 'Sofia', 'Kwame', 'Hana', 'Diego', 'Amara', 'Jonas', 'Yuki', 'Fatima', 'Liam', 'Thandiwe', 'Arjun', 'Elena', 'Omar', 'Mei', 'Ravi', 'Chiara', 'Tomás', 'Leila', 'Sven', 'Ana', 'Ji-woo', 'Noah', 'Ifeoma', 'Kai']
const last = ['Rahman', 'Silva', 'Nair', 'Becker', 'Dlamini', 'Zhang', 'Rossi', 'Mensah', 'Sato', 'Herrera', 'Okafor', 'Lindqvist', 'Tanaka', 'Haddad', 'Murphy', 'Ndlovu', 'Kapoor', 'Petrova', 'Farouk', 'Chen', 'Iyer', 'Bianchi', 'García', 'Karimi', 'Berg', 'Costa', 'Lee', 'Cohen', 'Eze', 'Müller']
const orgs = ['Carnegie Mellon University', 'University of Washington', 'KAIST', 'University of Cape Town', 'ETH Zürich', 'Microsoft Research', 'Google', 'University of Tokyo', 'TU Delft', 'IIT Bombay', 'University of Toronto', 'Aalto University', 'Tsinghua University', 'Georgia Tech', 'Adobe Research', 'University College London', 'Seoul National University', 'University of Nairobi', 'Apple', 'University of Melbourne']
const person = () => { const f = pick(first), l = pick(last); return { name: `${f} ${l}`, org: pick(orgs) } }

const rooms = [
  { room: 'Room 301', level: 'Level 3', seats: 450, walkMin: 3 },
  { room: 'Room 302', level: 'Level 3', seats: 300, walkMin: 3 },
  { room: 'Room 306', level: 'Level 3', seats: 60, walkMin: 4 },
  { room: 'Room 311', level: 'Level 3', seats: 220, walkMin: 5 },
  { room: 'Room 315', level: 'Level 3', seats: 120, walkMin: 6 },
  { room: 'Room 319', level: 'Level 3', seats: 80, walkMin: 7 },
  { room: 'Hall A', level: 'Level 1', seats: 1200, walkMin: 6 },
]
const ballroom = { room: 'Spirit of Pittsburgh Ballroom', level: 'Level 4', seats: 2400, walkMin: 5 }
const hallB = { room: 'Hall B foyer', level: 'Level 1', seats: 300, walkMin: 5 }

const days = [
  { id: 'mon', date: '2027-05-10', short: 'Mon', label: 'Monday 10 May' },
  { id: 'tue', date: '2027-05-11', short: 'Tue', label: 'Tuesday 11 May' },
  { id: 'wed', date: '2027-05-12', short: 'Wed', label: 'Wednesday 12 May' },
  { id: 'thu', date: '2027-05-13', short: 'Thu', label: 'Thursday 13 May' },
  { id: 'fri', date: '2027-05-14', short: 'Fri', label: 'Friday 14 May' },
]
const skeleton = [
  { id: 's1', start: '09:00', end: '10:30', kind: 'session' },
  { id: 'b1', start: '10:30', end: '11:15', kind: 'break', title: 'Coffee break' },
  { id: 's2', start: '11:15', end: '12:45', kind: 'session' },
  { id: 'l1', start: '12:45', end: '14:15', kind: 'lunch', title: 'Lunch' },
  { id: 's3', start: '14:15', end: '15:45', kind: 'session' },
  { id: 'b2', start: '15:45', end: '16:30', kind: 'break', title: 'Coffee break' },
  { id: 's4', start: '16:30', end: '18:00', kind: 'session' },
]

// Plenary and special items. key = day.block
const special = {
  'mon.s1': { title: 'Opening keynote: Computing with care', type: 'Keynote', bigMoment: true, plenary: true, where: ballroom, speaker: { name: 'Dr. Rosa Alvarez', org: 'University of Pittsburgh' }, summary: 'CHI opens. One talk for everyone on how technology can take better care of people.' },
  'tue.s4': { title: 'SIGCHI Awards', type: 'Awards', bigMoment: true, plenary: true, where: ballroom, summary: 'The community celebrates this year’s award winners: lifetime research, practice and service.' },
  'wed.s1': { title: 'Keynote: Bridges between people and machines', type: 'Keynote', bigMoment: true, plenary: true, where: ballroom, speaker: { name: 'Prof. Kofi Asante', org: 'University of Ghana' }, summary: 'A talk about what Pittsburgh’s bridges can teach us about connecting people, places and AI.' },
  'thu.s2': { title: 'Best Paper Awards session', type: 'Awards', bigMoment: true, plenary: true, where: hallB.room ? rooms[6] : ballroom, summary: 'Short talks from this year’s Best Paper winners, with the awards handed out on stage.' },
  'fri.s4': { title: 'Closing keynote and CHI 2028 reveal', type: 'Keynote', bigMoment: true, plenary: true, where: ballroom, speaker: { name: 'Dr. Mina Cho', org: 'KAIST' }, summary: 'The last talk of CHI 2027, then the reveal of where CHI goes next year.' },
}
// Newcomer sessions that sit among parallel options
const newcomerSessions = {
  'mon.s3': { title: 'CHI 101: get the most out of your first CHI', type: 'Newcomer session', where: rooms[3], summary: 'Volunteers explain how CHI works: tracks, posters, how to meet people and how to rest.' },
  'thu.s3': { title: 'Newcomer panel: from first CHI to first job', type: 'Panel', where: rooms[1], summary: 'Early-career researchers share how they found mentors, jobs and friends at CHI.' },
}
// Extras inside breaks, lunch and evenings
const extras = {
  'mon.b1': { title: 'Newcomers’ welcome coffee', type: 'Newcomer meet-up', newcomer: true, where: hallB, summary: 'Coffee with other first-timers and friendly volunteers. Look for the green balloons.' },
  'tue.l1': { title: 'Mentoring lunch for first-timers', type: 'Newcomer meet-up', newcomer: true, where: { room: 'Room 304', level: 'Level 3', seats: 80, walkMin: 4 }, summary: 'Sit with a mentor and five other newcomers. Bring your lunch box.' },
  'wed.b2': { title: 'Find your people: newcomer meet-up', type: 'Newcomer meet-up', newcomer: true, where: hallB, summary: 'Tables by topic. Pick one and say hello.' },
  'thu.b1': { title: 'Ask a mentor corner', type: 'Newcomer meet-up', newcomer: true, where: hallB, summary: 'Drop in with any question about research, jobs or CHI itself.' },
}
const evenings = {
  mon: { id: 'e1', start: '18:30', end: '21:00', kind: 'evening', item: { title: 'Welcome reception', type: 'Reception', bigMoment: true, where: { room: 'Hall A', level: 'Level 1', seats: 3000, walkMin: 6 }, summary: 'Everyone together for food, drinks and the first big hello of the week.' } },
  tue: { id: 'e1', start: '18:00', end: '20:00', kind: 'evening', item: { title: 'Poster reception', type: 'Posters', bigMoment: true, where: { room: 'Hall A', level: 'Level 1', seats: 3000, walkMin: 6 }, summary: 'Hundreds of posters, snacks and easy conversations with authors.' } },
  wed: { id: 'e1', start: '19:00', end: '23:00', kind: 'evening', item: { title: 'CHI party at the Carnegie Science Center', type: 'Reception', bigMoment: true, where: { room: 'Carnegie Science Center', level: 'Shuttle from Hall A', seats: 2500, walkMin: 15 }, summary: 'The big night out. Shuttles leave from Hall A every 10 minutes.' } },
}
const lunchInfo = {
  title: 'Lunch',
  where: 'Hall A desk, Level 1',
  note: 'Lunch boxes are sold at the desk: buy one on the day, or eat out nearby.',
  nearby: ['Market Square, 8 min walk', 'Strip District food stalls, 10 min walk'],
}

// Kenji's own paper
const kenjiTalk = { title: 'Talking maps: route previews for blind travellers in busy stations', presenters: [{ name: 'Kenji Park', org: 'Seoul National University' }, { name: 'Ji-woo Lee', org: 'Seoul National University' }] }

const highlights = {
  tue: ['The opening keynote asked us to measure care, not clicks.', 'Packed room for "Writing with AI". Slides are online.', 'The welcome reception ran out of pierogies by 20:00.'],
  wed: ['A blind traveller demo of talking maps drew a crowd.', 'Best-voted question: "Who checks the AI that checks the AI?"', 'Poster reception: over 600 posters in Hall A.'],
  thu: ['The Bridges keynote is already the most shared talk of the week.', 'Repair café demo fixed 40 phones in a day.', 'The CHI party shuttles ran until midnight.'],
  fri: ['Best Paper winners announced: 3 of 12 are first-time authors.', 'Newcomer panel tip: "Email one person a day after CHI."', 'Live Q&A had questions in 14 languages yesterday.'],
}

const usedTitles = new Set()
const sessions = []
let sid = 1
const topicIds = topics.map((t) => t.id)

function makeTalks(topicA, count, start) {
  const talks = []
  const used = new Set()
  const [h, m] = start.split(':').map(Number)
  let t = h * 60 + m + 5
  for (let i = 0; i < count; i++) {
    const tp = i % 2 === 0 ? topicA[0] : topicA[topicA.length - 1]
    const pool = [...talkBits[topicA[0]], ...talkBits[topicA[topicA.length - 1]]].filter((b) => !used.has(b))
    const fresh = talkBits[tp].filter((b) => !used.has(b))
    const bit = pick(fresh.length ? fresh : pool)
    used.add(bit)
    const title = `${pick(verbs)} ${bit}`
    const presenters = [person(), ...(rand() < 0.5 ? [person()] : [])]
    talks.push({
      title: cap(title),
      time: `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`,
      presenters,
      video: rand() < 0.2,
      abstract: `We look at ${bit}. Through interviews, a field study and a working prototype, we show what helps people most and where current tools fall short. We end with practical advice for designers and researchers.`,
    })
    t += 14
  }
  return talks
}

for (const day of days) {
  for (const b of skeleton) {
    if (b.kind !== 'session') continue
    const key = `${day.id}.${b.id}`
    if (special[key]) {
      const s = special[key]
      sessions.push({
        id: `S${sid++}`, day: day.id, block: b.id, title: s.title, type: s.type, plenary: true,
        topics: [], newcomer: false, bigMoment: true, ...s.where,
        chair: { name: 'Nadia Hussain', email: 'chair-awards@example.org' },
        summary: s.summary,
        talks: s.speaker ? [{ title: s.title, time: b.start, presenters: [s.speaker], video: false, abstract: s.summary }] : [],
      })
      delete sessions[sessions.length - 1].where
      delete sessions[sessions.length - 1].speaker
      continue
    }
    // 5 parallel paper sessions per block
    const roomsHere = take(rooms, 5)
    const blockTopics = take(topicIds, 5)
    for (let i = 0; i < 5; i++) {
      const main = blockTopics[i]
      const second = rand() < 0.55 ? pick(topicIds.filter((x) => x !== main)) : null
      const ts = second ? [main, second] : [main]
      let title = take(sessionTitles[main].filter((x) => !usedTitles.has(x)), 1)[0] || pick(sessionTitles[main])
      usedTitles.add(title)
      const r = rand()
      const isPanel = r < 0.12
      const ptype = isPanel ? 'Panel' : r < 0.2 ? 'Journals' : r < 0.28 ? 'Interactive demos' : 'Papers'
      const count = isPanel ? 1 : 4 + Math.floor(rand() * 3)
      const chair = person()
      sessions.push({
        id: `S${sid++}`, day: day.id, block: b.id, title, type: ptype,
        topics: ts, newcomer: false, bigMoment: false, ...roomsHere[i],
        chair: { name: chair.name, email: `${chair.name.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').replace(' ', '.')}@example.org` },
        summary: `${isPanel ? 'A panel' : ptype === 'Interactive demos' ? `${count} hands-on demos` : ptype === 'Journals' ? `${count} journal paper talks` : `${count} short talks`} on ${topics.find((t) => t.id === main).name.toLowerCase()}${second ? ` and ${topics.find((t) => t.id === second).name.toLowerCase()}` : ''}. Good if you want fresh ideas you can use in your own work.`,
        talks: isPanel ? [{ title: `Panel: ${title}`, time: b.start, presenters: [person(), person(), person()], video: false, abstract: `Four people from research and industry discuss ${title.toLowerCase()} and take questions from the room.` }] : makeTalks(ts, count, b.start),
      })
    }
    if (newcomerSessions[key]) {
      const n = newcomerSessions[key]
      // replace the last parallel session with the newcomer session
      const s = sessions[sessions.length - 1]
      Object.assign(s, { title: n.title, type: n.type, topics: [], newcomer: true, summary: n.summary, chair: { name: 'Lena Okoro', email: 'newcomers@example.org' }, talks: [{ title: n.title, time: b.start, presenters: [{ name: 'CHI 2027 volunteers', org: 'Student volunteer team' }], video: false, abstract: n.summary }] })
    }
  }
}

// Put Kenji's paper in Wednesday 14:15, Accessibility
const kSess = sessions.find((s) => s.day === 'wed' && s.block === 's3')
Object.assign(kSess, { title: 'Blind and low-vision navigation', topics: ['access', 'ai'], type: 'Papers', summary: '5 short talks on accessibility and human-AI interaction. Good if you want fresh ideas you can use in your own work.' })
if (kSess.talks.length < 5) kSess.talks = makeTalks(['access', 'ai'], 5, '14:15')
kSess.talks[1] = { ...kSess.talks[1], ...kenjiTalk, video: false, abstract: 'Busy stations are hard to navigate without sight. We built a talking map that lets blind travellers preview a route at home, then follow it on the day. In a study with 14 people in Seoul, previews cut wrong turns by half.' }
kSess.presenting = true

// Demo: on Tuesday 11:15, a top match for the demo user sits in a small room
{
  const tue = sessions.filter((s) => s.day === 'tue' && s.block === 's2')
  const target = tue[0]
  const small = tue.find((s) => s.room === 'Room 306') ?? tue[1]
  const keep = { room: small.room, level: small.level, seats: small.seats, walkMin: small.walkMin }
  Object.assign(small, { room: target.room, level: target.level, seats: target.seats, walkMin: target.walkMin })
  Object.assign(target, { title: 'Live captions and hearing access', topics: ['access', 'health'], ...keep, room: 'Room 306', seats: 60, walkMin: 4, level: 'Level 3' })
}
// Make sure some favourite rooms are small, to show the "fills fast" warning
const extrasOut = []
for (const [key, e] of Object.entries(extras)) {
  const [day, block] = key.split('.')
  extrasOut.push({ id: `S${sid++}`, day, block, title: e.title, type: e.type, topics: [], newcomer: true, bigMoment: false, ...e.where, chair: { name: 'Lena Okoro', email: 'newcomers@example.org' }, summary: e.summary, talks: [] })
}
const eveningOut = []
for (const [day, ev] of Object.entries(evenings)) {
  eveningOut.push({ id: `S${sid++}`, day, block: ev.id, title: ev.item.title, type: ev.item.type, topics: [], newcomer: false, bigMoment: true, ...ev.item.where, chair: { name: 'Local organising team', email: 'local@example.org' }, summary: ev.item.summary, talks: [] })
}

// Meet-ups at lunch: optional, pick them in the planner
const meetups = [
  ['tue', 'Accessibility researchers meet-up', 'access'],
  ['tue', 'Korean HCI community lunch', null],
  ['wed', 'Queer in HCI lunch', null],
  ['wed', 'AI and creativity meet-up', 'ai'],
  ['thu', 'Health and care researchers meet-up', 'health'],
  ['thu', 'HCI across Africa meet-up', null],
  ['fri', 'Parents at CHI lunch', null],
]
const meetRooms = ['Room 316', 'Room 317', 'Room 320', 'Room 321']
const meetOut = meetups.map(([day, title, topic], i) => ({
  id: `S${sid++}`, day, block: 'l1', title, type: 'Meet-up', topics: topic ? [topic] : [], newcomer: false, bigMoment: false, meetup: true,
  room: meetRooms[i % meetRooms.length], level: 'Level 3', seats: 70, walkMin: 5,
  chair: { name: 'Meet-up hosts', email: 'meetups@example.org' },
  summary: 'An easy, informal lunch with people who share your interests. Bring your lunch box.', talks: [],
}))
// One Student Research Competition session
{
  const s = sessions.find((x) => x.day === 'thu' && x.block === 's4' && !x.newcomer)
  Object.assign(s, { title: 'Student Research Competition finals', type: 'Student research competition', summary: 'Student finalists present their research to judges and the room. Great for PhD students.' })
}

const out = {
  demo: true,
  note: 'Demo data. The CHI 2027 programme is not published yet. All sessions, talks and people are invented.',
  conference: { name: 'CHI 2027', city: 'Pittsburgh', venue: 'David L. Lawrence Convention Center', start: '2027-05-10', end: '2027-05-14' },
  topics,
  lunch: lunchInfo,
  days: days.map((d) => ({
    ...d,
    highlights: highlights[d.id] || [],
    blocks: [...skeleton, ...(evenings[d.id] ? [{ id: evenings[d.id].id, start: evenings[d.id].start, end: evenings[d.id].end, kind: 'evening', title: 'Evening' }] : [])],
  })),
  sessions: [...sessions, ...extrasOut, ...eveningOut, ...meetOut],
}
writeFileSync(new URL('../data/programme.json', import.meta.url), JSON.stringify(out, null, 1))
console.log('sessions:', out.sessions.length)
