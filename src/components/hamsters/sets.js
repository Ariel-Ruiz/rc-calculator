// Hamster Sets (RollerCoin blog). `two` and `three` are the total bonus with 2 and 3 members.
export const SETS = [
  { name: 'Lucky', members: ['Cowham', 'Guile', 'Lucky Red'], type: 'expedition_time', two: -10, three: -25 },
  { name: 'Walker', members: ['Birthday Bob', 'Banjo Walker', 'Sir Catch-a-Lot'], type: 'experience', two: 10, three: 25 },
  { name: 'Hamsterita', members: ['Valkirita', 'Mamita', 'Kitsumi'], type: 'experience', two: 10, three: 25 },
  // The first level needs these two specifically, not any pair
  { name: 'Ascension', members: ['Goodncle', 'Badncle', "Uncle'Azoth"], type: 'survive', two: 5, three: 15, pair: true },
  { name: 'Pirates', members: ['Eliza Bit', 'Captain Jack Pot', 'Davy Coins'], type: 'rest_relay', two: 5, three: 15 },
  { name: 'Night Shift', members: ['SOLaire', 'Lady Minerra', "Jack O'Mine"], type: 'extra_rewards', two: 10, three: 25 },
  { name: 'Community', members: ['Cuscuz', 'Chillz', 'BB Smoke'], type: 'rest', two: -10, three: -25 }
]

export const setOf = name => SETS.find(s => s.members.includes(name)) || null
