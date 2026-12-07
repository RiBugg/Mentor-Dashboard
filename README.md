# Mentor Accountability Dashboard

A high-performance, dark-themed UI prototype for tracking mentor accountability on student projects, matching the design language, layout, and interaction patterns of the Attendance Tracker.

## Features

- **Header Bar**:
  - Logo tile, title, and `internal` badge
  - **Role Switcher**: Toggle between **Technical Manager** and **Program Manager** to demo domain editing permissions vs locked state
  - **Projects completed (N)** archive drawer
  - **New tab** button to create new mentor shelves
  - Total projects counter & Dark/Light mode toggle (Sun / Moon)

- **Filter Bar**:
  - Segmented toggle: **Mentors | Students** (switches between mentor tabs and flat student milestone view)
  - Search box with instant clear (`/` keyboard shortcut to focus)
  - Date sorting (**Newest / Oldest**)
  - Status filter chips with real-time project counts: **All · On track · Needs attention · Stalled · Completed · Not started**
  - Period chips: **All time · Today · This week · This month · Last 30d · Custom** (with date range picker)

- **Mentor Action Strip**:
  - Stepper arrows (`<` `>`) to browse through mentors
  - `Delete tab` with confirmation prompt
  - `Domain` selector (Electronics, CS, Wet Lab, Software/AI) — **locked with tooltip for Program Managers, editable only by Technical Managers**
  - `Mark project completed` toggle
  - `Nudge flag` (Off, 3 day, 7 day) — triggers amber "Nudge due" badges on mentors with stale activity
  - Center mentor status (`Active`, `On hold`, `Inactive`) with last updated timestamp
  - Owner tag dropdown (`Riya`, `Dhruv`, `Aashna`, `Jayesh`, `None`)
  - `Sessions` button (opens session logging drawer)
  - `Project details` button (opens deep milestone and co-mentoring inspector)

- **Stats Strip**:
  - Monospace single-line real-time summary:
    `Students 3 | Scope built 3 | BOM done 2 | Ordered 2 | Built 1 | Demo shared 1 | Shipped 1 | Sessions 14 | Completion 33%`
  - Dynamic color coding (green for progress, amber for pending, red for blocked)

- **Views**:
  - **All Mentors Leaderboard**: Leaderboard tracking milestone percentages with inline progress bars, session totals, last activity, and the weighted **Accountability Score (0–100)** + Health pill
  - **Mentor Tab Table**: Inline click-to-edit Yes/No toggles, order status dropdowns, build notes, expandable session history, Drive folder links with missing link alerts, and instant "Saved" toast feedback
  - **Students Flat Table**: Comprehensive flat student listing across all mentors with co-mentor badges

- **Drawers & Modals**:
  - **Sessions Drawer**: Full log of session counts, topics, hosts, dates, summaries, and next steps; add session form
  - **Project Details Drawer**: Deep dive with scope link, BOM checklist, shipping tracking, demo video links, and **co-mentor assignment editor**
  - **Completed Projects Archive**: Review and restore finished projects
  - **Program Stats Screen**: Milestone funnel chart (Scope → BOM → Order → Build → Demo → Shipped), session bar charts, stalled projects (>14 days), 0-session mentors, and missing folder link alerts
  - **Excel Importer**: In-browser SheetJS parser implementing all Section 6 rules with a **Preview & Warnings Screen** before committing
  - **Export**: Downloads multi-sheet XLSX or flat CSV
  - **Settings**: Interactive weight sliders for the Mentor Accountability Score formula

## Seed Data Normalization Checks (Section 9)

- **Charan**: Sara Nanda (3 sessions), Jia Laud (2 sessions) — missing Drive folder warning flagged
- **Sankar**: Yuvaan Vaidya (4 sessions), Viti Mehra (3 sessions), Saanvi Khetan (3 sessions, pending link in chat)
- **OM**: Arav Bansal (6 sessions: 2 + 1 + 3) — matching "Total – 6 sessions"
- **Rajshree**: Raghav Dixit (7 sessions, completed: true), Anishka Kallepalli (5 sessions)
- **Sounak**: Yuvan Arya (14 sessions), Saiyette Aima
- **Soumya & Ashwin**: Advika Singhal is merged into one shared project with `mentorIds = [soumya, ashwin]`, showing 9 sessions under Soumya and 3 under Ashwin
- **Rahul & Beena**: Split into two mentor tabs that co-mentor Tarika Choksey, Shreyas Narayan, and Yohann Chopra
- **Template Mentors**: 14 blank template sheets detected and registered with 0 students and data quality warnings

## Running the Application

```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev

# Build for production
npm run build
```

