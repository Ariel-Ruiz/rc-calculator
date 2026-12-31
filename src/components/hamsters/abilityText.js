// Turns ability data into what the player reads: label, value and a plain explanation.
const BASE_REST_H = 24
const LESS_IS_BETTER = ['rest', 'expedition_time', 'buyback_discount']
const CHESTS = ['season_xp_chest', 'rlt_chest', 'common_parts_chest', 'skip_rest_chest', 'keep_it_going', 'local_expert']

const round = n => Math.round(n * 100) / 100
const fill = (text, vars) => (text || '').replace(/\{(\w+)\}/g, (_, k) => vars[k])

// Builder abilities grow at levels 1, 10, 20, 30, 40 and 50
export function valueAt(effect, level) {
  return effect.values ? effect.values[Math.min(5, Math.floor(level / 10))] : effect.value
}

export function formatValue(type, v, stats) {
  if (CHESTS.includes(type)) return ''
  if (type === 'remote_bonus') return '+' + round(stats * v) + '%'
  if (type === 'remote_power' || type === 'lucky_haul') return 'x' + v
  if (type === 'rest_relay' || type === 'charge_relay') return v + ' min/h'
  if (type === 'rlt_walk') return v + ' RLT/h'
  if (type === 'speed_up_walk') return v + '/h'
  if (type === 'overtime_duty' || type === 'lucky_charge') return v + '%'
  return (v > 0 ? '+' : '') + v + '%'
}

export function describe(effect, { level, stats, tr }) {
  const { type } = effect
  const v = valueAt(effect, level)
  const info = (tr.info || {})[type]
  const text = typeof info === 'object' ? info[v < 0 ? 'less' : 'more'] : info
  return {
    type,
    name: tr[type] || type,
    value: type === 'influencer' ? effect.value2 + '%' : formatValue(type, v, stats),
    bad: LESS_IS_BETTER.includes(type) ? v > 0 : v < 0,
    text: fill(text, { v: Math.abs(v), shared: effect.value2, chance: effect.chance, h: round(BASE_REST_H * (1 + v / 100)), bonus: round(stats * v) })
  }
}

export function describeUltimate(ult, { stats, tr }) {
  if (!ult) return null
  const texts = tr.ult || {}
  return {
    name: ult.name,
    text: fill((ult.tiers && texts[ult.type + '_tiers']) || texts[ult.type], { v: ult.value, bonus: round(stats * ult.value) }),
    tiers: (ult.tiers || []).map((t, i) => ({ tier: 'I'.repeat(i + 1), effect: fill((tr.ultTier || {})[ult.type], { v: t.value }), charge: t.charge })),
    charge: ult.tiers ? tr.chargeTiers : ult.charge ? fill(tr.chargeNeeded, { n: ult.charge }) : tr.chargeUnknown
  }
}
