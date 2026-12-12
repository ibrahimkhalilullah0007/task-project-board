import { describe, expect, it } from "vitest";
import type { Task } from "../data";
import {
  adjacentStage,
  boardStats,
  filterTasks,
  isDueToday,
  isOverdue,
  moveTaskToStage,
  nextTaskId,
  normaliseProgress,
  sortColumn,
  tasksForStage,
  workloadByPerson,
  type BoardFilters,
} from "./board";

const TODAY = "2026-12-12";
const WEEK = "2026-12-19";

function task(partial: Partial<Task>): Task {
  return {
    id: 1,
    title: "Sample task",
    project: "Sample project",
    stage: "Backlog",
    priority: "Medium",
    assignee: "Ibrahim Khalil",
    due: "2026-12-15",
    note: "A note",
    labels: [],
    progress: 0,
    ...partial,
  };
}

const baseFilters: BoardFilters = {
  query: "",
  priority: "All",
  assignee: "All people",
  project: "All projects",
  label: "All labels",
  onlyOverdue: false,
  today: TODAY,
};

describe("overdue logic", () => {
  it("flags open work past its due date", () => {
    expect(isOverdue(task({ due: "2026-12-11", stage: "In Progress" }), TODAY)).toBe(true);
    expect(isOverdue(task({ due: "2026-12-12", stage: "In Progress" }), TODAY)).toBe(false);
    expect(isOverdue(task({ due: "2026-12-20", stage: "Backlog" }), TODAY)).toBe(false);
  });

  it("never flags finished work as overdue", () => {
    expect(isOverdue(task({ due: "2026-12-01", stage: "Done" }), TODAY)).toBe(false);
  });

  it("spots work due today", () => {
    expect(isDueToday(task({ due: TODAY, stage: "Review" }), TODAY)).toBe(true);
    expect(isDueToday(task({ due: TODAY, stage: "Done" }), TODAY)).toBe(false);
  });
});

describe("board statistics", () => {
  const tasks = [
    task({ id: 1, stage: "Done", priority: "High", due: "2026-12-10" }),
    task({ id: 2, stage: "In Progress", priority: "High", due: "2026-12-11" }),
    task({ id: 3, stage: "Review", priority: "Medium", due: "2026-12-14" }),
    task({ id: 4, stage: "Backlog", priority: "Low", due: "2026-12-30" }),
  ];

  it("computes every header number from the tasks", () => {
    const stats = boardStats(tasks, TODAY, WEEK);
    expect(stats.done).toBe(1);
    expect(stats.moving).toBe(1);
    expect(stats.review).toBe(1);
    expect(stats.highOpen).toBe(1);
    expect(stats.overdue).toBe(1);
    expect(stats.dueThisWeek).toBe(1);
    expect(stats.completion).toBe(25);
  });

  it("handles an empty board without dividing by zero", () => {
    expect(boardStats([], TODAY, WEEK).completion).toBe(0);
  });

  it("counts workload per person and skips people with no work", () => {
    const rows = workloadByPerson(tasks, ["Ibrahim Khalil", "Ayesha Rahman"]);
    expect(rows).toEqual([{ person: "Ibrahim Khalil", open: 3, done: 1, total: 4 }]);
  });
});

describe("stage transitions", () => {
  it("sets progress to one hundred when a task is done", () => {
    const moved = moveTaskToStage([task({ id: 7, stage: "Review", progress: 80 })], 7, "Done");
    expect(moved[0]).toMatchObject({ stage: "Done", progress: 100 });
  });

  it("steps progress back when a finished task is reopened", () => {
    const moved = moveTaskToStage([task({ id: 7, stage: "Done", progress: 100 })], 7, "In Progress");
    expect(moved[0]).toMatchObject({ stage: "In Progress", progress: 80 });
  });

  it("keeps other tasks untouched", () => {
    const tasks = [task({ id: 1 }), task({ id: 2, title: "Other" })];
    const moved = moveTaskToStage(tasks, 1, "Review");
    expect(moved[1]).toEqual(tasks[1]);
  });

  it("knows the neighbouring stages and the ends of the board", () => {
    expect(adjacentStage("Backlog", 1)).toBe("In Progress");
    expect(adjacentStage("Review", 1)).toBe("Done");
    expect(adjacentStage("Backlog", -1)).toBeNull();
    expect(adjacentStage("Done", 1)).toBeNull();
  });

  it("normalises progress into a sane range", () => {
    expect(normaliseProgress("Done", 40)).toBe(100);
    expect(normaliseProgress("Backlog", 140)).toBe(100);
    expect(normaliseProgress("Backlog", -5)).toBe(0);
  });

  it("allocates the next id safely", () => {
    expect(nextTaskId([])).toBe(1);
    expect(nextTaskId([task({ id: 3 }), task({ id: 9 })])).toBe(10);
  });
});

describe("filtering and sorting", () => {
  const tasks = [
    task({
      id: 1,
      title: "Write checkout copy",
      labels: ["Content"],
      priority: "High",
      due: "2026-12-11",
      stage: "In Progress",
    }),
    task({
      id: 2,
      title: "Audit page titles",
      labels: ["SEO"],
      priority: "Low",
      assignee: "Ayesha Rahman",
      project: "Sample website",
    }),
    task({ id: 3, title: "Design card layout", labels: ["Design"], priority: "Medium", due: "2026-12-13" }),
  ];

  it("combines search, label and priority filters", () => {
    const result = filterTasks(tasks, { ...baseFilters, query: "checkout", label: "Content", priority: "High" });
    expect(result.map((t) => t.id)).toEqual([1]);
  });

  it("filters by person, project and overdue together", () => {
    expect(filterTasks(tasks, { ...baseFilters, assignee: "Ayesha Rahman" }).map((t) => t.id)).toEqual([2]);
    expect(filterTasks(tasks, { ...baseFilters, project: "Sample website" }).map((t) => t.id)).toEqual([2]);
    expect(filterTasks(tasks, { ...baseFilters, onlyOverdue: true }).map((t) => t.id)).toEqual([1]);
  });

  it("searches labels as well as titles", () => {
    expect(filterTasks(tasks, { ...baseFilters, query: "seo" }).map((t) => t.id)).toEqual([2]);
  });

  it("sorts a column by priority, then due date", () => {
    const sorted = sortColumn(tasks, "priority");
    expect(sorted.map((t) => t.priority)).toEqual(["High", "Medium", "Low"]);
  });

  it("sorts a column by due date and keeps board order when asked", () => {
    expect(sortColumn(tasks, "due").map((t) => t.id)).toEqual([1, 3, 2]);
    expect(sortColumn(tasks, "board").map((t) => t.id)).toEqual([1, 2, 3]);
  });

  it("returns only the tasks for one stage", () => {
    const mixed = [...tasks, task({ id: 4, stage: "Done" })];
    expect(tasksForStage(mixed, "Done", "board").map((t) => t.id)).toEqual([4]);
    expect(tasksForStage(mixed, "Review", "board")).toEqual([]);
  });
});
