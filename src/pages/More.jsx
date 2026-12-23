import { useState } from 'react'
import { Sprout, Search, Cog, Shield, ClipboardCheck, Server, Landmark, HeartPulse, Building, Store, CircleCheck, Circle } from 'lucide-react'
import { ROLES, MODULES, CASES } from '../data'
import { useProgress, Hex, Tag, Bar, Ticks, doneIn } from '../ui'

const ROLE_ICONS = [Sprout, Search, Cog, Shield, ClipboardCheck, Server]
const SECTOR_ICONS = [Landmark, HeartPulse, Building, Store]

export function Tracks() {
  const { p } = useProgress()
  const [sel, setSel] = useState(0)
  const role = ROLES[sel]
  const mods = role.mods.map((id) => MODULES.find((m) => m.id === id))
  const lessons = mods.reduce((n, m) => n + m.lessons.length, 0)
  const done = mods.reduce((n, m) => n + doneIn(p, m), 0)
  const hours = mods.reduce((n, m) => n + m.hours, 0)

  return (
    <div className="page">
      <div className="head">
        <h1>Tracks</h1>
        <p className="lede">Not everyone needs every module. Pick the job closest to yours and follow that route.</p>
      </div>
      <div className="tabs" role="tablist">
        {ROLES.map((r, i) => (
          <button key={r.title} role="tab" aria-selected={sel === i} onClick={() => setSel(i)}>
            {r.title}
          </button>
        ))}
      </div>
      <div className="grid2">
        <div className="panel stack">
          <div className="row">
            <Hex icon={ROLE_ICONS[sel]} />
            <div>
              <h2>{role.title}</h2>
              <span className="muted">
                {mods.length} modules, about {hours} hours
              </span>
            </div>
          </div>
          <Bar value={done} max={lessons} label={`${role.title} track progress`} />
          <span className="small muted">
            {done} of {lessons} lessons done on this track
          </span>
          <h3>What you will be able to do</h3>
          <Ticks items={role.skills} tone="blue" />
          <div className="callout honey">
            <b>The goal</b>
            {role.goal}
          </div>
        </div>
        <ol className="stack">
          {mods.map((m) => {
            const complete = doneIn(p, m) === m.lessons.length
            return (
              <li key={m.id}>
                <a className="pop row" style={{ display: 'flex', flexWrap: 'nowrap', gap: 14 }} href={`#/learn/${m.id}`}>
                  {complete ? <CircleCheck size={26} color="var(--mint)" style={{ flex: 'none' }} /> : <Circle size={26} color="var(--line)" style={{ flex: 'none' }} />}
                  <div>
                    <h3>
                      {m.id}. {m.title}
                    </h3>
                    <div className="row" style={{ marginTop: 4 }}>
                      <Tag>{m.tag}</Tag>
                      <span className="small muted">
                        {doneIn(p, m)} of {m.lessons.length} done
                      </span>
                    </div>
                  </div>
                </a>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

export function Cases() {
  const [sel, setSel] = useState(0)
  const c = CASES[sel]
  return (
    <div className="page">
      <div className="head">
        <h1>Case studies</h1>
        <p className="lede">
          Four worked scenarios showing how an attack plays out inside an organization and what fixed it. The organizations
          are made up for teaching.
        </p>
      </div>
      <div className="tabs" role="tablist">
        {CASES.map((e, i) => (
          <button key={e.sector} role="tab" aria-selected={sel === i} onClick={() => setSel(i)}>
            {e.sector}
          </button>
        ))}
      </div>
      <div className="row">
        <Hex icon={SECTOR_ICONS[sel]} tone="ink" />
        <div>
          <h2>{c.org}</h2>
          <span className="muted">{c.sector}</span>
        </div>
      </div>
      <div className="grid2">
        <div className="stack">
          <div className="callout red">
            <b>What went wrong</b>
            {c.challenge}
          </div>
          <div className="callout blue">
            <b>What they did</b>
            {c.solution}
          </div>
          <div className="callout mint">
            <b>How it ended</b>
            {c.outcome}
          </div>
        </div>
        <div className="panel stack">
          <h3>Controls put in place</h3>
          <Ticks items={c.controls} tone="blue" />
        </div>
      </div>
    </div>
  )
}
