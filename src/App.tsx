import { useEffect, useMemo, useState } from 'react'

type Stage = 'Backlog' | 'In Progress' | 'Review' | 'Done'
type Priority = 'High' | 'Medium' | 'Low'

interface Task {
  id: number
  title: string
  project: string
  stage: Stage
  priority: Priority
  assignee: string
  due: string
  note: string
}

const STAGES: Stage[] = ['Backlog', 'In Progress', 'Review', 'Done']
const PRIORITIES: Priority[] = ['High', 'Medium', 'Low']
const PEOPLE = ['Ibrahim', 'Ayesha', 'Rahim', 'Nusrat', 'Tanvir']
const STORAGE_KEY = 'taskProjectBoardV1'

function dateOffset(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

const SAMPLE_TASKS: Task[] = [
  { id: 1, title: 'Plan the landing page structure', project: 'Sample website', stage: 'Backlog', priority: 'Medium', assignee: 'Ibrahim', due: dateOffset(6), note: 'Sketch the hero, proof section and contact path before any code.' },
  { id: 2, title: 'Write product page copy', project: 'Sample shop', stage: 'Backlog', priority: 'Low', assignee: 'Ayesha', due: dateOffset(9), note: 'Keep each benefit short and backed by a clear detail.' },
  { id: 3, title: 'Build the checkout form', project: 'Sample shop', stage: 'In Progress', priority: 'High', assignee: 'Ibrahim', due: dateOffset(2), note: 'Add validation for name, phone, address and city.' },
  { id: 4, title: 'Design the board card layout', project: 'Sample board', stage: 'In Progress', priority: 'Medium', assignee: 'Nusrat', due: dateOffset(3), note: 'Priority, owner and due date must scan at a glance.' },
  { id: 5, title: 'Check mobile navigation', project: 'Sample website', stage: 'Review', priority: 'High', assignee: 'Rahim', due: dateOffset(1), note: 'Test small screens and confirm every tap target is easy to reach.' },
  { id: 6, title: 'Review empty state wording', project: 'Sample board', stage: 'Review', priority: 'Low', assignee: 'Tanvir', due: dateOffset(4), note: 'Tell the reader what to do next in plain words.' },
  { id: 7, title: 'Set up the project files', project: 'Sample website', stage: 'Done', priority: 'Medium', assignee: 'Ibrahim', due: dateOffset(-2), note: 'Vite, React and TypeScript are ready for local work.' },
  { id: 8, title: 'Add sample data labels', project: 'Sample shop', stage: 'Done', priority: 'High', assignee: 'Ayesha', due: dateOffset(-1), note: 'Every screen says clearly that the data is sample data.' },
  { id: 9, title: 'Prepare a short demo script', project: 'Portfolio', stage: 'Backlog', priority: 'Medium', assignee: 'Ibrahim', due: dateOffset(12), note: 'Show the problem, the flow and one thoughtful detail.' },
  { id: 10, title: 'Fix the overdue date colour', project: 'Sample board', stage: 'In Progress', priority: 'High', assignee: 'Rahim', due: dateOffset(-1), note: 'Overdue work should stand out without shouting.' },
  { id: 11, title: 'Proofread the project summary', project: 'Portfolio', stage: 'Review', priority: 'Medium', assignee: 'Nusrat', due: dateOffset(5), note: 'Check names, links and claims before sharing.' },
  { id: 12, title: 'Publish the first build notes', project: 'Portfolio', stage: 'Done', priority: 'Low', assignee: 'Tanvir', due: dateOffset(-4), note: 'Record what was built and what comes next.' },
]

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return SAMPLE_TASKS
    const parsed = JSON.parse(raw) as Task[]
    return Array.isArray(parsed) ? parsed : SAMPLE_TASKS
  } catch {
    return SAMPLE_TASKS
  }
}

function formatDate(value: string): string {
  if (!value) return 'No date set'
  const date = new Date(value + 'T00:00:00')
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function initials(name: string): string {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

const emptyForm = {
  title: '',
  project: 'Sample project',
  stage: 'Backlog' as Stage,
  priority: 'Medium' as Priority,
  assignee: 'Ibrahim',
  due: dateOffset(7),
  note: '',
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks)
  const [query, setQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<'All' | Priority>('All')
  const [assigneeFilter, setAssigneeFilter] = useState('All people')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [dragId, setDragId] = useState<number | null>(null)
  const [dropStage, setDropStage] = useState<Stage | null>(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2600)
    return () => window.clearTimeout(timer)
  }, [notice])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return tasks.filter((task) => {
      const matchesQuery =
        !term ||
        task.title.toLowerCase().includes(term) ||
        task.project.toLowerCase().includes(term) ||
        task.assignee.toLowerCase().includes(term) ||
        task.note.toLowerCase().includes(term)
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter
      const matchesAssignee = assigneeFilter === 'All people' || task.assignee === assigneeFilter
      return matchesQuery && matchesPriority && matchesAssignee
    })
  }, [tasks, query, priorityFilter, assigneeFilter])

  const today = dateOffset(0)
  const doneCount = tasks.filter((task) => task.stage === 'Done').length
  const highCount = tasks.filter((task) => task.priority === 'High' && task.stage !== 'Done').length
  const overdueCount = tasks.filter((task) => task.due && task.due < today && task.stage !== 'Done').length
  const completion = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100)

  function openAdd(stage: Stage = 'Backlog') {
    setEditingId(null)
    setForm({ ...emptyForm, stage, due: dateOffset(7) })
    setFormError('')
    setFormOpen(true)
  }

  function openEdit(task: Task) {
    setEditingId(task.id)
    setForm({
      title: task.title,
      project: task.project,
      stage: task.stage,
      priority: task.priority,
      assignee: task.assignee,
      due: task.due,
      note: task.note,
    })
    setFormError('')
    setFormOpen(true)
  }

  function saveTask(event: React.FormEvent) {
    event.preventDefault()
    if (form.title.trim().length < 3) {
      setFormError('Please give the task a clear title with at least three characters.')
      return
    }
    if (form.project.trim().length < 2) {
      setFormError('Please add a project name so the board stays easy to scan.')
      return
    }
    if (editingId === null) {
      const nextId = tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1
      setTasks((current) => [
        { id: nextId, ...form, title: form.title.trim(), project: form.project.trim(), note: form.note.trim() },
        ...current,
      ])
      setNotice('Task added to ' + form.stage + '.')
    } else {
      setTasks((current) =>
        current.map((task) =>
          task.id === editingId
            ? { ...task, ...form, title: form.title.trim(), project: form.project.trim(), note: form.note.trim() }
            : task,
        ),
      )
      setNotice('Task updated.')
    }
    setFormOpen(false)
  }

  function deleteTask(task: Task) {
    setTasks((current) => current.filter((item) => item.id !== task.id))
    setNotice('Task deleted: ' + task.title)
  }

  function moveTask(taskId: number, stage: Stage) {
    setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, stage } : task)))
    const task = tasks.find((item) => item.id === taskId)
    if (task && task.stage !== stage) setNotice(task.title + ' moved to ' + stage + '.')
  }

  function handleDrop(event: React.DragEvent, stage: Stage) {
    event.preventDefault()
    const raw = event.dataTransfer.getData('text/plain')
    const taskId = Number(raw) || dragId
    if (taskId) moveTask(taskId, stage)
    setDragId(null)
    setDropStage(null)
  }

  function resetSample() {
    setTasks(SAMPLE_TASKS)
    setQuery('')
    setPriorityFilter('All')
    setAssigneeFilter('All people')
    setNotice('Sample board restored.')
  }

  function clearFilters() {
    setQuery('')
    setPriorityFilter('All')
    setAssigneeFilter('All people')
  }

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <span className="brandMark">T</span>
          <span>
            <strong>Task Project Board</strong>
            <small>Portfolio project by Ibrahim Khalil Ullah</small>
          </span>
        </div>
        <div className="topActions">
          <button className="ghostButton" onClick={resetSample}>Restore sample board</button>
          <button className="primaryButton" onClick={() => openAdd()}>Add task</button>
        </div>
      </header>

      {notice && <div className="notice" role="status">{notice}</div>}

      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">Sample team board</p>
            <h1>See the work. Move the work. Finish the work.</h1>
            <p className="heroText">
              Drag a card between stages, or use the move buttons on touch screens. Add tasks, set a priority,
              choose an owner and keep a due date in view. Every name and task here is sample data.
            </p>
          </div>
          <div className="progressCard" aria-label="Completion summary">
            <span>Board completion</span>
            <strong>{completion}%</strong>
            <div className="progressTrack"><div style={{ width: completion + '%' }} /></div>
            <p>{doneCount} of {tasks.length} tasks are done.</p>
          </div>
        </section>

        <section className="stats" aria-label="Board summary counts">
          <article><strong>{tasks.length}</strong><span>Total tasks</span></article>
          <article><strong>{tasks.filter((task) => task.stage === 'In Progress').length}</strong><span>In progress</span></article>
          <article><strong>{highCount}</strong><span>Open high priority</span></article>
          <article className={overdueCount > 0 ? 'alertStat' : ''}><strong>{overdueCount}</strong><span>Overdue and open</span></article>
          <article><strong>{doneCount}</strong><span>Done</span></article>
        </section>

        <section className="toolbar" aria-label="Task filters">
          <label className="searchBox">
            <span>Search tasks</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, project, person or note" />
          </label>
          <label>
            <span>Priority</span>
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as 'All' | Priority)}>
              <option value="All">All priorities</option>
              {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
            </select>
          </label>
          <label>
            <span>Assignee</span>
            <select value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)}>
              <option>All people</option>
              {PEOPLE.map((person) => <option key={person}>{person}</option>)}
            </select>
          </label>
          <button className="ghostButton alignEnd" onClick={clearFilters}>Clear filters</button>
        </section>

        <p className="resultLine">
          Showing {visible.length} of {tasks.length} tasks. Changes are saved in this browser.
        </p>

        {visible.length === 0 ? (
          <section className="emptyState">
            <div className="emptyMark">0</div>
            <h2>No tasks match those filters</h2>
            <p>Clear the search and filters, or add a new task to get the board moving again.</p>
            <div className="buttonRow center">
              <button className="primaryButton" onClick={clearFilters}>Clear filters</button>
              <button className="ghostButton" onClick={() => openAdd()}>Add task</button>
            </div>
          </section>
        ) : (
          <section className="board" aria-label="Task board">
            {STAGES.map((stage) => {
              const columnTasks = visible.filter((task) => task.stage === stage)
              const totalInStage = tasks.filter((task) => task.stage === stage).length
              return (
                <div
                  key={stage}
                  className={dropStage === stage ? 'column dropReady' : 'column'}
                  onDragOver={(event) => {
                    event.preventDefault()
                    setDropStage(stage)
                  }}
                  onDragLeave={() => setDropStage(null)}
                  onDrop={(event) => handleDrop(event, stage)}
                >
                  <div className="columnHead">
                    <div>
                      <h2>{stage}</h2>
                      <p>{columnTasks.length} shown, {totalInStage} total</p>
                    </div>
                    <button className="addSmall" onClick={() => openAdd(stage)} aria-label={'Add task to ' + stage}>Add</button>
                  </div>

                  <div className="cardStack">
                    {columnTasks.length === 0 ? (
                      <div className="emptyColumn">
                        <strong>Nothing here yet</strong>
                        <p>Drag a card into this stage, or add a task with the button above.</p>
                      </div>
                    ) : (
                      columnTasks.map((task) => {
                        const overdue = task.due && task.due < today && task.stage !== 'Done'
                        const stageIndex = STAGES.indexOf(task.stage)
                        return (
                          <article
                            key={task.id}
                            className={dragId === task.id ? 'taskCard dragging' : 'taskCard'}
                            draggable
                            onDragStart={(event) => {
                              setDragId(task.id)
                              event.dataTransfer.setData('text/plain', String(task.id))
                              event.dataTransfer.effectAllowed = 'move'
                            }}
                            onDragEnd={() => {
                              setDragId(null)
                              setDropStage(null)
                            }}
                          >
                            <div className="cardTop">
                              <span className={'priority ' + task.priority.toLowerCase()}>{task.priority} priority</span>
                              <span className="projectName">{task.project}</span>
                            </div>
                            <h3>{task.title}</h3>
                            {task.note && <p>{task.note}</p>}
                            <div className="cardMeta">
                              <span className="assignee">
                                <span className="avatar">{initials(task.assignee)}</span>
                                {task.assignee}
                              </span>
                              <span className={overdue ? 'due overdue' : 'due'}>
                                {overdue ? 'Overdue, ' : 'Due '}
                                {formatDate(task.due)}
                              </span>
                            </div>
                            <div className="cardActions">
                              <button
                                disabled={stageIndex === 0}
                                onClick={() => moveTask(task.id, STAGES[stageIndex - 1])}
                              >
                                Move back
                              </button>
                              <button
                                disabled={stageIndex === STAGES.length - 1}
                                onClick={() => moveTask(task.id, STAGES[stageIndex + 1])}
                              >
                                Move next
                              </button>
                              <button onClick={() => openEdit(task)}>Edit</button>
                              <button className="danger" onClick={() => deleteTask(task)}>Delete</button>
                            </div>
                            <p className="dragHint">Drag this card to another column.</p>
                          </article>
                        )
                      })
                    )}
                  </div>
                </div>
              )
            })}
          </section>
        )}

        <section className="guide">
          <article>
            <h3>Built for real flow</h3>
            <p>Stages, owners, priorities and due dates mirror the way small teams plan a week of work.</p>
          </article>
          <article>
            <h3>Works without a mouse</h3>
            <p>Move buttons sit beside drag and drop, so touch and keyboard users keep full control.</p>
          </article>
          <article>
            <h3>Saved on this device</h3>
            <p>The board uses browser storage, so edits survive a refresh with no account and no server.</p>
          </article>
        </section>
      </main>

      {formOpen && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label={editingId === null ? 'Add task' : 'Edit task'}>
          <div className="formPanel">
            <div className="formHead">
              <div>
                <p className="eyebrow">{editingId === null ? 'New task' : 'Edit task'}</p>
                <h2>{editingId === null ? 'Add a task' : 'Update this task'}</h2>
              </div>
              <button className="ghostButton" onClick={() => setFormOpen(false)}>Close</button>
            </div>
            <form onSubmit={saveTask} noValidate>
              <label>
                <span>Task title</span>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="What needs to happen" />
              </label>
              <label>
                <span>Project</span>
                <input value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} placeholder="Sample project" />
              </label>
              <div className="formGrid">
                <label>
                  <span>Stage</span>
                  <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as Stage })}>
                    {STAGES.map((stage) => <option key={stage}>{stage}</option>)}
                  </select>
                </label>
                <label>
                  <span>Priority</span>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
                    {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
                  </select>
                </label>
                <label>
                  <span>Assignee</span>
                  <select value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}>
                    {PEOPLE.map((person) => <option key={person}>{person}</option>)}
                  </select>
                </label>
                <label>
                  <span>Due date</span>
                  <input type="date" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} />
                </label>
              </div>
              <label>
                <span>Note</span>
                <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={4} placeholder="Add context, links or the next small step" />
              </label>
              {formError && <p className="error">{formError}</p>}
              <div className="buttonRow">
                <button className="primaryButton" type="submit">{editingId === null ? 'Add task' : 'Save changes'}</button>
                <button className="ghostButton" type="button" onClick={() => setFormOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="footer">
        <strong>Task Project Board</strong>
        <span>Built by Ibrahim Khalil Ullah as a portfolio project. All people, projects and tasks are sample data.</span>
      </footer>
    </div>
  )
}
