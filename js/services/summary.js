// DAILY SUMMARY REPORT
// Built from the recorded activity log, for one day.

import { todayKey, toDateKey, daysUntil } from '../utils/dates.js';

export function dailySummary({ tasks, activity }, dayKey = todayKey()) {
  const events = activity.filter((a) => a.day === dayKey);
  const count = (type) => events.filter((a) => a.type === type).length;

  const pending = tasks.filter((t) => !t.done);
  const completed = tasks.filter((t) => t.done && toDateKey(new Date(t.completedAt)) === dayKey);
  const planned = tasks.filter((t) => t.plan && t.plan.date === dayKey);

  return {
    dayKey,
    completed,
    minutesDone: completed.reduce((sum, t) => sum + t.minutes, 0),
    added: count('added'),
    planned: planned.length,
    plannedDone: planned.filter((t) => t.done).length,
    pendingNow: pending.length,
    overdueNow: pending.filter((t) => t.deadline && daysUntil(t.deadline) < 0).length,
    suggestions: {
      accepted: count('accepted'),
      modified: count('modified'),
      rejected: count('rejected'),
    },
    timeline: events,
    message: makeMessage(completed.length, pending.length),
  };
}

function makeMessage(done, pending) {
  const tasksWord = (n) => `${n} task${n === 1 ? '' : 's'}`;
  if (done === 0 && pending === 0) return 'No tasks yet.';
  if (done === 0) return `No tasks completed on this day. ${tasksWord(pending)} pending.`;
  if (pending === 0) return `You completed ${tasksWord(done)}. No pending tasks left.`;
  return `You completed ${tasksWord(done)}. ${tasksWord(pending)} still pending.`;
}
