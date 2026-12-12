import { PEOPLE, STAGES, type Priority, type Stage, type Task } from "../data";

export type SortMode = "board" | "priority" | "due";

export interface BoardFilters {
  query: string;
  priority: "All" | Priority;
  assignee: string;
  project: string;
  label: string;
  onlyOverdue: boolean;
  today: string;
}

export interface BoardStats {
  done: number;
  moving: number;
  review: number;
  highOpen: number;
  overdue: number;
  dueThisWeek: number;
  completion: number;
}

export interface WorkloadRow {
  person: string;
  open: number;
  done: number;
  total: number;
}

export function isOverdue(task: Task, today: string): boolean {
  return Boolean(task.due) && task.due < today && task.stage !== "Done";
}

export function isDueToday(task: Task, today: string): boolean {
  return task.due === today && task.stage !== "Done";
}

export function boardStats(tasks: Task[], today: string, weekAhead: string): BoardStats {
  const done = tasks.filter((task) => task.stage === "Done").length;
  return {
    done,
    moving: tasks.filter((task) => task.stage === "In Progress").length,
    review: tasks.filter((task) => task.stage === "Review").length,
    highOpen: tasks.filter((task) => task.priority === "High" && task.stage !== "Done").length,
    overdue: tasks.filter((task) => isOverdue(task, today)).length,
    dueThisWeek: tasks.filter((task) => task.due && task.due >= today && task.due <= weekAhead && task.stage !== "Done")
      .length,
    completion: tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100),
  };
}

export function workloadByPerson(tasks: Task[], people: string[] = PEOPLE): WorkloadRow[] {
  return people
    .map((person) => {
      const open = tasks.filter((task) => task.assignee === person && task.stage !== "Done").length;
      const done = tasks.filter((task) => task.assignee === person && task.stage === "Done").length;
      return { person, open, done, total: open + done };
    })
    .filter((row) => row.total > 0);
}

export function filterTasks(tasks: Task[], filters: BoardFilters): Task[] {
  const term = filters.query.trim().toLowerCase();
  return tasks.filter((task) => {
    const matchesQuery =
      !term ||
      task.title.toLowerCase().includes(term) ||
      task.project.toLowerCase().includes(term) ||
      task.assignee.toLowerCase().includes(term) ||
      task.note.toLowerCase().includes(term) ||
      task.labels.some((label) => label.toLowerCase().includes(term));
    const matchesPriority = filters.priority === "All" || task.priority === filters.priority;
    const matchesAssignee = filters.assignee === "All people" || task.assignee === filters.assignee;
    const matchesProject = filters.project === "All projects" || task.project === filters.project;
    const matchesLabel = filters.label === "All labels" || task.labels.includes(filters.label);
    const matchesOverdue = !filters.onlyOverdue || isOverdue(task, filters.today);
    return matchesQuery && matchesPriority && matchesAssignee && matchesProject && matchesLabel && matchesOverdue;
  });
}

export function sortColumn(tasks: Task[], mode: SortMode): Task[] {
  if (mode === "priority") {
    const rank: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 };
    return [...tasks].sort((a, b) => rank[a.priority] - rank[b.priority] || a.due.localeCompare(b.due));
  }
  if (mode === "due") {
    return [...tasks].sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
  }
  return tasks;
}

export function tasksForStage(tasks: Task[], stage: Stage, mode: SortMode): Task[] {
  return sortColumn(
    tasks.filter((task) => task.stage === stage),
    mode,
  );
}

/**
 * Moving a task keeps progress honest: Done always means one hundred percent,
 * and reopening a finished task steps progress back so the board never shows
 * a reopened card as complete.
 */
export function moveTaskToStage(tasks: Task[], taskId: number, stage: Stage): Task[] {
  return tasks.map((task) =>
    task.id === taskId
      ? { ...task, stage, progress: stage === "Done" ? 100 : task.progress === 100 ? 80 : task.progress }
      : task,
  );
}

export function adjacentStage(stage: Stage, direction: 1 | -1): Stage | null {
  const next = STAGES.indexOf(stage) + direction;
  return next >= 0 && next < STAGES.length ? STAGES[next] : null;
}

export function normaliseProgress(stage: Stage, progress: number): number {
  if (stage === "Done") return 100;
  return Math.min(100, Math.max(0, progress));
}

export function nextTaskId(tasks: Task[]): number {
  return tasks.length === 0 ? 1 : Math.max(...tasks.map((task) => task.id)) + 1;
}
