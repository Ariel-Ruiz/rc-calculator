// Progression event economics.
//
// XP earned  = XP per RLT x RLT spent x multiplier
// Multiplier = 1 + k x RLT bought (k = event multiplier per RLT)
// The RLT bought are the ones spent, and they are the whole cost of the event.
// Everything is compared in RLT: what the rewards would cost in the marketplace (see meta.js)
// against the RLT bought. Ratio below 1 = the event gives more than the marketplace would.
// Not counted: shop discounts, racks, parts, boxes, miner bonus and whatever the spent RLT gets you.

export function rewardValue(reward, meta) {
  if (reward.type === 'miner') return (reward.item.power / 1e9) * meta.rltPerEh
  if (reward.type === 'money' && reward.currency === 'RLT') return reward.amount / 1e6
  if (reward.type === 'money' && reward.currency === 'RST') return reward.amount / 1e6 / meta.rstPerRlt
  return 0
}

// Fewest whole RLT to buy so that `xp` is reached
export function rltToReach(xp, { k, maxMult, rate }) {
  const need = xp / rate
  const buy = Math.ceil((-1 + Math.sqrt(1 + 4 * k * need)) / (2 * k) - 1e-9)
  if (1 + k * buy <= maxMult) return buy
  return Math.ceil(Math.max((maxMult - 1) / k, need / maxMult) - 1e-9)
}

// ratio = cost / reward. 1 is break-even (5 points), a third or less is a 10.
export function scoreFromRatio(ratio) {
  const back = 1 / ratio
  const s = back < 1 ? 5 * back : 5 + 2.5 * (back - 1)
  return Math.round(Math.min(10, s) * 10) / 10
}

// Best level to aim for: the most profitable one, or the best ratio if none is profitable
export function planEvent({ rewards, levels, k, maxMult, rate, meta }) {
  const sorted = [...rewards].sort((a, b) => a.required_level - b.required_level)
  let value = 0
  let bestNet = null
  let bestRatio = null
  for (const r of sorted) {
    const xp = levels[r.required_level - 1]?.required_xp
    if (xp == null) continue
    value += rewardValue(r, meta)
    const buy = rltToReach(xp, { k, maxMult, rate })
    const o = {
      level: r.required_level,
      buy,
      multiplier: Math.min(maxMult, Math.round((1 + k * buy) * 10) / 10),
      net: value - buy,
      ratio: value > 0 ? buy / value : Infinity
    }
    if (!bestNet || o.net > bestNet.net) bestNet = o
    if (!bestRatio || o.ratio < bestRatio.ratio) bestRatio = o
  }
  const worth = !!bestNet && bestNet.net > 0
  const plan = worth ? bestNet : bestRatio
  return { worth, plan, score: plan ? scoreFromRatio(plan.ratio) : 0, multiplier: worth ? plan.multiplier : 1 }
}
