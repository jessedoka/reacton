import assert from 'node:assert/strict'
import test from 'node:test'
import { addResult, groupResults } from '../utils/history.js'
import { getStoredScores, setStoredScores } from '../utils/localStorage.js'

test('use local dates and sort results across midnight', () => {
  let daily = addResult({}, 100, new Date(2025, 0, 1, 0, 1))
  daily = addResult(daily, 200, new Date(2024, 11, 31, 23, 59))
  daily = addResult(daily, 300, new Date(2024, 11, 31, 23, 59))
  assert.deepEqual(groupResults(daily, 'day'), {
    labels: ['2024-12-31', '2025-01-01'], values: [250, 100],
  })
})

test('weeks start on Monday, cross year boundaries and weight each result equally', () => {
  const daily = {
    '2024-12-30': { total: 500, count: 2 },
    '2025-01-05': { total: 100, count: 1 },
    '2025-01-06': { total: 130, count: 1 },
  }
  assert.deepEqual(groupResults(daily, 'week'), {
    labels: ['2024-12-30', '2025-01-06'], values: [200, 130],
  })
  assert.deepEqual(groupResults(daily, 'month'), {
    labels: ['2024-12', '2025-01'], values: [250, 115],
  })
})

test('ignore impossible dates and recover from a corrupt result on the current day', () => {
  const stored = {
    '2025-02-02': { total: 300, count: 1 },
    '2025-02-03': { total: 'bad', count: 1 },
    '2025-02-29': { total: 500, count: 1 },
    '2025-13-01': { total: 900, count: 1 },
  }
  const daily = addResult(stored, 200, new Date(2025, 1, 3))
  assert.deepEqual(groupResults(daily, 'day'), {
    labels: ['2025-02-02', '2025-02-03'], values: [300, 200],
  })
})

test('legacy scores stay undated and resetting does not duplicate a result', t => {
  let raw = JSON.stringify({ prev: [199], tries: 1 })
  globalThis.window = { localStorage: {
    getItem: () => raw,
    setItem: (_, value) => { raw = value },
  } }
  t.after(() => { delete globalThis.window })
  const old = getStoredScores()
  assert.deepEqual(old, { prev: [199], tries: 1, daily: {} })
  const daily = addResult(old.daily, 210, new Date(2026, 0, 2))
  setStoredScores({ prev: [...old.prev, 210], tries: old.tries, daily })
  setStoredScores({ ...getStoredScores(), tries: 2 })
  assert.deepEqual(getStoredScores(), {
    prev: [199, 210], tries: 2, daily: { '2026-01-02': { total: 210, count: 1 } },
  })
})
