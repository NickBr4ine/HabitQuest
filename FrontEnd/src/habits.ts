export type Habit = {
  id: number
  name: string
  archived: boolean
  days: string[]
}

export const storageKey = 'habitquest.v1'
export const earliest = '2000-01-01'
export const maxHabits = 50
export const maxDays = 3650

export function localDay(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-')
}

export function shift(day: string, offset: number) {
  // Strings represent civil dates even where a time zone skipped a whole day.
  const date = new Date(day + 'T12:00:00Z')
  date.setUTCDate(date.getUTCDate() + offset)
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : ''
}

function validDay(day: unknown): day is string {
  return typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day) &&
    day >= earliest && shift(day, 0) === day
}

function checkName(name: string) {
  if (typeof name !== 'string' || !name || name.length > 60 || name !== name.trim() || /\p{Cc}/u.test(name)) {
    throw new Error('Escolha um nome de 1 a 60 caracteres, sem controles de texto.')
  }
}

function uniqueName(habits: Habit[], name: string, id?: number) {
  checkName(name)
  const key = (text: string) => text.normalize().toLocaleLowerCase('pt-BR')
  if (habits.some(h => h.id !== id && key(h.name) === key(name))) {
    throw new Error('Nome em uso. Confira também os hábitos arquivados.')
  }
}

export function createHabit(habits: Habit[], label: string): Habit[] {
  if (habits.length >= maxHabits) throw new Error('Limite de 50 hábitos, incluindo os arquivados.')
  const name = label.trim()
  uniqueName(habits, name)
  const ids = new Set(habits.map(h => h.id))
  let id = 1
  while (ids.has(id)) id++
  return [...habits, { id, name, archived: false, days: [] }]
}

export function renameHabit(habits: Habit[], id: number, label: string) {
  const name = label.trim()
  uniqueName(habits, name, id)
  return habits.map(h => h.id === id ? { ...h, name } : h)
}

export function archiveHabit(habits: Habit[], id: number) {
  return habits.map(h => h.id === id ? { ...h, archived: !h.archived } : h)
}

export function toggleDay(habit: Habit, day: string, today: string): Habit {
  if (habit.archived || !validDay(day) || !validDay(today) || day > today) {
    throw new Error('Confira a data e se o hábito está ativo.')
  }
  if (habit.days.includes(day)) return { ...habit, days: habit.days.filter(d => d !== day) }
  if (habit.days.length >= maxDays) throw new Error('Limite de 3.650 marcações por hábito.')
  return { ...habit, days: [...habit.days, day].sort() }
}

export function streak(habit: Habit, day: string, today: string) {
  const done = new Set(habit.days)
  let cursor = day === today && !done.has(day) ? shift(day, -1) : day
  let count = 0
  while (done.has(cursor)) {
    count++
    cursor = shift(cursor, -1)
  }
  return count
}

export function encode(habits: Habit[]) {
  return JSON.stringify({ version: 1, habits })
}

export function decode(text: string): Habit[] {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Arquivo inválido. Escolha um backup JSON do HabitQuest.')
  }
  if (data?.version !== 1 || Object.keys(data).length !== 2 || !Array.isArray(data.habits) ||
      data.habits.length > maxHabits) {
    throw new Error('Backup incompatível. Use um arquivo da versão 1 com até 50 hábitos.')
  }
  const habits: Habit[] = []
  for (const h of data.habits) {
    if (!h || Object.keys(h).length !== 4 || !Number.isInteger(h.id) || h.id < 1 || h.id > maxHabits ||
        habits.some(item => item.id === h.id) || typeof h.archived !== 'boolean' ||
        !Array.isArray(h.days) || h.days.length > maxDays ||
        !h.days.every(validDay) || new Set(h.days).size !== h.days.length) {
      throw new Error('Backup inválido. Verifique os hábitos e as datas de cada registro.')
    }
    uniqueName(habits, h.name)
    habits.push({ id: h.id, name: h.name, archived: h.archived, days: h.days.sort() })
  }
  return habits
}
