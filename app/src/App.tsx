import { lazy, Suspense, useEffect } from 'react'
import { useApp } from './state'
import { subjectName } from './types'
import { navigate, useRoute } from './router'
import { HomePage } from './pages/Home'
import { ProfilesPage } from './pages/Profiles'

const PracticePage = lazy(() => import('./pages/Practice').then((m) => ({ default: m.PracticePage })))
const ExamSetupPage = lazy(() => import('./pages/Exam').then((m) => ({ default: m.ExamSetupPage })))
const ExamRunPage = lazy(() => import('./pages/Exam').then((m) => ({ default: m.ExamRunPage })))
const ExamResultPage = lazy(() => import('./pages/Exam').then((m) => ({ default: m.ExamResultPage })))
const ExamPrintPage = lazy(() => import('./pages/ExamPrint').then((m) => ({ default: m.ExamPrintPage })))
const ProblemPage = lazy(() => import('./pages/Problem').then((m) => ({ default: m.ProblemPage })))
const HistoryPage = lazy(() => import('./pages/History').then((m) => ({ default: m.HistoryPage })))
const SettingsPage = lazy(() => import('./pages/Settings').then((m) => ({ default: m.SettingsPage })))
const SourcesPage = lazy(() => import('./pages/Sources').then((m) => ({ default: m.SourcesPage })))

// The Android app (android/) adds this to its user agent.
const inAndroidApp = navigator.userAgent.includes('MathPracticeApp')

function useTheme() {
  const { settings } = useApp()
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'system' && mq.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [settings.theme])
}

export default function App() {
  useTheme()
  const { profile, settings, setSettings, subject } = useApp()
  const route = useRoute()
  const [page, a] = route

  const inExam = page === 'exam' && a === 'run'

  let body
  if (!profile || page === 'profiles') body = <ProfilesPage />
  else if (page === 'practice') body = <PracticePage />
  else if (page === 'exam' && a === 'new') body = <ExamSetupPage key={route[2]} kind={route[2] === 'focused' ? 'focused' : 'mixed'} />
  else if (inExam) body = <ExamRunPage />
  else if (page === 'exam' && a === 'result') body = <ExamResultPage id={route[2]} />
  else if (page === 'exam' && a === 'print') body = <ExamPrintPage route={route.slice(2)} />
  else if (page === 'q' && a) body = <ProblemPage qid={decodeURIComponent(a)} />
  else if (page === 'history') body = <HistoryPage />
  else if (page === 'settings') body = <SettingsPage />
  else if (page === 'sources') body = <SourcesPage />
  else body = <HomePage />

  const isDark = settings.theme === 'dark' || (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  return (
    <>
      <header className="topbar">
        <button className="brand" onClick={() => navigate('/')}>
          {subject === 'physics' ? '⚛️' : '🦘'} <span>{subjectName(subject)} Contest Practice</span>
        </button>
        {profile && !inExam && (
          <nav className="nav">
            <button className={!page ? 'nav-link active' : 'nav-link'} onClick={() => navigate('/')}>
              Home
            </button>
            <button className={page === 'practice' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('/practice')}>
              Practice
            </button>
            <button className={page === 'history' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('/history')}>
              History
            </button>
            <button className={page === 'settings' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('/settings')} aria-label="Settings">
              ⚙️
            </button>
          </nav>
        )}
        <div className="topbar-right">
          <button
            className="icon-btn"
            title="Toggle light/dark theme"
            onClick={() => setSettings({ ...settings, theme: isDark ? 'light' : 'dark' })}
          >
            {isDark ? '☀️' : '🌙'}
          </button>
          {profile && !inExam && (
            <button className="profile-chip" onClick={() => navigate('/profiles')} title="Switch profile">
              {profile.avatar} {profile.name}
            </button>
          )}
        </div>
      </header>
      <main>
        <Suspense fallback={<div className="loading">Loading…</div>}>{body}</Suspense>
      </main>
      {!inExam && (
        <footer className="footer muted">
          Questions © their respective competitions, used here for private practice only ·{' '}
          <button className="link" onClick={() => navigate('/sources')}>
            Question sources
          </button>
          {!inAndroidApp && (
            <>
              {' '}·{' '}
              <a href={`${import.meta.env.BASE_URL}math-practice.apk`} download title="Full-screen app for Android phones and tablets">
                Android app
              </a>
            </>
          )}
        </footer>
      )}
    </>
  )
}
