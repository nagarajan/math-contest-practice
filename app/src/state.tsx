import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { profileGrade, profileSubject, type Grade, type Profile, type ProfileData, type Settings, type Subject } from './types'
import { loadGrade, type BankIndex, type LoadedBanks } from './lib/banks'
import {
  deleteData,
  eraseEverything,
  loadActiveProfileId,
  loadData,
  loadProfiles,
  loadSettings,
  newId,
  saveActiveProfileId,
  saveData,
  saveProfiles,
  saveSettings,
  emptyData,
  DEFAULT_SETTINGS,
} from './lib/storage'
import { mergeData, type ProfileExport } from './lib/transfer'

interface AppState {
  index: BankIndex
  /** Questions for the active profile's grade. */
  banks: LoadedBanks
  profiles: Profile[]
  profile: Profile | null
  grade: Grade
  subject: Subject
  data: ProfileData
  settings: Settings
  setSettings: (s: Settings) => void
  updateData: (fn: (d: ProfileData) => ProfileData) => void
  selectProfile: (id: string | null) => void
  addProfile: (name: string, avatar: string, grade: Grade) => Profile
  updateProfile: (id: string, patch: Partial<Omit<Profile, 'id'>>) => void
  removeProfile: (id: string) => void
  clearHistory: () => void
  resetApp: () => void
  /** Adds the file's profile (into = null) or merges its history into an existing profile. */
  importProfile: (file: ProfileExport, into: string | null) => { profile: Profile; newAnswers: number; newExams: number }
}

const Ctx = createContext<AppState | null>(null)

export function useApp(): AppState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp outside provider')
  return v
}

export function AppProvider({ index, children }: { index: BankIndex; children: ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[]>(loadProfiles)
  const [activeId, setActiveId] = useState<string | null>(() => {
    const id = loadActiveProfileId()
    return id && loadProfiles().some((p) => p.id === id) ? id : null
  })
  const [data, setData] = useState<ProfileData>(() => (activeId ? loadData(activeId) : emptyData()))
  const [settings, setSettingsState] = useState<Settings>(loadSettings)
  const [banks, setBanks] = useState<LoadedBanks | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const profile = profiles.find((p) => p.id === activeId) ?? null
  const grade = profileGrade(profile)
  const subject = profileSubject(profile)

  useEffect(() => {
    saveActiveProfileId(activeId)
    setData(activeId ? loadData(activeId) : emptyData())
  }, [activeId])

  useEffect(() => {
    let live = true
    setLoadError(null)
    loadGrade(index, grade, subject)
      .then((b) => live && setBanks(b))
      .catch((e) => live && setLoadError(String(e)))
    return () => {
      live = false
    }
  }, [index, grade, subject])

  const updateData = useCallback(
    (fn: (d: ProfileData) => ProfileData) => {
      setData((d) => {
        const next = fn(d)
        if (activeId) saveData(activeId, next)
        return next
      })
    },
    [activeId],
  )

  const setSettings = useCallback((s: Settings) => {
    setSettingsState(s)
    saveSettings(s)
  }, [])

  const value = useMemo<AppState | null>(
    () =>
      banks && banks.grade === grade && banks.subject === subject
        ? {
            index,
            banks,
            profiles,
            profile,
            grade,
            subject,
            data,
            settings,
            setSettings,
            updateData,
            selectProfile: setActiveId,
            addProfile: (name, avatar, g) => {
              const p: Profile = { id: newId(), name: name.trim(), avatar, grade: g, createdAt: Date.now() }
              const next = [...profiles, p]
              setProfiles(next)
              saveProfiles(next)
              return p
            },
            updateProfile: (id, patch) => {
              const next = profiles.map((p) => (p.id === id ? { ...p, ...patch, name: (patch.name ?? p.name).trim() } : p))
              setProfiles(next)
              saveProfiles(next)
            },
            removeProfile: (id) => {
              const next = profiles.filter((p) => p.id !== id)
              setProfiles(next)
              saveProfiles(next)
              deleteData(id)
              if (activeId === id) setActiveId(null)
            },
            clearHistory: () => {
              if (!activeId) return
              const fresh = emptyData()
              saveData(activeId, fresh)
              setData(fresh)
            },
            resetApp: () => {
              eraseEverything()
              setProfiles([])
              setActiveId(null)
              setData(emptyData())
              setSettingsState(DEFAULT_SETTINGS)
            },
            importProfile: (file, into) => {
              let target = profiles.find((p) => p.id === into)
              if (!target) {
                const { id, name, avatar, createdAt, grade, subject } = file.profile
                target = { id: profiles.some((p) => p.id === id) ? newId() : id, name: name.trim(), avatar, createdAt: createdAt || Date.now() }
                if (grade !== undefined) target.grade = grade
                if (subject !== undefined) target.subject = subject
                const next = [...profiles, target]
                setProfiles(next)
                saveProfiles(next)
              }
              const before = loadData(target.id)
              const merged = mergeData(before, file.data)
              saveData(target.id, merged)
              if (activeId === target.id) setData(merged)
              return { profile: target, newAnswers: merged.attempts.length - before.attempts.length, newExams: merged.exams.length - before.exams.length }
            },
          }
        : null,
    [index, banks, grade, subject, profiles, profile, data, settings, setSettings, updateData, activeId],
  )

  if (loadError) return <div className="loading">Could not load the questions: {loadError}</div>
  if (!value) return <div className="loading">Loading questions…</div>
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
