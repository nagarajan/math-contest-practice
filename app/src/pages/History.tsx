import { useMemo, useState } from 'react'
import { useApp } from '../state'
import { navigate } from '../router'
import { formatDuration } from '../components/Timer'
import { QuestionImage, SourceTag } from '../components/QuestionView'
import { Markdown } from '../components/Markdown'
import { Solutions } from '../components/Solutions'
import { formatAnswer, plainPreview } from '../lib/answers'
import { useLookup } from '../lib/useLookup'
import { examTitle, problemPath } from '../lib/banks'
import { BankPill } from '../components/QuestionView'
import { gradeName, NO_FOCUS, type Attempt } from '../types'

type PracticeEntry = { a: Attempt; i: number }
type PracticeDay = { key: string; at: number; entries: PracticeEntry[]; correct: number }

const DAYS_PER_PAGE = 14

function localDayKey(t: number): string {
  const d = new Date(t)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

function dayLabel(t: number): string {
  const d = new Date(t)
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const daysAgo = Math.round((startOf(new Date()) - startOf(d)) / 86_400_000)
  if (daysAgo === 0) return 'Today'
  if (daysAgo === 1) return 'Yesterday'
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }),
  })
}

export function HistoryPage() {
  const { data, updateData, index, banks, grade, settings, setSettings } = useApp()
  const [tab, setTab] = useState<'progress' | 'exams' | 'practice' | 'saved' | 'topics'>('progress')
  const saved = useMemo(() => [...(data.saved ?? [])].reverse(), [data.saved])
  const [open, setOpen] = useState<number | null>(null)
  const [dayLimit, setDayLimit] = useState(DAYS_PER_PAGE)
  const [dayToggled, setDayToggled] = useState<Record<string, boolean>>({})
  const practice = useMemo(() => data.attempts.map((a, i) => ({ a, i })).filter((x) => x.a.mode === 'practice').reverse(), [data])
  const days = useMemo(() => {
    const out: PracticeDay[] = []
    for (const e of practice) {
      const key = localDayKey(e.a.at)
      let day = out[out.length - 1]
      if (day?.key !== key) out.push((day = { key, at: e.a.at, entries: [], correct: 0 }))
      day.entries.push(e)
      if (e.a.correct) day.correct++
    }
    return out
  }, [practice])
  const shownDays = days.slice(0, dayLimit)
  const dayOpen = (d: PracticeDay, n: number) => dayToggled[d.key] ?? n === 0
  const lookup = useLookup(
    [...data.attempts.map((a) => a.grade), ...saved.map((s) => s.grade)],
    tab === 'practice'
      ? shownDays.filter(dayOpen).flatMap((d) => d.entries.map((x) => x.a.qid))
      : tab === 'saved'
        ? saved.map((s) => s.qid)
        : [],
  )

  const byBank = useMemo(() => {
    const r = new Map<string, { n: number; ok: number }>()
    for (const a of data.attempts) {
      const e = r.get(a.bank) ?? { n: 0, ok: 0 }
      e.n++
      if (a.correct) e.ok++
      r.set(a.bank, e)
    }
    return index.banks.filter((b) => r.has(b.id)).map((b) => ({ id: b.id, name: b.name, ...r.get(b.id)! }))
  }, [data, index])

  const progress = useMemo(
    () =>
      banks.banks
        .map((b) => {
          const qs = banks.all.filter((q) => q.bank === b.id)
          const seen = qs.filter((q) => data.stats[q.id]?.seen)
          const right = seen.filter((q) => data.stats[q.id].lastCorrect).length
          return { b, total: qs.length, seen: seen.length, right, revisit: seen.length - right }
        })
        .filter((x) => x.total)
        .sort((x, y) => y.seen / y.total - x.seen / x.total || y.total - x.total),
    [banks, data],
  )

  const practiseBank = (bank: string) => {
    setSettings({ ...settings, practiceFocus: { ...NO_FOCUS, bank } })
    navigate('/practice')
  }

  const byTopic = useMemo(() => {
    const r = new Map<string, { n: number; ok: number }>()
    for (const a of data.attempts) {
      const q = lookup.get(a.qid)
      for (const t of q?.topics ?? []) {
        const e = r.get(t) ?? { n: 0, ok: 0 }
        e.n++
        if (a.correct) e.ok++
        r.set(t, e)
      }
    }
    return [...r.entries()].sort((x, y) => x[1].ok / x[1].n - y[1].ok / y[1].n)
  }, [data, lookup])

  const renderEntry = ({ a, i }: PracticeEntry) => {
    const q = lookup.get(a.qid)
    if (!q) return null
    return (
      <div key={i} className={`review-item ${a.correct ? 'right' : 'wrong'}`}>
        <button className="review-head" onClick={() => setOpen(open === i ? null : i)}>
          <span className="review-mark">{a.correct ? '✅' : '❌'}</span>
          <span className="review-text">{plainPreview(q.prompt, 100)}</span>
          <span className="muted small">{new Date(a.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</span>
        </button>
        {open === i && (
          <div className="review-body">
            <SourceTag q={q} />
            <Markdown text={q.prompt} />
            {q.image && <QuestionImage src={q.image} />}
            <p>
              Your answer: <strong>{a.selfGraded ? (a.correct ? 'solved (self-checked)' : 'not yet (self-checked)') : a.answer}</strong>
              {q.answer.trim() ? (
                <>
                  {' '}· Correct answer:{' '}
                  <strong>
                    <Markdown text={formatAnswer(q)} inline />
                  </strong>
                </>
              ) : null}
            </p>
            <Solutions q={q} />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="page">
      <h1 className="title">History</h1>
      <div className="stat-grid">
        {!byBank.length && <div className="muted">No answers yet.</div>}
        {byBank.map((s) => (
          <div className="stat" key={s.id}>
            <div className="stat-value">{s.n ? Math.round((100 * s.ok) / s.n) : 0}%</div>
            <div className="stat-label">
              {s.name} · {s.ok}/{s.n} correct
            </div>
          </div>
        ))}
      </div>
      <div className="tabs">
        <button className={tab === 'progress' ? 'tab active' : 'tab'} onClick={() => setTab('progress')}>
          By competition
        </button>
        <button className={tab === 'exams' ? 'tab active' : 'tab'} onClick={() => setTab('exams')}>
          Exams ({data.exams.length})
        </button>
        <button className={tab === 'practice' ? 'tab active' : 'tab'} onClick={() => setTab('practice')}>
          Practice ({practice.length})
        </button>
        <button className={tab === 'saved' ? 'tab active' : 'tab'} onClick={() => setTab('saved')}>
          ★ Saved ({saved.length})
        </button>
        <button className={tab === 'topics' ? 'tab active' : 'tab'} onClick={() => setTab('topics')}>
          By topic
        </button>
      </div>

      {tab === 'progress' && (
        <div className="list">
          <div className="muted small">
            Questions seen so far in each competition for {gradeName(grade)}. "Right" counts questions whose last answer was correct.
          </div>
          {progress.map(({ b, total, seen, right, revisit }) => (
            <div key={b.id} className="progress-row">
              <BankPill bank={b.id} />
              <div className="bar" title={`${seen} of ${total} seen`}>
                <div className="bar-fill" style={{ width: `${(100 * seen) / total}%` }} />
              </div>
              <span className="muted small progress-nums">
                {seen}/{total} seen{seen ? ` · ${right} right · ${revisit} to revisit` : ''}
              </span>
              <button className="btn small" onClick={() => practiseBank(b.id)}>
                Practice
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'exams' && (
        <div className="list">
          {!data.exams.length && <div className="card muted">No exams yet.</div>}
          {[...data.exams].reverse().map((e) => (
            <button key={e.id} className="list-row" onClick={() => navigate(`/exam/result/${e.id}`)}>
              <span>{new Date(e.finishedAt).toLocaleString()}</span>
              <span>{examTitle(index, e)}</span>
              <span>
                <strong>
                  {e.score}/{e.maxScore}
                </strong>{' '}
                · {e.correctCount}/{e.results.length} correct
              </span>
              <span>⏱ {formatDuration(e.elapsedMs)}</span>
            </button>
          ))}
        </div>
      )}

      {tab === 'practice' && (
        <div className="list">
          {!practice.length && <div className="card muted">No practice questions yet.</div>}
          {shownDays.map((day, n) => {
            const isOpen = dayOpen(day, n)
            return (
              <section key={day.key} className="day-group">
                <button
                  className="day-head"
                  aria-expanded={isOpen}
                  onClick={() => setDayToggled({ ...dayToggled, [day.key]: !isOpen })}
                >
                  <span className="day-caret">{isOpen ? '▾' : '▸'}</span>
                  <span className="day-name">{dayLabel(day.at)}</span>
                  <span className="day-badges">
                    <span className="badge total" title="Questions">{day.entries.length}</span>
                    <span className="badge right" title="Correct">{day.correct}</span>
                    <span className="badge wrong" title="Incorrect">{day.entries.length - day.correct}</span>
                  </span>
                </button>
                {isOpen && <div className="list">{day.entries.map((e) => renderEntry(e))}</div>}
              </section>
            )
          })}
          {days.length > dayLimit && (
            <button className="btn ghost" onClick={() => setDayLimit(dayLimit + DAYS_PER_PAGE)}>
              Show earlier days
            </button>
          )}
        </div>
      )}

      {tab === 'saved' && (
        <div className="list">
          {!saved.length && (
            <div className="card muted">No saved problems yet. Tap ☆ Save next to any problem to keep it here.</div>
          )}
          {saved.map((s) => {
            const q = lookup.get(s.qid)
            const stat = data.stats[s.qid]
            return (
              <div key={s.qid} className="saved-row">
                <button className="saved-open" onClick={() => navigate(problemPath(s.qid))}>
                  {q ? <BankPill bank={q.bank} /> : null}
                  <span className="review-text">{q ? plainPreview(q.prompt, 100) : 'Loading…'}</span>
                  <span className="muted small">
                    {stat ? `${stat.lastCorrect ? '✅' : '❌'} ${stat.correct}/${stat.seen}` : 'not tried'}
                  </span>
                </button>
                <button
                  className="icon-btn small"
                  title="Remove from saved"
                  onClick={() => updateData((d) => ({ ...d, saved: (d.saved ?? []).filter((x) => x.qid !== s.qid) }))}
                >
                  ✕
                </button>
              </div>
            )
          })}
        </div>
      )}

      {tab === 'topics' && (
        <div className="list">
          {!byTopic.length && <div className="card muted">Answer some questions to see topic stats.</div>}
          {byTopic.map(([t, s]) => (
            <div key={t} className="topic-row">
              <span className="topic-name">{t.replace(/-/g, ' ')}</span>
              <div className="bar">
                <div className="bar-fill" style={{ width: `${(100 * s.ok) / s.n}%` }} />
              </div>
              <span className="muted">
                {s.ok}/{s.n}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
