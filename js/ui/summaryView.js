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
    <h3>Daily Summary: ${formatDate(s.dayKey)}</h3>
    <p class="muted">User type: ${model.name}</p>
    <p class="summary-msg"></p>
    <table class="report">
      ${row('Tasks completed', s.completed.length)}
      ${row('Minutes of work done', s.minutesDone)}
      ${row('Tasks added', s.added)}
      ${row('Planned tasks done', `${s.plannedDone} of ${s.planned}`)}
      ${row('Pending (right now)', s.pendingNow)}
      ${row('Overdue (right now)', s.overdueNow)}
      ${row('Suggestions accepted', s.suggestions.accepted)}
      ${row('Suggestions modified', s.suggestions.modified)}
      ${row('Suggestions rejected', s.suggestions.rejected)}
    </table>
    <h4>Completed tasks</h4>
    <ul class="plain" id="sumCompleted"></ul>
    <h4>Activity log</h4>
    <ul class="plain timeline" id="sumTimeline"></ul>`;

  box.querySelector('.summary-msg').textContent = s.message;
  fill('sumCompleted', s.completed.map((t) => `${formatTime(t.completedAt)} - ${t.title}`), 'None yet.');
  fill(
    'sumTimeline',
    [...s.timeline]
      .reverse()
      .map((a) => `${formatTime(a.at)} - ${LABELS[a.type]}: ${a.title}${a.detail ? ` (${a.detail})` : ''}`),
    'No activity on this day.'
  );
}

function row(label, value) {
  return `<tr><th>${label}</th><td>${value}</td></tr>`;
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
