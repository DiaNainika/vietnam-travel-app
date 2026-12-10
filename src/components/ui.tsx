import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type ReactNode } from 'react'
import { db } from '../db'
import { getOwner } from '../owner'
import { go } from '../useRoute'
import { useOnline } from '../useOnline'

export function Header({ title, back }: { title: string; back?: boolean }) {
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

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

// A tick that records whether a fact or translation was confirmed on the ground.
export function VerifyTick({ id }: { id: string }) {
  const v = useLiveQuery(() => db.verifications.get(id), [id])
  const toggle = async () => {
    if (v?.verified) {
      await db.verifications.put({ id, verified: false, updatedAt: Date.now() })
    } else {
      const by = window.prompt('Who confirmed this?', getOwner() ?? '') ?? undefined
      await db.verifications.put({ id, verified: true, by: by || undefined, updatedAt: Date.now() })
    }
  }
  const date = v?.verified ? new Date(v.updatedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : ''
  return (
    <button
      className={`verify ${v?.verified ? 'yes' : 'no'}`}
      onClick={(e) => {
        e.stopPropagation()
        toggle()
      }}
    >
      {v?.verified ? `✓ Verified ${date}${v.by ? ` · ${v.by}` : ''}` : '⚠︎ Not verified'}
    </button>
  )
}

export type CardIcon = { emoji: string; ok: boolean; label: string }

// Opens Google Translate with the card's English text, for a back-and-forth conversation.
// Needs signal, or the Google Translate app with Vietnamese downloaded for offline use.
export const translateUrl = (en: string[]) =>
  `https://translate.google.com/?sl=en&tl=vi&op=translate&text=${encodeURIComponent(en.join(' '))}`

// Full-screen, high-contrast card to show a stranger.
export function ShowCard({
  vi,
  en,
  icons,
  onClose,
}: {
  vi: string[]
  en: string[]
  icons?: CardIcon[]
  onClose: () => void
}) {
  return (
    <div className="show" onClick={onClose} role="dialog">
      <div className="show-inner">
        <div className="show-vi-block">
          {icons && (
            <div className="show-icons">
              {icons.map((ic) => (
                <span key={ic.label} className={`food-icon ${ic.ok ? 'ok' : 'no'}`} title={ic.label}>
                  {ic.emoji}
                </span>
              ))}
            </div>
          )}
          {vi.map((line, i) => (
            <p key={i} className={`show-vi ${vi.length > 2 ? "long" : ""}`}>
              {line}
            </p>
          ))}
        </div>
        <div className="show-en">
          {en.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
        <a
          className="translate-link"
          href={translateUrl(en)}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          Need to talk? Open in Google Translate
        </a>
      </div>
    </div>
  )
}

// A tappable card: English + Vietnamese preview; tap to show full screen.
export function PhraseCard({
  id,
  title,
  en,
  vi,
  extra,
}: {
  id: string
  title?: string
  en: string[]
  vi: string[]
  extra?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="card phrase" onClick={() => setOpen(true)}>
        {title && <div className="phrase-title">{title}</div>}
        <div className="phrase-en">{en.join(' ')}</div>
        <div className="phrase-vi">{vi.join(' ')}</div>
        {extra}
        <div className="phrase-foot">
          <span className="show-btn">Show ⤢</span>
          <VerifyTick id={id} />
        </div>
      </div>
      {open && <ShowCard vi={vi} en={en} onClose={() => setOpen(false)} />}
    </>
  )
}
