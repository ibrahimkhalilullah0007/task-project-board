export type Stage = "Backlog" | "In Progress" | "Review" | "Done";
export type Priority = "High" | "Medium" | "Low";

export interface Task {
  id: number;
  title: string;
  project: string;
  stage: Stage;
  priority: Priority;
  assignee: string;
  due: string;
  note: string;
  labels: string[];
  progress: number;
}

export const STAGES: Stage[] = ["Backlog", "In Progress", "Review", "Done"];
export const PRIORITIES: Priority[] = ["High", "Medium", "Low"];
export const PEOPLE = [
  "Ibrahim Khalil",
  "Ayesha Rahman",
  "Rahim Uddin",
  "Nusrat Jahan",
  "Tanvir Ahmed",
  "Farhana Islam",
];
export const LABELS = ["Design", "Content", "SEO", "Ads", "Development", "Research", "Client care", "Quality check"];

export const LABEL_COLOURS: Record<string, { bg: string; ink: string }> = {
  Design: { bg: "#fce7f3", ink: "#9d174d" },
  Content: { bg: "#fef3c7", ink: "#92400e" },
  SEO: { bg: "#dcfce7", ink: "#166534" },
  Ads: { bg: "#ffedd5", ink: "#9a3412" },
  Development: { bg: "#dbeafe", ink: "#1e40af" },
  Research: { bg: "#ede9fe", ink: "#5b21b6" },
  "Client care": { bg: "#cffafe", ink: "#155e75" },
  "Quality check": { bg: "#e0e7ff", ink: "#3730a3" },
};

export const AVATAR_COLOURS: Record<string, string> = {
  "Ibrahim Khalil": "#0f766e",
  "Ayesha Rahman": "#be185d",
  "Rahim Uddin": "#1d4ed8",
  "Nusrat Jahan": "#b45309",
  "Tanvir Ahmed": "#6d28d9",
  "Farhana Islam": "#0369a1",
};

export function dateOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

export const SAMPLE_TASKS: Task[] = [
  {
    id: 1,
    title: "Plan the landing page structure",
    project: "Sample website",
    stage: "Backlog",
    priority: "Medium",
    assignee: "Ibrahim Khalil",
    due: dateOffset(6),
    note: "Sketch the hero, proof section and contact path before any code.",
    labels: ["Design", "Research"],
    progress: 0,
  },
  {
    id: 2,
    title: "Write product page copy for the winter range",
    project: "Sample shop",
    stage: "Backlog",
    priority: "Low",
    assignee: "Ayesha Rahman",
    due: dateOffset(9),
    note: "Keep each benefit short and backed by a clear detail.",
    labels: ["Content", "SEO"],
    progress: 0,
  },
  {
    id: 3,
    title: "Build the checkout form with validation",
    project: "Sample shop",
    stage: "In Progress",
    priority: "High",
    assignee: "Ibrahim Khalil",
    due: dateOffset(2),
    note: "Add validation for name, phone, address and city, then test every error message.",
    labels: ["Development"],
    progress: 70,
  },
  {
    id: 4,
    title: "Design the board card layout",
    project: "Sample board",
    stage: "In Progress",
    priority: "Medium",
    assignee: "Nusrat Jahan",
    due: dateOffset(3),
    note: "Priority, owner and due date must scan at a glance.",
    labels: ["Design"],
    progress: 55,
  },
  {
    id: 5,
    title: "Check mobile navigation on small screens",
    project: "Sample website",
    stage: "Review",
    priority: "High",
    assignee: "Rahim Uddin",
    due: dateOffset(1),
    note: "Test small screens and confirm every tap target is easy to reach.",
    labels: ["Quality check", "Development"],
    progress: 90,
  },
  {
    id: 6,
    title: "Review empty state wording",
    project: "Sample board",
    stage: "Review",
    priority: "Low",
    assignee: "Tanvir Ahmed",
    due: dateOffset(4),
    note: "Tell the reader what to do next in plain words.",
    labels: ["Content", "Quality check"],
    progress: 80,
  },
  {
    id: 7,
    title: "Set up the project files and tooling",
    project: "Sample website",
    stage: "Done",
    priority: "Medium",
    assignee: "Ibrahim Khalil",
    due: dateOffset(-2),
    note: "Vite, React and TypeScript are ready for local work.",
    labels: ["Development"],
    progress: 100,
  },
  {
    id: 8,
    title: "Add sample data labels to every screen",
    project: "Sample shop",
    stage: "Done",
    priority: "High",
    assignee: "Ayesha Rahman",
    due: dateOffset(-1),
    note: "Every screen says clearly that the data is sample data.",
    labels: ["Content", "Quality check"],
    progress: 100,
  },
  {
    id: 9,
    title: "Prepare a short demo script for employers",
    project: "Portfolio",
    stage: "Backlog",
    priority: "Medium",
    assignee: "Ibrahim Khalil",
    due: dateOffset(12),
    note: "Show the problem, the flow and one thoughtful detail.",
    labels: ["Content", "Research"],
    progress: 0,
  },
  {
    id: 10,
    title: "Fix the overdue date colour contrast",
    project: "Sample board",
    stage: "In Progress",
    priority: "High",
    assignee: "Rahim Uddin",
    due: dateOffset(-1),
    note: "Overdue work should stand out without shouting.",
    labels: ["Design", "Quality check"],
    progress: 40,
  },
  {
    id: 11,
    title: "Proofread the project summary pages",
    project: "Portfolio",
    stage: "Review",
    priority: "Medium",
    assignee: "Nusrat Jahan",
    due: dateOffset(5),
    note: "Check names, links and claims before sharing.",
    labels: ["Content"],
    progress: 65,
  },
  {
    id: 12,
    title: "Publish the first build notes",
    project: "Portfolio",
    stage: "Done",
    priority: "Low",
    assignee: "Tanvir Ahmed",
    due: dateOffset(-4),
    note: "Record what was built and what comes next.",
    labels: ["Content"],
    progress: 100,
  },
  {
    id: 13,
    title: "Audit page titles for the sample blog",
    project: "Sample website",
    stage: "Backlog",
    priority: "Medium",
    assignee: "Farhana Islam",
    due: dateOffset(8),
    note: "Group pages by search intent and flag thin titles for a rewrite.",
    labels: ["SEO", "Research"],
    progress: 10,
  },
  {
    id: 14,
    title: "Draft three ad angles for the clinic sample",
    project: "Sample ads",
    stage: "In Progress",
    priority: "High",
    assignee: "Ibrahim Khalil",
    due: dateOffset(0),
    note: "Lead with the patient problem, then one clear proof point per angle.",
    labels: ["Ads", "Content"],
    progress: 60,
  },
  {
    id: 15,
    title: "Collect competitor pricing for the shop sample",
    project: "Sample shop",
    stage: "Backlog",
    priority: "Low",
    assignee: "Farhana Islam",
    due: dateOffset(14),
    note: "Record delivery charges as well as product prices, since shoppers compare both.",
    labels: ["Research"],
    progress: 0,
  },
  {
    id: 16,
    title: "Reply to sample client questions about delivery",
    project: "Sample shop",
    stage: "Review",
    priority: "Medium",
    assignee: "Ayesha Rahman",
    due: dateOffset(2),
    note: "Use the saved answers, then personalise the first line of each reply.",
    labels: ["Client care", "Content"],
    progress: 85,
  },
  {
    id: 17,
    title: "Add keyboard shortcuts help panel",
    project: "Sample board",
    stage: "Backlog",
    priority: "Low",
    assignee: "Tanvir Ahmed",
    due: dateOffset(16),
    note: "List the move buttons and search shortcut in one calm panel.",
    labels: ["Development", "Design"],
    progress: 0,
  },
  {
    id: 18,
    title: "Compress hero images for faster loading",
    project: "Sample website",
    stage: "Done",
    priority: "High",
    assignee: "Rahim Uddin",
    due: dateOffset(-3),
    note: "Keep quality high while cutting the page weight for mobile visitors.",
    labels: ["Development", "SEO"],
    progress: 100,
  },
  {
    id: 19,
    title: "Plan the weekly content calendar",
    project: "Sample ads",
    stage: "In Progress",
    priority: "Medium",
    assignee: "Nusrat Jahan",
    due: dateOffset(4),
    note: "Balance education posts with offer posts so the feed never feels like one long advert.",
    labels: ["Content", "Ads"],
    progress: 35,
  },
  {
    id: 20,
    title: "Test the contact form with a screen reader",
    project: "Sample website",
    stage: "Review",
    priority: "High",
    assignee: "Farhana Islam",
    due: dateOffset(-2),
    note: "Every field needs a spoken label and every error needs a clear announcement.",
    labels: ["Quality check", "Development"],
    progress: 75,
  },
];
