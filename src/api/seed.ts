// Part of the fake backend. Do not modify (see README).
import type { Status, Ticket } from '../types'

export const AGENTS = ['Ani K.', 'Marco R.', 'Priya S.', 'Tom W.'] as const

const TOPICS = [
  'Payment',
  'Refund',
  'Invoice',
  'Login',
  'Password reset',
  'Domain transfer',
  'Backup restore',
  'Email delivery',
  'Plan upgrade',
  'Data export',
  'SSL certificate',
  'Site migration',
]

const PROBLEMS = [
  'fails with an error',
  'is stuck for hours',
  'shows the wrong amount',
  'was never received',
  'works on desktop but not on mobile',
  'question before buying',
  'keeps asking to retry',
  'went through twice',
]

const CUSTOMERS = [
  'Northwind Bakery',
  'Lumen Studio',
  'Harbor & Pine',
  'Kestrel Logistics',
  'Violet Hour Books',
  'Tamarind Kitchen',
  'Blue Fjord Travel',
  'Copperline Cycles',
  'Maple Street Dental',
  'Orbit Print Shop',
  'Saffron Yoga',
  'Granite Peak Gear',
  'Paper Lantern Tea',
  'Quiet Owl Tutoring',
  'Redwood Vet Clinic',
  'Sunday Ceramics',
  'Tidewater Surf School',
  'Umber Coffee Roasters',
  'Willow Lane Florist',
  'Zephyr Drone Tours',
]

/** Small deterministic PRNG so every install starts from the same data. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(20261217)
const pick = <T,>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]

function randomStatus(): Status {
  const r = rand()
  if (r < 0.6) return 'open'
  if (r < 0.85) return 'pending'
  return 'closed'
}

let counter = 1000

export function makeTicket(createdAt: number, forceOpen = false): Ticket {
  counter += 1
  const status = forceOpen ? 'open' : randomStatus()
  // Closed tickets always have an owner. Roughly a third of the rest have none.
  const assignee = status === 'closed' || rand() > 0.35 ? pick(AGENTS) : null
  return {
    id: `T-${counter}`,
    subject: `${pick(TOPICS)} ${pick(PROBLEMS)}`,
    customer: pick(CUSTOMERS),
    status,
    assignee,
    createdAt,
  }
}

export function seedTickets(count = 240): Ticket[] {
  const now = Date.now()
  const tickets: Ticket[] = []
  let age = 0
  for (let i = 0; i < count; i++) {
    age += (7 + Math.floor(rand() * 34)) * 60_000
    tickets.push(makeTicket(now - age))
  }
  // Oldest got the lowest id above, which reads backwards. Renumber so newest has the highest id.
  const highest = counter
  tickets.forEach((t, i) => {
    t.id = `T-${highest - i}`
  })
  return tickets
}
