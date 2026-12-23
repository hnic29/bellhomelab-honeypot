import { ChevronRight, CircleCheck, Circle, FlaskConical, ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { MODULES } from '../data'
import { XP } from '../logic'
import { useProgress, Hex, Tag, Bar, Ticks, MODULE_ICONS, doneIn, lessonKey } from '../ui'

function Modules() {
  const { p } = useProgress()
  return (
    <div className="page">
      <div className="head">
        <h1>Learn</h1>
        <p className="lede">Six modules, five lessons each. Every lesson ends with something to try yourself.</p>
      </div>
      <div className="grid2">
        {MODULES.map((m) => (
          <a key={m.id} className="pop stack" href={`#/learn/${m.id}`}>
            <div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
              <Hex icon={MODULE_ICONS[m.id]} />
              <div>
                <h3>
                  {m.id}. {m.title}
                </h3>
                <div className="row" style={{ marginTop: 4 }}>
                  <Tag>{m.tag}</Tag>
                  <span className="small muted">{m.hours} hours</span>
                </div>
              </div>
            </div>
            <Bar value={doneIn(p, m)} max={m.lessons.length} label={`${m.title} progress`} />
            <span className="small muted">
              {doneIn(p, m)} of {m.lessons.length} lessons done
            </span>
          </a>
        ))}
      </div>
    </div>
  )
}

function Module({ m }) {
  const { p } = useProgress()
  return (
    <div className="page">
      <div className="head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <a href="#/learn">Learn</a>
          <ChevronRight size={14} />
          <span>Module {m.id}</span>
        </nav>
        <div className="row">
          <Hex icon={MODULE_ICONS[m.id]} />
          <h1>{m.title}</h1>
        </div>
        <div className="row">
          <Tag>{m.tag}</Tag>
          <span className="muted">
            {m.hours} hours, {doneIn(p, m)} of {m.lessons.length} lessons done
          </span>
        </div>
      </div>
      <ol className="stack">
        {m.lessons.map((l, i) => {
          const done = p.lessons?.[lessonKey(m.id, i)]
          return (
            <li key={l.title}>
              <a className="pop row" style={{ flexWrap: 'nowrap', display: 'flex', gap: 14 }} href={`#/learn/${m.id}/${i}`}>
                {done ? <CircleCheck size={26} color="var(--mint)" style={{ flex: 'none' }} /> : <Circle size={26} color="var(--line)" style={{ flex: 'none' }} />}
                <div style={{ minWidth: 0 }}>
                  <h3>
                    {i + 1}. {l.title}
                  </h3>
                  <p className="small muted">{l.simple.split('. ')[0]}.</p>
                </div>
              </a>
            </li>
          )
        })}
      </ol>
      <div className="callout honey">
        <b>
          <FlaskConical size={16} style={{ verticalAlign: -2 }} /> Module lab
        </b>
        {m.lab}
      </div>
    </div>
  )
}

function Lesson({ m, i }) {
  const { p, mark } = useProgress()
  const l = m.lessons[i]
  const key = lessonKey(m.id, i)
  const done = p.lessons?.[key]
  const diagram = l.diagram.join('\n')
  const nextHref = i + 1 < m.lessons.length ? `#/learn/${m.id}/${i + 1}` : MODULES.find((x) => x.id === m.id + 1) ? `#/learn/${m.id + 1}` : '#/exam'

  return (
    <article className="page lesson">
      <div className="head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <a href="#/learn">Learn</a>
          <ChevronRight size={14} />
          <a href={`#/learn/${m.id}`}>{m.title}</a>
          <ChevronRight size={14} />
          <span>
            Lesson {i + 1} of {m.lessons.length}
          </span>
        </nav>
        <h1>{l.title}</h1>
      </div>

      <section className="prose">
        <p className="lede" style={{ color: 'var(--ink)' }}>{l.simple}</p>
      </section>

      <section className="prose">
        <h2>In the real world</h2>
        <p>{l.example}</p>
      </section>

      <section>
        <h2>How it fits together</h2>
        <div className="diagram" role="img" aria-label={`Diagram for ${l.title}`}>{diagram}</div>
        {l.watch && (
          <div className="callout red">
            <b>Watch for</b>
            {l.watch}
          </div>
        )}
      </section>

      <section className="prose">
        <h2>Do it step by step</h2>
        <ol className="numbered">
          {l.steps.map((s) => (
            <li key={s}>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="prose">
        <h2>Try it yourself</h2>
        <div className="callout honey">{l.exercise}</div>
      </section>

      <section className="prose">
        <h2>What to remember</h2>
        <Ticks items={l.takeaways} />
      </section>

      <div className="row noprint" style={{ justifyContent: 'space-between' }}>
        <a className="btn quiet" href={i > 0 ? `#/learn/${m.id}/${i - 1}` : `#/learn/${m.id}`}>
          <ArrowLeft size={18} />
          {i > 0 ? 'Previous lesson' : 'Back to module'}
        </a>
        {done ? (
          <a className="btn" href={nextHref}>
            {i + 1 < m.lessons.length ? 'Next lesson' : 'Next up'}
            <ArrowRight size={18} />
          </a>
        ) : (
          <button className="btn" onClick={() => mark('lessons', key)}>
            <Check size={18} />
            Mark as done, +{XP.lesson} XP
          </button>
        )}
      </div>
    </article>
  )
}

export default function Learn({ params: [moduleId, lessonIdx] }) {
  const m = MODULES.find((x) => String(x.id) === moduleId)
  if (!m) return <Modules />
  const i = Number(lessonIdx)
  if (lessonIdx !== undefined && m.lessons[i]) return <Lesson m={m} i={i} />
  return <Module m={m} />
}
