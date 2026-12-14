import { decode, encode, storageKey, type Habit } from './habits.ts'

type Snapshot = { raw: string | null; habits: Habit[]; warning: string }

export function read(): Snapshot {
  try {
    const raw = localStorage.getItem(storageKey)
    return { raw, habits: raw === null ? [] : decode(raw), warning: '' }
  } catch {
    return { raw: null, habits: [], warning: 'Não foi possível ler o diário. Dados anteriores foram preservados.' }
  }
}

export function write(previous: Snapshot, habits: Habit[]): Snapshot {
  if (previous.warning) return { ...previous, habits }
  try {
    if (previous.raw !== localStorage.getItem(storageKey)) {
      return { ...previous, habits, warning: 'Outra aba alterou o diário. A outra versão foi preservada.' }
    }
    const raw = encode(habits)
    localStorage.setItem(storageKey, raw)
    return { raw, habits, warning: '' }
  } catch {
    return { ...previous, habits, warning: 'O navegador bloqueou a gravação local.' }
  }
}

// Serialize the version check and write across tabs on this origin.
export async function commit(previous: Snapshot, habits: Habit[]): Promise<Snapshot> {
  if (previous.warning) return { ...previous, habits }
  try {
    return await navigator.locks.request(storageKey, { ifAvailable: true }, lock =>
      lock ? write(previous, habits) :
        { ...previous, habits, warning: 'Outra aba está gravando. Sua versão não foi sobrescrita.' })
  } catch {
    return { ...previous, habits, warning: 'O navegador não permite coordenar a gravação entre abas.' }
  }
}
