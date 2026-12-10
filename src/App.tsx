import { CHAPTERS } from './chapters'
import { go, useRoute } from './useRoute'
import { useOnline } from './useOnline'

function Header({ title, back }: { title: string; back?: boolean }) {
  const online = useOnline()
  return (
    <header className="header">
      {back ? (
        <button className="icon-btn" onClick={() => go('home')} aria-label="Back">
          ‹
        </button>
      ) : (
        <span className="icon-btn" aria-hidden />
      )}
      <h1>{title}</h1>
      <span className={`status ${online ? 'on' : 'off'}`}>{online ? 'Online' : 'Offline'}</span>
    </header>
  )
}

function Home() {
  return (
    <>
      <Header title="Vietnam 2026" />
      <main className="page">
        <p className="lede">Everything here works without signal.</p>
        <div className="grid">
          {CHAPTERS.map((c) => (
            <button
              key={c.id}
              className={`tile ${c.urgent ? 'urgent' : ''}`}
              onClick={() => go(c.id)}
            >
              <span className="tile-icon">{c.icon}</span>
              <span className="tile-title">
                {c.title}
                {c.wip && <span className="badge">WIP</span>}
              </span>
              <span className="tile-sub">{c.subtitle}</span>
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

export default function App() {
  const route = useRoute()
  if (route === 'home') return <Home />
  if (route === 'profile') return <Placeholder title="Profile & Documents" />
  const chapter = CHAPTERS.find((c) => c.id === route)
  return <Placeholder title={chapter?.title ?? 'Not found'} />
}
