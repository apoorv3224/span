import { useCallback, useState } from 'react'
import { Mascot } from './components/Mascot'
import { Intro, LogoScreen } from './components/Splash'
import { setState, useStore } from './lib/store'
import { Nav } from './components/Nav'
import { useRoute, usePage } from './lib/router'
import Home from './screens/Home'
import Agenda from './screens/Agenda'
import Schedule from './screens/Schedule'
import Presentations from './screens/Presentations'
import Me from './screens/Me'
import Scan from './screens/Scan'
import MyCode from './screens/MyCode'
import Checklist from './screens/Checklist'
import ProfileSetup from './screens/ProfileSetup'
import PlanSetup from './screens/PlanSetup'
import SessionDetail from './screens/SessionDetail'
import SiteMap from './screens/SiteMap'
import Saved from './screens/Saved'
import Attendees from './screens/Attendees'

export default function App() {
  const [page = '', arg, arg2] = useRoute()
  // The logo screen plays each time the app opens. The intro shows once, until Reset.
  const [logo, setLogo] = useState(true)
  const endLogo = useCallback(() => setLogo(false), [])
  const introSeen = useStore((s) => !!s.introSeen)
  if (logo) return <LogoScreen onDone={endLogo} />
  if (!introSeen) return <Intro onDone={() => setState((s) => ({ ...s, introSeen: true }))} />
  const tab = ['agenda', 'plan', 'share', 'session'].includes(page) ? 'agenda' : ['saved'].includes(page) ? 'saved' : page === 'me' ? 'me' : ''

  let screen
  if (page === '') screen = <Home />
  else if (page === 'agenda') screen = <Agenda dayId={arg} />
  else if (page === 'schedule') screen = <Schedule dayId={arg} />
  else if (page === 'presentations') screen = <Presentations />
  else if (page === 'me') screen = <Me />
  else if (page === 'checklist') screen = <Checklist />
  else if (page === 'setup') screen = <ProfileSetup />
  else if (page === 'plan') screen = <PlanSetup />
  else if (page === 'session') screen = <SessionDetail key={`${arg}/${arg2}`} id={arg} talk={arg2} />
  else if (page === 'saved') screen = <Saved view={arg} />
  else if (page === 'attendees') screen = <Attendees view={arg} />
  else if (page === 'map') screen = <SiteMap key={arg} areaId={arg} />
  else if (page === 'scan') screen = arg === 'code' ? <MyCode /> : <Scan />
  else screen = <Soon page={page} />

  return (
    <div className="shell">
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.querySelector<HTMLElement>('main h1')?.focus() }}>
        Skip to content
      </a>
      {screen}
      {!['scan', 'setup', 'plan'].includes(page) && <Nav current={tab} />}
    </div>
  )
}

const soonNames: Record<string, string> = {
  saved: 'Saved',
  me: 'Me',
  scan: 'Scan to network',
  session: 'Session detail',
  plan: 'Planner questions',
  share: 'Take your plan with you',
}

function Soon({ page }: { page: string }) {
  const name = soonNames[page] ?? 'Not found'
  usePage(name)
  return (
    <main id="main" className="page">
      <h1 tabIndex={-1}>{name}</h1>
      <div className="card empty">
        <Mascot pose="think" size={124} className="empty-mascot" />
        <p>This screen comes in a later step.</p>
        <a className="btn btn-dark" href="#/">
          Back to Home
        </a>
      </div>
    </main>
  )
}
