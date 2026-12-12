import { useEffect, useRef, useState } from 'react'
import { useApp } from '../state'
import { navigate } from '../router'
import type { Question } from '../types'
import { loadQuestion } from '../lib/banks'
import { formatAnswer, isCorrect } from '../lib/answers'
import { recordAttempt } from '../lib/storage'
import { QuestionView, questionGrade } from '../components/QuestionView'
import { Solutions } from '../components/Solutions'
import { Markdown } from '../components/Markdown'
import { Scratchpad, discardScratch } from '../components/Scratchpad'

/** null while answering; "shown" = self-graded solution revealed, not yet marked. */
type Result = null | 'shown' | boolean

export function ProblemPage({ qid }: { qid: string }) {
  const { index, updateData, grade } = useApp()
  const [q, setQ] = useState<Question | null | undefined>(undefined)
  const [value, setValue] = useState('')
  const [result, setResult] = useState<Result>(null)
  const startedAt = useRef(Date.now())

  useEffect(() => {
    let live = true
    setQ(undefined)
    setValue('')
    setResult(null)
    startedAt.current = Date.now()
    loadQuestion(index, qid)
      .then((x) => live && setQ(x))
      .catch(() => live && setQ(null))
    return () => {
      live = false
      discardScratch(`problem-${qid}`)
    }
  }, [index, qid])

  if (q === undefined) return <div className="loading">Loading problem…</div>
  if (!q) {
    return (
      <div className="page narrow">
        <div className="card">
          Couldn't find this problem. The link may be mistyped or from an older version of the app.{' '}
          <button className="link" onClick={() => navigate('/')}>
            Home
          </button>
        </div>
      </div>
    )
  }

  const record = (ok: boolean, answer: string) => {
    setResult(ok)
    updateData((d) =>
      recordAttempt(d, {
        qid: q.id,
        bank: q.bank,
        answer,
        correct: ok,
        at: Date.now(),
        ms: Date.now() - startedAt.current,
        mode: 'practice',
        grade: questionGrade(q, grade),
        ...(q.type === 'self' ? { selfGraded: true } : {}),
      }),
    )
  }
  const submit = () => {
    if (result !== null || !value.trim() || q.type === 'self') return
    record(isCorrect(q, value), value)
  }
  const answered = result !== null

  return (
    <div className="page with-scratch">
      <div className="work-split">
        <div className="work-main">
          <div className="card">
            <QuestionView q={q} value={value} onChange={setValue} onSubmit={submit} reveal={answered} disabled={answered} />
            {!answered ? (
              <div className="row">
                {q.type === 'self' ? (
                  <button className="btn primary" onClick={() => setResult('shown')}>
                    Show solution
                  </button>
                ) : (
                  <button className="btn primary" onClick={submit} disabled={!value.trim()}>
                    Check answer
                  </button>
                )}
                <button className="btn ghost" onClick={() => setResult('shown')}>
                  Show answer
                </button>
              </div>
            ) : (
              <>
                {q.type === 'self' || result === 'shown' ? (
                  <div className="feedback">
                    {q.answer.trim() ? (
                      <div>
                        <strong>Answer:</strong> <Markdown text={formatAnswer(q)} inline />
                      </div>
                    ) : null}
                    {q.type === 'self' && result === 'shown' && (
                      <div className="self-grade">
                        <span className="muted">Compare with the solution below. Did you solve it?</span>
                        <button className="btn primary" onClick={() => record(true, '(self-graded)')}>
                          ✅ I got it
                        </button>
                        <button className="btn" onClick={() => record(false, '(self-graded)')}>
                          ❌ Not yet
                        </button>
                      </div>
                    )}
                    {q.type === 'self' && result !== 'shown' && (
                      <div className="muted">{result ? 'Marked as solved.' : 'Marked to revisit.'}</div>
                    )}
                  </div>
                ) : (
                  <div className={result ? 'feedback right' : 'feedback wrong'}>
                    {result ? (
                      '✅ Correct! Nice work.'
                    ) : (
                      <>
                        ❌ Not quite. Correct answer: <Markdown text={formatAnswer(q)} inline />
                      </>
                    )}
                    {!result ? <div className="muted">You answered: {q.type === 'mc' ? `(${value})` : value}</div> : null}
                  </div>
                )}
                <Solutions q={q} />
              </>
            )}
          </div>
        </div>
        <Scratchpad id={`problem-${qid}`} />
      </div>
    </div>
  )
}
