import { useRef, useState } from 'react'
import { useApp } from '../state'
import { navigate } from '../router'
import { gradeName, profileGrade, type Profile, type ProfileData } from '../types'
import { exportFileName, exportProfile, parseProfileExport, type ProfileExport } from '../lib/transfer'

declare global {
  interface Window {
    /** Set by the Android app (android/), whose WebView can't download files itself. */
    AndroidApp?: { saveFile?: (name: string, text: string) => void }
  }
}

function saveFile(name: string, text: string) {
  if (window.AndroidApp?.saveFile) return window.AndroidApp.saveFile(name, text)
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function ExportButton({ profile, data }: { profile: Profile; data: ProfileData }) {
  return (
    <button className="btn" onClick={() => saveFile(exportFileName(profile), JSON.stringify(exportProfile(profile, data)))}>
      Export {profile.name}'s data
    </button>
  )
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const summary = (d: ProfileExport['data']) => `${plural(d.attempts.length, 'answer')}, ${plural(d.exams.length, 'exam')}`

/** Picks an exported file, then asks whether to add it as a new profile or merge it into an existing one. */
export function ImportButton({ label = 'Import a profile' }: { label?: string }) {
  const { profiles, importProfile, selectProfile } = useApp()
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<ProfileExport | null>(null)
  const [into, setInto] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  const open = async (f: File | undefined) => {
    if (!f) return
    try {
      const parsed = parseProfileExport(await f.text())
      const name = parsed.profile.name.trim().toLowerCase()
      const match = profiles.find((p) => p.id === parsed.profile.id) ?? profiles.find((p) => p.name.trim().toLowerCase() === name)
      setInto(match?.id ?? '')
      setFile(parsed)
      setMessage(null)
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e))
    }
  }

  const doImport = () => {
    if (!file) return
    const { profile: p, newAnswers, newExams } = importProfile(file, into || null)
    setFile(null)
    setMessage(
      into
        ? `Added ${plural(newAnswers, 'new answer')} and ${plural(newExams, 'new exam')} to ${p.avatar} ${p.name}.`
        : `Imported ${p.avatar} ${p.name} with ${summary(file.data)}.`,
    )
    if (!into && !profiles.length) {
      selectProfile(p.id)
      navigate('/')
    }
  }

  return (
    <>
      <button className="btn" onClick={() => input.current?.click()}>
        {label}
      </button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          void open(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {message && <p className="muted">{message}</p>}
      {file && (
        <div className="modal-backdrop" onClick={() => setFile(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Import a profile</h2>
            <p>
              {file.profile.avatar} <strong>{file.profile.name}</strong> ({gradeName(profileGrade(file.profile))}): {summary(file.data)}
              {file.exportedAt ? `, exported ${new Date(file.exportedAt).toLocaleDateString()}` : ''}.
            </p>
            <label className="inline-field">
              Import into:
              <select className="grade-select" value={into} onChange={(e) => setInto(e.target.value)}>
                <option value="">A new profile</option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.avatar} {p.name} (combine histories)
                  </option>
                ))}
              </select>
            </label>
            {into && <p className="muted">Answers, exams and saved problems already in this profile are kept; only new ones are added.</p>}
            <div className="row">
              <button className="btn primary" onClick={doImport}>
                Import
              </button>
              <button className="btn" onClick={() => setFile(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
