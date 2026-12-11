import { CHAPTERS } from './chapters'
import { Header } from './components/ui'
import { useOnline } from './useOnline'
import { useOwner } from './owner'
import Emergency from './screens/Emergency'
import Food from './screens/Food'
import Pharmacy from './screens/Pharmacy'
import Pins from './screens/Pins'
import Profile from './screens/Profile'
import Sights from './screens/Sights'
import Stays from './screens/Stays'
import Money from './screens/Money'
import Documents from './screens/Documents'
import { go, useRoute } from './useRoute'

// Trip dates (Vietnam time). Return is approximate.
const TRIP_START = new Date('2026-12-20T00:00:00+07:00')
const TRIP_END = new Date('2027-01-16T00:00:00+07:00')
const TRIP_DAYS = Math.round((TRIP_END.getTime() - TRIP_START.getTime()) / 86_400_000) + 1

function tripLine() {
  const day = Math.floor((Date.now() - TRIP_START.getTime()) / 86_400_000)
  if (day < 0) return `${-day} day${day === -1 ? '' : 's'} to go`
  if (day < TRIP_DAYS) return `Day ${day + 1} of ${TRIP_DAYS}`
  return 'Trip complete'
}

function Home() {
  const online = useOnline()
  const [owner] = useOwner()
  return (
    <>
      <header className="hero">
        <div className="hero-sun" aria-hidden />
        <div className="hero-top">
          <span />
          <span className={`status ${online ? 'on' : 'off'}`}>{online ? 'Online' : 'Offline'}</span>
        </div>
        <p className="hero-kicker">Xin chào{owner ? `, ${owner}` : ''} 👋</p>
        <h1 className="hero-title">Vietnam 2026</h1>
        <span className="hero-count">☀️ {tripLine()}</span>
        <svg className="hero-wave" viewBox="0 0 390 34" preserveAspectRatio="none" aria-hidden>
          <path d="M0 18 C 65 4, 130 4, 195 16 S 325 30, 390 14 L390 34 L0 34 Z" fill="#fffaf0" />
        </svg>
      </header>
      <main className="page home">
        <p className="lede">Everything here works without signal.</p>
        <div className="grid">
          {CHAPTERS.map((c) => (
            <button key={c.id} className={`tile ${c.urgent ? 'urgent' : ''}`} onClick={() => go(c.id)}>
              <span className="tile-icon">{c.icon}</span>
              <span className="tile-title">{c.short}</span>
              <span className="tile-sub">{c.subtitle}</span>
              {c.wip && <span className="badge">WIP</span>}
            </button>
          ))}
        </div>
        <button className="profile-link" onClick={() => go('profile')}>
          👤 Profile & Documents
        </button>
      </main>
    </>
  )
}

function Placeholder({ title }: { title: string }) {
  return (
    <>
      <Header title={title} back />
      <main className="page">
        <div className="card">
          <p>This chapter is being built next.</p>
        </div>
      </main>
    </>
  )
}

const SCREENS: Record<string, () => React.JSX.Element> = {
  emergency: Emergency,
  food: Food,
  pharmacy: Pharmacy,
  pins: Pins,
  profile: Profile,
  sights: Sights,
  stays: Stays,
  money: Money,
  documents: Documents,
}

export default function App() {
  const route = useRoute()
  if (route === 'home') return <Home />
  const Screen = SCREENS[route]
  if (Screen) return <Screen />
  const chapter = CHAPTERS.find((c) => c.id === route)
  return <Placeholder title={chapter?.title ?? 'Not found'} />
}
