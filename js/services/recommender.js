// RULES-BASED "AI" SUGGESTIONS
// The user model decides which rule set runs:
//   Structured Planner -> priorityRules (deadline + priority + planned work time)
//   Flexible Doer      -> freeTimeRules (free time right now + time of day)
// A suggestion is only an idea. Nothing changes until the user clicks Accept or Modify.

import { PRIORITY_RANK } from './taskService.js';
import { todayKey, daysUntil, dueText } from '../utils/dates.js';

const RULE_SETS = {
  priority: priorityRules,
  freeTime: freeTimeRules,
};

// Returns a list of suggestions: { taskId, text, reasons[], proposal: { date, priority, minutes } }
export function getSuggestions(tasks, model, { minutes, period, skipIds }) {
  const today = todayKey();
  const candidates = tasks.filter(
    (t) =>
      !t.done &&
      !skipIds.has(t.id) && // the user rejected it today
      !(t.plan && t.plan.date >= today) // the user already planned it
  );
  return RULE_SETS[model.strategy](candidates, model, { minutes, period });
}

export function currentPeriod(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

// ---------- Structured Planner ----------

function priorityRules(tasks, model, { minutes }) {
  const ranked = tasks
    .map((task) => ({ task, score: urgencyPoints(task) + PRIORITY_RANK[task.priority] * 10 }))
    .sort((a, b) => b.score - a.score);

  const picks = [];
  let used = 0;
  for (const { task } of ranked) {
    if (picks.length === model.maxSuggestions) break;
    if (used + task.minutes > minutes) continue; // keep the day inside the planned work time
    used += task.minutes;
    picks.push(plannerSuggestion(task, used, minutes));
  }
  return picks;
}

function urgencyPoints(task) {
  const days = daysUntil(task.deadline);
  if (days === null) return 0;
  if (days < 0) return 50; // overdue
  if (days === 0) return 40;
  if (days === 1) return 30;
  if (days <= 3) return 20;
  if (days <= 7) return 10;
  return 0;
}

const NEXT_LEVEL = { low: 'medium', medium: 'high', high: 'high' };

function plannerSuggestion(task, used, limit) {
  const days = daysUntil(task.deadline);
  // Rule: due within 1 day (or overdue) -> suggest raising the priority one level
  const raise = days !== null && days <= 1 && task.priority !== 'high';
  const priority = raise ? NEXT_LEVEL[task.priority] : task.priority;

  const reasons = [];
  if (days !== null) reasons.push(dueText(task.deadline));
  reasons.push(`${task.priority} priority`);
  reasons.push(`takes ~${task.minutes} min (${used} of ${limit} min planned)`);
  if (raise) reasons.push(`due soon, so we suggest ${priority} priority`);

  return {
    taskId: task.id,
    text: raise
      ? `Do "${task.title}" today and raise it to ${priority} priority`
      : `Do "${task.title}" today`,
    reasons,
    proposal: { date: todayKey(), priority, minutes: null },
  };
}

// ---------- Flexible Doer ----------

const PERIOD_ORDER = {
  morning: (a, b) => b.minutes - a.minutes, // fresh energy: bigger task first
  afternoon: (a, b) =>
    PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority] || a.minutes - b.minutes, // important first
  evening: (a, b) => a.minutes - b.minutes, // low energy: quick wins first
};

const PERIOD_REASON = {
  morning: 'morning: good time for a bigger task',
  afternoon: 'afternoon: important tasks first',
  evening: 'evening: a quick, easy win',
};

function freeTimeRules(tasks, model, { minutes, period }) {
  const picks = tasks
    .filter((t) => t.minutes <= minutes)
    .sort(PERIOD_ORDER[period])
    .slice(0, model.maxSuggestions)
    .map((task) => ({
      taskId: task.id,
      text: `Do "${task.title}" now (~${task.minutes} min)`,
      reasons: [`fits your ${minutes} free minutes`, PERIOD_REASON[period]],
      proposal: { date: todayKey(), priority: null, minutes: task.minutes },
    }));

  // Rule: nothing fits -> suggest a small start on the most important task
  if (picks.length === 0 && tasks.length > 0) {
    const task = [...tasks].sort((a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority])[0];
    picks.push({
      taskId: task.id,
      text: `Start "${task.title}" for ${minutes} min`,
      reasons: [`takes ~${task.minutes} min, more than your free time`, 'a small start still counts'],
      proposal: { date: todayKey(), priority: null, minutes },
    });
  }
  return picks;
}
