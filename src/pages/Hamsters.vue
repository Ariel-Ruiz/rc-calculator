<template>
  <div :class="['hamsters-container', { 'ht-fit': activeTab !== 'expeditions' }]">
    <div class="ht-head">
    <h1 class="event-title">{{ currentTitle }}</h1>
    <div class="v2-toggle-group ht-tabs">
      <div
        v-for="tab in tabs"
        :key="tab.key"
        :class="['v2-toggle-opt', { active: activeTab === tab.key }]"
        role="button"
        tabindex="0"
        @click="activeTab = tab.key"
        @keyup.enter="activeTab = tab.key"
      >{{ t.hamsters?.[tab.label] }}</div>
    </div>
    </div>

    <!-- TAB 1: EXPEDITIONS (survival table) -->
    <div
      v-show="activeTab === 'expeditions'"
      class="hamsters-scroll-wrapper"
      ref="scrollWrapper"
      @mousedown="startDrag"
      @mousemove="onDrag"
      @mouseup="stopDrag"
      @mouseleave="stopDrag"
    >
      <table class="hamsters-table">
        <thead>
          <tr>
            <th colspan="2">{{ t.hamsters?.name }}</th>
            <th>{{ t.hamsters?.baseStats }}</th>
            <th>{{ t.hamsters?.level }}</th>
            <th>{{ t.hamsters?.maxStatsSum }}</th>
            <th>{{ t.hamsters?.extraSurvival }}</th>
            <th>{{ t.hamsters?.baseSurvival }}</th>
            <th
              v-for="exp in expeditions"
              :key="exp.name"
              :class="['exp-header', { 'exp-sorted': sortBy && sortBy.name === exp.name }]"
              @click="toggleSort(exp)"
            >
              <div class="exp-header-content">
                <img
                  v-if="exp.img"
                  :src="getExpImg(exp.img)"
                  :alt="exp.name"
                  class="exp-header-img"
                />
                <span class="exp-header-name">{{ exp.name }}<br/><span class="exp-header-duration">{{ exp.duration }}</span></span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <template v-for="h in sortedHamsters">
            <tr
              :key="h.name"
              :class="{ 'kitsumi-group': hasTwoRows(h), 'maxstats-hover': maxStatsHover === h.name }"
              @mouseenter="onRowHover(h, true)"
              @mouseleave="onRowHover(h, false)"
            >
              <td class="hamster-img-cell" :rowspan="hasTwoRows(h) ? 2 : 1">
                <img
                  v-if="h.img"
                  :src="getHamsterImg(h.img)"
                  :alt="h.name"
                  class="hamster-img"
                />
              </td>
              <td class="hamster-name" :rowspan="hasTwoRows(h) ? 2 : 1">{{ h.name }}</td>
              <td class="stats-cell" :rowspan="hasTwoRows(h) ? 2 : 1">
                <div v-for="s in statKeys" :key="s" class="stats-row"><img :src="statIcons[s]" :alt="t.hamsters?.[s]" />{{ h.baseStats[s] }}</div>
              </td>
              <td class="level-cell" :rowspan="hasTwoRows(h) ? 2 : 1">
                <input
                  type="number"
                  :min="h.maxed ? 50 : 1"
                  max="100"
                  class="level-input"
                  :value="levels[h.name]"
                  @input="setLevel(h, $event.target.value)"
                  @mousedown.stop
                  @click.stop
                />
              </td>
              <td class="total-stats-cell">{{ getMaxStatsSum(h) }}</td>
              <td class="extra-survival-cell">
                <span
                  v-if="rowSurvive(h, 0) !== 0"
                  class="extra-survive-tag"
                  :class="{ 'extra-survive-neg': rowSurvive(h, 0) < 0 }"
                >
                  {{ rowSurvive(h, 0) > 0 ? '+' : '' }}{{ rowSurvive(h, 0) }}%
                </span>
              </td>
              <td class="survival-cell base-surv">
                {{ getBaseSurvivalMax(h).toFixed(2) }}%
              </td>
              <td
                v-for="exp in expeditions"
                :key="exp.name"
                class="survival-cell"
                :class="getSurvivalClass(rowExpSurvival(h, exp, 0))"
              >
                {{ rowExpSurvival(h, exp, 0).toFixed(2) }}%
              </td>
            </tr>
            <tr
              v-if="hasTwoRows(h)"
              :key="h.name + '-max'"
              :class="['kitsumi-row', 'kitsumi-group', { 'maxstats-hover': maxStatsHover === h.name }]"
              @mouseenter="onRowHover(h, true)"
              @mouseleave="onRowHover(h, false)"
            >
              <td class="total-stats-cell">{{ secondRowStats(h) }}</td>
              <td class="extra-survival-cell">
                <span
                  v-if="rowSurvive(h, 1) !== 0"
                  class="extra-survive-tag"
                  :class="{ 'extra-survive-neg': rowSurvive(h, 1) < 0 }"
                >
                  {{ rowSurvive(h, 1) > 0 ? '+' : '' }}{{ rowSurvive(h, 1) }}%
                </span>
              </td>
              <td class="survival-cell base-surv">
                {{ getSurvivalFromStats(secondRowStats(h)).toFixed(2) }}%
              </td>
              <td
                v-for="exp in expeditions"
                :key="exp.name + '-kit'"
                class="survival-cell"
                :class="getSurvivalClass(rowExpSurvival(h, exp, 1))"
              >
                {{ rowExpSurvival(h, exp, 1).toFixed(2) }}%
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <HamsterInfo v-if="activeTab === 'hamsters'" />
    <HamsterTracker v-if="activeTab === 'tracker'" />
  </div>
</template>

<script>
import '../styles/hamsters.css'
import hamstersData from '../assets/hamsters.json'
import expeditionsData from '../assets/expeditions.json'
import HamsterInfo from '../components/hamsters/HamsterInfo.vue'
import HamsterTracker from '../components/hamsters/HamsterTracker.vue'
import { STAT_KEYS, statIcons } from '../components/hamsters/images'
import { baseSurvival, difficultyInfluence, survivalClass, surviveAbility, totalAtLevel } from '../lib/hamsterStats'

const hamsterImages = import.meta.glob('../assets/hamsters/*.{gif,png}', { eager: true })
const expImages = import.meta.glob('../assets/expeditions/*.png', { eager: true })

export default {
  name: 'Hamsters',
  components: { HamsterInfo, HamsterTracker },
  inject: ['i18n'],
  data() {
    return {
      hamsters: hamstersData,
      statKeys: STAT_KEYS,
      statIcons,
      levels: Object.fromEntries(hamstersData.map(h => [h.name, 50])),
      expeditions: expeditionsData.filter(e => !e._disabled),
      maxStatsHover: null,
      sortBy: null,
      dragging: false,
      dragStart: { x: 0, y: 0, scrollLeft: 0, scrollTop: 0 },
      tabs: [
        { key: 'expeditions', label: 'tabExpeditions' },
        { key: 'hamsters', label: 'tabHamsters' },
        { key: 'tracker', label: 'tabTracker' }
      ],
      activeTab: 'expeditions'
    }
  },
  computed: {
    t() {
      return this.i18n.t
    },
    currentTitle() {
      if (this.activeTab === 'hamsters') return this.t.hamsters?.tabHamsters
      if (this.activeTab === 'tracker') return this.t.hamsters?.tabTracker
      return this.t.hamsters?.title
    },
    sortedHamsters() {
      if (!this.sortBy) return [...this.hamsters].reverse()
      const exp = this.sortBy
      return [...this.hamsters].sort((a, b) => {
        return this.getExpSurvivalMax(b, exp) - this.getExpSurvivalMax(a, exp)
      })
    }
  },
  methods: {
    getHamsterImg(path) {
      const key = '../assets/' + path
      return hamsterImages[key]?.default || ''
    },
    getExpImg(path) {
      const key = '../assets/' + path
      return expImages[key]?.default || ''
    },
    hasMaxStats(h) {
      return h.boostStatsTotal != null || h.name === 'Kitsumi' || h.name === 'Anomaly' || h.name === 'Hammy Hooks' || h.name === 'Captain Jack Pot'
    },
    hasSurviveVariants(h) {
      return Array.isArray(h.surviveVariants) && h.surviveVariants.length === 2
    },
    hasTwoRows(h) {
      return this.hasMaxStats(h) || this.hasSurviveVariants(h)
    },
    secondRowStats(h) {
      if (h.boostStatsTotal != null) return h.boostStatsTotal
      return this.hasMaxStats(h) ? 300 : this.getMaxStatsSum(h)
    },
    rowSurvive(h, i) {
      return this.hasSurviveVariants(h) ? h.surviveVariants[i] : this.getSurviveAbility(h)
    },
    rowExpSurvival(h, exp, i) {
      const stats = i === 0 ? this.getMaxStatsSum(h) : this.secondRowStats(h)
      const base = this.calcBaseSurvival(stats)
      const diff = this.getDifficultyInfluence(exp.difficulty, h)
      return Math.max(0, Math.min(100, base + diff + this.rowSurvive(h, i)))
    },
    getMaxStatsSum(h) {
      return totalAtLevel(h, this.levels[h.name] ?? 50)
    },
    setLevel(h, value) {
      const min = h.maxed ? 50 : 1
      let n = parseInt(value, 10)
      if (isNaN(n)) n = min
      n = Math.max(min, Math.min(100, n))
      this.levels[h.name] = n
    },
    getSurviveAbility(h) {
      return surviveAbility(h)
    },
    calcBaseSurvival(statsSum) {
      return baseSurvival(statsSum)
    },
    getDifficultyInfluence(difficulty, h) {
      return difficultyInfluence(difficulty, h)
    },
    getSurvivalFromStats(statsSum) {
      return this.calcBaseSurvival(statsSum)
    },
    getBaseSurvivalMax(h) {
      const maxStats = this.getMaxStatsSum(h)
      return this.calcBaseSurvival(maxStats)
    },
    getExpSurvivalFromStats(statsSum, h, exp) {
      const base = this.calcBaseSurvival(statsSum)
      const diff = this.getDifficultyInfluence(exp.difficulty, h)
      const ability = this.getSurviveAbility(h)
      return Math.max(0, Math.min(100, base + diff + ability))
    },
    getExpSurvivalMax(h, exp) {
      const maxStats = this.getMaxStatsSum(h)
      return this.getExpSurvivalFromStats(maxStats, h, exp)
    },
    getSurvivalClass(value) {
      return survivalClass(value)
    },
    toggleSort(exp) {
      if (this.sortBy && this.sortBy.name === exp.name) {
        this.sortBy = null
      } else {
        this.sortBy = exp
      }
    },
    onRowHover(h, enter) {
      if (this.hasTwoRows(h)) {
        this.maxStatsHover = enter ? h.name : null
      }
    },
    startDrag(e) {
      const el = this.$refs.scrollWrapper
      this.dragging = true
      this.dragStart = {
        x: e.clientX,
        y: e.clientY,
        scrollLeft: el.scrollLeft,
        scrollTop: el.scrollTop
      }
      el.style.cursor = 'grabbing'
      el.style.userSelect = 'none'
    },
    onDrag(e) {
      if (!this.dragging) return
      const el = this.$refs.scrollWrapper
      el.scrollLeft = this.dragStart.scrollLeft - (e.clientX - this.dragStart.x)
      el.scrollTop = this.dragStart.scrollTop - (e.clientY - this.dragStart.y)
    },
    stopDrag() {
      if (!this.dragging) return
      this.dragging = false
      const el = this.$refs.scrollWrapper
      el.style.cursor = 'grab'
      el.style.userSelect = ''
    }
  }
}
</script>
