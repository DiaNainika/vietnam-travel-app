import { CHAPTERS } from './chapters'
import { Header } from './components/ui'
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

function Home() {
  return (
    <>
      <Header title="Vietnam 2026" />
      <main className="page">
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
