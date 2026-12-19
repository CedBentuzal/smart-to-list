# Smart To-Do List: User Modeling Documentation

## Overview

The Smart To-Do List gives two user types different help from the same app: the Structured Planner gets a ranked plan for today, and the Flexible Doer gets ideas that fit their free time right now.

| Item | Details |
| --- | --- |
| Course | CS412 User Modelling (BSCD-4D) |
| Group | _(add group name and members)_ |
| Prototype | Web app made with HTML, CSS and JavaScript. Data is saved in the browser. |
| Source code | _(add GitHub repository link)_ |

Each user type is stored as one **user model** object in `js/models/userModels.js`. The app reads this object to decide how to sort tasks, which suggestion rules to run, and what the user can change in a suggestion. The "AI" is rules-based, which the task allows, and the user always makes the final decision.

## User type 1: Structured Planner

The Structured Planner wants a clear order of tasks, so the app ranks tasks by deadline and priority and builds a plan for today that fits their work time.

**Who they are:** students or workers who plan their day ahead and feel calm when every task has a deadline and a priority.

**Goals and motivations**

- Finish tasks before their deadlines.
- Feel in control by knowing what comes first.
- Avoid last-minute stress.

**Task management habits**

- Writes every task with a deadline and a priority.
- Plans the day the night before or in the morning.
- Works in set blocks of time, for example 3 hours of study.

**Preferences and interaction patterns**

- Likes lists sorted by deadline, with clear numbers (minutes, due dates).
- Checks the list several times a day and ticks tasks off.
- Wants to adjust the plan personally, such as moving a task to another day.

**Needs and potential difficulties**

- Needs help deciding what to do first when many tasks are due.
- May plan more work than one day can hold.
- May not notice that a low-priority task has become urgent.

**Preferred assistance and recommendations**

- A short "do this first today" plan of up to 3 tasks.
- A reason for each pick: due date, priority and time needed.
- Freedom to change the day or the priority before saying yes.

## User type 2: Flexible Doer

The Flexible Doer decides what to do in the moment, so the app suggests tasks that fit the free time they have right now and the time of day.

**Who they are:** students or workers with changing schedules who work when free time comes up and pick tasks by mood and energy.

**Goals and motivations**

- Get things done without a strict schedule.
- Use short free moments well, for example 30 minutes between classes.
- Feel progress through small, quick wins.

**Task management habits**

- Adds tasks quickly, often without a deadline.
- Does not plan the day ahead and chooses a task when free time comes.
- Switches tasks based on energy.

**Preferences and interaction patterns**

- Likes quick tasks shown first.
- Opens the app in short bursts, not on a schedule.
- Dislikes strict rules, many reminders and forced plans.

**Needs and potential difficulties**

- Needs help picking a task that fits the time they have now.
- Big tasks get pushed back because they never fit a short free moment.
- Low energy at night makes hard tasks feel too heavy.

**Preferred assistance and recommendations**

- A few ideas that fit the free minutes right now.
- Ideas that match the time of day: bigger tasks in the morning, quick wins at night.
- A small start on a big task when nothing else fits.
- Freedom to change the minutes or ignore the ideas.

## Side-by-side comparison

The two user types differ most in how they choose a task: the Planner decides ahead by deadline, and the Flexible Doer decides in the moment by free time.

| Area | Structured Planner | Flexible Doer |
| --- | --- | --- |
| Main goal | Meet every deadline | Use free moments well |
| Plans ahead? | Yes, the night before or in the morning | No, decides in the moment |
| Chooses tasks by | Deadline and priority | Free time and energy |
| Main difficulty | Too many tasks due at once | Big tasks keep getting pushed back |
| Wants from the app | A ranked plan for today | Ideas that fit right now |
| Can change in a suggestion | Day and priority | Minutes |

## How the user model changes the app

The same app behaves differently for each type because the screens and rules read the current user model. A change of name, picture or theme alone would not do this.

| App behavior | Structured Planner | Flexible Doer |
| --- | --- | --- |
| Suggestions panel title | "Your plan for today" | "What fits right now" |
| Time the user enters | Work time planned for today (default 180 min) | Free time right now (default 30 min) |
| Time-of-day setting | Hidden | Shown: automatic, or pick morning, afternoon or evening |
| Rules used | Priority rules: deadline + priority, fitted into the work time | Free-time rules: tasks that fit the free minutes, ordered by time of day |
| Extra rule | Due within 1 day: suggests raising the priority one level | Nothing fits: suggests a small start on the most important task |
| "Modify" lets the user change | Day and priority | Minutes |
| Pending list order | By deadline, earliest first | Quickest task first |
| Saved data | Its own task list and activity log | Its own task list and activity log |

**Example with the same 8 sample tasks:** the Planner's plan starts with the overdue "Pay electric bill" and holds 3 tasks that take 115 of the 180 planned minutes. At night, the Flexible Doer instead sees three quick tasks under 30 minutes, starting with the 10-minute "Reply to group chat".

Both types share the core features: add, edit, delete, complete, the pending and completed lists, and the daily summary. The accent color also changes (blue or teal), but only as a hint of the current mode.

**Where this lives in the code**

- `js/models/userModels.js`: the two user model objects with the settings above.
- `js/services/recommender.js`: the two rule sets; the model's `strategy` picks one.
- `js/services/taskService.js`: `sortTasks()` uses the model's `sortBy`.
- `js/ui/suggestionView.js`: shows only the Modify inputs listed in the model's `modifyFields`.

A third user type needs only one new object in `userModels.js`, plus one rule function if it needs new rules.

## Selected optional features and why

We built one Smart Suggestions panel that uses optional feature #2 for the Structured Planner and #3 for the Flexible Doer, because each one answers that user's main difficulty.

| Optional feature (task sheet) | Used? | For whom | Reason |
| --- | --- | --- | --- |
| #2 Suggest which tasks to prioritize (deadlines, workload, preferences) | Yes | Structured Planner | Their main difficulty is choosing what comes first when many tasks are due. The plan also respects their daily work time, so it covers workload. |
| #3 Recommend activities by available time or time of day | Yes | Flexible Doer | They decide in the moment, so help must fit the minutes they have now and their energy at that time of day. |
| #1 Weekly summaries and patterns | No | None | The required daily summary already shows progress for both types. |
| #4 Personalized reminders | No | None | The Flexible Doer dislikes being pushed, so reminders could feel forced. Leaving them out also keeps the prototype simple. |
| #5 Organize by urgency, importance or preference | No | None | Not needed as a separate feature: the list order already follows each user model (deadline first or quickest first). |
| #6 Completed goals and recurring unfinished tasks | No | None | The daily summary already lists completed and overdue tasks. |

**Why one panel instead of many features**

- Each user gets the one kind of help that fits their main difficulty.
- One place for help is easier to learn during testing.
- Fewer automatic features means fewer interruptions, so the user stays in control.

## Suggestion rules (the "AI")

The suggestions come from simple, fixed rules, not a trained model, which the task sheet allows.

**Structured Planner: priority rules**

1. Give each pending task a score: deadline points + priority points (table below).
2. Sort the tasks from the highest score.
3. Add tasks to today's plan until the planned work time is full, with at most 3 suggestions.
4. If a task is due within 1 day (or overdue) and is not high priority, suggest raising its priority one level.

| Condition | Points |
| --- | --- |
| Overdue | 50 |
| Due today | 40 |
| Due tomorrow | 30 |
| Due in 2 to 3 days | 20 |
| Due in 4 to 7 days | 10 |
| No deadline, or due later | 0 |
| High priority | 30 |
| Medium priority | 20 |
| Low priority | 10 |

Example: "Finish lab report" is due tomorrow (30) and high priority (30), so it scores 60 points.

**Flexible Doer: free-time rules**

1. Keep only the tasks that fit the free minutes the user entered.
2. Order them by the time of day (table below) and show up to 3.
3. If nothing fits, suggest starting the most important task for the free minutes only.

| Time of day | Order | Reason shown to the user |
| --- | --- | --- |
| Morning (before 12 PM) | Biggest task that fits first | good time for a bigger task |
| Afternoon (12 PM to 6 PM) | Highest priority first | important tasks first |
| Evening (after 6 PM) | Quickest task first | a quick, easy win |

**Rules for both types**

- A task the user already accepted for today or a later day is not suggested again.
- A task the user rejected today is not suggested again that day.
- Each suggestion shows its reasons in a "Why:" line.

## Design for user autonomy

The app suggests but never decides: no task changes until the user clicks Accept or saves a Modify.

| Design choice | How it keeps the user in control |
| --- | --- |
| Accept, Modify and Reject on every suggestion | The user makes the final choice every time. |
| Modify before accepting | The user can change the day and priority (Planner) or the minutes (Flexible) instead of taking the suggestion as it is. |
| "Why:" line on each suggestion | The user can judge whether the reason fits their situation. |
| Rejected suggestions stay away for the day | The app respects a "no" and does not keep pushing. |
| "Show suggestions" checkbox | The user can turn the help off completely. |
| The user picks their own type and can switch | The app does not label the user; the user chooses. |
| Activity log and summary counts | The user can see every decision they made: accepted, modified and rejected. |

**Possible limits to check during testing**

- The order of the suggestions can still nudge choices, since people may accept the first one.
- Users cannot edit the rules themselves, only the time box and the Modify fields.

## Required features checklist

All five required features are in the prototype.

| Required feature | Where it is in the app |
| --- | --- |
| 1. Add, edit, delete and mark tasks as completed | "Add a task" form, Edit and Delete buttons, and a checkbox on each task |
| 2. Show pending and completed tasks | Pending and Completed tabs, with a progress bar |
| 3. Summary report (at least daily) | Daily Summary tab: pick any day to see completed tasks, minutes of work, suggestion decisions and the activity log; print or save as PDF |
| 4. Two user types that change the app's behavior | Structured Planner and Flexible Doer (see "How the user model changes the app") |
| 5. Accept, reject or modify AI suggestions | Buttons on every suggestion; nothing changes without the user's click |
