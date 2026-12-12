# Task Project Board

A visual task and project board built by Ibrahim Khalil Ullah as a portfolio project. It helps a small team see what is planned, what is moving, what needs review and what is done.

Live demo: link will be added after Vercel connection.

GitHub: link will be added after GitHub connection.

## What it does

Cards sit in four stages named Backlog, In Progress, Review and Done. Each card carries a priority, an assignee, a project name, a due date and a short note. Work moves between stages with drag and drop, or with move buttons for touch and keyboard use.

## Features

1. Four stage columns with a count for shown tasks and total tasks.
2. Drag and drop between columns using native browser drag events, with a clear highlight on the target column.
3. Add, edit and delete tasks through a focused form panel.
4. Priority, assignee, project, due date and note on every card.
5. Search plus priority and assignee filters that work together.
6. Summary counts for total work, work in progress, open high priority work, overdue work and finished work.
7. Completion percentage with a progress bar that updates as cards move.
8. Browser storage persistence, a restore sample board action and a clear empty column state.

## Stack

1. React with TypeScript for the interface and state.
2. Vite for local development and the production build.
3. Plain CSS for the responsive board, cards and form panel.

## How to run

1. Open a terminal in this project folder.
2. Run `npm install` to install the packages.
3. Run `npm run dev` to start the local site.
4. Open the local address shown in the terminal.
5. Run `npm run build` to check the production build.

## What it proves to an employer

This project proves confident state management and interaction design. Drag and drop, filtering, editing, overdue logic and saved state all stay in sync, and the move buttons show that accessibility was considered from the start rather than added at the end.

## Honesty note

All people, projects and tasks are sample data created for this portfolio build. No real team uses this board and no data leaves the browser.
