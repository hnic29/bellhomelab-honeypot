/* eslint-disable react-refresh/only-export-components */
// Shared pieces: saved progress, icons, quiz, terminal.
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import {
  Brain, Database, Blocks, Lock, Globe, Swords, Syringe, Bot, Skull, KeyRound, Package, Droplets,
  Check, X,
} from 'lucide-react'
import { MODULES } from './data'
import { rankOf, xpOf } from './logic'

export const MODULE_ICONS = { 1: Brain, 2: Database, 3: Blocks, 4: Lock, 5: Globe, 6: Swords }
export const ATTACK_ICONS = {
  prompt: Syringe, agent: Bot, poisoning: Skull, supply: Package, theft: KeyRound, leak: Droplets,
}

// ---- Progress, saved in the browser -----------------------------------------
const KEY = 'bellehomelab-honeypot-v1'
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}
const Ctx = createContext(null)
export const useProgress = () => useContext(Ctx)

export function ProgressProvider({ children }) {
  const [p, setP] = useState(load)
  const [toast, setToast] = useState(null)
  const xp = xpOf(p)
  const lastXp = useRef(xp)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(p))
    } catch {
      /* private mode: progress just lasts for this visit */
    }
  }, [p])

  useEffect(() => {
    const gained = xp - lastXp.current
    lastXp.current = xp
    if (gained <= 0) return
    setToast(`+${gained} XP`)
    const t = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(t)
  }, [xp])

  const mark = (group, id, value = true) => setP((o) => ({ ...o, [group]: { ...o[group], [id]: value } }))
  const reset = () => setP({})

  return (
    <Ctx.Provider value={{ p, mark, reset, xp, rank: rankOf(xp) }}>
      {children}
      {toast && <div className="toast" role="status">{toast}</div>}
    </Ctx.Provider>
  )
}

export const lessonKey = (moduleId, i) => `${moduleId}-${i}`
export const doneIn = (p, m) => m.lessons.filter((_, i) => p.lessons?.[lessonKey(m.id, i)]).length
export function nextLesson(p) {
  for (const m of MODULES) {
    const i = m.lessons.findIndex((_, i) => !p.lessons?.[lessonKey(m.id, i)])
    if (i >= 0) return { m, i }
  }
  return null
}

// ---- Small visual pieces ----------------------------------------------------
export function Hex({ icon: Icon, tone = '' }) {
  return (
    <span className={`hex ${tone}`} aria-hidden="true">
      <Icon size={22} strokeWidth={2.2} />
    </span>
  )
}

const LEVEL_TONE = { BEGINNER: 'mint', INTERMEDIATE: 'blue', ADVANCED: 'red', CRITICAL: 'red', HIGH: 'honey' }
export function Tag({ children, tone }) {
  const text = String(children)
  const label = text === text.toUpperCase() ? text[0] + text.slice(1).toLowerCase() : text
  return <span className={`tag ${tone ?? LEVEL_TONE[text] ?? ''}`}>{label}</span>
}

export function Bar({ value, max, label }) {
  return (
    <div className="bar" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <i style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }} />
    </div>
  )
}

export function Ticks({ items, tone = '' }) {
  return (
    <ul className={`ticks ${tone}`}>
      {items.map((t) => (
        <li key={t}>
          <Check size={18} strokeWidth={3} />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  )
}

// ---- Quiz: pick an answer, see straight away whether it was right -----------
export function Quiz({ questions, onPass }) {
  const [picked, setPicked] = useState({})
  const answered = Object.keys(picked).length
  const right = questions.filter((q, i) => picked[i] === q.a).length
  const finished = answered === questions.length

  const pick = (qi, oi) => {
    if (picked[qi] !== undefined) return
    const next = { ...picked, [qi]: oi }
    setPicked(next)
    if (questions.every((q, i) => next[i] === q.a)) onPass?.()
  }

  return (
    <div className="stack">
      {questions.map((q, qi) => (
        <div className="q" key={q.q}>
          <h3>{q.q}</h3>
          {q.opts.map((o, oi) => {
            const shown = picked[qi] !== undefined
            const cls = !shown ? '' : oi === q.a ? 'ok' : oi === picked[qi] ? 'bad' : ''
            return (
              <button key={o} className={`opt ${cls}`} disabled={shown} onClick={() => pick(qi, oi)}>
                <b>{String.fromCharCode(65 + oi)}</b>
                <span>{o}</span>
                {shown && oi === q.a && <Check size={18} strokeWidth={3} style={{ marginLeft: 'auto', flex: 'none' }} />}
                {shown && oi === picked[qi] && oi !== q.a && <X size={18} strokeWidth={3} style={{ marginLeft: 'auto', flex: 'none' }} />}
              </button>
            )
          })}
        </div>
      ))}
      {finished && (
        <div className={`callout ${right === questions.length ? 'mint' : 'honey'}`} role="status">
          <b>{right === questions.length ? 'All correct.' : `${right} of ${questions.length} correct.`}</b>
          {right < questions.length && (
            <button className="btn quiet" style={{ marginTop: 8 }} onClick={() => setPicked({})}>
              Try again
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ---- Terminal: press Run, output prints line by line ------------------------
const lineClass = { '+': 'ok', '!': 'warn', x: 'err' }
const instant = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Terminal({ title, cmd, out, onDone }) {
  const [shown, setShown] = useState(-1) // -1 = not run yet
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })
  useEffect(() => {
    if (shown < 0) return
    if (shown >= out.length) return done.current?.()
    const t = setTimeout(() => setShown(instant() ? out.length : shown + 1), 300)
    return () => clearTimeout(t)
  }, [shown, out.length])

  return (
    <div className="term">
      <div className="bar2">
        <span>{title}</span>
        {shown < 0 && (
          <button className="run" onClick={() => setShown(0)}>
            Run command
          </button>
        )}
      </div>
      <div className="body" aria-live="polite">
        <div className="cmd">{cmd}</div>
        {out.slice(0, Math.max(0, shown)).map((l, i) => (
          <div key={i} className={`line ${lineClass[l[0]] ?? ''}`}>
            {l[0] === 'x' ? '✗' + l.slice(1) : l[0] === '+' ? '✓' + l.slice(1) : l}
          </div>
        ))}
      </div>
    </div>
  )
}
