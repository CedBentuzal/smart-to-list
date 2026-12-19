// DAILY SUMMARY VIEW: draws the report for the chosen day.

import { formatDate, formatTime } from '../utils/dates.js';

const LABELS = {
  added: 'Added',
  edited: 'Edited',
  deleted: 'Deleted',
  completed: 'Completed',
  reopened: 'Marked not done',
  accepted: 'Accepted suggestion',
  modified: 'Modified suggestion',
  rejected: 'Rejected suggestion',
};

export function renderSummary(s, model) {
  const box = document.getElementById('summaryBox');
  box.innerHTML = `
    <h3>Daily Summary · ${formatDate(s.dayKey)}</h3>
    <p class="muted">${model.icon} ${model.name}</p>
    <p class="summary-msg"></p>
    <div class="stats">
      ${stat(s.completed.length, 'Tasks completed')}
      ${stat(s.minutesDone, 'Minutes of work done')}
      ${stat(s.added, 'Tasks added')}
      ${stat(`${s.plannedDone} / ${s.planned}`, 'Planned tasks done')}
      ${stat(s.pendingNow, 'Pending (right now)')}
      ${stat(s.overdueNow, 'Overdue (right now)')}
    </div>
    <h4>Smart Suggestions</h4>
    <p>✓ Accepted: ${s.suggestions.accepted} &nbsp; ✎ Modified: ${s.suggestions.modified} &nbsp; ✕ Rejected: ${s.suggestions.rejected}</p>
    <h4>Completed tasks</h4>
    <ul class="plain" id="sumCompleted"></ul>
    <h4>Activity log</h4>
    <ul class="plain timeline" id="sumTimeline"></ul>`;

  box.querySelector('.summary-msg').textContent = s.message;
  fill('sumCompleted', s.completed.map((t) => `${formatTime(t.completedAt)} — ${t.title}`), 'None yet.');
  fill(
    'sumTimeline',
    [...s.timeline]
      .reverse()
      .map((a) => `${formatTime(a.at)} — ${LABELS[a.type]}: ${a.title}${a.detail ? ` (${a.detail})` : ''}`),
    'No activity on this day.'
  );
}

function stat(value, label) {
  return `<div class="stat"><b>${value}</b><span>${label}</span></div>`;
}

// textContent keeps task titles safe
function fill(listId, lines, emptyText) {
  const list = document.getElementById(listId);
  (lines.length ? lines : [emptyText]).forEach((line) => {
    const li = document.createElement('li');
    li.textContent = line;
    list.appendChild(li);
  });
}
