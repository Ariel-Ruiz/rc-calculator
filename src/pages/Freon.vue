<template>
  <div class="fr v2-freon">
    <!-- LEFT RAIL: result + build -->
    <aside class="fr-rail">
      <div class="fr-brand">
        <img :src="freonIcon" alt="" class="fr-brand-ico" />
        <span class="fr-brand-name">{{ t.freon?.title || 'Freon Event' }}</span>
      </div>

      <div class="fr-hero">
        <div class="fr-hero-num">{{ fmt(sim.avgBonus) }}<span class="fr-hero-pct">%</span></div>
        <div class="fr-hero-label">{{ t.freon?.avgBonus || 'Average bonus' }}</div>
        <div class="fr-hero-sub">
          <span>{{ t.freon?.peak || 'Peak' }} <b class="v2-c-accent">{{ fmt(sim.peakBonus) }}%</b></span>
          <span class="fr-dot">&middot;</span>
          <span>{{ t.freon?.uptime || 'Uptime' }} <b :class="uptimeClass">{{ fmt(sim.uptime * 100) }}%</b></span>
        </div>
      </div>

      <table class="fr-stats">
        <tbody>
          <tr><td class="fr-s-k">{{ t.freon?.invested || 'Invested' }}</td><td class="fr-s-v v2-c-warning">{{ rltSpent }} RLT</td></tr>
          <tr><td class="fr-s-k">{{ t.freon?.slots || 'Slots' }}</td><td class="fr-s-v">{{ slots }}</td></tr>
          <tr><td class="fr-s-k">{{ t.freon?.inFreon || 'Hamsters in freon' }}</td><td class="fr-s-v">{{ freonHamsters.length }}</td></tr>
          <tr :class="{ 'fr-s-warn': freonHamsters.length < sim.needed }">
            <td class="fr-s-k">{{ t.freon?.needed || 'Needed for 100% uptime' }}</td>
            <td class="fr-s-v">{{ sim.needed }}</td>
          </tr>
        </tbody>
      </table>

      <div class="fr-build">
        <div v-for="m in modules" :key="m.key" class="fr-mod">
          <div class="fr-mod-head">
            <span class="fr-mod-name">{{ t.freon?.[m.key] || m.fallback }}</span>
            <span class="fr-mod-cost">{{ COST_CUM[config[m.key] - 1] }} RLT</span>
          </div>
          <div class="v2-toggle-group v2-toggle-sm fr-mod-toggle">
            <div
              v-for="(val, i) in m.values"
              :key="i"
              class="v2-toggle-opt"
              :class="{ active: config[m.key] === i + 1 }"
              @click="setLevel(m.key, i + 1)"
            >{{ m.format(val) }}</div>
          </div>
        </div>
      </div>
    </aside>

    <!-- MAIN: plan + roster -->
    <div class="fr-main">
      <!-- NEXT UPGRADES -->
      <div class="fr-sec-head">
        <h2 class="fr-sec-title">{{ t.freon?.autoTitle || 'Next upgrades' }}</h2>
        <div class="fr-sec-ctrls">
          <label class="fr-budget">{{ t.freon?.budget || 'Budget' }}
            <input type="number" min="0" step="1" v-model.number="budget" class="v2-input fr-budget-in" />
          </label>
          <button class="v2-toggle-opt fr-apply" :disabled="!autoPlan.steps.length" @click="applyPlan">{{ t.freon?.applyPlan || 'Apply' }}</button>
        </div>
      </div>

      <p v-if="!freonHamsters.length" class="fr-muted">{{ t.freon?.autoEmpty || 'Add hamsters and mark them as Freon to compute the plan.' }}</p>
      <template v-else>
        <table class="fr-table fr-plan">
          <thead>
            <tr>
              <th class="fr-col-n">#</th>
              <th class="fr-tl">{{ t.freon?.module || 'Module' }}</th>
              <th class="fr-tl">{{ t.freon?.change || 'Change' }}</th>
              <th class="fr-tr">RLT</th>
              <th class="fr-tr">{{ t.freon?.gain || 'Gain' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(s, i) in autoPlan.steps" :key="i">
              <td class="fr-col-n v2-c-accent">{{ i + 1 }}</td>
              <td class="fr-tl fr-strong">{{ t.freon?.[s.key] || s.name }}</td>
              <td class="fr-tl fr-muted-c">{{ s.from }} <span class="fr-to">{{ t.freon?.toSep || 'to' }}</span> {{ s.to }}</td>
              <td class="fr-tr v2-c-warning">+{{ s.cost }}</td>
              <td class="fr-tr v2-c-success">+{{ fmt(s.gain) }}%</td>
            </tr>
            <tr v-if="!autoPlan.steps.length"><td colspan="5" class="fr-muted fr-center">{{ t.freon?.autoNothing || 'Nothing worth buying within that budget for this roster.' }}</td></tr>
          </tbody>
          <tfoot v-if="autoPlan.steps.length">
            <tr>
              <td colspan="3" class="fr-tl fr-foot-k">{{ t.freon?.planResult || 'Plan' }}: {{ autoPlan.spent }} RLT {{ t.freon?.toSep || 'to' }} <b class="v2-c-accent">{{ fmt(autoPlan.finalAvg) }}%</b> {{ t.freon?.avgBonusShort || 'avg' }}</td>
              <td colspan="2" class="fr-tr fr-foot-k">{{ t.freon?.needed || 'Needed' }}: {{ sim.needed }}</td>
            </tr>
          </tfoot>
        </table>
        <p class="fr-tip" v-html="rotationTip"></p>
      </template>

      <!-- ROSTER -->
      <div class="fr-sec-head fr-sec-head-mt">
        <h2 class="fr-sec-title">{{ t.freon?.rosterTitle || 'Your hamsters' }}</h2>
        <div class="fr-sec-ctrls">
          <button v-if="roster.length" class="v2-toggle-opt" @click="autoAssign">{{ t.freon?.autoAssign || 'Auto roles' }}</button>
          <button class="v2-toggle-opt fr-add" @click="openAdd">+ {{ t.freon?.add || 'Add' }}</button>
        </div>
      </div>

      <p v-if="!roster.length" class="fr-muted fr-empty">{{ t.freon?.rosterEmpty || 'Add the hamsters you own to get recommendations.' }}</p>

      <div v-else class="fr-table-wrap">
        <table class="fr-table fr-roster">
          <thead>
            <tr>
              <th class="fr-tl" colspan="2">{{ t.freon?.hamster || 'Hamster' }}</th>
              <th class="fr-tr">{{ t.freon?.totalStats || 'Stats' }}</th>
              <th class="fr-tr">{{ t.freon?.perSlot || 'Bonus/slot' }}</th>
              <th class="fr-tl">{{ t.freon?.perks || 'Perks' }}</th>
              <th class="fr-tc">{{ t.freon?.role || 'Role' }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in sortedRoster" :key="entry.id" :class="'fr-r-' + entry.role">
              <td class="fr-r-imgcell"><img v-if="hamImg(entry.name)" :src="hamImg(entry.name)" :alt="entry.name" class="fr-r-img" /></td>
              <td class="fr-r-name">{{ entry.name }}</td>
              <td class="fr-tr">
                <input type="number" min="0" max="500" class="fr-stat-in" :value="entry.stats" @input="setStats(entry, $event.target.value)" />
              </td>
              <td class="fr-tr fr-strong v2-c-accent">{{ fmt(entry.stats * effPct) }}%</td>
              <td class="fr-tl fr-perks-cell">
                <template v-if="perks(entry).length">
                  <span v-for="(p, i) in perks(entry)" :key="i" class="fr-perk" :class="'cat-' + p.cat">{{ p.label }}</span>
                </template>
                <span v-else class="fr-muted-c">{{ t.freon?.plainStats || 'Plain stats' }}</span>
              </td>
              <td class="fr-tc fr-r-rolecell">
                <div class="v2-toggle-group v2-toggle-sm">
                  <div
                    v-for="r in roles"
                    :key="r"
                    class="v2-toggle-opt"
                    :class="{ active: entry.role === r, 'fr-rec': entry.role !== r && recRole(entry) === r }"
                    v-tip="entry.role !== r && recRole(entry) === r ? (t.freon?.suggests || 'Suggested') : ''"
                    @click="setRole(entry, r)"
                  >{{ roleLabel(r) }}</div>
                </div>
              </td>
              <td class="fr-r-delcell">
                <button class="fr-r-del" :aria-label="t.freon?.remove || 'Remove'" v-tip="t.freon?.remove || 'Remove'" @click="removeEntry(entry.id)"><img :src="timesIcon" alt="x" /></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ADD MODAL -->
    <div v-if="showAdd" class="ht-modal-overlay" @click.self="showAdd = false">
      <div class="ht-modal">
        <button class="ht-modal-close" @click="showAdd = false">&times;</button>
        <div class="ht-modal-title">{{ t.freon?.selectHamster || 'Select hamster' }}</div>
        <input class="ht-modal-search" v-model="search" :placeholder="t.freon?.search || 'Search...'" />
        <div class="ht-select-grid">
          <div
            v-for="h in filteredAdd"
            :key="h.name"
            class="ht-select-card"
            :class="{ selected: selected === h.name, 'is-added': isAdded(h.name) }"
            @click="selected = h.name"
          >
            <div class="ht-select-img-area">
              <img v-if="hamImg(h.name)" :src="hamImg(h.name)" :alt="h.name" class="ht-select-img" />
            </div>
            <div class="ht-select-name">{{ h.name }}</div>
          </div>
        </div>
        <div class="ht-modal-actions">
          <button class="ht-btn" @click="showAdd = false">{{ t.freon?.cancel || 'Cancel' }}</button>
          <button class="ht-btn ht-btn-accent" :disabled="!selected" @click="confirmAdd">{{ t.freon?.add || 'Add' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import '../styles/freon.css'
import hamstersData from '../assets/hamsters.json'
import freonIcon from '../assets/icons/freon.svg'
import timesIcon from '../assets/icons/times.svg'
import bulbIcon from '../assets/icons/info.svg'

const hamsterImages = import.meta.glob('../assets/hamsters/*.{gif,png}', { eager: true })

const STORE_KEY = 'rc-freon'
const COST_CUM = [0, 10, 35, 135] // cumulative cost to reach level 1..4

// Perk detection: passive abilities (role 'exp' = better kept on expeditions)
const TYPE_PERKS = {
  remote_bonus: { cat: 'power', role: 'exp', es: 'Bonus en expedición', en: 'Bonus on expedition' },
  remote_power: { cat: 'power', role: 'exp', es: 'Poder en expedición', en: 'Power on expedition' },
  rlt_chest: { cat: 'rlt', role: 'exp', es: 'Cofre RLT', en: 'RLT chest' },
  extra_rewards: { cat: 'reward', role: 'exp', es: 'Recompensas extra', en: 'Extra rewards' },
  overtime_duty: { cat: 'reward', role: 'exp', es: 'Horas extra', en: 'Overtime' },
  hamsters_chest: { cat: 'reward', role: 'exp', es: 'Cofre de hámsters', en: 'Hamsters chest' },
  common_parts_chest: { cat: 'reward', role: 'exp', es: 'Cofre de piezas', en: 'Parts chest' },
  season_xp_chest: { cat: 'reward', role: 'exp', es: 'Cofre XP temporada', en: 'Season XP chest' },
  speed_ups_chest: { cat: 'reward', role: 'exp', es: 'Cofre speed ups', en: 'Speed ups chest' },
  skip_rest_chest: { cat: 'rest', role: 'exp', es: 'Salta descanso', en: 'Skips rest' },
  survive: { cat: 'util', role: 'neutral', es: 'Supervivencia', en: 'Survival' },
  expedition_time: { cat: 'util', role: 'neutral', es: 'Menos tiempo exp', en: 'Less exp time' },
  rest: { cat: 'util', role: 'neutral', es: 'Descanso propio', en: 'Own rest' },
  experience: { cat: 'util', role: 'neutral', es: 'Experiencia', en: 'Experience' },
  influencer: { cat: 'util', role: 'neutral', es: 'Influencer', en: 'Influencer' },
  buyback_discount: { cat: 'util', role: 'neutral', es: 'Descuento recompra', en: 'Buyback discount' },
  local_expert: { cat: 'util', role: 'neutral', es: 'Experto local', en: 'Local expert' },
  keep_it_going: { cat: 'rest', role: 'exp', es: 'Sin descanso al ganar', en: 'No rest on win' },
  speed_up_walk: { cat: 'reward', role: 'exp', es: 'Da speed ups', en: 'Gives speed ups' }
}
// Ultimates that change what the hamster is best at, by ultimate type
const ULT_PERKS = {
  rest_relay: { cat: 'rest', role: 'exp', es: 'Ulti: reduce descansos de todos', en: 'Ult: reduces everyone’s rest' },
  loot_conversion: { cat: 'rlt', role: 'exp', es: 'Ulti: genera RLT', en: 'Ult: generates RLT' },
  pirate_luck: { cat: 'reward', role: 'exp', es: 'Ulti: multiplica recompensas', en: 'Ult: multiplies rewards' },
  chests_multiplier: { cat: 'reward', role: 'exp', es: 'Ulti: multiplica recompensas', en: 'Ult: multiplies rewards' },
  remote_power: { cat: 'power', role: 'exp', es: 'Ulti: poder en expedición', en: 'Ult: power on expedition' },
  remote_bonus: { cat: 'power', role: 'soft', es: 'Ulti: bonus en expedición (hay que cargarla)', en: 'Ult: bonus on expedition (needs charging)' },
  crypto_chest: { cat: 'reward', role: 'soft', es: 'Ulti: recompensa cripto', en: 'Ult: crypto reward' }
}

export default {
  name: 'Freon',
  inject: ['i18n'],
  data() {
    return {
      freonIcon,
      timesIcon,
      bulbIcon,
      COST_CUM,
      hamsters: hamstersData,
      config: { platforms: 3, efficiency: 4, duty: 2 },
      roster: [],
      budget: 100,
      roles: ['freon', 'expedition', 'bench'],
      showAdd: false,
      selected: null,
      search: '',
      uid: 0
    }
  },
  created() {
    this.load()
  },
  watch: {
    config: { handler() { this.save() }, deep: true },
    roster: { handler() { this.save() }, deep: true },
    budget() { this.save() }
  },
  computed: {
    t() { return this.i18n.t },
    modules() {
      return [
        { key: 'platforms', fallback: 'Platforms', desc: 'Working slots', values: [0, 1, 2, 3], format: v => v === 0 ? '0' : v + (v === 1 ? ' slot' : ' slots') },
        { key: 'efficiency', fallback: 'Efficiency', desc: 'Bonus per stat', values: [1, 2, 3, 5], format: v => v + '%' },
        { key: 'duty', fallback: 'Duty Time', desc: 'Work hours before 24h rest', values: [6, 12, 18, 24], format: v => v + 'h' }
      ]
    },
    slots() { return [0, 1, 2, 3][this.config.platforms - 1] },
    effPct() { return [1, 2, 3, 5][this.config.efficiency - 1] },
    dutyH() { return [6, 12, 18, 24][this.config.duty - 1] },
    rltSpent() {
      return COST_CUM[this.config.platforms - 1] + COST_CUM[this.config.efficiency - 1] + COST_CUM[this.config.duty - 1]
    },
    freonHamsters() {
      return this.roster.filter(e => e.role === 'freon').slice().sort((a, b) => b.stats - a.stats)
    },
    sortedRoster() {
      const order = { freon: 0, expedition: 1, bench: 2 }
      return this.roster.slice().sort((a, b) => (order[a.role] - order[b.role]) || (b.stats - a.stats))
    },
    sim() {
      return this.simulate(this.config, this.freonHamsters)
    },
    uptimeClass() {
      const u = this.sim.uptime
      if (u >= 0.98) return 'fr-ok'
      if (u >= 0.8) return 'fr-mid'
      return 'fr-low'
    },
    resultNote() {
      if (this.slots === 0) return this.t.freon?.noteNoSlots || 'Buy at least 1 slot (Platforms level 2) to place a hamster.'
      if (!this.freonHamsters.length) return this.t.freon?.noteNoHam || 'Mark some hamsters as <b>Freon</b> to fill your slots.'
      const miss = this.sim.needed - this.freonHamsters.length
      if (miss > 0) {
        const tpl = this.t.freon?.noteMissing || 'You are {n} hamster(s) short for 100% uptime. Add more freon hamsters or raise Duty Time.'
        return tpl.replace('{n}', miss)
      }
      return this.t.freon?.noteGood || 'Your slots stay full. Keep the highest-stat hamsters active as they rotate.'
    },
    autoPlan() {
      return this.planUpgrades(this.budget)
    },
    rotationTip() {
      if (!this.freonHamsters.length) return ''
      const names = this.freonHamsters.slice(0, this.slots || 1).map(e => e.name).join(', ')
      const tpl = this.t.freon?.rotaTip || 'With Duty {d}h each hamster works {d}h then rests 24h. Keep {need} freon hamsters rotating and always activate your highest-stat ones (now: <b>{top}</b>). Swap roughly every {d}h.'
      return tpl.replace(/{d}/g, this.dutyH).replace('{need}', this.sim.needed).replace('{top}', names)
    },
    filteredAdd() {
      const q = this.search.trim().toLowerCase()
      const list = [...this.hamsters].sort((a, b) => this.defaultStats(b) - this.defaultStats(a))
      if (!q) return list
      return list.filter(h => h.name.toLowerCase().includes(q))
    }
  },
  methods: {
    fmt(n) {
      const v = Number(n) || 0
      return v % 1 === 0 ? String(v) : v.toFixed(1)
    },
    hamImg(name) {
      const h = this.hamsters.find(x => x.name === name)
      if (!h || !h.img) return ''
      return hamsterImages['../assets/' + h.img]?.default || ''
    },
    defaultStats(h) {
      const s = h.baseStats.hp + h.baseStats.str + h.baseStats.luck
      return h.maxed ? s : s + 49 // level 50 default
    },
    setLevel(key, lvl) {
      this.config[key] = lvl
    },
    setStats(entry, value) {
      let n = parseInt(value, 10)
      if (isNaN(n)) n = 0
      entry.stats = Math.max(0, Math.min(500, n))
    },
    setRole(entry, role) {
      entry.role = role
    },
    // --- perk detection ---
    perks(entry) {
      const h = this.hamsters.find(x => x.name === entry.name)
      if (!h) return []
      const es = this.i18n.lang === 'ES'
      const out = []
      const seen = new Set()
      const push = (p) => {
        const label = es ? p.es : p.en
        if (seen.has(label)) return
        out.push({ cat: p.cat, role: p.role, label })
        seen.add(label)
      }
      for (const a of (h.abilities || [])) {
        const p = TYPE_PERKS[a.type]
        if (p) push(p)
      }
      const ult = h.ultimate && ULT_PERKS[h.ultimate.type]
      if (ult) push(ult)
      return out
    },
    recRole(entry) {
      const hard = this.perks(entry).some(p => p.role === 'exp')
      return hard ? 'expedition' : 'freon'
    },
    roleLabel(role) {
      const map = {
        freon: this.t.freon?.roleFreon || 'Freon',
        expedition: this.t.freon?.roleExp || 'Expedition',
        bench: this.t.freon?.roleBench || 'Bench'
      }
      return map[role]
    },
    autoAssign() {
      for (const e of this.roster) e.role = this.recRole(e)
    },
    // --- simulation ---
    simulate(config, freonHamsters) {
      const slots = [0, 1, 2, 3][config.platforms - 1]
      const eff = [1, 2, 3, 5][config.efficiency - 1]
      const duty = [6, 12, 18, 24][config.duty - 1]
      const f = duty / (duty + 24)
      const needed = slots > 0 ? Math.ceil(slots * (duty + 24) / duty) : 0
      if (slots === 0 || !freonHamsters.length) {
        return { avgBonus: 0, peakBonus: 0, uptime: 0, needed, slots, avgStats: 0 }
      }
      const sorted = freonHamsters.slice().sort((a, b) => b.stats - a.stats)
      // distribute an active budget of `slots` across hamsters, each capped at fraction f
      let rem = slots
      let avgStats = 0
      for (const h of sorted) {
        const a = Math.min(f, rem)
        avgStats += h.stats * a
        rem -= a
        if (rem <= 1e-9) break
      }
      const N = sorted.length
      const uptime = Math.min(1, (N * f) / slots)
      const peakStats = sorted.slice(0, slots).reduce((s, h) => s + h.stats, 0)
      return {
        avgBonus: avgStats * eff,
        peakBonus: peakStats * eff,
        uptime,
        needed,
        slots,
        avgStats
      }
    },
    // --- auto upgrade planner (greedy by bonus gain per RLT) ---
    planUpgrades(budget) {
      const cfg = { ...this.config }
      const steps = []
      let spent = 0
      let cur = this.simulate(cfg, this.freonHamsters).avgBonus
      const keys = ['platforms', 'efficiency', 'duty']
      const names = { platforms: 'Platforms', efficiency: 'Efficiency', duty: 'Duty Time' }
      const fmtVal = {
        platforms: l => [0, 1, 2, 3][l - 1] + ' slots',
        efficiency: l => [1, 2, 3, 5][l - 1] + '%',
        duty: l => [6, 12, 18, 24][l - 1] + 'h'
      }
      let guard = 0
      while (guard++ < 20) {
        let best = null
        for (const k of keys) {
          const lvl = cfg[k]
          if (lvl >= 4) continue
          const stepCost = COST_CUM[lvl] - COST_CUM[lvl - 1]
          if (spent + stepCost > budget) continue
          const test = { ...cfg, [k]: lvl + 1 }
          const gain = this.simulate(test, this.freonHamsters).avgBonus - cur
          const value = gain / stepCost
          if (!best || value > best.value || (Math.abs(value - best.value) < 1e-9 && stepCost < best.cost)) {
            best = { key: k, name: names[k], from: fmtVal[k](lvl), to: fmtVal[k](lvl + 1), cost: stepCost, gain, value }
          }
        }
        if (!best || best.gain <= 1e-6) break
        cfg[best.key] += 1
        spent += best.cost
        cur += best.gain
        steps.push(best)
      }
      return { steps, spent, finalAvg: cur }
    },
    applyPlan() {
      const cfg = { ...this.config }
      for (const s of this.autoPlan.steps) cfg[s.key] += 1
      this.config = cfg
    },
    // --- roster add/remove ---
    isAdded(name) {
      return this.roster.some(e => e.name === name)
    },
    openAdd() {
      this.selected = null
      this.search = ''
      this.showAdd = true
    },
    confirmAdd() {
      if (!this.selected) return
      const h = this.hamsters.find(x => x.name === this.selected)
      if (!h) { this.showAdd = false; return }
      const entry = {
        id: Date.now().toString(36) + '-' + (this.uid++).toString(36),
        name: h.name,
        stats: this.defaultStats(h),
        role: 'freon'
      }
      entry.role = this.recRole(entry)
      this.roster.push(entry)
      this.selected = null
      this.showAdd = false
    },
    removeEntry(id) {
      this.roster = this.roster.filter(e => e.id !== id)
    },
    // --- persistence ---
    save() {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({
          config: this.config,
          roster: this.roster,
          budget: this.budget
        }))
      } catch (e) {}
    },
    load() {
      try {
        const raw = localStorage.getItem(STORE_KEY)
        if (!raw) return
        const d = JSON.parse(raw)
        if (d.config) this.config = { platforms: 1, efficiency: 1, duty: 1, ...d.config }
        if (typeof d.budget === 'number') this.budget = d.budget
        if (Array.isArray(d.roster)) {
          this.roster = d.roster
            .filter(e => this.hamsters.some(h => h.name === e.name))
            .map(e => ({
              id: e.id || (Date.now().toString(36) + '-' + (this.uid++).toString(36)),
              name: e.name,
              stats: Math.max(0, Math.min(500, Number(e.stats) || 0)),
              role: ['freon', 'expedition', 'bench'].includes(e.role) ? e.role : 'freon'
            }))
        }
      } catch (e) {}
    }
  }
}
</script>
