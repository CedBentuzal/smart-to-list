// TASK LISTS: draws the Pending and Completed lists and the progress bar.

import { dueText, formatDate, formatDateTime, todayKey } from '../utils/dates.js';

export function renderTaskLists(pending, completed, handlers) {
  fillList('pendingList', pending, handlers, 'No pending tasks. Add one above.');
  fillList('completedList', completed, handlers, 'Nothing completed yet.');
  document.getElementById('pendingCount').textContent = `(${pending.length})`;
  document.getElementById('completedCount').textContent = `(${completed.length})`;

  const total = pending.length + completed.length;
  const percent = total ? Math.round((completed.length / total) * 100) : 0;
  document.getElementById('progressBar').style.width = `${percent}%`;
  document.getElementById('progressText').textContent =
    `${completed.length} of ${total} tasks done (${percent}%)`;
}

function fillList(listId, tasks, handlers, emptyText) {
  const list = document.getElementById(listId);
  list.innerHTML = '';
  if (tasks.length === 0) {
    list.innerHTML = `<li class="empty">${emptyText}</li>`;
    return;
  }
  tasks.forEach((task) => list.appendChild(taskItem(task, handlers)));
}

function taskItem(task, { onToggle, onEdit, onDelete }) {
  const li = document.createElement('li');
  li.className = task.done ? 'task done' : 'task';
  li.innerHTML = `
    <input type="checkbox" ${task.done ? 'checked' : ''} aria-label="Mark as done">
    <div class="task-main">
      <span class="task-title"></span>
      <div class="badges">${badges(task)}</div>
    </div>
    <div class="task-actions">
      ${task.done ? '' : '<button class="btn small" data-act="edit">Edit</button>'}
      <button class="btn small danger" data-act="delete">Delete</button>
    </div>`;
  li.querySelector('.task-title').textContent = task.title; // textContent keeps user text safe
  li.querySelector('input').onchange = (e) => onToggle(task.id, e.target.checked);
  li.querySelector('[data-act="delete"]').onclick = () => onDelete(task.id);
  const editButton = li.querySelector('[data-act="edit"]');
  if (editButton) editButton.onclick = () => onEdit(task.id);
  return li;
}

function badges(task) {
  const list = [];
  if (task.done) {
    list.push(`<span class="badge">✔ Done ${formatDateTime(task.completedAt)}</span>`);
  } else {
    if (task.plan) {
      const day = task.plan.date === todayKey() ? 'Today' : formatDate(task.plan.date);
      const time = task.plan.minutes ? ` · ${task.plan.minutes} min` : '';
      list.push(`<span class="badge plan">📌 Planned: ${day}${time}</span>`);
    }
    if (task.deadline) {
      const late = dueText(task.deadline).startsWith('overdue');
      list.push(`<span class="badge${late ? ' late' : ''}">⏰ ${dueText(task.deadline)}</span>`);
    }
  }
  list.push(`<span class="badge p-${task.priority}">${task.priority}</span>`);
  list.push(`<span class="badge">~${task.minutes} min</span>`);
  return list.join('');
}
