// TASK LOGIC: add, edit, delete, complete, plus the activity log.
// No HTML here. The ui/ files draw the screen.

import { loadData, saveData } from './storage.js';
import { todayKey } from '../utils/dates.js';

export const PRIORITY_RANK = { low: 1, medium: 2, high: 3 };

let userType = null;
let data = { tasks: [], activity: [] };

// Load the task list of one user type
export function useProfile(type) {
  userType = type;
  data = loadData(type);
}

export const getTasks = () => data.tasks;
export const getActivity = () => data.activity;
export const getTask = (id) => data.tasks.find((t) => t.id === id);

export function addTask({ title, deadline, priority, minutes }) {
  const task = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    title: title.trim(),
    deadline: deadline || '',
    priority: priority || 'medium',
    minutes: Number(minutes) || 30,
    done: false,
    createdAt: new Date().toISOString(),
    completedAt: null,
    plan: null, // set ONLY when the user accepts or modifies a suggestion
  };
  data.tasks.push(task);
  log('added', task);
  save();
}

export function editTask(id, { title, deadline, priority, minutes }) {
  const task = getTask(id);
  if (!task) return;
  task.title = title.trim();
  task.deadline = deadline || '';
  task.priority = priority;
  task.minutes = Number(minutes) || task.minutes;
  log('edited', task);
  save();
}

export function deleteTask(id) {
  const task = getTask(id);
  if (!task) return;
  data.tasks = data.tasks.filter((t) => t.id !== id);
  log('deleted', task);
  save();
}

export function setDone(id, done) {
  const task = getTask(id);
  if (!task) return;
  task.done = done;
  task.completedAt = done ? new Date().toISOString() : null;
  log(done ? 'completed' : 'reopened', task);
  save();
}

// Runs ONLY after the user clicks Accept, or saves a Modify.
// decision = 'accepted' or 'modified'
export function applyPlan(id, { date, priority, minutes }, decision, detail) {
  const task = getTask(id);
  if (!task) return;
  task.plan = { date, minutes: minutes ? Number(minutes) : null };
  if (priority) task.priority = priority;
  log(decision, task, detail);
  save();
}

export function rejectSuggestion(id) {
  const task = getTask(id);
  if (!task) return;
  log('rejected', task);
  save();
}

// Tasks the user rejected today, so the app does not suggest them again today
export function rejectedTodayIds() {
  const today = todayKey();
  return new Set(
    data.activity.filter((a) => a.type === 'rejected' && a.day === today).map((a) => a.taskId)
  );
}

// Order the task list using the user model's "sortBy" setting.
// Tasks the user planned for today always come first.
export function sortTasks(tasks, sortBy) {
  const today = todayKey();
  const plannedFirst = (t) => (t.plan && t.plan.date === today ? 0 : 1);
  const byDeadline = (a, b) =>
    (a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31') ||
    PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
  const byQuickest = (a, b) => a.minutes - b.minutes;
  const compare = sortBy === 'quickest' ? byQuickest : byDeadline;
  return [...tasks].sort((a, b) => plannedFirst(a) - plannedFirst(b) || compare(a, b));
}

export function addMany(list) {
  list.forEach((item) => addTask(item));
}

export function clearAll() {
  data = { tasks: [], activity: [] };
  save();
}

// Every action is recorded. The daily summary is built from this log.
function log(type, task, detail = '') {
  data.activity.push({
    at: new Date().toISOString(),
    day: todayKey(), // local date, used by the daily summary
    type,
    taskId: task.id,
    title: task.title,
    detail,
  });
}

function save() {
  saveData(userType, data);
}
