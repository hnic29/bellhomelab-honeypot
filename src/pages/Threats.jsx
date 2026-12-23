import { useState } from 'react'
import { ChevronRight, CircleCheck } from 'lucide-react'
import { ATTACKS } from '../data'
import { XP } from '../logic'
import { useProgress, Hex, Tag, Ticks, Quiz, Terminal, ATTACK_ICONS } from '../ui'

const drillSteps = (a) => [
  {
    title: 'Attack with no defenses',
    cmd: `hive drill ${a.id} --defenses off`,
    out: ['  Target: practice-bot.lab (sandbox)', `! Launching ${a.name.toLowerCase()} against an unprotected target`, 'x Attack landed on attempt 3 of 10'],
  },
  {
    title: 'Find the gaps',
    cmd: 'hive gaps practice-bot.lab',
    out: ['  Checking which protections are switched on', 'x Nothing screens what comes in', 'x Nothing reviews what goes out', 'x No limits on permissions or request volume', '! 3 gaps to close'],
  },
  {
    title: 'Harden and retest',
    cmd: `hive harden practice-bot.lab && hive drill ${a.id} --defenses on`,
    out: ['+ Incoming content is screened', '+ Replies are reviewed before release', '+ Permissions and request limits tightened', '  Launching the same 10 attempts', '+ 0 of 10 landed'],
  },
]

function Drill({ a }) {
  const { p, mark } = useProgress()
  const steps = drillSteps(a)
  const [step, setStep] = useState(0)
  const [ran, setRan] = useState(false)
  const last = step === steps.length - 1

  return (
    <div className="stack">
      <ol className="stepper">
        {steps.map((s, i) => (
          <li key={s.title} className={i === step ? 'now' : i < step ? 'done' : ''}>
            {i + 1}. {s.title}
          </li>
        ))}
      </ol>
      <Terminal
        key={step}
        title="practice sandbox, simulated"
        cmd={steps[step].cmd}
        out={steps[step].out}
        onDone={() => {
          setRan(true)
          if (last) mark('drills', a.id)
        }}
      />
      <div className="row">
        {!last && (
          <button className="btn" disabled={!ran} onClick={() => { setStep(step + 1); setRan(false) }}>
            Next step
          </button>
        )}
        {last && (ran || p.drills?.[a.id]) && <span className="tag mint">Drill complete</span>}
      </div>
    </div>
  )
}

function Threat({ a }) {
  const { p, mark } = useProgress()
  const [tab, setTab] = useState('Attack')
  return (
    <div className="page">
      <div className="head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <a href="#/threats">Threats</a>
          <ChevronRight size={14} />
          <span>{a.name}</span>
        </nav>
        <div className="row">
          <Hex icon={ATTACK_ICONS[a.id]} tone="red" />
          <h1>{a.name}</h1>
        </div>
        <div className="row">
          <Tag>{a.sev}</Tag>
          <span className="muted">severity</span>
        </div>
        <p className="lede">{a.def}</p>
      </div>

      <div className="tabs" role="tablist">
        {['Attack', 'Defense', 'Drill', 'Quiz'].map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Attack' && (
        <div className="stack prose" style={{ gap: 24 }}>
          <div className="callout red">
            <b>What it looks like</b>
            {a.scenario}
          </div>
          <div className="stack">
            <h2>How the attack runs</h2>
            <ol className="numbered red">
              {a.how.map((s) => (
                <li key={s}>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {tab === 'Defense' && (
        <div className="grid2">
          <div className="panel stack">
            <h2>How to defend</h2>
            <Ticks items={a.defenses} tone="blue" />
          </div>
          <div className="panel stack">
            <h2>Before you ship</h2>
            <Ticks items={a.checklist} />
          </div>
        </div>
      )}

      {tab === 'Drill' && (
        <div className="stack">
          <p className="muted prose">
            A three-step simulated drill: watch the attack land, find the missing controls, then harden and retest. Worth {XP.drill} XP.
          </p>
          <Drill a={a} />
        </div>
      )}

      {tab === 'Quiz' && (
        <div className="stack prose">
          <p className="muted">
            {p.quizzes?.[a.id] ? 'Already passed. Have another go if you like.' : `Get both right to earn ${XP.quiz} XP.`}
          </p>
          <Quiz questions={a.quiz} onPass={() => mark('quizzes', a.id)} />
        </div>
      )}
    </div>
  )
}

export default function Threats({ params: [id] }) {
  const { p } = useProgress()
  const a = ATTACKS.find((x) => x.id === id)
  if (a) return <Threat a={a} />
  return (
    <div className="page">
      <div className="head">
        <h1>Threats</h1>
        <p className="lede">Six ways AI systems get attacked. For each one: how it works, how to stop it, a drill and a quiz.</p>
      </div>
      <div className="grid3">
        {ATTACKS.map((a) => (
          <a key={a.id} className="pop stack" href={`#/threats/${a.id}`}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <Hex icon={ATTACK_ICONS[a.id]} tone="red" />
              <Tag>{a.sev}</Tag>
            </div>
            <h3>{a.name}</h3>
            <p className="small muted">{a.short}</p>
            {p.quizzes?.[a.id] && (
              <span className="row small" style={{ color: 'var(--mint-ink)', fontWeight: 700, gap: 6 }}>
                <CircleCheck size={16} /> Quiz passed
              </span>
            )}
          </a>
        ))}
      </div>
    </div>
  )
}
