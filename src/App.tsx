import { useEffect, useMemo, useState } from "react";
import {
  AVATAR_COLOURS,
  LABELS,
  LABEL_COLOURS,
  PEOPLE,
  PRIORITIES,
  SAMPLE_TASKS,
  STAGES,
  dateOffset,
  type Priority,
  type Stage,
  type Task,
} from "./data";
import {
  boardStats,
  filterTasks,
  isDueToday,
  isOverdue,
  moveTaskToStage,
  nextTaskId,
  normaliseProgress,
  tasksForStage as columnTasks,
  workloadByPerson,
  type SortMode,
} from "./lib/board";

const STORAGE_KEY = "taskProjectBoardV2";

const STAGE_NOTES: Record<Stage, string> = {
  Backlog: "Planned work waiting for a start",
  "In Progress": "Work moving right now",
  Review: "Work waiting for a careful check",
  Done: "Finished work, ready to show",
};

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_TASKS;
    const parsed = JSON.parse(raw) as Task[];
    if (!Array.isArray(parsed)) return SAMPLE_TASKS;
    return parsed.map((task) => ({
      ...task,
      labels: Array.isArray(task.labels) ? task.labels : [],
      progress: typeof task.progress === "number" ? task.progress : task.stage === "Done" ? 100 : 0,
    }));
  } catch {
    return SAMPLE_TASKS;
  }
}

function formatDate(value: string): string {
  if (!value) return "No date set";
  const date = new Date(value + "T00:00:00");
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Avatar({ name, size = "normal" }: { name: string; size?: "normal" | "small" }) {
  return (
    <span
      className={size === "small" ? "avatar small" : "avatar"}
      style={{ background: AVATAR_COLOURS[name] ?? "#475569" }}
      title={name}
      aria-label={name}
    >
      {initials(name)}
    </span>
  );
}

const journeySteps = [
  {
    title: "See the whole board",
    text: "Check completion, overdue work and workload by person, then search or filter by project, person, priority or label.",
  },
  {
    title: "Add a task",
    text: "Give it a title, project, stage, priority, owner, due date, progress and labels. The title and project are checked before saving.",
  },
  {
    title: "Move work forward",
    text: "Drag a card between Backlog, In Progress, Review and Done, or use the move buttons on touch and keyboard.",
  },
  {
    title: "Edit as plans change",
    text: "Open any card to update its details, or delete it with a confirmation step so nothing vanishes by accident.",
  },
  {
    title: "Pick up where you left off",
    text: "Changes save in this browser through a refresh, and Restore sample board brings back the original sample tasks.",
  },
];

function JourneySection() {
  return (
    <section className="journey" aria-labelledby="journeyTitle">
      <p className="eyebrow">Customer journey</p>
      <h2 id="journeyTitle">How it works</h2>
      <p className="journeyWho">
        For a small team or freelancer who wants planned, moving, review and done work visible in one place, starting
        from sample tasks.
      </p>
      <ol className="journeySteps">
        {journeySteps.map((step, index) => (
          <li key={step.title}>
            <span className="journeyNumber" aria-hidden="true">
              {index + 1}
            </span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const emptyForm = {
  title: "",
  project: "Sample project",
  stage: "Backlog" as Stage,
  priority: "Medium" as Priority,
  assignee: PEOPLE[0],
  due: dateOffset(7),
  note: "",
  labels: [] as string[],
  progress: 0,
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"All" | Priority>("All");
  const [assigneeFilter, setAssigneeFilter] = useState("All people");
  const [projectFilter, setProjectFilter] = useState("All projects");
  const [labelFilter, setLabelFilter] = useState("All labels");
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("board");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [dragId, setDragId] = useState<number | null>(null);
  const [dropStage, setDropStage] = useState<Stage | null>(null);
  const [notice, setNotice] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [lastDeleted, setLastDeleted] = useState<{ task: Task; index: number } | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const today = dateOffset(0);
  const weekAhead = dateOffset(7);

  const projects = useMemo(() => Array.from(new Set(tasks.map((task) => task.project))).sort(), [tasks]);

  const stats = useMemo(() => boardStats(tasks, today, weekAhead), [tasks, today, weekAhead]);

  const workload = useMemo(() => workloadByPerson(tasks), [tasks]);
  const maxWorkload = Math.max(1, ...workload.map((row) => row.total));

  const visible = useMemo(
    () =>
      filterTasks(tasks, {
        query,
        priority: priorityFilter,
        assignee: assigneeFilter,
        project: projectFilter,
        label: labelFilter,
        onlyOverdue,
        today,
      }),
    [tasks, query, priorityFilter, assigneeFilter, projectFilter, labelFilter, onlyOverdue, today],
  );

  function tasksForStage(stage: Stage): Task[] {
    return columnTasks(visible, stage, sortMode);
  }

  function openAdd(stage: Stage = "Backlog") {
    setEditingId(null);
    setForm({ ...emptyForm, stage, due: dateOffset(7), labels: [] });
    setFormError("");
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    setEditingId(task.id);
    setForm({
      title: task.title,
      project: task.project,
      stage: task.stage,
      priority: task.priority,
      assignee: task.assignee,
      due: task.due,
      note: task.note,
      labels: [...task.labels],
      progress: task.progress,
    });
    setFormError("");
    setFormOpen(true);
  }

  function toggleFormLabel(label: string) {
    setForm((current) => ({
      ...current,
      labels: current.labels.includes(label)
        ? current.labels.filter((item) => item !== label)
        : [...current.labels, label],
    }));
  }

  function saveTask(event: React.FormEvent) {
    event.preventDefault();
    if (form.title.trim().length < 4) {
      setFormError("Please give the task a clear title with at least four characters.");
      return;
    }
    if (form.project.trim().length < 2) {
      setFormError("Please name the project this task belongs to.");
      return;
    }
    const progress = normaliseProgress(form.stage, form.progress);
    if (editingId === null) {
      const id = nextTaskId(tasks);
      setTasks((current) => [
        ...current,
        { id, ...form, title: form.title.trim(), project: form.project.trim(), note: form.note.trim(), progress },
      ]);
      setNotice("Task added to " + form.stage + ".");
    } else {
      setTasks((current) =>
        current.map((task) =>
          task.id === editingId
            ? {
                ...task,
                ...form,
                title: form.title.trim(),
                project: form.project.trim(),
                note: form.note.trim(),
                progress,
              }
            : task,
        ),
      );
      setNotice("Task updated.");
    }
    setFormOpen(false);
  }

  function deleteTask(task: Task) {
    setLastDeleted({ task, index: tasks.findIndex((item) => item.id === task.id) });
    setTasks((current) => current.filter((item) => item.id !== task.id));
    setConfirmDeleteId(null);
    setNotice("Task deleted: " + task.title);
  }

  function undoDelete() {
    if (!lastDeleted) return;
    setTasks((current) => {
      const next = [...current];
      next.splice(Math.min(Math.max(lastDeleted.index, 0), next.length), 0, lastDeleted.task);
      return next;
    });
    setNotice("Task restored: " + lastDeleted.task.title);
    setLastDeleted(null);
  }

  function moveTask(taskId: number, stage: Stage) {
    setTasks((current) => moveTaskToStage(current, taskId, stage));
    const task = tasks.find((item) => item.id === taskId);
    if (task && task.stage !== stage) setNotice(task.title + " moved to " + stage + ".");
  }

  function handleDrop(event: React.DragEvent, stage: Stage) {
    event.preventDefault();
    const raw = event.dataTransfer.getData("text/plain");
    const taskId = Number(raw) || dragId;
    if (taskId) moveTask(taskId, stage);
    setDragId(null);
    setDropStage(null);
  }

  function resetSample() {
    setLastDeleted(null);
    setConfirmDeleteId(null);
    setTasks(SAMPLE_TASKS);
    clearFilters();
    setNotice("Sample board restored with twenty sample tasks.");
  }

  function clearFilters() {
    setQuery("");
    setPriorityFilter("All");
    setAssigneeFilter("All people");
    setProjectFilter("All projects");
    setLabelFilter("All labels");
    setOnlyOverdue(false);
  }

  const filtersActive =
    query.trim() !== "" ||
    priorityFilter !== "All" ||
    assigneeFilter !== "All people" ||
    projectFilter !== "All projects" ||
    labelFilter !== "All labels" ||
    onlyOverdue;

  return (
    <div className="page">
      <header className="hero">
        <div className="heroCopy">
          <p className="eyebrow">Portfolio project by Ibrahim Khalil Ullah</p>
          <h1>Task Project Board</h1>
          <p className="heroText">
            A visual board for planning work with drag and drop stages, labels, owners and due dates. Every person,
            project and task on this page is sample data, and your changes are saved only in this browser.
          </p>
          <div className="heroActions">
            <button className="primaryButton" onClick={() => openAdd("Backlog")}>
              Add a task
            </button>
            <button className="ghostButton light" onClick={resetSample}>
              Restore sample board
            </button>
          </div>
        </div>
        <div className="statsPanel" aria-label="Board statistics computed from the current tasks">
          <div className="completionBlock">
            <strong>{stats.completion}%</strong>
            <span>
              complete, {stats.done} of {tasks.length} tasks done
            </span>
            <div className="progressTrack" aria-hidden="true">
              <span style={{ width: stats.completion + "%" }} />
            </div>
          </div>
          <div className="statsGrid">
            <div>
              <strong>{tasks.length}</strong>
              <span>total tasks</span>
            </div>
            <div>
              <strong>{stats.moving}</strong>
              <span>in progress</span>
            </div>
            <div>
              <strong>{stats.review}</strong>
              <span>in review</span>
            </div>
            <div>
              <strong>{stats.highOpen}</strong>
              <span>open high priority</span>
            </div>
            <div className={stats.overdue > 0 ? "alertStat" : ""}>
              <strong>{stats.overdue}</strong>
              <span>overdue</span>
            </div>
            <div>
              <strong>{stats.dueThisWeek}</strong>
              <span>due in seven days</span>
            </div>
          </div>
        </div>
      </header>

      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}

      {lastDeleted && (
        <div className="undoBar" role="status">
          <span>
            Deleted <strong>{lastDeleted.task.title}</strong>. You can bring it back.
          </span>
          <span className="undoActions">
            <button className="primaryButton small" onClick={undoDelete}>
              Undo delete
            </button>
            <button className="ghostButton small" onClick={() => setLastDeleted(null)}>
              Dismiss
            </button>
          </span>
        </div>
      )}

      <JourneySection />

      <section className="workload" aria-label="Workload by person">
        <h2>Workload by person</h2>
        <div className="workloadGrid">
          {workload.map((row) => (
            <button
              key={row.person}
              className={assigneeFilter === row.person ? "workloadCard active" : "workloadCard"}
              onClick={() => setAssigneeFilter(assigneeFilter === row.person ? "All people" : row.person)}
              aria-pressed={assigneeFilter === row.person}
            >
              <span className="workloadHead">
                <Avatar name={row.person} size="small" />
                <strong>{row.person}</strong>
              </span>
              <span className="workloadBar" aria-hidden="true">
                <span className="openPart" style={{ width: (row.open / maxWorkload) * 100 + "%" }} />
                <span className="donePart" style={{ width: (row.done / maxWorkload) * 100 + "%" }} />
              </span>
              <small>
                {row.open} open · {row.done} done
              </small>
            </button>
          ))}
        </div>
      </section>

      <section className="toolbar" aria-label="Board filters">
        <label className="searchBox">
          <span>Search tasks</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try checkout, SEO, Ayesha or Design"
          />
        </label>
        <label>
          <span>Project</span>
          <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
            <option>All projects</option>
            {projects.map((project) => (
              <option key={project}>{project}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Person</span>
          <select value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)}>
            <option>All people</option>
            {PEOPLE.map((person) => (
              <option key={person}>{person}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Priority</span>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as "All" | Priority)}>
            <option value="All">All priorities</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Label</span>
          <select value={labelFilter} onChange={(e) => setLabelFilter(e.target.value)}>
            <option>All labels</option>
            {LABELS.map((label) => (
              <option key={label}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Sort columns by</span>
          <select value={sortMode} onChange={(e) => setSortMode(e.target.value as SortMode)}>
            <option value="board">Board order</option>
            <option value="priority">Priority first</option>
            <option value="due">Due date first</option>
          </select>
        </label>
      </section>

      <div className="filterRow">
        <label className="toggleChip">
          <input type="checkbox" checked={onlyOverdue} onChange={(e) => setOnlyOverdue(e.target.checked)} />
          <span>Overdue only</span>
        </label>
        {filtersActive && (
          <button className="ghostButton small" onClick={clearFilters}>
            Clear all filters
          </button>
        )}
        <span className="resultCount">
          Showing {visible.length} of {tasks.length} tasks
        </span>
      </div>

      <nav className="stageNav" aria-label="Jump to a stage">
        <span>Jump to</span>
        {STAGES.map((stage) => (
          <a key={stage} href={"#stage" + stage.replace(" ", "")}>
            {stage} <strong>{tasksForStage(stage).length}</strong>
          </a>
        ))}
        <button className="primaryButton small stageNavAdd" onClick={() => openAdd("Backlog")}>
          Add a task
        </button>
      </nav>

      <main className="board" aria-label="Task board">
        {STAGES.map((stage) => {
          const columnTasks = tasksForStage(stage);
          const columnTotal = tasks.filter((task) => task.stage === stage).length;
          return (
            <section
              key={stage}
              id={"stage" + stage.replace(" ", "")}
              className={"column stage" + stage.replace(" ", "") + (dropStage === stage ? " dropTarget" : "")}
              onDragOver={(event) => {
                event.preventDefault();
                setDropStage(stage);
              }}
              onDragLeave={() => setDropStage(null)}
              onDrop={(event) => handleDrop(event, stage)}
              aria-label={stage + " column"}
            >
              <header className="columnHead">
                <div>
                  <h2>{stage}</h2>
                  <p>{STAGE_NOTES[stage]}</p>
                </div>
                <span className="columnCount">
                  {columnTasks.length} of {columnTotal}
                </span>
              </header>
              <div className="columnBody">
                {columnTasks.length === 0 ? (
                  <div className="emptyColumn">
                    <p>
                      {filtersActive
                        ? "No tasks here match the current filters."
                        : "Nothing here yet. Drag a card into this column, or add a new task."}
                    </p>
                    <button className="ghostButton small" onClick={() => openAdd(stage)}>
                      Add to {stage}
                    </button>
                  </div>
                ) : (
                  columnTasks.map((task) => {
                    const overdue = isOverdue(task, today);
                    const dueToday = isDueToday(task, today);
                    const stageIndex = STAGES.indexOf(task.stage);
                    return (
                      <article
                        key={task.id}
                        className={
                          "taskCard" + (dragId === task.id ? " dragging" : "") + (overdue ? " overdueCard" : "")
                        }
                        draggable
                        onDragStart={(event) => {
                          setDragId(task.id);
                          event.dataTransfer.setData("text/plain", String(task.id));
                          event.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setDropStage(null);
                        }}
                      >
                        <div className="cardTop">
                          <span className={"priorityPill priority" + task.priority}>{task.priority} priority</span>
                          <span className="projectName">{task.project}</span>
                        </div>
                        <h3>{task.title}</h3>
                        {task.labels.length > 0 && (
                          <div className="labelRow">
                            {task.labels.map((label) => (
                              <button
                                key={label}
                                className="labelChip"
                                style={{
                                  background: LABEL_COLOURS[label]?.bg ?? "#e2e8f0",
                                  color: LABEL_COLOURS[label]?.ink ?? "#334155",
                                }}
                                onClick={() => setLabelFilter(label)}
                                title={"Filter by " + label}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        )}
                        <p className="taskNote">{task.note}</p>
                        <div className="progressRow">
                          <div className="progressTrack small" aria-hidden="true">
                            <span style={{ width: task.progress + "%" }} />
                          </div>
                          <small>{task.progress}%</small>
                        </div>
                        <div className="cardMeta">
                          <span className="assignee">
                            <Avatar name={task.assignee} size="small" />
                            {task.assignee}
                          </span>
                          <span className={overdue ? "due overdue" : dueToday ? "due dueToday" : "due"}>
                            {overdue ? "Overdue · " : dueToday ? "Due today · " : "Due "}
                            {formatDate(task.due)}
                          </span>
                        </div>
                        <div className="cardActions">
                          <button
                            className="moveButton"
                            disabled={stageIndex === 0}
                            onClick={() => moveTask(task.id, STAGES[stageIndex - 1])}
                            aria-label={"Move " + task.title + " back a stage"}
                          >
                            Move back
                          </button>
                          <button
                            className="moveButton"
                            disabled={stageIndex === STAGES.length - 1}
                            onClick={() => moveTask(task.id, STAGES[stageIndex + 1])}
                            aria-label={"Move " + task.title + " forward a stage"}
                          >
                            Move forward
                          </button>
                          <button className="moveButton" onClick={() => openEdit(task)}>
                            Edit
                          </button>
                          {confirmDeleteId === task.id ? (
                            <button className="moveButton danger" onClick={() => deleteTask(task)}>
                              Confirm delete
                            </button>
                          ) : (
                            <button className="moveButton dangerGhost" onClick={() => setConfirmDeleteId(task.id)}>
                              Delete
                            </button>
                          )}
                        </div>
                        <p className="dragHint">Drag this card to another column, or use the move buttons.</p>
                      </article>
                    );
                  })
                )}
              </div>
              <button className="addColumnButton" onClick={() => openAdd(stage)}>
                Add a task to {stage}
              </button>
            </section>
          );
        })}
      </main>

      <section className="assurance">
        <article>
          <h3>Drag and drop, plus buttons</h3>
          <p>Cards move with native drag and drop, and move buttons keep touch and keyboard users in full control.</p>
        </article>
        <article>
          <h3>Statistics that stay honest</h3>
          <p>Every number in the header is computed from the tasks on the board right now, never typed in by hand.</p>
        </article>
        <article>
          <h3>Saved in your browser</h3>
          <p>Edits persist through a refresh with browser storage. Restore the sample board at any time.</p>
        </article>
      </section>

      {formOpen && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-label={editingId === null ? "Add a task" : "Edit task"}
        >
          <form className="formPanel" onSubmit={saveTask} noValidate>
            <div className="formHead">
              <div>
                <p className="eyebrow">Sample board</p>
                <h2>{editingId === null ? "Add a task" : "Edit task"}</h2>
              </div>
              <button type="button" className="ghostButton small" onClick={() => setFormOpen(false)}>
                Close
              </button>
            </div>
            <label>
              <span>Task title</span>
              <input
                value={form.title}
                onChange={(e) => {
                  setForm({ ...form, title: e.target.value });
                  if (formError) setFormError("");
                }}
                placeholder="What needs doing, in plain words"
                autoFocus
                aria-describedby="taskTitleHelp"
              />
              <small className="helperText" id="taskTitleHelp">
                Start with a verb, like Write, Call or Publish, so the next step is obvious.
              </small>
            </label>
            <div className="formGrid">
              <label>
                <span>Project</span>
                <input
                  value={form.project}
                  onChange={(e) => {
                    setForm({ ...form, project: e.target.value });
                    if (formError) setFormError("");
                  }}
                  placeholder="Sample project"
                  list="projectOptions"
                  aria-describedby="taskProjectHelp"
                />
                <small className="helperText" id="taskProjectHelp">
                  Pick an existing project or type a new sample project name.
                </small>
                <datalist id="projectOptions">
                  {projects.map((project) => (
                    <option key={project} value={project} />
                  ))}
                </datalist>
              </label>
              <label>
                <span>Stage</span>
                <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as Stage })}>
                  {STAGES.map((stage) => (
                    <option key={stage}>{stage}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Priority</span>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
                >
                  {PRIORITIES.map((priority) => (
                    <option key={priority}>{priority}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Assignee</span>
                <select value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}>
                  {PEOPLE.map((person) => (
                    <option key={person}>{person}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Due date</span>
                <input type="date" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} />
              </label>
              <label>
                <span>Progress, percent</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={5}
                  value={form.progress}
                  onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
                />
              </label>
            </div>
            <fieldset className="labelFieldset">
              <legend>Labels</legend>
              <div className="labelChoices">
                {LABELS.map((label) => (
                  <button
                    key={label}
                    type="button"
                    className={form.labels.includes(label) ? "labelChoice selected" : "labelChoice"}
                    style={
                      form.labels.includes(label)
                        ? {
                            background: LABEL_COLOURS[label].bg,
                            color: LABEL_COLOURS[label].ink,
                            borderColor: LABEL_COLOURS[label].ink,
                          }
                        : undefined
                    }
                    onClick={() => toggleFormLabel(label)}
                    aria-pressed={form.labels.includes(label)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
            <label>
              <span>Note</span>
              <textarea
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="One or two lines that help the owner start well"
                rows={3}
              />
            </label>
            {formError && (
              <p className="error" role="alert">
                {formError}
              </p>
            )}
            <div className="formActions">
              <button type="submit" className="primaryButton">
                {editingId === null ? "Add task" : "Save changes"}
              </button>
              <button type="button" className="ghostButton" onClick={() => setFormOpen(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <footer className="footer">
        <strong>Task Project Board</strong>
        <span>
          Built by Ibrahim Khalil Ullah as a portfolio project in December 2026. All people, projects and tasks are
          sample data.
        </span>
      </footer>
    </div>
  );
}
