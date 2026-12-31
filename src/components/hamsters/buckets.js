// Calendar groups for the tracker chart
import { shortDay } from './dates'

const UNITS = [
  { key: 'day', days: 1, upTo: 31 },
  { key: 'week', days: 7, upTo: 7 * 26 },
  { key: 'month', days: 365.25 / 12, upTo: 365 * 3 },
  { key: 'year', days: 365.25, upTo: Infinity }
]
export const unitFor = span => UNITS.find(u => span <= u.upTo)

const parse = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d) }
const format = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-')

function startOf(d, key) {
  if (key === 'week') return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7)
  if (key === 'month') return new Date(d.getFullYear(), d.getMonth(), 1)
  return key === 'year' ? new Date(d.getFullYear(), 0, 1) : d
}

function next(d, key) {
  const [y, m, day] = [d.getFullYear(), d.getMonth(), d.getDate()]
  if (key === 'year') return new Date(y + 1, 0, 1)
  return key === 'month' ? new Date(y, m + 1, 1) : new Date(y, m, day + (key === 'week' ? 7 : 1))
}

function names(from, to, d, key, lang) {
  if (key === 'year') return { short: String(d.getFullYear()), label: String(d.getFullYear()) }
  if (key === 'month') {
    const month = d.toLocaleDateString(lang, { month: 'short' })
    return { short: d.getMonth() ? month : month + ' ' + d.getFullYear(), label: d.toLocaleDateString(lang, { month: 'long', year: 'numeric' }) }
  }
  const short = shortDay(from, lang)
  return { short, label: key === 'week' ? short + ' - ' + shortDay(to, lang) : short }
}

// Every group between two days, both included, even the empty ones
export function buckets(first, last, key, lang) {
  const list = []
  for (let d = startOf(parse(first), key); format(d) <= last; d = next(d, key)) {
    const end = next(d, key)
    const from = format(d)
    const until = format(new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1))
    const to = until > last ? last : until
    list.push({ from, to, ...names(from, to, d, key, lang) })
  }
  return list
}
