import { useEffect, useState } from 'react'
import { MedicalEditor } from '../components/Medical'
import { Header, Section } from '../components/ui'
import { go } from '../useRoute'
import { TRAVELLERS } from '../config'
import { deriveKey, loadKey, saveKey } from '../crypto'
import { useOwner } from '../owner'
import { getStatus, onStatus, supabase, syncNow, type SyncStatus } from '../sync'

function useSyncStatus() {
  const [s, setS] = useState<SyncStatus>(getStatus())
  useEffect(() => {
    const off = onStatus(setS)
    return () => {
      off()
    }
  }, [])
  return s
}

function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [signedInAs, setSignedInAs] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedInAs(data.session?.user.email ?? null))
  }, [])

  const signIn = async () => {
    setMsg('Signing in…')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return setMsg(error.message)
    setPassword('')
    setMsg('')
    setSignedInAs(data.user?.email ?? email)
    syncNow()
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setSignedInAs(null)
  }

  if (signedInAs)
    return (
      <div className="card">
        <p>
          ✓ Signed in as <strong>{signedInAs}</strong>
        </p>
        <button className="btn ghost" onClick={signOut}>
          Sign out
        </button>
      </div>
    )

  return (
    <div className="card form">
      <p className="muted">The shared login you created in Supabase. Needs signal, once per phone.</p>
      <input type="email" placeholder="Email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input
        type="password"
        placeholder="Password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button className="btn" onClick={signIn} disabled={!email || !password}>
        Sign in
      </button>
      {msg && <p className="muted">{msg}</p>}
    </div>
  )
}

function Passphrase() {
  const [hasKey, setHasKey] = useState<boolean | null>(null)
  const [p1, setP1] = useState('')
  const [p2, setP2] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    loadKey().then((k) => setHasKey(!!k))
  }, [])

  const save = async () => {
    if (p1.length < 8) return setMsg('Use at least 8 characters.')
    if (p1 !== p2) return setMsg('The two entries don’t match.')
    setMsg('Creating key…')
    await saveKey(await deriveKey(p1))
    setP1('')
    setP2('')
    setMsg('')
    setHasKey(true)
    syncNow()
  }

  if (hasKey === null) return null
  if (hasKey && !msg)
    return (
      <div className="card">
        <p>✓ Passphrase set on this phone.</p>
        <button className="btn ghost" onClick={() => setHasKey(false)}>
          Change passphrase
        </button>
      </div>
    )

  return (
    <div className="card form">
      <p className="muted">
        Type the same passphrase on both phones. It locks your data before it leaves the phone. It is never sent anywhere, so
        don’t forget it.
      </p>
      <input type="password" placeholder="Passphrase" autoComplete="new-password" value={p1} onChange={(e) => setP1(e.target.value)} />
      <input type="password" placeholder="Repeat passphrase" autoComplete="new-password" value={p2} onChange={(e) => setP2(e.target.value)} />
      <button className="btn" onClick={save} disabled={!p1 || !p2}>
        Save passphrase
      </button>
      {msg && <p className="muted">{msg}</p>}
    </div>
  )
}

export default function Profile() {
  const [owner, setOwner] = useOwner()
  const s = useSyncStatus()
  return (
    <>
      <Header title="Profile" back />
      <main className="page">
        <Section title="This phone belongs to">
          <div className="row">
            {TRAVELLERS.map((t) => (
              <button key={t} className={`chip big ${owner === t ? 'on' : ''}`} onClick={() => setOwner(t)}>
                {t}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Sync between our phones">
          <SignIn />
          <Passphrase />
          <div className="card">
            <p>
              {s.state === 'syncing' && 'Syncing…'}
              {s.state === 'idle' && (s.lastSync ? `✓ Synced at ${new Date(s.lastSync).toLocaleTimeString()}` : 'Not synced yet')}
              {s.state === 'error' && `⚠︎ ${s.message}`}
              {s.state === 'needs-setup' && s.message}
            </p>
            <button className="btn ghost" onClick={() => syncNow()}>
              Sync now
            </button>
          </div>
        </Section>

        <Section title="Documents">
          <button className="btn wide" onClick={() => go('documents')}>
            🔒 Open documents wallet
          </button>
        </Section>

        <Section title="Medical details">
          <MedicalEditor />
        </Section>
      </main>
    </>
  )
}
