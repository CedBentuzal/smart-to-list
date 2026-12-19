// APP START: connects the user model (models/), the logic (services/) and the screen (ui/).

import { USER_MODELS, getUserModel } from './models/userModels.js';
import { loadSettings, saveSettings } from './services/storage.js';
import * as tasks from './services/taskService.js';
import { getSuggestions, currentPeriod } from './services/recommender.js';
import { dailySummary } from './services/summary.js';
import { renderTaskLists } from './ui/taskView.js';
import { renderPanelControls, renderSuggestions } from './ui/suggestionView.js';
import { renderSummary } from './ui/summaryView.js';
import { sampleTasks } from '../data/sampleTasks.js';
import { todayKey, formatDate } from './utils/dates.js';

const $ = (id) => document.getElementById(id);

const settings = loadSettings();
let model = null; // the current user model
let editingId = null; // the task being edited, if any
let panelMinutes = 0; // value of the time box in the suggestions panel
let activeTab = 'pending';

// ---------- User type ----------

function chooseUserType(typeId) {
  model = getUserModel(typeId);
  settings.userType = model.id;
  saveSettings(settings);
  tasks.useProfile(model.id);
  panelMinutes = model.defaultMinutes;

  document.body.dataset.type = model.id;
  $('welcome').classList.add('hidden');
  $('main').classList.remove('hidden');
  $('typeBanner').innerHTML = `${model.icon} <b>${model.name}</b> mode. ${model.helpText}`;
  renderPanelControls(model, panelMinutes);
  cancelEdit();
  render();
}

function renderTypeSwitch() {
  const wrap = $('typeSwitch');
  wrap.innerHTML = '';
  Object.values(USER_MODELS).forEach((m) => {
    const button = document.createElement('button');
    button.className = model && model.id === m.id ? 'pill active' : 'pill';
    button.textContent = `${m.icon} ${m.name}`;
    button.onclick = () => chooseUserType(m.id);
    wrap.appendChild(button);
  });
}

function renderWelcome() {
  const wrap = $('typeCards');
  wrap.innerHTML = '';
  Object.values(USER_MODELS).forEach((m) => {
    const card = document.createElement('button');
    card.className = 'type-card';
    card.innerHTML = `
      <span class="type-icon">${m.icon}</span>
      <h3>${m.name}</h3>
      <p>${m.short}</p>
      <ul>${m.traits.map((t) => `<li>${t}</li>`).join('')}</ul>
      <span class="btn primary">This is me</span>`;
    card.onclick = () => chooseUserType(m.id);
    wrap.appendChild(card);
  });
}

// ---------- Draw everything ----------

function render() {
  const all = tasks.getTasks();
  const pending = tasks.sortTasks(all.filter((t) => !t.done), model.sortBy);
  const completed = all
    .filter((t) => t.done)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  renderTaskLists(pending, completed, { onToggle, onEdit, onDelete });

  $('showSuggestions').checked = settings.showSuggestions;
  $('suggestBody').classList.toggle('hidden', !settings.showSuggestions);
  if (settings.showSuggestions) {
    const picked = $('periodInput').value;
    const suggestions = getSuggestions(all, model, {
      minutes: panelMinutes,
      period: picked === 'auto' ? currentPeriod() : picked,
      skipIds: tasks.rejectedTodayIds(),
    });
    renderSuggestions(suggestions, model, { onAccept, onModify, onReject });
  }

  if (activeTab === 'summary') showSummary();
  renderTypeSwitch();
}

function showSummary() {
  const day = $('summaryDate').value || todayKey();
  const report = dailySummary({ tasks: tasks.getTasks(), activity: tasks.getActivity() }, day);
  renderSummary(report, model);
}

// ---------- Task actions ----------

function onToggle(id, done) {
  tasks.setDone(id, done);
  render();
}

function onDelete(id) {
  const task = tasks.getTask(id);
  if (!confirm(`Delete "${task.title}"?`)) return;
  tasks.deleteTask(id);
  if (editingId === id) cancelEdit();
  render();
}

function onEdit(id) {
  const task = tasks.getTask(id);
  editingId = id;
  $('fTitle').value = task.title;
  $('fDeadline').value = task.deadline;
  $('fPriority').value = task.priority;
  $('fMinutes').value = task.minutes;
  $('formTitle').textContent = 'Edit task';
  $('fSubmit').textContent = 'Save changes';
  $('fCancel').classList.remove('hidden');
  $('taskForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
  $('fTitle').focus();
}

function cancelEdit() {
  editingId = null;
  $('taskForm').reset();
  $('formTitle').textContent = 'Add a task';
  $('fSubmit').textContent = 'Add task';
  $('fCancel').classList.add('hidden');
}

$('taskForm').onsubmit = (e) => {
  e.preventDefault();
  const values = {
    title: $('fTitle').value,
    deadline: $('fDeadline').value,
    priority: $('fPriority').value,
    minutes: $('fMinutes').value,
  };
  if (!values.title.trim()) return;
  if (editingId) tasks.editTask(editingId, values);
  else tasks.addTask(values);
  cancelEdit();
  render();
};
$('fCancel').onclick = cancelEdit;

// ---------- Suggestion actions (the user always decides) ----------

function describePlan(p) {
  const parts = [p.date === todayKey() ? 'today' : formatDate(p.date)];
  if (p.priority) parts.push(`${p.priority} priority`);
  if (p.minutes) parts.push(`${p.minutes} min`);
  return parts.join(', ');
}

function onAccept(s) {
  tasks.applyPlan(s.taskId, s.proposal, 'accepted', describePlan(s.proposal));
  render();
}

function onModify(s, changes) {
  const plan = { ...s.proposal, ...changes };
  tasks.applyPlan(s.taskId, plan, 'modified', `changed to: ${describePlan(plan)}`);
  render();
}

function onReject(s) {
  tasks.rejectSuggestion(s.taskId);
  render();
}

// ---------- Panel controls, tabs, footer ----------

$('timeInput').oninput = (e) => {
  panelMinutes = Number(e.target.value) || model.defaultMinutes;
  render();
};
$('periodInput').onchange = render;
$('showSuggestions').onchange = (e) => {
  settings.showSuggestions = e.target.checked;
  saveSettings(settings);
  render();
};

document.querySelectorAll('.tab').forEach((button) => {
  button.onclick = () => {
    activeTab = button.dataset.tab;
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b === button));
    ['pending', 'completed', 'summary'].forEach((name) =>
      $(`tab-${name}`).classList.toggle('hidden', name !== activeTab)
    );
    if (activeTab === 'summary') showSummary();
  };
});

$('summaryDate').onchange = showSummary;
$('printSummary').onclick = () => window.print();

$('loadSamples').onclick = () => {
  tasks.addMany(sampleTasks());
  render();
};

$('resetData').onclick = () => {
  if (!confirm(`Delete all tasks and history for the ${model.name}?`)) return;
  tasks.clearAll();
  cancelEdit();
  render();
};

// ---------- Start ----------

$('summaryDate').value = todayKey();
$('summaryDate').max = todayKey();
renderWelcome();
if (settings.userType) {
  chooseUserType(settings.userType);
} else {
  $('welcome').classList.remove('hidden');
  renderTypeSwitch();
}
