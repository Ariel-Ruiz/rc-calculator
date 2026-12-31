import hamsters from '../../assets/hamsters.json'
import expeditions from '../../assets/expeditions.json'
import hp from '../../assets/icons/health.webp'
import str from '../../assets/icons/strength.webp'
import luck from '../../assets/icons/luck.webp'
import boxes from './sprites.json'

export const STAT_KEYS = ['hp', 'str', 'luck']
export const statIcons = { hp, str, luck }

const sprites = import.meta.glob('../../assets/hamsters/*.{gif,png}', { eager: true })
const banners = import.meta.glob('../../assets/expeditions/*.png', { eager: true })

const byName = name => hamsters.find(x => x.name === name)

// Every image leaves a different gap under the feet. `sprites.json` (scripts/measure-hamsters.py)
// has where they are, so CSS can rest them on the ground: --feet is the gap, --x the figure's centre.
export function standing(name) {
  const { feet, x } = boxes[(byName(name)?.img || '').split('/').pop()] || { feet: 1, x: 0.5 }
  return { '--feet': Math.round((1 - feet) * 1000) / 1000, '--x': x }
}

export function spriteOf(name) {
  const h = byName(name)
  return (h && sprites['../../assets/' + h.img]?.default) || ''
}

export function bannerOf(name) {
  const e = expeditions.find(x => x.name === name)
  return (e && banners['../../assets/' + e.img]?.default) || ''
}
