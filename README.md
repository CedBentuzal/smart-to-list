# Smart To-Do List: User Modeling Prototype

**CS412 User Modelling · Performance Innovative Task**
**Group:** _(add group name and members)_

A simple to-do list app that works differently for two user types: the **Structured Planner** and the **Flexible Doer**.
The "AI" is rules-based. The app gives suggestions, but the user always decides: every suggestion can be **accepted, modified, or rejected**, and the app never changes a task on its own.

**Live demo:** `https://<your-username>.github.io/smart-todo-list/` _(after you turn on GitHub Pages, see below)_

---

## Features

**Required features**

- Add, edit, delete, and mark tasks as completed
- Pending and Completed lists, with a progress bar
- Daily Summary report built from the activity log (pick any day, print or save as PDF)
- Two user types that change how the app behaves
- Accept / Modify / Reject on every suggestion

**Smart feature: one Smart Suggestions panel that works differently per user type**

|                          | Structured Planner                                       | Flexible Doer                                                  |
| ------------------------ | ------------------------------------------------------------ | ----------------------------------------------------------------- |
| Panel name               | Your plan for today                                          | What fits right now                                               |
| What it suggests         | The most urgent tasks (deadline + priority) that fit the work time you set | Tasks that fit your free time right now, ordered by time of day |
| User input               | Work time for today (default 180 min)                        | Free time right now (default 30 min) + time of day                |
| Extra rule               | Due within 1 day → suggests raising the priority one level   | Nothing fits → suggests a small start on the most important task |
| "Modify" lets you change | The day and the priority                                     | The minutes                                                       |
| Task list order          | By deadline                                                  | Quickest task first                                               |

Optional features used from the task sheet: **#2** (suggest what to prioritize by deadline and workload) for the Planner, and **#3** (suggest tasks by available time and time of day) for the Flexible Doer.

**Time-of-day rules (Flexible Doer)**

| Time of day         | Order                       | Reason shown to the user        |
| ------------------- | --------------------------- | ------------------------------- |
| Morning (before 12) | Biggest task that fits first | good time for a bigger task     |
| Afternoon (12–6)    | Highest priority first      | important tasks first           |
| Evening (after 6)   | Quickest task first         | a quick, easy win               |

**Priority score (Structured Planner)**

`score = deadline points + priority points` (overdue 50, due today 40, tomorrow 30, within 3 days 20, within 7 days 10; high 30, medium 20, low 10). Tasks are added from the highest score until the planned work time is full (maximum 3 suggestions).

## How the app protects user autonomy

- Suggestions change nothing until the user clicks **Accept** or saves a **Modify**.
- Every suggestion shows a **"Why:"** line, so the user can judge it.
- A rejected suggestion is **not shown again that day**.
- The **"Show suggestions"** checkbox turns the panel off.
- The user **picks their own type** and can switch any time.
- Every decision is saved in the **activity log** and counted in the Daily Summary.

---

## How to run it

The code uses JavaScript modules, so it needs a small local server.
**Double-clicking `index.html` shows a blank page.**

- **VS Code:** install the **Live Server** extension → right-click `index.html` → **Open with Live Server**.
- **Terminal:** `python -m http.server 8000` in this folder → open <http://localhost:8000>
- **GitHub Pages:** see below. This also gives testers a link they can open on their phones.

## Put it on GitHub

```bash
cd smart-todo-list
git init
git add .
git commit -m "Smart To-Do List prototype"
git branch -M main
git remote add origin https://github.com/<your-username>/smart-todo-list.git
git push -u origin main
```

Turn on GitHub Pages: repo → **Settings** → **Pages** → Source: **Deploy from a branch** → Branch: **main**, folder **/ (root)** → **Save**. The link is ready after 1–2 minutes.

---

## Folder structure

```
smart-todo-list/
├── index.html                 the only page
├── css/
│   └── style.css
├── js/
│   ├── app.js                 starts the app and connects all parts
│   ├── models/
│   │   └── userModels.js      THE 2 USER MODELS (settings the app reads)
│   ├── services/              logic only (no HTML)
│   │   ├── storage.js         save/load in the browser
│   │   ├── taskService.js     add / edit / delete / complete + activity log
│   │   ├── recommender.js     rules-based "AI" suggestions
│   │   └── summary.js         daily summary report
│   ├── ui/                    screen only (no logic)
│   │   ├── taskView.js        pending + completed lists
│   │   ├── suggestionView.js  suggestions with Accept / Modify / Reject
│   │   └── summaryView.js     daily summary screen
│   └── utils/
│       └── dates.js           small date helpers
├── data/
│   └── sampleTasks.js         demo tasks for testing
├── docs/
│   ├── user-modeling.md       user modeling documentation
│   └── testing-sheet.md       sheet for user testing
└── README.md
```

**Why it scales:** logic (`services/`) and screen (`ui/`) are separate, and the user types live in one file (`models/userModels.js`).

**To add a new user type:**

1. Copy one object in `js/models/userModels.js` and change its values.
2. If it needs new suggestion rules, add one function in `js/services/recommender.js` and list it in `RULE_SETS`.

The welcome screen, the "User type" dropdown at the top, the suggestions panel, and storage all pick it up by themselves.

## Data

Everything is saved only in the browser (localStorage). Each user type has its own task list and activity log.
**Reset this user type's data** (bottom of the page) clears the current user type's tasks, for example between testers.

## Testing

Use [`docs/testing-sheet.md`](docs/testing-sheet.md), one sheet per tester. Test at least one person for each user type.
