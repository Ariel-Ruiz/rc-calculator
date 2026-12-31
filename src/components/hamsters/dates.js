// Local calendar day as YYYY-MM-DD, `ago` days before today
export function isoDay(ago = 0) {
  const d = new Date()
  d.setDate(d.getDate() - ago)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-')
}

// Whole days from `iso` until today
export function daysAgo(iso) {
  const utc = s => Date.UTC(...s.split('-').map((n, i) => Number(n) - (i === 1 ? 1 : 0)))
  return Math.round((utc(isoDay()) - utc(iso)) / 864e5)
}

export function shortDay(iso, lang) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(lang, { day: 'numeric', month: 'short' })
}
