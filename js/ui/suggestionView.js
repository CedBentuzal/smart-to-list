// SMART SUGGESTIONS PANEL: draws each suggestion with Accept / Modify / Reject.

import { todayKey } from '../utils/dates.js';

// Inputs shown when the user clicks Modify. The user model decides which ones appear.
const MODIFY_INPUTS = {
  date: (p) =>
    `<label>Day <input type="date" name="date" value="${p.date}" min="${todayKey()}" required></label>`,
  priority: (p) =>
    `<label>Priority <select name="priority">${['low', 'medium', 'high']
      .map((v) => `<option value="${v}"${v === p.priority ? ' selected' : ''}>${v}</option>`)
      .join('')}</select></label>`,
  minutes: (p) =>
    `<label>Minutes <input type="number" name="minutes" value="${p.minutes}" min="5" step="5" required></label>`,
};

// Title, time box and time-of-day box change with the user model
export function renderPanelControls(model, minutes) {
  document.getElementById('panelTitle').textContent = `💡 ${model.panelTitle}`;
  document.getElementById('timeLabel').textContent = model.timeLabel;
  document.getElementById('timeInput').value = minutes;
  document.getElementById('periodWrap').classList.toggle('hidden', !model.askTimeOfDay);
}

export function renderSuggestions(suggestions, model, { onAccept, onModify, onReject }) {
  const list = document.getElementById('suggestList');
  list.innerHTML = '';
  if (suggestions.length === 0) {
    list.innerHTML = `<li class="empty">${model.emptyText}</li>`;
    return;
  }

  suggestions.forEach((s) => {
    const li = document.createElement('li');
    li.className = 'suggestion';
    li.innerHTML = `
      <p class="s-text"></p>
      <p class="s-why"></p>
      <div class="s-actions">
        <button class="btn primary small" data-act="accept">✓ Accept</button>
        <button class="btn small" data-act="modify">✎ Modify</button>
        <button class="btn small danger" data-act="reject">✕ Reject</button>
      </div>
      <form class="s-modify hidden">
        ${model.modifyFields.map((field) => MODIFY_INPUTS[field](s.proposal)).join('')}
        <button class="btn primary small" type="submit">Save</button>
        <button class="btn small" type="button" data-act="cancel">Cancel</button>
      </form>`;
    li.querySelector('.s-text').textContent = s.text;
    li.querySelector('.s-why').textContent = `Why: ${s.reasons.join(' · ')}`;

    const actions = li.querySelector('.s-actions');
    const form = li.querySelector('form');
    const showForm = (show) => {
      form.classList.toggle('hidden', !show);
      actions.classList.toggle('hidden', show);
    };

    li.querySelector('[data-act="accept"]').onclick = () => onAccept(s);
    li.querySelector('[data-act="reject"]').onclick = () => onReject(s);
    li.querySelector('[data-act="modify"]').onclick = () => showForm(true);
    li.querySelector('[data-act="cancel"]').onclick = () => showForm(false);
    form.onsubmit = (e) => {
      e.preventDefault();
      const changes = Object.fromEntries(new FormData(form));
      if (changes.minutes) changes.minutes = Number(changes.minutes);
      onModify(s, changes);
    };
    list.appendChild(li);
  });
}
