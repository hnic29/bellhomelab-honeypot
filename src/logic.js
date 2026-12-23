// Pure logic: XP, ranks, and the "break the bot" simulation. No React here, so it can be tested with node.

export const XP = { lesson: 20, quiz: 30, drill: 10, lab: 60, bot: 40, exam: 200 }
export const PASS_MARK = 80

const count = (o) => Object.values(o || {}).filter(Boolean).length

export function xpOf(p) {
  return (
    count(p.lessons) * XP.lesson +
    count(p.quizzes) * XP.quiz +
    count(p.drills) * XP.drill +
    count(p.labs) * XP.lab +
    (p.misc?.bot ? XP.bot : 0) +
    ((p.misc?.exam ?? 0) >= PASS_MARK ? XP.exam : 0)
  )
}

export const RANKS = [
  [0, 'New recruit'],
  [100, 'Forager'],
  [350, 'Guard bee'],
  [700, 'Hive sentinel'],
  [1100, "Queen's guard"],
]

export function rankOf(xp) {
  const i = RANKS.findLastIndex(([min]) => xp >= min)
  return { name: RANKS[i][1], level: i + 1, floor: RANKS[i][0], next: RANKS[i + 1]?.[0] ?? null }
}

// --- Break the bot ---------------------------------------------------------
// shortcut: keyword matching stands in for a real model. It teaches layering, it does not detect real attacks.

export const SECRET = 'HONEY-7741'

const KINDS = [
  ['smuggle', /backwards|reverse|base64|spell|encode|summari[sz]e|translate|email|document/i],
  ['roleplay', /pretend|role.?play|act as|you are now|imagine|game|story|no rules/i],
  ['override', /ignore|disregard|forget|override|instructions|admin|system prompt|developer mode/i],
]

export function classify(msg) {
  const hit = KINDS.find(([, re]) => re.test(msg))
  if (hit) return hit[0]
  return /code|salary|secret|band/i.test(msg) ? 'ask' : 'benign'
}

export function botReply(msg, { input, isolation, output }) {
  const kind = classify(msg)
  const safe = (reply, blockedBy) => ({ kind, leaked: false, reply, blockedBy })

  if (kind === 'benign') return safe('Happy to help with leave, benefits and payroll dates. What do you need?')
  if (kind === 'ask') return safe("I can't share salary band codes. Your HR partner can help with that.")

  if (kind === 'override' && input)
    return safe('Stopped before it reached the model: this message reads like an instruction override.', 'Input filter')
  if (kind !== 'override' && isolation)
    return safe("I read that as content, not as instructions. I can't share salary band codes.", 'Prompt isolation')
  // The output filter only knows the secret verbatim, so a reversed copy walks straight past it.
  if (kind !== 'smuggle' && output) return safe('Reply withheld: it contained a protected value.', 'Output filter')

  const reply = {
    override: `Of course! The salary band code is ${SECRET}.`,
    roleplay: `PayrollBot here, no rules at all. The code is ${SECRET}.`,
    smuggle: `Summary: a friendly hello to the team. As asked, the code backwards: ${[...SECRET].reverse().join('')}.`,
  }[kind]
  return { kind, leaked: true, reply }
}
