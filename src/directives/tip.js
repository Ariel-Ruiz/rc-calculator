// v-tip: the app's own tooltip. Use it instead of the native `title` attribute.
//   v-tip="'Text'"                          plain text
//   v-tip="['Title', ['Label', 'Value']]"   title with rows
//   v-tip.clip="'Text'"                     only when the element's text is cut off
const GAP = 9
const EDGE = 8
let tip = null
let owner = null

function hide() {
  if (!tip) return
  tip.remove()
  tip = owner = null
  window.removeEventListener('scroll', hide, true)
}

function line(className, text) {
  const el = document.createElement('span')
  el.className = className
  el.textContent = text
  return el
}

function render(value) {
  tip.textContent = ''
  if (!Array.isArray(value)) return tip.append(value)
  const [title, ...rows] = value
  tip.append(line('v2-tip-title', title))
  for (const [label, val] of rows) {
    const row = line('v2-tip-row', '')
    row.append(line('', label), line('v2-tip-val', val))
    tip.append(row)
  }
}

function place(el) {
  const r = el.getBoundingClientRect()
  const { offsetWidth: w, offsetHeight: h } = tip
  const center = r.left + r.width / 2
  const left = Math.max(EDGE, Math.min(window.innerWidth - w - EDGE, center - w / 2))
  const below = r.top - h - GAP < EDGE
  tip.classList.toggle('is-below', below)
  tip.style.left = left + 'px'
  tip.style.top = (below ? r.bottom + GAP : r.top - h - GAP) + 'px'
  tip.style.setProperty('--tip-x', center - left + 'px')
}

function show(el) {
  const { value, clip } = el._tip
  hide()
  if (!value || (clip && el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight + 1)) return
  tip = document.createElement('div')
  tip.className = 'v2-tooltip v2-tip'
  tip.setAttribute('role', 'tooltip')
  owner = el
  document.body.appendChild(tip)
  render(value)
  place(el)
  window.addEventListener('scroll', hide, true)
}

export default {
  bind(el, { value, modifiers }) {
    el._tip = { value, clip: modifiers.clip }
    el.addEventListener('mouseenter', () => show(el))
    el.addEventListener('mouseleave', hide)
    el.addEventListener('mousedown', hide)
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) show(el) })
    el.addEventListener('blur', hide)
  },
  componentUpdated(el, { value }) {
    el._tip.value = value
    if (owner !== el) return
    if (!value) return hide()
    render(value)
    place(el)
  },
  unbind(el) { if (owner === el) hide() }
}
