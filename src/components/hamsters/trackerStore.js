// The user's tracked hamsters, shared by the Hamsters and Tracker tabs.
const KEY = 'rc-hamster-tracker'

export const uid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)
export const amount = v => Math.max(0, Number(v) || 0)
// RLT can be negative: a buyback may cost more than the loot is worth
export const signed = v => Number(v) || 0
export const newEntry = (hamster, customName = '') => ({ id: uid(), hamster, customName, expeditions: [] })

// null = nothing saved yet
export function loadRoster() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (!Array.isArray(saved)) return null
    return saved.map(e => ({
      id: e.id || uid(),
      hamster: e.hamster,
      customName: e.customName || '',
      expeditions: (Array.isArray(e.expeditions) ? e.expeditions : []).map(x => ({
        id: x.id || uid(),
        type: x.type || '',
        survived: typeof x.survived === 'boolean' ? x.survived : null,
        rlt: signed(x.rlt),
        rst: amount(x.rst),
        crypto: amount(x.crypto),
        ultimate: !!x.ultimate,
        date: x.date || ''
      }))
    }))
  } catch (e) {
    return null
  }
}

export function saveRoster(roster) {
  try { localStorage.setItem(KEY, JSON.stringify(roster)) } catch (e) { /* storage unavailable */ }
}
