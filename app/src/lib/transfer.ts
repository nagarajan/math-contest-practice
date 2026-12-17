import type { Attempt, ExamRecord, Profile, ProfileData, SavedProblem } from '../types'
import { emptyData, recordAttempt } from './storage'

const APP = 'math-contest-practice'
const VERSION = 1

/** What an exported file holds: one profile and its history. Stats are left out; they are rebuilt from the attempts. */
export interface ProfileExport {
  app: typeof APP
  version: number
  exportedAt: number
  profile: Profile
  data: Pick<ProfileData, 'attempts' | 'exams' | 'saved' | 'examInProgress'>
}

export function exportProfile(profile: Profile, data: ProfileData, now = Date.now()): ProfileExport {
  const { attempts, exams, saved, examInProgress } = data
  return { app: APP, version: VERSION, exportedAt: now, profile, data: { attempts, exams, saved: saved ?? [], examInProgress } }
}

export function exportFileName(profile: Profile, now = new Date()): string {
  const name = profile.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'profile'
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return `math-practice-${name}-${day}.json`
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Reads an exported file; throws an Error with a message for the user when it isn't one. */
export function parseProfileExport(text: string): ProfileExport {
  let v: unknown
  try {
    v = JSON.parse(text)
  } catch {
    throw new Error("This isn't a profile file (it isn't JSON).")
  }
  if (!isObj(v) || v.app !== APP || !isObj(v.profile) || !isObj(v.data)) throw new Error("This isn't a profile file from this app.")
  if (typeof v.version !== 'number' || v.version > VERSION) throw new Error('This file is from a newer version of the app. Reload the page and try again.')
  const p = v.profile
  const d = v.data
  if (typeof p.id !== 'string' || typeof p.name !== 'string' || !p.name.trim() || typeof p.avatar !== 'string') throw new Error('The profile in this file is incomplete.')
  if (!Array.isArray(d.attempts) || !Array.isArray(d.exams)) throw new Error('The history in this file is incomplete.')
  const attempts = (d.attempts as unknown[]).filter(
    (a): a is Attempt => isObj(a) && typeof a.qid === 'string' && typeof a.at === 'number' && typeof a.correct === 'boolean',
  )
  const exams = (d.exams as unknown[]).filter((e): e is ExamRecord => isObj(e) && typeof e.id === 'string' && Array.isArray(e.results))
  const saved = Array.isArray(d.saved) ? (d.saved as unknown[]).filter((s): s is SavedProblem => isObj(s) && typeof s.qid === 'string') : []
  return {
    app: APP,
    version: v.version,
    exportedAt: typeof v.exportedAt === 'number' ? v.exportedAt : 0,
    profile: p as unknown as Profile,
    data: { attempts, exams, saved, examInProgress: isObj(d.examInProgress) ? (d.examInProgress as unknown as ProfileData['examInProgress']) : null },
  }
}

const attemptKey = (a: Attempt) => `${a.qid}|${a.at}|${a.mode}|${a.examId ?? ''}`

/**
 * Combines two histories of the same student: every answer, exam and saved problem from either side, once.
 * The practice scheduler's stats are rebuilt from the combined answers. Local practice state is kept.
 */
export function mergeData(local: ProfileData, incoming: ProfileExport['data']): ProfileData {
  const attempts = new Map<string, Attempt>()
  for (const a of [...local.attempts, ...incoming.attempts]) if (!attempts.has(attemptKey(a))) attempts.set(attemptKey(a), a)
  const exams = new Map<string, ExamRecord>()
  for (const e of [...local.exams, ...incoming.exams]) if (!exams.has(e.id)) exams.set(e.id, e)
  const saved = new Map<string, SavedProblem>()
  for (const s of [...(local.saved ?? []), ...(incoming.saved ?? [])]) if (!saved.has(s.qid)) saved.set(s.qid, s)
  const inProgress = [local.examInProgress, incoming.examInProgress].find((x) => x && !exams.has(x.id)) ?? null

  let out: ProfileData = { ...emptyData(), practice: local.practice ?? emptyData().practice }
  for (const a of [...attempts.values()].sort((x, y) => x.at - y.at)) out = recordAttempt(out, a)
  return {
    ...out,
    exams: [...exams.values()].sort((x, y) => x.startedAt - y.startedAt),
    saved: [...saved.values()].sort((x, y) => x.at - y.at),
    examInProgress: inProgress,
  }
}
