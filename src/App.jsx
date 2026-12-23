import { useEffect, useState } from 'react'
import { Home as HomeIcon, BookOpen, Swords, FlaskConical, Route, GraduationCap, Building2 } from 'lucide-react'
import { ProgressProvider, useProgress, Bar } from './ui'
import Home from './pages/Home'
import Learn from './pages/Learn'
import Threats from './pages/Threats'
import Labs from './pages/Labs'
import Exam from './pages/Exam'
import { Tracks, Cases } from './pages/More'

const NAV = [
  ['', 'Home', HomeIcon, Home],
  ['learn', 'Learn', BookOpen, Learn],
  ['threats', 'Threats', Swords, Threats],
  ['labs', 'Labs', FlaskConical, Labs],
  ['tracks', 'Tracks', Route, Tracks],
  ['exam', 'Exam', GraduationCap, Exam],
  ['cases', 'Case studies', Building2, Cases],
]

// Hash routing: works on any static host and keeps the back button working.
const parse = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
function useRoute() {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const onChange = () => {
      setRoute(parse())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

function Player() {
  const { xp, rank, reset } = useProgress()
  return (
    <div className="player">
      <span className="small">Level {rank.level}</span>
      <b>{rank.name}</b>
      <Bar value={xp - rank.floor} max={(rank.next ?? xp) - rank.floor} label="Progress to next rank" />
      <span className="small">{rank.next ? `${xp} / ${rank.next} XP` : `${xp} XP, top rank`}</span>
      <div>
        <button className="linkbtn" onClick={() => window.confirm('Clear all saved progress on this device?') && reset()}>
          Reset progress
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const [section = '', ...rest] = useRoute()
  const Page = (NAV.find(([path]) => path === section) ?? NAV[0])[3]
  return (
    <ProgressProvider>
      <div className="shell">
        <aside className="side">
          <a className="brand" href="#/">
            <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
              <path d="M16 2 28 9v14l-12 7L4 23V9z" fill="#FFB627" />
              <circle cx="16" cy="16" r="4.5" fill="#1D1A39" />
            </svg>
            <div>
              <b>BellHomelab</b>
              <span>Honeypot: AI security training</span>
            </div>
          </a>
          <nav aria-label="Main">
            {NAV.map(([path, label, Icon]) => (
              <a key={path} href={`#/${path}`} aria-current={path === section ? 'page' : undefined}>
                <Icon size={19} />
                {label}
              </a>
            ))}
          </nav>
          <Player />
        </aside>
        <main>
          <Page key={[section, ...rest].join('/')} params={rest} />
        </main>
      </div>
    </ProgressProvider>
  )
}
