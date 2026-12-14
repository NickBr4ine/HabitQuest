import { useEffect, useRef, useState, type FormEvent } from 'react'
import { archiveHabit, createHabit, decode, earliest, encode, localDay, renameHabit, shift, streak, toggleDay, type Habit } from './habits'
import { read, commit } from './storage'
import Illustration from './Illustration'

const iconPaths = {
  plus: 'M12 5v14M5 12h14',
  back: 'm15 6-6 6 6 6',
  next: 'm9 6 6 6-6 6',
  check: 'm5 12 5 5 9-10',
  edit: 'm4 15 12-12 5 5L9 20l-6 1ZM13 6l5 5',
  close: 'M5 5l14 14M19 5 5 19',
  backup: 'M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5',
  route: 'M5 19h10a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h10m-3 3 3-3-3-2',
}

function Icon({ name }: { name: keyof typeof iconPaths }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={iconPaths[name]} />
  </svg>
}

const formatDay = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Date(day + 'T12:00:00Z').toLocaleDateString('pt-BR', { ...options, timeZone: 'UTC' })

function Week({ day, today, select, active }: {
  day: string, today: string, select: (date: string) => void, active: Habit[]
}) {
  const start = shift(day, -((new Date(day + 'T12:00:00Z').getUTCDay() + 6) % 7))
  const days = Array.from({ length: 7 }, (_, i) => shift(start, i))
  function move(offset: number) {
    const next = shift(day, offset)
    select(next < earliest ? earliest : next > today ? today : next)
  }
  return <nav className="week" aria-label="Histórico semanal">
    <button aria-label="Semana anterior" disabled={start <= earliest} onClick={() => move(-7)}><Icon name="back" /></button>
    {days.map(date => {
      const count = active.filter(h => h.days.includes(date)).length
      const description = formatDay(date, { dateStyle: 'full' }) + ', ' + count + ' de ' + active.length
      return <button key={date} disabled={date < earliest || date > today} aria-label={description}
        aria-pressed={date === day} aria-current={date === today ? 'date' : undefined}
        onClick={() => select(date)}>
        <span>{formatDay(date, { weekday: 'short' }).replace('.', '')}</span>
        <b>{date.slice(-2)}</b>
        <i><span style={{ width: (active.length ? count / active.length * 100 : 0) + '%' }} /></i>
      </button>
    })}
    <button aria-label="Próxima semana" disabled={days[6] >= today} onClick={() => move(7)}><Icon name="next" /></button>
  </nav>
}

function download(habits: Habit[]) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([encode(habits)], { type: 'application/json' }))
  link.download = 'habitquest-' + localDay() + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

export default function App() {
  const [book, setBook] = useState(read)
  const [today, setToday] = useState(() => localDay())
  const [selected, setSelected] = useState<string | null>(null)
  const [archived, setArchived] = useState(false)
  const [editing, setEditing] = useState<Habit | null>(null)
  const [error, setError] = useState('')
  const [dayError, setDayError] = useState('')
  const [busy, setBusy] = useState(false)
  const editor = useRef<HTMLDialogElement>(null)
  const backup = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const day = selected && selected < today ? selected : today
  const { habits, warning } = book
  const active = habits.filter(h => !h.archived)
  const visible = habits.filter(h => h.archived === archived)
  const total = active.filter(h => h.days.includes(day)).length

  useEffect(() => {
    const refresh = () => setToday(localDay())
    const interval = setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  async function save(next: Habit[]) {
    setBusy(true)
    setBook(await commit(book, next))
    setDayError('')
    setBusy(false)
    setError('')
  }

  function edit(habit: Habit | null) {
    setError('')
    setEditing(habit)
    input.current!.value = habit?.name ?? ''
    editor.current?.showModal()
    input.current?.select()
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    const name = input.current!.value
    try {
      await save(editing ? renameHabit(habits, editing.id, name) : createHabit(habits, name))
      if (!editing) setArchived(false)
      editor.current?.close()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function toggle(habit: Habit) {
    if (busy) return
    try {
      const now = localDay()
      const next = toggleDay(habit, day, now)
      setToday(now)
      await save(habits.map(h => h.id === habit.id ? next : h))
    } catch (err) {
      setDayError((err as Error).message)
    }
  }

  async function restore() {
    const source = file.current?.files?.[0]
    if (!source || source.size > 3 * 1024 * 1024) {
      setError('Escolha um backup JSON de até 3 MiB.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const next = decode(await source.text())
      if (!backup.current?.open || file.current?.files?.[0] !== source) return
      if (!confirm(`Substituir os ${habits.length} hábitos atuais pelos ${next.length} do backup?`)) return
      await save(next)
      setArchived(false)
      setSelected(null)
      backup.current.close()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const showDay = (date: string) => setSelected(date === today ? null : date)
  const dateLabel = formatDay(day, { day: 'numeric', month: 'long', year: 'numeric' })

  return <>
    <header>
      <div className="wrap line">
        <strong className="brand">
          <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="13" fill="#123e36" />
            <circle cx="28" cy="11" r="4" fill="#ffcc52" />
            <path d="m6 29 9-17 10 17m-4-7 4-4 9 11" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>HabitQuest
        </strong>
        <button className="outline" onClick={() => {
          setError('')
          file.current!.value = ''
          backup.current?.showModal()
        }}><Icon name="backup" /> Backup</button>
      </div>
    </header>
    <main className="wrap">
      {warning && <p className="warning" role="alert">{warning} Alterações ficam apenas nesta aba. Exporte uma cópia antes de sair.</p>}
      <div className="line heading">
        <div>
          <div className="date">
            <time dateTime={day}>{dateLabel}</time>
            {day !== today && <button onClick={() => showDay(today)}>Ir para hoje</button>}
          </div>
          <h1>{day === today ? 'Hábitos de hoje' : 'Histórico de hábitos'}</h1>
        </div>
        <button className="primary" onClick={() => edit(null)}><Icon name="plus" /> Novo hábito</button>
      </div>
      <Week day={day} today={today} active={active} select={showDay} />
      <div className="line filters">
        <div role="group" aria-label="Filtrar hábitos">
          <button aria-pressed={!archived} onClick={() => setArchived(false)}>Ativos {active.length}</button>
          <button aria-pressed={archived} onClick={() => setArchived(true)}>Arquivados {habits.length - active.length}</button>
        </div>
        {!archived && !!active.length && <p role="status">{total} de {active.length} {total === 1 ? 'concluído' : 'concluídos'}</p>}
      </div>
      {dayError && <p className="warning" role="alert">{dayError}</p>}
      {!visible.length ? <section className="empty">
        <Illustration />
        <div>
          <h2>{archived ? 'Nenhum hábito arquivado' : habits.length ? 'Nenhum hábito ativo' : 'Qual é o seu primeiro passo?'}</h2>
          <p>{archived ? 'Use Editar para arquivar um hábito e guardar o histórico.' :
            habits.length ? 'Restaure um hábito arquivado ou crie um novo.' :
            'Comece com algo pequeno, como ler dez minutos. Marque cada dia que conseguir.'}</p>
          {!archived && <button className="primary" onClick={() => edit(null)}>Criar hábito</button>}
        </div>
      </section> : <ul>
        {visible.map(habit => {
          const done = habit.days.includes(day)
          const count = streak(habit, day, today)
          return <li key={habit.id}>
            <button className="habit" aria-pressed={done} disabled={archived} onClick={() => toggle(habit)}>
              <span className="mark">{done && <Icon name="check" />}</span>
              <span>{habit.name}</span>
            </button>
            <span className="streak"><Icon name="route" />{count} {count === 1 ? 'dia' : 'dias'} em sequência</span>
            <button className="edit" aria-label={'Editar ' + habit.name} onClick={() => edit(habit)}><Icon name="edit" /> Editar</button>
          </li>
        })}
      </ul>}
      <footer>Seus registros ficam neste navegador. Faça backups para guardá-los.</footer>
    </main>
    <dialog ref={editor} aria-labelledby="editTitle" onClose={() => setError('')}>
      <form onSubmit={submit}>
        <div className="line">
          <h2 id="editTitle">{editing ? 'Editar hábito' : 'Novo hábito'}</h2>
          <button type="button" aria-label="Fechar" onClick={() => editor.current?.close()}><Icon name="close" /></button>
        </div>
        <label>Nome do hábito<input ref={input} required maxLength={60} placeholder="Ex. Ler dez minutos" /></label>
        {error && <p role="alert">{error}</p>}
        <div className="line">
          {editing && <button disabled={busy} type="button" onClick={async () => {
            await save(archiveHabit(habits, editing.id))
            setArchived(!editing.archived)
            editor.current?.close()
          }}>{editing.archived ? 'Restaurar' : 'Arquivar'}</button>}
          <button disabled={busy} className="primary">Salvar hábito</button>
        </div>
      </form>
    </dialog>
    <dialog ref={backup} aria-labelledby="backupTitle" onClose={() => setError('')}>
      <div className="line">
        <h2 id="backupTitle">Backup do diário</h2>
        <button aria-label="Fechar" onClick={() => backup.current?.close()}><Icon name="close" /></button>
      </div>
      <p>Exporte hábitos e marcações antes de limpar os dados do navegador. Guarde o arquivo em local seguro.</p>
      <button className="primary" onClick={() => download(habits)}>Exportar JSON</button>
      <hr />
      <label>Restaurar backup JSON<input ref={file} type="file" accept=".json,application/json" /></label>
      <p>A importação substitui todos os registros atuais.</p>
      {error && <p role="alert">{error}</p>}
      <button className="outline" disabled={busy} onClick={restore}>Importar backup</button>
    </dialog>
  </>
}
