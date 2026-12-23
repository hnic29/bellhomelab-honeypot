import { useState } from 'react'
import { Printer, RotateCcw, Check, X } from 'lucide-react'
import { EXAM_QS } from '../data'
import { PASS_MARK, XP } from '../logic'
import { useProgress, Bar } from '../ui'

function Certificate({ pct }) {
  const { p, mark } = useProgress()
  const name = p.misc?.name ?? ''
  const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
  return (
    <div className="stack">
      <div className="cert">
        <svg width="56" height="56" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 2 28 9v14l-12 7L4 23V9z" fill="#FFB627" stroke="#1D1A39" strokeWidth="2" strokeLinejoin="round" />
          <g fill="#1D1A39" stroke="#1D1A39" strokeWidth="1.3" strokeLinecap="round"><path d="M16 14.5 9.5 10M16 14.5 22.5 10M16 14.5V7.2" fill="none" /><circle cx="9.5" cy="10" r="1.3" /><circle cx="22.5" cy="10" r="1.3" /><circle cx="16" cy="7.2" r="1.3" /><circle cx="16" cy="14.5" r="3.2" stroke="none" /><path d="M14.4 16.6 13.3 23h5.4l-1.1-6.4z" stroke="none" /></g>
        </svg>
        <p className="muted">BelleHomelab Honeypot certifies that</p>
        <p className="name">{name || 'Your name here'}</p>
        <p className="prose">
          completed the AI security foundations course and passed the final exam with a score of {pct}%.
        </p>
        <p className="small muted">{date}. A practice certificate for self-study, not an accredited credential.</p>
      </div>
      <div className="row noprint">
        <input
          className="field"
          value={name}
          onChange={(e) => mark('misc', 'name', e.target.value)}
          placeholder="Name for the certificate"
          aria-label="Name for the certificate"
          maxLength={60}
        />
        <button className="btn" onClick={() => window.print()}>
          <Printer size={18} />
          Print certificate
        </button>
      </div>
    </div>
  )
}

export default function Exam() {
  const { p, mark } = useProgress()
  const [stage, setStage] = useState('intro') // intro | quiz | result
  const [at, setAt] = useState(0)
  const [answers, setAnswers] = useState({})
  const total = EXAM_QS.length
  const score = EXAM_QS.filter((q, i) => answers[i] === q.a).length
  const pct = Math.round((score / total) * 100)
  const best = p.misc?.exam

  const start = () => {
    setAnswers({})
    setAt(0)
    setStage('quiz')
  }
  const finish = () => {
    if (pct > (best ?? -1)) mark('misc', 'exam', pct)
    setStage('result')
  }

  if (stage === 'intro')
    return (
      <div className="page">
        <div className="head noprint">
          <h1>Final exam</h1>
          <p className="lede">
            {total} scenario questions covering the whole course. Score {PASS_MARK}% or more to pass, earn {XP.exam} XP and
            unlock your certificate. Retake it as often as you like.
          </p>
        </div>
        <div className="row noprint">
          <button className="btn" onClick={start}>
            {best === undefined ? 'Start the exam' : 'Retake the exam'}
          </button>
          {best !== undefined && <span className="muted">Best score so far: {best}%</span>}
        </div>
        {best >= PASS_MARK && <Certificate pct={best} />}
      </div>
    )

  if (stage === 'quiz') {
    const q = EXAM_QS[at]
    return (
      <div className="page" style={{ maxWidth: 720 }}>
        <div className="head">
          <span className="muted">
            Question {at + 1} of {total}
          </span>
          <Bar value={at + 1} max={total} label="Exam progress" />
        </div>
        <div className="q">
          <h2 style={{ lineHeight: 1.3 }}>{q.q}</h2>
          {q.opts.map((o, oi) => (
            <button key={o} className={`opt ${answers[at] === oi ? 'sel' : ''}`} aria-pressed={answers[at] === oi} onClick={() => setAnswers({ ...answers, [at]: oi })}>
              <b>{String.fromCharCode(65 + oi)}</b>
              <span>{o}</span>
            </button>
          ))}
        </div>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <button className="btn quiet" disabled={at === 0} onClick={() => setAt(at - 1)}>
            Previous
          </button>
          {at + 1 < total ? (
            <button className="btn" disabled={answers[at] === undefined} onClick={() => setAt(at + 1)}>
              Next question
            </button>
          ) : (
            <button className="btn" disabled={Object.keys(answers).length < total} onClick={finish}>
              Finish exam
            </button>
          )}
        </div>
      </div>
    )
  }

  const passed = pct >= PASS_MARK
  return (
    <div className="page">
      <div className="head noprint">
        <h1>{passed ? `Passed with ${pct}%.` : `${pct}%. Not there yet.`}</h1>
        <p className="lede">
          {score} of {total} correct.{' '}
          {passed ? 'Your certificate is below.' : `You need ${PASS_MARK}%. Review the questions you missed, then try again.`}
        </p>
        <div className="row">
          <button className="btn quiet" onClick={start}>
            <RotateCcw size={18} />
            Retake the exam
          </button>
        </div>
      </div>
      {passed && <Certificate pct={Math.max(pct, best ?? 0)} />}
      <div className="stack noprint">
        <h2>Answer review</h2>
        {EXAM_QS.map((q, i) => {
          const ok = answers[i] === q.a
          return (
            <div key={q.q} className={`callout ${ok ? 'mint' : 'red'}`}>
              <b>
                {ok ? <Check size={16} strokeWidth={3} style={{ verticalAlign: -2 }} /> : <X size={16} strokeWidth={3} style={{ verticalAlign: -2 }} />} {i + 1}. {q.q}
              </b>
              {ok ? `Correct: ${q.opts[q.a]}` : `You chose "${q.opts[answers[i]]}". Correct answer: ${q.opts[q.a]}`}
            </div>
          )
        })}
      </div>
    </div>
  )
}
