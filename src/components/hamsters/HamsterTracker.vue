<template>
  <div class="hx hx-track">
    <div v-if="demo" class="hx-demo">
      <span>{{ tr.demoNotice }}</span>
      <button type="button" class="hx-link" @click="startOwn">{{ tr.startOwn }}</button>
    </div>

    <!-- Summary: follows the hamster and the period picked -->
    <header class="hx-top">
      <div class="hx-camp">
        <div class="hx-scene" :style="{ backgroundImage: `url(${stageBg})` }">
          <div class="hx-lineup">
            <button
              v-for="r in lineup"
              :key="r.entry.id"
              type="button"
              :class="{ off: dimmed && selected !== r.entry }"
              :style="standing(r.entry.hamster)"
              :aria-label="nameOf(r.entry)"
              :aria-pressed="filterId === r.entry.id ? 'true' : 'false'"
              v-tip="[nameOf(r.entry), ['RLT', num(r.rlt)], [tr.expeditions, String(r.count)]]"
              @click="pick(r.entry.id)"
            ><img :src="spriteOf(r.entry.hamster)" alt="" /></button>
          </div>
        </div>
        <div class="hx-camp-txt">
          <div class="hx-scope">
            <template v-if="selected">{{ nameOf(selected) }} <small v-if="selected.customName">{{ selected.hamster }}</small></template>
            <template v-else>{{ tr.allTeam }}</template>
          </div>
          <div :class="['hx-earned-num', { neg: totals.rlt < 0 }]">{{ num(totals.rlt) }}<small>RLT</small></div>
          <p>{{ summaryText }}<template v-if="trend"><br />{{ trend }}</template></p>
        </div>
        <button type="button" class="hx-cta" :disabled="!roster.length" @click="openLog()">{{ tr.logExpedition }}</button>
      </div>

      <figure class="hx-chart">
        <div class="hx-chart-head">
          <h3>{{ chartTitle }}</h3>
          <div class="v2-toggle-group">
            <button v-for="v in ['days', 'types']" :key="v" type="button" :class="['v2-toggle-opt', { active: view === v }]" :aria-pressed="view === v ? 'true' : 'false'" @click="view = v">{{ v === 'days' ? tr.viewDays : tr.viewTypes }}</button>
          </div>
          <div class="v2-toggle-group" role="group" :aria-label="tr.periodLabel">
            <button v-for="p in periods" :key="p" type="button" :class="['v2-toggle-opt', { active: period === p }]" :aria-pressed="period === p ? 'true' : 'false'" @click="period = p">{{ p ? fill(tr.periodDays, { n: p }) : tr.periodAll }}</button>
          </div>
        </div>
        <dl class="hx-facts">
          <div v-for="f in facts" :key="f.label"><dt :class="{ dash: f.dash && view === 'days' && totals.count }">{{ f.label }}</dt><dd :class="f.tone">{{ f.value }}</dd></div>
        </dl>

        <div class="hx-chart-body">
          <p v-if="!totals.count" class="hx-chart-none">{{ roster.length ? tr.noRunsPeriod : tr.noRuns }}</p>
          <div v-else-if="view === 'days'" class="hx-plot" role="img" :aria-label="chartTitle">
            <div v-for="t in chart.ticks" :key="'t' + t.v" :class="['hx-grid', { zero: t.v === 0 }]" :style="{ bottom: t.at + '%' }"><span>{{ num(t.v) }}</span></div>
            <div class="hx-cols-plot">
              <div v-for="b in chart.bars" :key="b.key" class="hx-col" v-tip="b.tip">
                <i v-if="b.rlt" :class="{ neg: b.rlt < 0 }" :style="b.style"></i>
                <span v-if="b.showValue" class="hx-col-val" :style="b.valueStyle">{{ num(b.rlt) }}</span>
                <span v-if="b.tick" :class="['hx-col-lbl', { today: b.today }]">{{ b.tick }}</span>
              </div>
            </div>
            <div v-if="chart.avgAt !== null" class="hx-avg" :style="{ bottom: chart.avgAt + '%' }"></div>
          </div>
          <div v-else class="hx-types">
            <div v-for="x in byType" :key="x.name" class="hx-type">
              <img v-if="bannerOf(x.name)" :src="bannerOf(x.name)" alt="" /><span v-else></span>
              <div>
                <div class="hx-type-top"><span v-tip="isRetired(x.name) ? tr.retired : ''">{{ x.name }}</span><b :class="{ neg: x.avg < 0 }">{{ num(x.avg) }} RLT <small>{{ runsText(x.count) }}</small></b></div>
                <div :class="['hx-bar', { neg: x.avg < 0 }]" v-tip="x.tip"><i :style="{ width: x.width + '%' }"></i></div>
              </div>
            </div>
          </div>
        </div>
      </figure>
    </header>

    <div class="hx-body">
      <!-- Team: pick, add, rename and remove live here -->
      <section class="hx-team">
        <div class="hx-head">
          <h3>{{ tr.team }}</h3>
          <button v-if="roster.length" type="button" class="hx-add" @click="openAdd"><i class="hx-i" :style="icons.plus"></i>{{ tr.addHamster }}</button>
        </div>
        <p v-if="roster.length > 1" class="hx-order-hint">{{ tr.orderHint }}</p>
        <div :class="['hx-list', { sorting: drag }]">
          <div v-if="roster.length" ref="first" :class="['hx-mate all', { on: !selected }]">
            <button type="button" class="hx-mate-pick" :aria-pressed="!selected ? 'true' : 'false'" @click="pick(null)">
              <i class="hx-i" :style="icons.team"></i>
              <span class="hx-mate-main"><span class="hx-mate-name">{{ tr.allTeam }}</span></span>
              <span class="hx-mate-rlt"><small>{{ fill(tr.hamstersCount, { n: roster.length }) }}</small></span>
            </button>
          </div>
          <div v-for="(r, i) in team" :key="r.entry.id" :class="['hx-mate', { on: filterId === r.entry.id, held: drag && drag.from === i }]" :style="dragStyle(i)">
            <div v-if="confirming === r.entry.id" class="hx-mate-ask">
              <span>{{ r.entry.expeditions.length ? fill(tr.deleteWarn, { n: r.entry.expeditions.length }) : tr.deleteNone }}</span>
              <button type="button" class="hx-link danger" @click="removeHamster(r.entry.id)">{{ tr.confirmDelete }}</button>
              <button type="button" class="hx-link" @click="confirming = null">{{ tr.cancel }}</button>
            </div>
            <template v-else>
              <button
                v-if="roster.length > 1"
                type="button"
                class="hx-grip"
                :aria-label="fill(tr.moveLabel, { name: nameOf(r.entry), n: i + 1 })"
                v-tip="drag ? '' : tr.moveTip"
                @pointerdown="startDrag(i, $event)"
                @pointermove="moveDrag"
                @pointerup="endDrag(true)"
                @pointercancel="endDrag(false)"
                @keydown.up.prevent="nudge(i, -1, $event)"
                @keydown.down.prevent="nudge(i, 1, $event)"
              ><svg viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1h2v2H1zM5 1h2v2H5zM1 6h2v2H1zM5 6h2v2H5zM1 11h2v2H1zM5 11h2v2H5z" /></svg></button>
              <button type="button" class="hx-mate-pick" :aria-pressed="filterId === r.entry.id ? 'true' : 'false'" @click="pick(r.entry.id)">
                <img :src="spriteOf(r.entry.hamster)" alt="" />
                <span class="hx-mate-main">
                  <span class="hx-mate-name" v-tip.clip="r.entry.customName ? r.entry.customName + ', ' + r.entry.hamster : r.entry.hamster">{{ nameOf(r.entry) }} <span v-if="r.entry.customName" class="hx-aka">{{ r.entry.hamster }}</span></span>
                  <span class="hx-pips">
                    <em>{{ r.count ? runsText(r.count) : tr.noRunsShort }}</em>
                    <span v-if="r.count" class="hx-pips-set"><i v-for="x in r.recent" :key="x.id" :class="x.survived === false ? 'ko' : 'ok'" v-tip="[dayLabel(x.date), [x.type, x.survived === false ? tr.died : tr.survived], ['RLT', num(x.rlt)]]"></i></span>
                  </span>
                </span>
                <span class="hx-mate-rlt"><b :class="{ neg: r.rlt < 0 }">{{ num(r.rlt) }} RLT</b><small v-if="r.count">{{ fill(tr.average, { v: num(r.rlt / r.count) }) }}</small></span>
              </button>
              <div class="hx-mate-acts">
                <button type="button" class="hx-ico" :aria-label="tr.renameTitle + ': ' + nameOf(r.entry)" v-tip="tr.renameTitle" @click="openRename(r.entry)"><i class="hx-i" :style="icons.edit"></i></button>
                <button type="button" class="hx-ico" :aria-label="tr.remove + ': ' + nameOf(r.entry)" v-tip="tr.remove" @click="confirming = r.entry.id"><i class="hx-i" :style="icons.trash"></i></button>
              </div>
            </template>
          </div>
          <div v-if="!roster.length" class="hx-empty">
            <p>{{ tr.emptyTracker }}</p>
            <button type="button" class="hx-cta" @click="openAdd">{{ tr.addHamster }}</button>
            <p><button type="button" class="hx-link" @click="showDemo">{{ tr.seeDemo }}</button></p>
          </div>
        </div>
      </section>

      <!-- Diary -->
      <section class="hx-diary">
        <div class="hx-head"><h3>{{ tr.history }}</h3></div>
        <div class="hx-list">
          <div v-for="g in diary" :key="g.date" class="hx-group">
            <h4>{{ g.label }}</h4>
            <article v-for="x in g.items" :key="x.exp.id" :class="['hx-run', { ko: x.exp.survived === false }]" @keydown.esc="confirming = null">
              <div class="hx-run-art">
                <img v-if="bannerOf(x.exp.type)" :src="bannerOf(x.exp.type)" alt="" class="hx-run-bg" />
                <img :src="spriteOf(x.entry.hamster)" alt="" class="hx-run-sprite" :style="standing(x.entry.hamster)" />
              </div>
              <div class="hx-run-main">
                <b>{{ nameOf(x.entry) }} <span v-if="x.entry.customName" class="hx-aka">{{ x.entry.hamster }}</span></b>
                <span><span v-tip="isRetired(x.exp.type) ? tr.retired : ''">{{ x.exp.type }}</span><svg v-if="x.exp.ultimate" class="hx-bolt" viewBox="0 0 24 24" role="img" :aria-label="tr.withUltimate" v-tip="tr.withUltimate"><path d="M13 2L4 14h6l-1 8 9-12h-6z" /></svg></span>
              </div>
              <span :class="['hx-run-res', x.exp.survived === false ? 'ko' : 'ok']">{{ x.exp.survived === false ? tr.died : x.exp.survived ? tr.survived : '' }}</span>
              <div class="hx-run-loot">
                <b :class="{ neg: x.exp.rlt < 0 }">{{ x.exp.rlt > 0 ? '+' : '' }}{{ num(x.exp.rlt) }} RLT</b>
                <small>{{ extras(x.exp) }}</small>
              </div>
              <div class="hx-run-acts">
                <button type="button" class="hx-ico" :aria-label="tr.edit" v-tip="tr.edit" @click="openLog(x)"><i class="hx-i" :style="icons.edit"></i></button>
                <button type="button" class="hx-ico" :aria-label="tr.remove" v-tip="tr.remove" @click="confirming = x.exp.id"><i class="hx-i" :style="icons.trash"></i></button>
              </div>
              <div v-if="confirming === x.exp.id" class="hx-run-ask">
                <span>{{ tr.confirmRemove }}</span>
                <button type="button" class="hx-link danger" @click="removeExpedition(x)">{{ tr.confirmDelete }}</button>
                <button type="button" class="hx-link" @click="confirming = null">{{ tr.cancel }}</button>
              </div>
            </article>
          </div>
          <p v-if="roster.length && !diary.length" class="hx-empty">{{ everyRun.length ? tr.noRunsPeriod : tr.noRuns }}</p>
        </div>
      </section>
    </div>

    <!-- Dialogs -->
    <div v-if="dialog" ref="overlay" class="hx hx-overlay" @click.self="dialog = null" @keydown.esc="dialog = null">
      <form ref="dialog" class="hx-dialog" role="dialog" aria-modal="true" tabindex="-1" novalidate @submit.prevent="submitDialog">
        <button type="button" class="hx-close" :aria-label="tr.cancel" @click="dialog = null"><img src="../../assets/icons/times.svg" alt="" /></button>

        <template v-if="dialog === 'log'">
          <h3>{{ editing ? tr.editExpedition : tr.logExpedition }}</h3>
          <div class="hx-dialog-scroll">
            <div class="hx-q">{{ tr.whoWent }}</div>
            <div class="hx-who">
              <button v-for="e in roster" :key="e.id" type="button" :class="{ on: form.entryId === e.id }" :disabled="!!editing && form.entryId !== e.id" @click="form.entryId = e.id">
                <img :src="spriteOf(e.hamster)" alt="" /><span>{{ nameOf(e) }}<small v-if="e.customName">{{ e.hamster }}</small></span>
              </button>
            </div>
            <div class="hx-q">{{ tr.whereWent }}</div>
            <div class="hx-where">
              <button v-for="e in typeOptions" :key="e.name" type="button" :class="{ on: form.type === e.name }" @click="form.type = e.name">
                <img v-if="bannerOf(e.name)" :src="bannerOf(e.name)" alt="" /><span>{{ e.name }}<small>{{ e.duration }}</small></span>
              </button>
            </div>
            <button v-if="retiredCount" type="button" class="hx-link hx-where-more" @click="showRetired = !showRetired">{{ showRetired ? tr.retiredHide : fill(tr.retiredShow, { n: retiredCount }) }}</button>
            <div class="hx-q">{{ tr.howWent }}</div>
            <div class="hx-how">
              <button type="button" :class="['ok', { on: form.survived }]" @click="form.survived = true">{{ tr.survived }}</button>
              <button type="button" :class="['ko', { on: !form.survived }]" @click="form.survived = false">{{ tr.died }}</button>
              <button type="button" :class="['ult', { on: form.ultimate }]" :aria-pressed="form.ultimate ? 'true' : 'false'" @click="form.ultimate = !form.ultimate">{{ tr.withUltimate }}</button>
            </div>
            <div class="hx-fields">
              <label>RLT<input class="v2-input" type="number" step="any" placeholder="0" v-model="form.rlt" /><small>{{ tr.rltHint }}</small></label>
              <label>RST<input class="v2-input" type="number" min="0" step="any" placeholder="0" v-model="form.rst" /></label>
              <label>{{ tr.cryptoUsd }}<input class="v2-input" type="number" min="0" step="any" placeholder="0" v-model="form.crypto" /></label>
              <label>{{ tr.date }}<input class="v2-input" type="date" v-model="form.date" /></label>
            </div>
          </div>
          <button class="hx-cta" type="submit" :disabled="!form.type || !form.entryId">{{ editing ? tr.saveChanges : tr.saveExpedition }}</button>
        </template>

        <template v-else-if="dialog === 'add'">
          <h3>{{ tr.addHamster }}</h3>
          <input class="v2-input" type="search" v-model="search" :placeholder="tr.searchHamster" :aria-label="tr.searchHamster" />
          <div class="hx-dialog-scroll">
            <div class="hx-who">
              <button v-for="h in options" :key="h.name" type="button" :class="{ on: picked === h.name }" @click="picked = h.name">
                <img :src="spriteOf(h.name)" alt="" loading="lazy" /><span>{{ h.name }}</span>
              </button>
            </div>
          </div>
          <div class="hx-fields"><label>{{ tr.customNameOptional }}<input class="v2-input" v-model="customName" maxlength="30" /></label></div>
          <button class="hx-cta" type="submit" :disabled="!picked">{{ tr.addHamster }}</button>
        </template>

        <template v-else>
          <h3>{{ tr.renameTitle }}</h3>
          <div class="hx-who-self"><img :src="spriteOf(renaming.hamster)" alt="" />{{ renaming.hamster }}</div>
          <div class="hx-fields"><label>{{ tr.customName }}<input ref="name" class="v2-input" v-model="customName" maxlength="30" :placeholder="renaming.hamster" /><small>{{ tr.renameHint }}</small></label></div>
          <button class="hx-cta" type="submit">{{ tr.saveChanges }}</button>
        </template>
      </form>
    </div>
  </div>
</template>

<script>
import hamsters from '../../assets/hamsters.json'
import expeditions from '../../assets/expeditions.json'
import stageBg from '../../assets/icons/expedition-bg.png'
import editIcon from '../../assets/icons/edit.svg'
import plusIcon from '../../assets/icons/plus.svg'
import teamIcon from '../../assets/icons/hamsters.svg'
import trashIcon from '../../assets/icons/trash.svg'
import { survivalClass } from '../../lib/hamsterStats'
import { daysAgo, isoDay, shortDay } from './dates'
import { buckets, unitFor } from './buckets'
import { demoRoster } from './demoTracker'
import { bannerOf, spriteOf, standing } from './images'
import { amount, loadRoster, newEntry, saveRoster, signed, uid } from './trackerStore'

const PERIODS = [0, 30, 14, 7] // days, 0 = everything
const MIN_DAYS = 7
const LINEUP = 5 // hamsters in the scene: the first ones of the list
const RECENT = 5 // last results shown as squares next to each hamster
const mask = url => ({ '--i': `url("${url}")` })
const fill = (text, vars) => (text || '').replace(/\{(\w+)\}/g, (_, k) => vars[k])

function summarize(list) {
  const known = list.filter(x => x.survived !== null)
  const sum = key => list.reduce((s, x) => s + x[key], 0)
  const alive = known.filter(x => x.survived).length
  const rate = known.length ? alive / known.length * 100 : null
  return { count: list.length, rlt: sum('rlt'), rst: sum('rst'), crypto: sum('crypto'), rate, survival: rate === null ? '-' : Math.round(rate) + '%' }
}

// Round gridlines (1, 2, 2.5 or 5 times a power of ten) that cover both ends
function scale(min, max) {
  const raw = (max - min || 1) / 4
  const pow = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].find(m => m * pow >= raw) * pow
  const from = Math.floor(min / step)
  const to = Math.max(from + 1, Math.ceil(max / step))
  const at = v => (v - from * step) / ((to - from) * step) * 100
  return { at, ticks: Array.from({ length: to - from + 1 }, (_, i) => ({ v: Number(((from + i) * step).toPrecision(12)), at: i / (to - from) * 100 })) }
}

export default {
  name: 'HamsterTracker',
  inject: ['i18n'],
  data() {
    const saved = loadRoster()
    return {
      stageBg,
      icons: { edit: mask(editIcon), plus: mask(plusIcon), team: mask(teamIcon), trash: mask(trashIcon) },
      periods: PERIODS,
      period: 0,
      view: 'days', // 'days' | 'types'
      roster: saved || demoRoster(),
      demo: !saved,
      filterId: null,
      confirming: null,
      dialog: null, // 'log' | 'add' | 'rename'
      editing: null,
      drag: null, // { from, to, dy, step } while a hamster is being moved
      renaming: null,
      showRetired: false,
      form: {},
      search: '',
      picked: null,
      customName: ''
    }
  },
  computed: {
    tr() { return this.i18n.t.hamsters || {} },
    selected() { return this.roster.find(e => e.id === this.filterId) || null },
    // Runs of the picked hamster, or of everyone
    everyRun() {
      return (this.selected ? [this.selected] : this.roster).flatMap(entry => entry.expeditions.map((exp, i) => ({ entry, exp, i })))
    },
    shownRuns() { return this.everyRun.filter(x => this.inPeriod(x.exp)) },
    totals() { return summarize(this.shownRuns.map(x => x.exp)) },
    summaryText() {
      const { count } = this.totals
      if (!count) return this.everyRun.length ? this.tr.noRunsPeriod : this.tr.noRuns
      return count === 1 ? this.tr.inRunsOne : fill(this.tr.inRuns, { n: count })
    },
    // Against the same number of days right before
    trend() {
      const n = this.period
      if (!n) return ''
      const before = this.everyRun.filter(({ exp }) => exp.date && daysAgo(exp.date) >= n && daysAgo(exp.date) < n * 2)
      if (!before.length) return ''
      const diff = this.totals.rlt - summarize(before.map(x => x.exp)).rlt
      const text = Math.abs(diff) < 0.005 ? this.tr.same : diff > 0 ? this.tr.more : this.tr.less
      return fill(text, { n, v: this.num(Math.abs(diff)) })
    },
    facts() {
      const { count, rlt, rst, crypto, rate, survival } = this.totals
      const perDay = {}
      for (const { exp } of this.shownRuns) if (exp.date) perDay[exp.date] = (perDay[exp.date] || 0) + exp.rlt
      const [day, best] = Object.entries(perDay).sort((a, b) => b[1] - a[1])[0] || []
      return [
        { label: this.tr.perRunLong, value: count ? this.num(rlt / count) + ' RLT' : '-' },
        { label: this.tr.perDay, value: count ? this.num(this.dailyAverage) + ' RLT' : '-', dash: true },
        { label: best > 0 ? this.tr.bestDay + ', ' + this.dayLabel(day).toLowerCase() : this.tr.bestDay, value: best > 0 ? this.num(best) + ' RLT' : '-' },
        { label: this.tr.survivalShort, value: survival, tone: rate === null ? '' : survivalClass(rate) },
        { label: 'RST', value: this.num(rst) },
        { label: this.tr.crypto, value: '$' + this.num(crypto) }
      ]
    },
    lineup() { return this.team.slice(0, LINEUP) },
    dimmed() { return this.lineup.some(r => r.entry === this.selected) },
    // In the order the user gave them
    team() {
      return this.roster
        .map(entry => {
          const runs = entry.expeditions.filter(this.inPeriod)
          return { entry, ...summarize(runs), recent: [...runs].sort((a, b) => a.date.localeCompare(b.date)).slice(-RECENT) }
        })
    },
    // Days on the chart. A long log is grouped by week, month or year so the bars stay readable
    span() {
      if (this.period) return this.period
      const dated = this.everyRun.filter(x => x.exp.date).map(x => daysAgo(x.exp.date) + 1)
      return Math.max(MIN_DAYS, ...dated)
    },
    unit() { return unitFor(this.span) },
    dailyAverage() { return this.shownRuns.reduce((s, x) => s + (x.exp.date ? x.exp.rlt : 0), 0) / this.span },
    chart() {
      const { tr, unit } = this
      const list = buckets(isoDay(this.span - 1), isoDay(), unit.key, tr.locale)
      const count = list.length
      const bars = list.map(b => ({ ...b, ...summarize(this.shownRuns.map(x => x.exp).filter(x => x.date >= b.from && x.date <= b.to)) }))
      const values = bars.map(b => b.rlt)
      const { at, ticks } = scale(Math.min(0, ...values), Math.max(0, ...values))
      const zero = at(0)
      const best = Math.max(...values)
      const everyTick = count <= (unit.key === 'week' ? 8 : 14) ? 1 : Math.ceil(count / 6)
      const average = this.dailyAverage * unit.days
      return {
        ticks,
        avgAt: average >= ticks[0].v && average <= ticks[ticks.length - 1].v ? at(average) : null,
        bars: bars.map((b, i) => {
          const last = i === count - 1
          const size = Math.abs(at(b.rlt) - zero)
          const label = unit.key === 'day' ? this.dayLabel(b.from) : b.label
          const rows = [['RLT', this.num(b.rlt)], ['RST', this.num(b.rst)], [tr.crypto, '$' + this.num(b.crypto)], [tr.expeditions, String(b.count)], [tr.survivalShort, b.survival]]
          const today = last && unit.key === 'day'
          return {
            key: b.from,
            rlt: b.rlt,
            today,
            tip: b.count ? [label, ...rows] : [label, [tr.expeditions, '0']],
            style: b.rlt < 0 ? { top: 100 - zero + '%', height: `max(3px, ${size}%)` } : { bottom: zero + '%', height: `max(3px, ${size}%)` },
            valueStyle: b.rlt < 0 ? { top: 100 - zero + size + '%' } : { bottom: zero + size + '%' },
            showValue: b.rlt && (count <= 14 || b.rlt === best),
            tick: (count - 1 - i) % everyTick ? '' : today ? tr.today : unit.key === 'day' && everyTick === 1 ? String(Number(b.from.slice(8))) : b.short
          }
        })
      }
    },
    chartTitle() { return this.view === 'types' ? this.tr.chartTypes : (this.tr.chartBy || {})[this.unit.key] },
    byType() {
      const groups = {}
      for (const { exp } of this.shownRuns) (groups[exp.type] = groups[exp.type] || []).push(exp)
      const list = Object.entries(groups).map(([name, runs]) => {
        const s = summarize(runs)
        const avg = s.rlt / s.count
        return { name, avg, count: s.count, tip: [name, [this.tr.expeditions, String(s.count)], [this.tr.survivalShort, s.survival], ['RLT', this.num(s.rlt)], ['RST', this.num(s.rst)], [this.tr.crypto, '$' + this.num(s.crypto)]] }
      })
      const max = Math.max(...list.map(x => Math.abs(x.avg))) || 1
      return list.map(x => ({ ...x, width: Math.abs(x.avg) / max * 100 })).sort((a, b) => b.avg - a.avg)
    },
    diary() {
      const groups = []
      const runs = [...this.shownRuns].sort((a, b) => b.exp.date.localeCompare(a.exp.date) || b.i - a.i)
      for (const x of runs) {
        const last = groups[groups.length - 1]
        if (last && last.date === x.exp.date) last.items.push(x)
        else groups.push({ date: x.exp.date, label: this.dayLabel(x.exp.date), items: [x] })
      }
      return groups
    },
    // The game hides expeditions over time. They stay out of the way here, but a hamster may
    // still be coming back from one, and an old log must keep its own even if we delete its data.
    retiredCount() { return expeditions.filter(e => e._disabled).length },
    typeOptions() {
      const { type } = this.form
      const list = expeditions.filter(e => !e._disabled || this.showRetired || e.name === type)
      return !type || list.some(e => e.name === type) ? list : [...list, { name: type, duration: '' }]
    },
    options() {
      const q = this.search.trim().toLowerCase()
      return [...hamsters].reverse().filter(h => h.name.toLowerCase().includes(q))
    }
  },
  watch: {
    roster: { deep: true, handler() { this.save() } },
    // Moved to <body> so it covers the app bars, which sit above <main>
    dialog(v) {
      if (v) this.$nextTick(() => {
        document.body.appendChild(this.$refs.overlay)
        ;(this.$refs.name || this.$refs.dialog).focus()
      })
    }
  },
  beforeDestroy() {
    this.drag = null
    this.$refs.overlay?.remove()
  },
  methods: {
    fill,
    spriteOf,
    standing,
    bannerOf,
    // Example data is never written over the user's own log
    save() {
      if (!this.demo) saveRoster(this.roster)
    },
    startOwn() {
      this.demo = false
      this.filterId = null
      this.roster = []
    },
    showDemo() {
      this.demo = true
      this.roster = demoRoster()
    },
    inPeriod(exp) { return !this.period || (!!exp.date && daysAgo(exp.date) < this.period) },
    isRetired(type) { return !expeditions.some(e => e.name === type && !e._disabled) },
    num(n) { return (Math.round(n * 100) / 100 || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }) },
    runsText(n) { return n === 1 ? this.tr.runsOne : fill(this.tr.runs, { n }) },
    extras(exp) { return [exp.rst && this.num(exp.rst) + ' RST', exp.crypto && '$' + this.num(exp.crypto)].filter(Boolean).join(', ') },
    nameOf(e) { return e.customName || e.hamster },
    dayLabel(iso) {
      if (!iso) return this.tr.noDate
      if (iso === isoDay(0)) return this.tr.today
      if (iso === isoDay(1)) return this.tr.yesterday
      return shortDay(iso, this.tr.locale)
    },
    pick(id) {
      this.confirming = null
      this.filterId = this.filterId === id ? null : id
    },
    // Moving hamsters: the list shifts while dragging and the order changes on release.
    // Distances are measured from the first row, so they hold while the list scrolls.
    startDrag(from, e) {
      if (e.button) return
      e.preventDefault()
      const row = e.currentTarget.closest('.hx-mate')
      const next = row.nextElementSibling || row.previousElementSibling
      const first = this.$refs.first
      e.currentTarget.setPointerCapture(e.pointerId)
      this.confirming = null
      this.drag = { from, to: from, dy: 0, step: Math.abs(next.offsetTop - row.offsetTop), start: e.clientY - first.getBoundingClientRect().top, y: e.clientY }
      this.scrollWhileDragging()
    },
    moveDrag(e) {
      if (!this.drag) return
      this.drag.y = e.clientY
      this.updateDrag()
    },
    updateDrag() {
      const d = this.drag
      const last = this.roster.length - 1
      const dy = d.y - this.$refs.first.getBoundingClientRect().top - d.start
      d.dy = Math.max(-d.from * d.step, Math.min((last - d.from) * d.step, dy))
      d.to = d.from + Math.round(d.dy / d.step)
    },
    scrollWhileDragging() {
      if (!this.drag) return
      const list = this.$refs.first.parentElement
      const inner = list.scrollHeight > list.clientHeight + 1 && getComputedStyle(list).overflowY === 'auto'
      const box = inner ? list.getBoundingClientRect() : { top: 60, bottom: window.innerHeight - 70 }
      const { y } = this.drag
      const speed = y < box.top + 30 ? -7 : y > box.bottom - 30 ? 7 : 0
      if (speed) {
        (inner ? list : window).scrollBy(0, speed)
        this.updateDrag()
      }
      requestAnimationFrame(this.scrollWhileDragging)
    },
    endDrag(keep) {
      if (!this.drag) return
      const { from, to } = this.drag
      this.drag = null
      if (keep) this.reorder(from, to)
    },
    dragStyle(i) {
      const d = this.drag
      if (!d) return null
      if (i === d.from) return { transform: `translateY(${d.dy}px)` }
      const shift = i > d.from && i <= d.to ? -d.step : i < d.from && i >= d.to ? d.step : 0
      return { transform: `translateY(${shift}px)` }
    },
    reorder(from, to) {
      if (to === from || to < 0 || to >= this.roster.length) return
      this.roster.splice(to, 0, ...this.roster.splice(from, 1))
    },
    // Moving the row in the page drops the focus
    nudge(i, by, { currentTarget }) {
      this.reorder(i, i + by)
      this.$nextTick(() => currentTarget.focus())
    },
    openLog(run) {
      this.editing = run ? run.exp.id : null
      this.showRetired = false
      this.form = run
        ? { ...run.exp, entryId: run.entry.id, survived: run.exp.survived !== false, rlt: run.exp.rlt || '', rst: run.exp.rst || '', crypto: run.exp.crypto || '' }
        : { entryId: this.filterId || (this.roster.length === 1 ? this.roster[0].id : null), type: '', survived: true, rlt: '', rst: '', crypto: '', ultimate: false, date: isoDay(0) }
      this.dialog = 'log'
    },
    openAdd() {
      this.search = ''
      this.picked = null
      this.customName = ''
      this.dialog = 'add'
    },
    openRename(entry) {
      this.renaming = entry
      this.customName = entry.customName
      this.dialog = 'rename'
    },
    submitDialog() {
      if (this.dialog === 'log') this.saveRun()
      else if (this.dialog === 'add') this.roster.push(newEntry(this.picked, this.customName.trim()))
      else this.renaming.customName = this.customName.trim()
      this.dialog = null
    },
    saveRun() {
      const entry = this.roster.find(e => e.id === this.form.entryId)
      const { type, survived, ultimate, date } = this.form
      const data = { type, survived, ultimate, date, rlt: signed(this.form.rlt), rst: amount(this.form.rst), crypto: amount(this.form.crypto) }
      const old = this.editing && entry.expeditions.find(x => x.id === this.editing)
      if (old) Object.assign(old, data)
      else entry.expeditions.push({ id: uid(), ...data })
    },
    removeHamster(id) {
      this.roster = this.roster.filter(e => e.id !== id)
      if (this.filterId === id) this.filterId = null
      this.confirming = null
    },
    removeExpedition({ entry, exp }) {
      entry.expeditions = entry.expeditions.filter(x => x.id !== exp.id)
      this.confirming = null
    }
  }
}
</script>
