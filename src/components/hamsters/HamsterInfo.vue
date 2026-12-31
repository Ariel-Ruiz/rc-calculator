<template>
  <div class="hx hx-dex">
    <!-- Roster: pick a hamster -->
    <section class="hx-roster" :aria-label="tr.tabHamsters">
      <div class="hx-filters">
        <input class="v2-input hx-search" type="search" v-model="search" :placeholder="tr.searchHamster" :aria-label="tr.searchHamster" />
        <select class="v2-input" v-model="ability" :aria-label="tr.abilities">
          <option value="">{{ tr.allAbilities }}</option>
          <option v-for="a in abilityTypes" :key="a" :value="a">{{ label(a) }}</option>
        </select>
        <select class="v2-input" v-model="metric" :aria-label="tr.sortBy">
          <option v-for="m in metrics" :key="m.key" :value="m.key">{{ m.label }}</option>
        </select>
      </div>
      <div class="hx-tiles">
        <button
          v-for="r in roster"
          :key="r.h.name"
          type="button"
          :class="['hx-tile', { on: r.h === h, mine: trackedNames.has(r.h.name) }]"
          :aria-pressed="r.h === h ? 'true' : 'false'"
          @click="select(r.h)"
        >
          <img :src="spriteOf(r.h.name)" alt="" loading="lazy" />
          <span class="hx-tile-name" v-tip.clip="r.h.name">{{ r.h.name }}</span>
          <span class="hx-tile-stats">
            <span v-for="k in statKeys" :key="k" :class="{ on: metric === k }"><img :src="statIcons[k]" :alt="tr[k]" />{{ r.h.baseStats[k] }}</span>
          </span>
          <span class="hx-tile-val">{{ r.shown }}</span>
          <span v-if="trackedNames.has(r.h.name)" class="hx-sr">{{ tr.inTracker }}</span>
        </button>
      </div>
      <p v-if="!roster.length" class="hx-empty">{{ tr.noResults }}</p>
    </section>

    <!-- Selected hamster -->
    <section class="hx-sheet" aria-live="polite">
      <div class="hx-stage">
        <div class="hx-scene" :style="{ backgroundImage: `url(${stageBg})` }">
          <img :key="h.name" :src="spriteOf(h.name)" :alt="h.name" class="hx-stage-sprite" :style="standing(h.name)" />
        </div>
        <div class="hx-stage-txt">
          <h2>{{ h.name }}</h2>
          <div class="hx-stage-total"><b>{{ total }}</b> {{ tr.statPoints }}</div>
          <div class="hx-level">
            <div class="hx-step">
              <span>{{ tr.levelLabel }}</span>
              <button type="button" :aria-label="tr.levelDown" :disabled="level <= minLevel" @click="setLevel(level - 1)">&minus;</button>
              <input type="number" inputmode="numeric" :min="minLevel" :max="100" :value="level" :aria-label="tr.levelLabel" @change="setLevel($event.target.value, $event.target)" />
              <button type="button" :aria-label="tr.levelUp" :disabled="level >= 100" @click="setLevel(level + 1)">+</button>
            </div>
            <div class="hx-marks">
              <button v-for="n in levelMarks" :key="n" type="button" :class="{ on: n === level }" :aria-pressed="n === level ? 'true' : 'false'" @click="setLevel(n)">{{ n }}</button>
            </div>
          </div>
        </div>
        <div class="hx-own">
          <button v-if="!owned.length" type="button" class="hx-own-add" @click="addOwned">{{ tr.addToTracker }}</button>
          <template v-else-if="confirming">
            <button type="button" class="hx-link danger" @click="dropOwned">{{ tr.confirmDrop }}</button>
            <button type="button" class="hx-link" @click="confirming = false">{{ tr.cancel }}</button>
          </template>
          <div v-else class="hx-step">
            <span>{{ tr.inTracker }}</span>
            <button type="button" :aria-label="tr.removeFromTracker" @click="removeOwned">&minus;</button>
            <b aria-live="polite">{{ owned.length }}</b>
            <button type="button" :aria-label="tr.addToTracker" @click="addOwned">+</button>
          </div>
        </div>
      </div>

      <div ref="details" class="hx-details">
      <div class="hx-cols">
        <div>
          <h3>{{ tr.baseStatsTitle }}</h3>
          <div v-for="s in stats" :key="s.key" class="hx-stat">
            <img :src="statIcons[s.key]" alt="" />
            <span>{{ s.label }}</span>
            <div :class="['hx-bar', 'is-' + s.key]"><i :style="{ width: s.value + '%' }"></i></div>
            <b>{{ s.value }}</b>
          </div>
        </div>

        <div>
          <h3>{{ tr.ultimate }}</h3>
          <template v-if="ultimate">
            <div class="hx-ult-name">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6z" /></svg>{{ ultimate.name }}
            </div>
            <p class="hx-text">{{ ultimate.text }}</p>
            <ol v-if="ultimate.tiers.length" class="hx-tiers">
              <li v-for="t in ultimate.tiers" :key="t.tier">
                <b>{{ t.tier }}</b><span>{{ t.effect }}</span><em>{{ t.charge }} {{ tr.charge }}</em>
              </li>
            </ol>
            <p class="hx-note">{{ ultimate.charge }}</p>
          </template>
          <p v-else class="hx-text">{{ tr.noUltimate }}</p>
        </div>
      </div>

      <section class="hx-block">
        <h3>{{ tr.abilities }}</h3>
        <template v-if="slots.length">
          <p class="hx-note">{{ h.maxed ? tr.builderHint : tr.builderHintLevels }}</p>
          <div v-for="(options, i) in slots" :key="i" class="hx-slot" role="radiogroup" :aria-label="tr.slot + ' ' + (i + 1)">
            <button
              v-for="(effects, o) in options"
              :key="o"
              type="button"
              role="radio"
              :aria-checked="picks[i] === o ? 'true' : 'false'"
              :class="['hx-option', { on: picks[i] === o }]"
              @click="$set(picks, i, o)"
            >
              <span v-for="e in effects" :key="e.type" class="hx-effect">
                <span class="hx-effect-top"><span>{{ e.name }}</span><b :class="{ bad: e.bad }">{{ e.value }}</b></span>
                <span class="hx-effect-txt">{{ e.text }}</span>
              </span>
            </button>
          </div>
        </template>
        <div v-else-if="abilities.length" class="hx-abilities">
          <div v-for="e in abilities" :key="e.type" class="hx-effect">
            <span class="hx-effect-top"><span>{{ e.name }}</span><b :class="{ bad: e.bad }">{{ e.value }}</b></span>
            <span class="hx-effect-txt">{{ e.text }}</span>
          </div>
        </div>
        <p v-else class="hx-text">{{ tr.noAbilities }}</p>
      </section>

      <section v-if="set" class="hx-block hx-set">
        <div class="hx-set-team">
          <button v-for="n in set.members" :key="n" type="button" :class="{ on: n === h.name }" :aria-label="n" v-tip="n" @click="selectName(n)"><img :src="spriteOf(n)" alt="" /></button>
        </div>
        <div>
          <h3>{{ (tr.setName || '').replace('{n}', set.name) }}</h3>
          <p class="hx-text">{{ set.text }}</p>
        </div>
      </section>

      <div class="hx-surv-head">
        <h3>{{ tr.perExpedition }}</h3>
        <div v-if="modes.length > 1" class="v2-toggle-group v2-toggle-sm">
          <button v-for="(m, i) in modes" :key="m.label" type="button" :class="['v2-toggle-opt', { active: i === mode }]" @click="mode = i">{{ m.label }}</button>
        </div>
      </div>
      <div class="hx-survs">
        <div v-for="e in survival" :key="e.name" class="hx-surv">
          <img :src="bannerOf(e.name)" alt="" />
          <div class="hx-surv-body">
            <div class="hx-surv-top"><span>{{ e.name }} <small>{{ e.duration }}, {{ tr.difficultyWord }} {{ e.difficulty }}</small></span><b :class="survivalClass(e.pct)">{{ e.pct.toFixed(1) }}%</b></div>
            <div :class="['hx-bar', survivalClass(e.pct)]"><i :style="{ width: e.pct + '%' }"></i></div>
          </div>
        </div>
      </div>
      </div>
    </section>
  </div>
</template>

<script>
import hamsters from '../../assets/hamsters.json'
import expeditions from '../../assets/expeditions.json'
import stageBg from '../../assets/icons/expedition-bg.png'
import { baseSurvival, expeditionSurvival, survivalClass, surviveOptions, totalAtLevel } from '../../lib/hamsterStats'
import { describe, describeUltimate, formatValue, valueAt } from './abilityText'
import { bannerOf, spriteOf, standing, statIcons, STAT_KEYS } from './images'
import { setOf } from './sets'
import { loadRoster, newEntry, saveRoster } from './trackerStore'

const effectsOf = h => [...h.abilities, ...(h.builder || []).flat(2)]
const NEWEST = [...hamsters].reverse()

export default {
  name: 'HamsterInfo',
  inject: ['i18n'],
  data() {
    return {
      stageBg,
      statIcons,
      statKeys: STAT_KEYS,
      tracked: loadRoster() || [],
      confirming: false,
      picks: [0, 0, 0],
      h: NEWEST[0],
      level: 50,
      mode: 0,
      search: '',
      ability: '',
      metric: 'newest'
    }
  },
  computed: {
    tr() { return this.i18n.t.hamsters || {} },
    metrics() {
      return [
        { key: 'newest', label: this.tr.sortNewest },
        { key: 'total', label: this.tr.sortTotal },
        { key: 'hp', label: this.tr.hp },
        { key: 'str', label: this.tr.str },
        { key: 'luck', label: this.tr.luck },
        { key: 'survival', label: this.tr.survive },
        { key: 'name', label: this.tr.sortName }
      ]
    },
    abilityTypes() {
      const types = new Set(hamsters.flatMap(effectsOf).map(a => a.type))
      return [...types].sort((a, b) => this.label(a).localeCompare(this.label(b)))
    },
    // Tiles compare everyone at level 50 and show the value they are sorted by
    roster() {
      const q = this.search.trim().toLowerCase()
      const list = NEWEST
        .filter(h => h.name.toLowerCase().includes(q))
        .filter(h => !this.ability || effectsOf(h).some(a => a.type === this.ability))
        .map(h => {
          const total = totalAtLevel(h, 50)
          const values = { ...h.baseStats, survival: Math.min(100, baseSurvival(total) + surviveOptions(h)[0]) }
          const value = values[this.metric] ?? total
          return { h, value, shown: this.metric === 'survival' ? value.toFixed(0) + '%' : total }
        })
      if (this.metric === 'name') return list.sort((a, b) => a.h.name.localeCompare(b.h.name))
      return this.metric === 'newest' ? list : list.sort((a, b) => b.value - a.value)
    },
    minLevel() { return this.h.maxed ? 50 : 1 },
    levelMarks() { return this.h.maxed ? [50, 75, 100] : [1, 10, 20, 30, 40, 50, 100] },
    total() { return totalAtLevel(this.h, this.level) },
    stats() {
      return ['hp', 'str', 'luck'].map(key => ({ key, label: this.tr[key], value: this.h.baseStats[key] }))
    },
    context() { return { level: this.level, stats: this.total, tr: this.tr } },
    abilities() { return this.h.abilities.map(a => describe(a, this.context)) },
    slots() { return (this.h.builder || []).map(options => options.map(effects => effects.map(e => describe(e, this.context)))) },
    ultimate() { return describeUltimate(this.h.ultimate, this.context) },
    set() {
      const set = setOf(this.h.name)
      if (!set) return null
      const bonus = v => ((this.tr[set.type] || '') + ' ' + formatValue(set.type, v)).trim()
      const first = set.pair ? this.tr.setPair.replace('{a}', set.members[0]).replace('{b}', set.members[1]) : this.tr.setTwo
      return { ...set, text: first.replace('{x}', bonus(set.two)) + ' ' + this.tr.setThree.replace('{x}', formatValue(set.type, set.three)) }
    },
    // Survive bonus with the abilities picked right now
    survive() {
      const picked = (this.h.builder || []).flatMap((options, i) => options[this.picks[i]])
      const ab = [...this.h.abilities, ...picked].find(a => a.type === 'survive')
      return ab ? valueAt(ab, this.level) : 0
    },
    modes() {
      const list = [{ label: this.tr.normal, stats: this.total }]
      const boost = this.h.boostStatsTotal
      if (boost) list.push({ label: (this.tr.boosted || '').replace('{n}', boost), stats: boost })
      return list
    },
    trackedNames() { return new Set(this.tracked.map(e => e.hamster)) },
    owned() { return this.tracked.filter(e => e.hamster === this.h.name) },
    // The one to take out: never one with logged expeditions if there is another
    removable() { return [...this.owned].reverse().find(e => !e.expeditions.length) || this.owned[this.owned.length - 1] },
    survival() {
      const m = this.modes[this.mode] || this.modes[0]
      return expeditions.filter(e => !e._disabled)
        .map(e => ({ ...e, pct: expeditionSurvival(this.h, e, m.stats, this.survive) }))
        .sort((a, b) => b.pct - a.pct)
    }
  },
  methods: {
    spriteOf,
    standing,
    bannerOf,
    survivalClass,
    label(type) { return this.tr[type] || type.replace(/_/g, ' ') },
    setLevel(n, input) {
      this.level = Math.max(this.minLevel, Math.min(100, Math.round(Number(n)) || this.minLevel))
      if (input) input.value = this.level
    },
    addOwned() {
      this.tracked.push(newEntry(this.h.name))
      saveRoster(this.tracked)
    },
    removeOwned() {
      if (this.removable.expeditions.length) this.confirming = true
      else this.dropOwned()
    },
    dropOwned() {
      const { id } = this.removable
      this.tracked = this.tracked.filter(e => e.id !== id)
      this.confirming = false
      saveRoster(this.tracked)
    },
    selectName(name) { this.select(hamsters.find(h => h.name === name)) },
    select(h) {
      this.h = h
      this.level = 50
      this.mode = 0
      this.picks = [0, 0, 0]
      this.confirming = false
      this.$refs.details.scrollTop = 0
    }
  }
}
</script>
