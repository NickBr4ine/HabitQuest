import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHabit, archiveHabit, renameHabit, localDay, shift, streak, toggleDay, encode, decode, storageKey } from '../src/habits.ts'
import { read, write } from '../src/storage.ts'

const today = '2028-03-01'
const start = createHabit([], 'Ler')

test('uses local calendar dates across leap days and midnight', () => {
  assert.equal(localDay(new Date(2028, 1, 29, 23, 59)), '2028-02-29')
  assert.equal(localDay(new Date(2028, 2, 1, 0, 1)), today)
  assert.equal(shift(today, -1), '2028-02-29')
  assert.equal(shift('2027-03-01', -1), '2027-02-28')
  assert.equal(shift('2027-12-31', 1), '2028-01-01')
})

test('validates trimmed names, accents, duplicates and capacity', () => {
  assert.equal(createHabit([], '  Ler  ')[0].name, 'Ler')
  const habits = createHabit(start, 'Violão')
  for (const label of ['viola\u0303o', 'LER ', '   ', 'a'.repeat(61)]) {
    assert.throws(() => createHabit(habits, label))
  }
  assert.throws(() => renameHabit(habits, 1, 'Violão'))
  assert.throws(() => createHabit(Array(50).fill(start[0]), 'Novo'))
})

test('marks and undoes a day without changing the original', () => {
  const marked = toggleDay(start[0], today, today)
  assert.deepEqual(marked.days, [today])
  assert.deepEqual(start[0].days, [])
  assert.deepEqual(toggleDay(marked, today, today), start[0])
})

test('rejects invalid and future days', () => {
  for (const date of ['2028-03-02', '2028-02-30', '2001-02-29', '1999-12-31', '2028-3-1']) {
    assert.throws(() => toggleDay(start[0], date, today))
  }
})

test('tracks consecutive days, keeps yesterday until today ends and stops at gaps', () => {
  const habit = { ...start[0], days: ['2028-02-26', '2028-02-28', '2028-02-29'] }
  assert.equal(streak(habit, today, today), 2)
  assert.equal(streak(toggleDay(habit, today, today), today, today), 3)
  assert.equal(streak(habit, today, '2028-03-02'), 0)
  assert.equal(streak(habit, '2028-02-27', today), 0)
})

test('renaming, archiving and restoring preserve history', () => {
  const renamed = renameHabit([toggleDay(start[0], today, today)], 1, 'Ler mais')
  const archived = archiveHabit(renamed, 1)
  assert.throws(() => toggleDay(archived[0], today, today))
  assert.deepEqual(archiveHabit(archived, 1), renamed)
  assert.deepEqual(renamed[0].days, [today])
})

test('accepts valid backups and rejects invalid fields, dates and duplicates', () => {
  const example = { id: 1, name: 'Ler', archived: false, days: [today] }
  assert.deepEqual(decode(encode([example])), [example])
  assert.throws(() => decode('{bad'))
  assert.throws(() => decode('{"version":2,"habits":[]}'))
  assert.throws(() => decode(encode([example, example])))
  for (const patch of [{id: 0}, {name: ''}, {archived: 1}, {days: [today, today]},
    {days: ['2027-02-29']}, {days: null}, {unknown: true}]) {
    assert.throws(() => decode(encode([{ ...example, ...patch }])))
  }
})

test('persists a valid write and avoids silently overwriting a newer tab', t => {
  const db = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: key => db.get(key) ?? null, setItem: (key, value) => db.set(key, value) },
  })
  t.after(() => delete globalThis.localStorage)
  const snapshot = write(read(), start)
  assert.deepEqual(read().habits, start)
  db.set(storageKey, encode([]))
  assert.match(write(snapshot, start).warning, /Outra aba/)
  assert.equal(db.get(storageKey), encode([]))
})

test('keeps edits in memory and warns if access fails or stored data is corrupted', t => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => null, setItem: () => { throw new Error('quota') } },
  })
  t.after(() => delete globalThis.localStorage)
  const snapshot = write(read(), start)
  assert.ok(snapshot.warning)
  assert.deepEqual(snapshot.habits, start)
  localStorage.getItem = () => 'invalid'
  assert.ok(read().warning)
  localStorage.getItem = () => { throw new Error('blocked') }
  assert.ok(read().warning)
})

test('declines to overwrite another tab when the exclusive lock cannot be acquired', async t => {
  const { commit } = await import('../src/storage.ts')
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  Object.defineProperty(globalThis, 'navigator', { configurable: true,
    value: { locks: { request: async (_key, _options, callback) => callback(null) } } })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'navigator', original)
    else delete globalThis.navigator
  })
  const next = await commit({ raw: null, habits: [], warning: '' }, start)
  assert.match(next.warning, /Outra aba/)
  assert.deepEqual(next.habits, start)
})

test('reuses a free id after restoring a sparse backup', () => {
  const restored = decode(encode([{ ...start[0], id: 50 }]))
  const next = createHabit(restored, 'Desenhar')
  assert.equal(next[1].id, 1)
  assert.deepEqual(decode(encode(next)), next)
})

test('handles the civil day skipped in Pacific/Apia without repeating a date', () => {
  const previous = process.env.TZ
  try {
    process.env.TZ = 'Pacific/Apia'
    assert.equal(shift('2011-12-31', -1), '2011-12-30')
    assert.equal(shift('2011-12-29', 1), '2011-12-30')
    const dates = ['2011-12-29', '2011-12-30', '2011-12-31']
    const [restored] = decode(encode([{ ...start[0], days: dates }]))
    assert.equal(streak(restored, '2011-12-31', '2011-12-31'), 3)
    assert.equal(localDay(new Date('2011-12-30T12:00:00Z')), '2011-12-31')
  } finally {
    if (previous === undefined) delete process.env.TZ
    else process.env.TZ = previous
  }
})
