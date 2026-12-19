// TASK LISTS: draws the Pending and Completed lists and the progress bar.

import { dueText, formatDate, formatDateTime, todayKey } from '../utils/dates.js';

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export function renderTaskLists(pending, completed, handlers) {
  fillList('pendingList', pending, handlers, 'No pending tasks.');
  fillList('completedList', completed, handlers, 'No completed tasks yet.');
  document.getElementById('pendingCount').textContent = `(${pending.length})`;
  document.getElementById('completedCount').textContent = `(${completed.length})`;

  const total = pending.length + completed.length;
  const percent = total ? Math.round((completed.length / total) * 100) : 0;
  document.getElementById('progressBar').value = percent;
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
      <div class="task-title"></div>
      <div class="meta">${meta(task)}</div>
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

// One line of details under the title, for example: "Due tomorrow | High priority | 90 min"
function meta(task) {
  const parts = [];
  if (task.done) {
    parts.push(`Done ${formatDateTime(task.completedAt)}`);
  } else {
    if (task.plan) {
      const day = task.plan.date === todayKey() ? 'today' : formatDate(task.plan.date);
      const time = task.plan.minutes ? ` (${task.plan.minutes} min)` : '';
      parts.push(`<span class="plan">Planned for ${day}${time}</span>`);
    }
    if (task.deadline) {
      const due = capitalize(dueText(task.deadline));
      parts.push(due.startsWith('Overdue') ? `<span class="late">${due}</span>` : due);
    }
  }
  parts.push(`${capitalize(task.priority)} priority`);
  parts.push(`${task.minutes} min`);
  return parts.join(' | ');
}
