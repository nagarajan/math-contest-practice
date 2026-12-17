import { describe, expect, it } from 'vitest'
import { isCorrect, parseNumber, scoreAnswer } from './answers'
import { evalExpr } from './expr'
import { buildExam, pickPracticeQuestion, questionWeight, RETRY_AFTER_MS, WEIGHT_CORRECT, WEIGHT_UNSEEN, WEIGHT_WRONG } from './selection'
import { emptyData, isSaved, recordAttempt, toggleSaved } from './storage'
import { expandChunk } from './banks'
import { exportFileName, exportProfile, mergeData, parseProfileExport } from './transfer'
import type { Attempt, BankMeta, ExamRecord, Question } from '../types'

const q = (over: Partial<Question>): Question => ({
  id: 'x',
  bank: 'moems',
  source: { contest: 'c', paper: 'p', year: 2020, number: 1, url: '' },
  grade: '5',
  grades: [5],
  points: null,
  timeMinutes: null,
  type: 'numeric',
  prompt: 'p',
  image: null,
  choices: null,
  answer: '42',
  acceptedAnswers: null,
  answerUnit: null,
  solutions: [],
  topics: ['arithmetic'],
  difficulty: 1,
  ...over,
})

describe('parseNumber', () => {
  it.each([
    ['42', 42],
    [' 42 cm', 42],
    ['$4.25', 4.25],
    ['3/4', 0.75],
    ['2 1/2', 2.5],
    ['1,000', 1000],
    ['.5', 0.5],
    ['64 apples', 64],
    ['12 sq cm', 12],
    ['-6', -6],
  ])('%s -> %s', (s, v) => expect(parseNumber(s)).toBeCloseTo(v))
  it.each(['', 'abc', '1/0', '12 3'])('%s is not a number', (s) => expect(parseNumber(s)).toBeNull())
})

describe('isCorrect', () => {
  it('numeric forms are equivalent', () => {
    const n = q({ answer: '1/2' })
    expect(isCorrect(n, '0.5')).toBe(true)
    expect(isCorrect(n, '2/4')).toBe(true)
    expect(isCorrect(n, '0.6')).toBe(false)
  })
  it('numeric answers accept any value inside a key range', () => {
    const n = q({ answer: '1.05', answerRanges: [[1.0, 1.1], [2, 2.5]] })
    expect(isCorrect(n, '1.03')).toBe(true)
    expect(isCorrect(n, '1.10')).toBe(true)
    expect(isCorrect(n, '2.2')).toBe(true)
    expect(isCorrect(n, '1.11')).toBe(false)
  })
  it('text answers use accepted forms, case-insensitively', () => {
    const t = q({ type: 'text', answer: 'Wednesday', acceptedAnswers: ['Wed'] })
    expect(isCorrect(t, ' wednesday ')).toBe(true)
    expect(isCorrect(t, 'WED')).toBe(true)
    expect(isCorrect(t, 'Thursday')).toBe(false)
  })
  it('text answers keep powers and products distinct', () => {
    const t = q({ type: 'text', answer: '2*3^658' })
    expect(isCorrect(t, '2 * 3^658')).toBe(true)
    expect(isCorrect(t, '23658')).toBe(false)
  })
  it('numeric expression answers are not cut at the first operator', () => {
    const n = q({ type: 'numeric', answer: '2*sqrt(3)' })
    expect(isCorrect(n, '2')).toBe(false)
    expect(isCorrect(n, '2√3')).toBe(true)
    expect(isCorrect(n, 'sqrt(12)')).toBe(true)
    const p = q({ type: 'numeric', answer: '3pi' })
    expect(isCorrect(p, '3')).toBe(false)
  })
  it('huge numeric answers need an exact form', () => {
    const n = q({ type: 'numeric', answer: '2^101-1' })
    expect(isCorrect(n, '2^101 - 1')).toBe(true)
    expect(isCorrect(n, '2^101')).toBe(false)
  })
  it('text answers keep signs and list separators', () => {
    const t = q({ type: 'text', answer: '4, -1' })
    expect(isCorrect(t, '4,-1')).toBe(true)
    expect(isCorrect(t, '(4, −1)')).toBe(true)
    expect(isCorrect(t, '4 -1')).toBe(true)
    expect(isCorrect(t, '4, 1')).toBe(false)
    const l = q({ type: 'text', answer: '1, 23' })
    expect(isCorrect(l, '12, 3')).toBe(false)
  })
  it('multiple choice compares keys', () => {
    const m = q({ type: 'mc', answer: 'C', choices: [{ key: 'A', text: '1' }, { key: 'C', text: '3' }] })
    expect(isCorrect(m, 'c')).toBe(true)
    expect(isCorrect(m, 'A')).toBe(false)
    expect(isCorrect({ ...m, acceptedAnswers: ['A'] }, 'A')).toBe(true)
  })
})

describe('expression answers', () => {
  it.each([
    ['3sqrt(2)/4', (3 * Math.SQRT2) / 4],
    ['3√2/4', (3 * Math.SQRT2) / 4],
    ['\\frac{3\\sqrt{2}}{4}', (3 * Math.SQRT2) / 4],
    ['2^10-1', 1023],
    ['2^{10}', 1024],
    ['pi/6', Math.PI / 6],
    ['2pi', 2 * Math.PI],
    ['-2^2', -4],
    ['5!', 120],
    ['(1+sqrt5)/2', (1 + Math.sqrt(5)) / 2],
    ['3arcsin(1/3)', 3 * Math.asin(1 / 3)],
    ['\\arctan 1', Math.PI / 4],
    ['log_3(9)', 2],
    ['log2(8)', 3],
    ['log_2 32', 5],
    ['\\log_{3} 27', 3],
    ['2log_3(1/3)', -2],
    ['log(100)', 2],
  ])('%s', (s, v) => expect(evalExpr(s)).toBeCloseTo(v, 12))
  it.each(['', '12 3', '2+', 'foo', '(1'])('%s is rejected', (s) => expect(evalExpr(s)).toBeNull())
  it('numeric questions accept equivalent expressions', () => {
    const n = q({ answer: 'sqrt(3)/2' })
    expect(isCorrect(n, '√3/2')).toBe(true)
    expect(isCorrect(n, '0.866')).toBe(false)
    expect(isCorrect(q({ answer: '36' }), '12 3')).toBe(false)
    expect(isCorrect(q({ answer: '2.5' }), '2 1/2')).toBe(true)
  })
  it('tiny answers are compared relatively', () => {
    const n = q({ answer: '1/2^31' })
    expect(isCorrect(n, '0')).toBe(false)
    expect(isCorrect(n, '2^-31')).toBe(true)
    expect(isCorrect(q({ answer: '1/2^31' }), '0.0000000004')).toBe(false)
    expect(isCorrect(q({ answer: '0' }), 'sin(pi)')).toBe(true)
  })
  it('self-graded questions are never auto-marked', () => {
    expect(isCorrect(q({ type: 'self', answer: 'anything' }), 'anything')).toBe(false)
  })
})

describe('exam scoring', () => {
  const amc = { blankPoints: 1.5, wrongPoints: 0 } as unknown as BankMeta
  const m = q({ type: 'mc', answer: 'B', points: 6, choices: [{ key: 'A', text: '1' }, { key: 'B', text: '2' }] })
  it('follows the bank rules for blank and wrong answers', () => {
    expect(scoreAnswer(m, 'B', amc)).toEqual({ correct: true, points: 6 })
    expect(scoreAnswer(m, '', amc)).toEqual({ correct: false, points: 1.5 })
    expect(scoreAnswer(m, 'A', amc)).toEqual({ correct: false, points: 0 })
    expect(scoreAnswer(q({}), '', undefined)).toEqual({ correct: false, points: 0 })
  })
  it('never puts self-graded questions in exams', () => {
    const pool = [q({ id: 'a', type: 'self' }), q({ id: 'b' })]
    expect(buildExam(pool, emptyData(), null, 5).map((x) => x.id)).toEqual(['b'])
  })
})

describe('practice scheduler', () => {
  const now = 10 * RETRY_AFTER_MS
  it('orders weights wrong > unseen > correct', () => {
    expect(WEIGHT_WRONG).toBeGreaterThan(WEIGHT_UNSEEN)
    expect(WEIGHT_UNSEEN).toBeGreaterThan(WEIGHT_CORRECT)
  })
  it('a wrong question is blocked until 10 more questions or 1 hour', () => {
    let d = recordAttempt(emptyData(), { qid: 'w', bank: 'moems', answer: '1', correct: false, at: now, ms: 0, mode: 'practice' })
    expect(questionWeight(d.stats.w, d.seq, now + 1000)).toBe(0)
    for (let i = 0; i < 9; i++) d = recordAttempt(d, { qid: `o${i}`, bank: 'moems', answer: '1', correct: true, at: now, ms: 0, mode: 'practice' })
    expect(questionWeight(d.stats.w, d.seq, now + 1000)).toBe(0)
    d = recordAttempt(d, { qid: 'o9', bank: 'moems', answer: '1', correct: true, at: now, ms: 0, mode: 'practice' })
    expect(questionWeight(d.stats.w, d.seq, now + 1000)).toBe(WEIGHT_WRONG)
    const d2 = recordAttempt(emptyData(), { qid: 'w', bank: 'moems', answer: '1', correct: false, at: now, ms: 0, mode: 'practice' })
    expect(questionWeight(d2.stats.w, d2.seq, now + RETRY_AFTER_MS)).toBe(WEIGHT_WRONG)
  })
  it('correct answers decay further with a streak', () => {
    let d = emptyData()
    d = recordAttempt(d, { qid: 'c', bank: 'moems', answer: '1', correct: true, at: 0, ms: 0, mode: 'practice' })
    const w1 = questionWeight(d.stats.c, d.seq, now)
    d = recordAttempt(d, { qid: 'c', bank: 'moems', answer: '1', correct: true, at: 0, ms: 0, mode: 'practice' })
    expect(questionWeight(d.stats.c, d.seq, now)).toBeLessThan(w1)
  })
  it('never returns the question just shown when others exist', () => {
    const pool = [q({ id: 'a' }), q({ id: 'b' })]
    for (let i = 0; i < 50; i++) expect(pickPracticeQuestion(pool, emptyData(), ['moems'], 'a')?.id).toBe('b')
  })
  it('falls back to the oldest question when everything is cooling down', () => {
    let d = emptyData()
    d = recordAttempt(d, { qid: 'a', bank: 'moems', answer: '', correct: false, at: now, ms: 0, mode: 'practice' })
    d = recordAttempt(d, { qid: 'b', bank: 'moems', answer: '', correct: false, at: now, ms: 0, mode: 'practice' })
    d = recordAttempt(d, { qid: 'c', bank: 'moems', answer: '', correct: false, at: now, ms: 0, mode: 'practice' })
    const pool = [q({ id: 'a' }), q({ id: 'b' }), q({ id: 'c' })]
    expect(pickPracticeQuestion(pool, d, ['moems'], 'c', now)?.id).toBe('a')
  })
})

describe('buildExam', () => {
  const pool = Array.from({ length: 90 }, (_, i) =>
    q({ id: `k${i}`, bank: 'kangaroo', type: 'mc', points: [3, 4, 5][i % 3], difficulty: ([1, 2, 3] as const)[i % 3] }),
  ).concat(Array.from({ length: 40 }, (_, i) => q({ id: `m${i}` })))
  it('builds 30 distinct questions ordered by difficulty', () => {
    const e = buildExam(pool, emptyData(), null, 30)
    expect(new Set(e.map((x) => x.id)).size).toBe(30)
    for (let i = 1; i < e.length; i++) expect(e[i].difficulty).toBeGreaterThanOrEqual(e[i - 1].difficulty - 0)
  })
  it('focused Kangaroo exam has 10 questions of each point value', () => {
    const e = buildExam(pool, emptyData(), 'kangaroo', 30)
    expect(e.every((x) => x.bank === 'kangaroo')).toBe(true)
    expect(e.filter((x) => x.points === 3).length).toBe(10)
    expect(e.filter((x) => x.points === 5).length).toBe(10)
  })
  it('uses what exists when a bank is small', () => {
    expect(buildExam(pool, emptyData(), 'noetic', 30)).toHaveLength(0)
    expect(buildExam(pool, emptyData(), 'moems', 30)).toHaveLength(30)
  })
  it('mixed exams split evenly across banks and fill shortfalls from the rest', () => {
    const three = pool.concat(Array.from({ length: 6 }, (_, i) => q({ id: `n${i}`, bank: 'noetic' })))
    const e = buildExam(three, emptyData(), null, 30)
    expect(e).toHaveLength(30)
    expect(e.filter((x) => x.bank === 'noetic')).toHaveLength(6)
    expect(e.filter((x) => x.bank === 'kangaroo').length).toBeGreaterThanOrEqual(10)
    expect(e.filter((x) => x.bank === 'moems').length).toBeGreaterThanOrEqual(10)
  })
})

describe('expandChunk', () => {
  it('restores bank, grades, source, solutions file and missing fields', () => {
    const [x] = expandChunk({
      bank: 'hmmt',
      grades: [9, 10],
      papers: [['hmmt/nov-2010-guts', { contest: 'HMMT', paper: 'Guts', year: 2010, url: 'u' }, 'hmmt/nov-2010-guts-ab12cd34']],
      questions: [{ id: 'a', p: 0, n: 3, type: 'mc', prompt: 'P', answer: 'B' }],
    })
    expect(x).toMatchObject({ id: 'a', bank: 'hmmt', grades: [9, 10], sol: 'hmmt/nov-2010-guts', cfile: 'hmmt/nov-2010-guts-ab12cd34', type: 'mc', answer: 'B', topics: [], choices: null })
    expect(x.source).toEqual({ contest: 'HMMT', paper: 'Guts', year: 2010, url: 'u', number: 3 })
  })
})

describe('saved problems', () => {
  it('toggles a problem in and out of the saved list', () => {
    const d1 = toggleSaved(emptyData(), 'amc8-2020-01', 7)
    expect(isSaved(d1, 'amc8-2020-01')).toBe(true)
    expect(d1.saved?.[0]).toMatchObject({ qid: 'amc8-2020-01', grade: 7 })
    const d2 = toggleSaved(toggleSaved(d1, 'aime-2021-i-05', 11), 'amc8-2020-01', 7)
    expect(isSaved(d2, 'amc8-2020-01')).toBe(false)
    expect(d2.saved?.map((x) => x.qid)).toEqual(['aime-2021-i-05'])
  })
})

describe('profile export and import', () => {
  const att = (qid: string, at: number, correct: boolean): Attempt => ({ qid, bank: 'moems', answer: '1', correct, at, ms: 0, mode: 'practice' })
  const profile = { id: 'p1', name: 'Asha', avatar: '🦉', createdAt: 1, grade: 4 }
  const exam = (id: string, startedAt: number): ExamRecord => ({
    id, kind: 'mixed', bank: null, startedAt, finishedAt: startedAt + 1, elapsedMs: 1, timeLimitMin: null, timedOut: false, results: [], score: 0, maxScore: 0, correctCount: 0,
  })

  it('round-trips a profile through a file', () => {
    let d = recordAttempt(recordAttempt(emptyData(), att('a', 10, true)), att('b', 20, false))
    d = toggleSaved({ ...d, exams: [exam('e1', 5)] }, 'a', 4)
    const file = parseProfileExport(JSON.stringify(exportProfile(profile, d, 99)))
    expect(file.profile).toEqual(profile)
    expect(file.exportedAt).toBe(99)
    const back = mergeData(emptyData(), file.data)
    expect(back.attempts).toEqual(d.attempts)
    expect(back.stats).toEqual(d.stats)
    expect(back.seq).toBe(2)
    expect(back.exams.map((e) => e.id)).toEqual(['e1'])
    expect(isSaved(back, 'a')).toBe(true)
  })

  it('combines two histories without repeats and rebuilds stats in time order', () => {
    const shared = att('a', 10, false)
    const local = recordAttempt(recordAttempt({ ...emptyData(), exams: [exam('e1', 5)] }, shared), att('a', 30, true))
    const other = recordAttempt(recordAttempt({ ...emptyData(), exams: [exam('e1', 5), exam('e2', 25)] }, shared), att('b', 20, true))
    const m = mergeData(local, exportProfile(profile, other).data)
    expect(m.attempts.map((a) => `${a.qid}@${a.at}`)).toEqual(['a@10', 'b@20', 'a@30'])
    expect(m.seq).toBe(3)
    expect(m.stats.a).toMatchObject({ seen: 2, correct: 1, lastCorrect: true, streak: 1, lastSeq: 3 })
    expect(m.stats.b).toMatchObject({ seen: 1, lastSeq: 2 })
    expect(m.exams.map((e) => e.id)).toEqual(['e1', 'e2'])
    expect(mergeData(m, exportProfile(profile, other).data).attempts).toHaveLength(3)
  })

  it('rejects files that are not profile exports', () => {
    expect(() => parseProfileExport('not json')).toThrow(/isn't JSON/)
    expect(() => parseProfileExport('{"app":"other"}')).toThrow(/from this app/)
    const future = { ...exportProfile(profile, emptyData()), version: 99 }
    expect(() => parseProfileExport(JSON.stringify(future))).toThrow(/newer version/)
  })

  it('names the file after the profile and date', () => {
    expect(exportFileName({ ...profile, name: 'Asha K.' }, new Date(2026, 11, 3))).toBe('math-practice-Asha-K-2026-12-03.json')
  })
})
