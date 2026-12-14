import { useState } from 'react'
import { useApp } from '../state'
import { navigate } from '../router'
import { gradeName, type BankId, type ExamKind, type Question } from '../types'
import { formatAnswer } from '../lib/answers'
import { assetUrl, bankMeta, examTitle } from '../lib/banks'
import { useLookup } from '../lib/useLookup'
import { Markdown } from '../components/Markdown'

export function examPrintPath(kind: ExamKind, bank: BankId | null, grade: number, qs: Question[]) {
  return `/exam/print/${kind}/${bank ?? 'all'}/${grade}/${qs.map((q) => encodeURIComponent(q.id)).join(',')}`
}

function sourceLine(q: Question) {
  const num = q.source.number != null ? ` #${q.source.number}` : ''
  return `${q.source.contest} · ${q.source.paper}${num}${q.source.note ? ` (${q.source.note})` : ''}`
}

export function ExamPrintPage({ route }: { route: string[] }) {
  const { index, settings } = useApp()
  const [kind, bankPart, gradePart, ids] = route
  const examKind: ExamKind = kind === 'focused' ? 'focused' : 'mixed'
  const bank = bankPart && bankPart !== 'all' ? (bankPart as BankId) : null
  const grade = Number(gradePart) || 5
  const qids = (ids ?? '').split(',').filter(Boolean).map(decodeURIComponent)
  const lookup = useLookup([grade], qids)
  const [withKey, setWithKey] = useState(true)
  const [withSource, setWithSource] = useState(false)

  const questions = qids.map((id) => lookup.get(id)).filter((q): q is Question => !!q)
  if (!qids.length) return <div className="page narrow card">Nothing to print.</div>
  if (!lookup.size) return <div className="loading">Preparing the paper…</div>

  const meta = bank ? bankMeta(index, bank) : undefined
  const minutes = (examKind === 'focused' && (meta?.byGrade?.[String(grade)]?.examMinutes ?? meta?.examMinutes)) || settings.examTimeLimitMin

  return (
    <div className="page print-page">
      <div className="print-toolbar card">
        <button className="btn" onClick={() => navigate(`/exam/new/${examKind}`)}>
          ← Back
        </button>
        <label className="row">
          <input type="checkbox" checked={withKey} onChange={(e) => setWithKey(e.target.checked)} /> Answer key on the last page
        </label>
        <label className="row">
          <input type="checkbox" checked={withSource} onChange={(e) => setWithSource(e.target.checked)} /> Show where each question is from
        </label>
        <button className="btn primary" onClick={() => window.print()}>
          🖨 Print
        </button>
      </div>

      <article className="paper">
        <header className="paper-head">
          <h1>{examTitle(index, { kind: examKind, bank })}</h1>
          <div className="paper-meta">
            {gradeName(grade)} · {questions.length} questions{minutes ? ` · ${minutes} minutes` : ''}
          </div>
          <div className="paper-fields">
            <span>Name: ____________________</span>
            <span>Date: ____________</span>
            <span>Correct: ______ / {questions.length}</span>
          </div>
        </header>

        <ol className="paper-questions">
          {questions.map((q) => (
            <li key={q.id} className="paper-q">
              {withSource && <div className="paper-source">{sourceLine(q)}</div>}
              <Markdown text={q.prompt} />
              {q.image && <img className="paper-img" src={assetUrl(q.image)} alt="Figure for the question" />}
              {q.type === 'mc' && q.choices ? (
                <div className={`paper-choices ${q.choices.some((c) => c.text.length > 24 || c.image) ? 'long' : ''}`}>
                  {q.choices.map((c) => (
                    <div key={c.key} className="paper-choice">
                      <span className="paper-key">{c.key}</span>
                      {c.text ? <Markdown text={c.text} inline /> : null}
                      {c.image ? <img src={assetUrl(c.image)} alt={`Choice ${c.key}`} /> : null}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="paper-answer">
                  Answer: <span className="paper-blank" />
                  {q.answerUnit ? ` ${q.answerUnit}` : ''}
                </div>
              )}
            </li>
          ))}
        </ol>

        {withKey && (
          <section className="paper-key-page">
            <h2>Answer key</h2>
            <ol className="paper-key-list">
              {questions.map((q) => (
                <li key={q.id}>
                  <Markdown text={formatAnswer(q)} inline />
                </li>
              ))}
            </ol>
          </section>
        )}
      </article>
    </div>
  )
}
