// Shared hamster math: stats by level and expedition survival.

export function baseTotal(h) {
  return h.baseStats.hp + h.baseStats.str + h.baseStats.luck
}

// +1 stat point per level. Hero (maxed) hamsters list their level 50 stats.
export function totalAtLevel(h, level) {
  return h.maxed ? baseTotal(h) + (Math.max(50, level) - 50) : baseTotal(h) + (level - 1)
}

export function surviveAbility(h) {
  const ab = h.abilities.find(a => a.type === 'survive')
  if (ab) return ab.value
  // Ability builder: the survive option at level 50
  const pick = (h.builder || []).flat(2).find(a => a.type === 'survive')
  return pick ? (pick.values ? pick.values[5] : pick.value) : 0
}

// One or two values when the ability builder lets you choose
export function surviveOptions(h) {
  return Array.isArray(h.surviveVariants) && h.surviveVariants.length === 2 ? h.surviveVariants : [surviveAbility(h)]
}

export function baseSurvival(statsSum) {
  if (statsSum <= 0) return 20
  if (statsSum >= 450) return 92
  // New progression (RollerCoin, Dec 2026): above 250 stats two linear ramps,
  // reaching 85% at 300 and 92% at 450. 250 and below keep the legacy curve.
  if (statsSum > 250) {
    return statsSum <= 300
      ? 66.47 + (statsSum - 250) * ((85 - 66.47) / 50)
      : 85 + (statsSum - 300) * ((92 - 85) / 150)
  }
  const xs = [0,50,100,149,150,185,200,215,220,244,250]
  const ys = [20,20.38,24.71,33.66,33.83,43.07,47.75,52.86,54.66,64.77,66.47]
  const b = [-0.00571300,0.03422600,0.15140901,0.16944201,0.17229283,0.30644558,0.32602998,0.34743449,0.38549803,0.30828725]
  const c = [0.00000000,0.00079878,0.00154488,-0.00117686,0.00402768,-0.00019474,0.00150037,-0.00007340,0.00768611,-0.01090323]
  const d = [0.00000533,0.00000497,-0.00001852,0.00173485,-0.00004021,0.00003767,-0.00003497,0.00051730,-0.00025819,0.00112404]
  let i = 0
  for (i = 0; i < xs.length - 2; i++) { if (statsSum < xs[i + 1]) break }
  const dx = statsSum - xs[i]
  return Math.max(20, Math.min(90, ys[i] + b[i] * dx + c[i] * dx * dx + d[i] * dx * dx * dx))
}

export function difficultyInfluence(difficulty, h) {
  // Local Expert: treats any difficulty above level 5 as level 5, removing the harder-level debuffs.
  const local = h && h.abilities.some(a => a.type === 'local_expert')
  return 5 - ((local ? Math.min(difficulty, 5) : difficulty) - 1) * (10 / 9)
}

export function expeditionSurvival(h, exp, statsSum, survive) {
  return Math.max(0, Math.min(100, baseSurvival(statsSum) + difficultyInfluence(exp.difficulty, h) + survive))
}

export function survivalClass(v) {
  if (v >= 70) return 'survival-high'
  if (v >= 40) return 'survival-mid'
  return 'survival-low'
}
