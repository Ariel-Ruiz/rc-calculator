// Example log shown until the user starts their own. Dates are relative to today.
import { isoDay } from './dates'

// [days ago, expedition, survived, RLT, USD, ultimate, RST]
const DATA = {
  'Homie Hamtana': [
    [0, 'Snowlit Avenue', true, 7.5, 0, true, 1200], [2, 'Plague City', true, 8, 0, false, 900], [4, 'Snowlit Avenue', true, 7.5, 0, false, 1500],
    [6, 'Dark Valleys', false, 3.5, 0, false, 0], [8, 'Snowlit Avenue', true, 7.5, 0, true, 1100], [11, 'Plague City', true, 8, 0, false, 800]
  ],
  'Captain Jack Pot': [
    [1, 'Lost Shrine', true, 1.2, 0.35, true, 2100], [5, 'Tousland', true, 0.9, 0.2, false, 1700], [9, 'Lost Shrine', true, 1.4, 0.4, false, 2400], [13, 'Tousland', true, 1.1, 0.25, false, 1900]
  ],
  'Kitsumi': [
    [0, 'Tousland', true, 0.8, 0.15, false, 1300], [3, 'Lost Shrine', false, -1.5, 0, false, 0], [7, 'Tousland', true, 0.7, 0.3, true, 1600], [10, 'Dark Valleys', true, 0.6, 0.1, false, 700]
  ],
  'Davy Coins': [
    [1, 'Dark Valleys', true, 2.4, 0.2, true, 1000], [4, 'Plague City', true, 0.9, 0.1, false, 950], [6, 'Dark Valleys', false, 0, 0, false, 0], [12, 'Beach Walk', true, 1, 0.15, false, 1250]
  ],
  'Cuscuz': [
    [2, 'Dark Valleys', true, 0.5, 0.2, false, 850], [8, 'Lost Shrine', true, 0.8, 0.3, true, 1400]
  ],
  'Big Daddy': [
    [3, 'Deep Forest', true, 0.2, 0.05, false, 300], [5, 'Plague City', false, 0, 0, false, 0], [9, 'Deep Forest', true, 0.2, 0, false, 350]
  ]
}

export function demoRoster() {
  return Object.entries(DATA).map(([hamster, list], i) => ({
    id: 'demo-' + i,
    hamster,
    customName: '',
    expeditions: list.map(([ago, type, survived, rlt, crypto, ultimate, rst], j) => ({
      id: `demo-${i}-${j}`, type, survived, rlt, rst, crypto, ultimate, date: isoDay(ago)
    })).reverse()
  }))
}
