# Task Project Board

A visual task and project board built by Ibrahim Khalil Ullah as a portfolio project in December 2026. It helps a small team see what is planned, what is moving, what needs review and what is done, all in one calm screen.

Live demo: https://task-project-board-beta.vercel.app

Source code: https://github.com/ibrahimkhalilullah0007/task-project-board

## What it does

Twenty sample tasks sit in four stages named Backlog, In Progress, Review and Done. Each card carries a priority, colour coded labels, an assignee with an initials avatar, a project name, a due date, a progress bar and a short note. Work moves between stages with drag and drop, or with move buttons for touch and keyboard use. Every change is saved in the browser.

## Customer journey

For a small team or freelancer who wants planned, moving, review and done work visible in one place, starting from sample tasks.

1. See the whole board: Check completion, overdue work and workload by person, then search or filter by project, person, priority or label.
2. Add a task: Give it a title, project, stage, priority, owner, due date, progress and labels. The title and project are checked before saving.
3. Move work forward: Drag a card between Backlog, In Progress, Review and Done, or use the move buttons on touch and keyboard.
4. Edit as plans change: Open any card to update its details, or delete it with a confirmation step so nothing vanishes by accident.
5. Pick up where you left off: Changes save in this browser through a refresh, and Restore sample board brings back the original sample tasks.

The interface adds a sticky stage jump bar with live counts and an add action, offers undo after a task is deleted, and explains the title and project fields in the task form while clearing the form error as soon as the field is corrected.

## Key features

1. A statistics header computed live from the board: completion percentage with a progress bar, total tasks, work in progress, work in review, open high priority work, overdue work and work due in the next seven days.
2. A workload strip for every person, showing open and done tasks as a bar, and clicking a person filters the board to their work.
3. Four colour tinted stage columns with shown and total counts, a clear drop highlight and a helpful empty column state with an add action.
4. Drag and drop between columns using native browser drag events, plus move back and move forward buttons on every card.
5. Colour coded labels for design, content, SEO, ads, development, research, client care and quality check, with label filtering from the toolbar or by clicking a label on a card.
6. Assignees with initials avatars, priorities with clear pills, progress percentages and due dates with overdue and due today highlighting.
7. Search plus project, person, priority, label and overdue only filters that all work together, with column sorting by board order, priority or due date.
8. An add and edit task modal with title and project validation, stage, priority, assignee, due date, progress and label choices.
9. Delete with an inline confirmation step, so a stray click never removes work.
10. Browser storage persistence through a refresh, plus a restore sample board action that brings back the original twenty sample tasks.
11. A responsive layout that folds from four columns to two, then to one, with no sideways scrolling on mobile.

## Stack

1. React with TypeScript for the interface, board state and sample data.
2. Vite for local development and the production build.
3. Hand written CSS for the design system, columns, cards and modal.
4. ESLint and Prettier for code quality checks, and Vitest for automated unit tests.

## How to run

1. Open a terminal in this project folder.
2. Run `npm install` to install the packages.
3. Run `npm run dev` to start the local site.
4. Open the local address shown in the terminal.
5. Run `npm run lint`, `npm run format:check` and `npm run build` to verify the project before publishing.

## What it proves to an employer

This project proves confident state management and interaction design. Drag and drop, filtering, sorting, editing, label handling, overdue logic, workload maths and saved state all stay in sync, and the move buttons show that accessibility was considered from the start rather than added at the end.

## Architecture

The code is split so the board rules can be read and tested without the interface.

1. `src/data.ts` holds the typed model and sample data. A task has a title, project, stage, priority, assignee, due date, note, labels and progress. Stages, priorities, people, labels and their colours are defined once here.
2. `src/lib/board.ts` holds the pure board logic with no React in it: overdue and due today rules, board statistics, workload per person, combined filtering, column sorting, stage transitions with honest progress handling, progress normalising and id allocation.
3. `src/App.tsx` holds the screens and state: statistics header, workload strip, filter toolbar, the four stage columns with drag and drop, and the add and edit modal. It calls the logic module for every number and every move, so the interface never does its own maths.
4. `src/styles.css` holds the design system: colour tokens, column tints, card states, drop highlight, focus states and the responsive breakpoints.
5. Board state persists in browser storage under a versioned key, and stored tasks are normalised on load so older saved data still opens safely.

Key decisions: native browser drag events instead of a drag library, with move buttons as the accessible path; one state array as the single source of truth, with columns, statistics and workload all derived from it; due dates stored as plain date strings so overdue checks stay simple and timezone safe.

Honest limitations: people, projects and tasks are sample data in one browser, so there is no sharing between devices or teammates. A production version would add user accounts with authentication, a hosted database and API, real time updates for a shared team board, permissions per project, notifications for overdue work and an activity history. The logic module is written so those services can replace the sample data without changing the rules.

## Tests

Run `npm test` to run the Vitest unit tests. Nineteen tests cover overdue and due today rules, board statistics, workload counting, stage transitions in both directions, progress normalising, id allocation, combined filtering, label search, column sorting, and that the How it works customer journey section renders with every step.

## Sample data note

All people, projects, labels and tasks are sample data created for this portfolio build. No real team uses this board and no data leaves the browser.
