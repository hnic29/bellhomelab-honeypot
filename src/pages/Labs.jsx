import { useState } from 'react'
import { ChevronRight, Clock, CircleCheck, FlaskConical } from 'lucide-react'
import { LABS, LAB_OUT } from '../data'
import { XP } from '../logic'
import { useProgress, Hex, Tag, Ticks, Terminal } from '../ui'

function Lab({ lab, idx }) {
  const { p, mark } = useProgress()
  const [step, setStep] = useState(0)
  const [ran, setRan] = useState(false)
  const s = lab.steps[step]
  const last = step === lab.steps.length - 1
  const finished = last && ran

  return (
    <div className="page">
      <div className="head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <a href="#/labs">Labs</a>
          <ChevronRight size={14} />
          <span>{lab.title}</span>
        </nav>
        <h1>{lab.title}</h1>
        <div className="row">
          <Tag>{lab.diff}</Tag>
          <span className="muted row" style={{ gap: 5 }}>
            <Clock size={15} /> About {lab.time} on a real system
          </span>
        </div>
      </div>

      <div className="grid2">
        <div className="callout red">
          <b>The situation</b>
          {lab.scenario}
        </div>
        <div className="callout blue">
          <b>Your job</b>
          {lab.objective}
        </div>
      </div>

      <div className="stack">
        <ol className="stepper">
          {lab.steps.map((x, i) => (
            <li key={x.title} className={i === step ? 'now' : i < step ? 'done' : ''}>
              {i + 1}. {x.title}
            </li>
          ))}
        </ol>
        <div className="prose">
          <h2>{s.title}</h2>
          <p className="muted">{s.desc}</p>
        </div>
        <Terminal
          key={step}
          title={`lab terminal, simulated output`}
          cmd={s.cmd}
          out={LAB_OUT[idx][step]}
          onDone={() => {
            setRan(true)
            if (last) mark('labs', idx)
          }}
        />
        <div className="row">
          {step > 0 && (
            <button className="btn quiet" onClick={() => { setStep(step - 1); setRan(false) }}>
              Back
            </button>
          )}
          {!last && (
            <button className="btn" disabled={!ran} onClick={() => { setStep(step + 1); setRan(false) }}>
              Next step
            </button>
          )}
          {!ran && <span className="small muted">Run the command to continue.</span>}
        </div>
      </div>

      {(finished || (last && p.labs?.[idx])) && (
        <div className="panel stack">
          <h2>What this lab taught</h2>
          <Ticks items={lab.learned} />
          <div className="callout mint">
            <b>Lab complete.</b>
            Write up your method while it is fresh. It makes a good portfolio piece.
          </div>
        </div>
      )}
    </div>
  )
}

export default function Labs({ params: [idx] }) {
  const { p } = useProgress()
  const lab = LABS[Number(idx)]
  if (idx !== undefined && lab) return <Lab lab={lab} idx={Number(idx)} />
  return (
    <div className="page">
      <div className="head">
        <h1>Labs</h1>
        <p className="lede">
          Guided investigations, five steps each. You run the commands, read the output and work out what went wrong. Worth {XP.lab} XP each.
        </p>
      </div>
      <div className="grid2">
        {LABS.map((l, i) => (
          <a key={l.title} className="pop stack" href={`#/labs/${i}`}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <Hex icon={FlaskConical} tone="blue" />
              <Tag>{l.diff}</Tag>
            </div>
            <h3>{l.title}</h3>
            <p className="small muted">{l.scenario}</p>
            {p.labs?.[i] && (
              <span className="row small" style={{ color: 'var(--mint-ink)', fontWeight: 700, gap: 6 }}>
                <CircleCheck size={16} /> Completed
              </span>
            )}
          </a>
        ))}
      </div>
      <p className="small muted prose">
        The terminals are simulations with scripted output. Nothing runs on your machine and no real system is touched.
      </p>
    </div>
  )
}
