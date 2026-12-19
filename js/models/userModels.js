// THE USER MODELS
// Each object below describes one user type.
// The app reads these settings to decide how it behaves for that user:
//   - sortBy:       how the task list is ordered
//   - strategy:     which suggestion rules run (see services/recommender.js)
//   - modifyFields: what the user can change when they modify a suggestion
// To add a new user type, add one more object here. No other file needs a big change.

export const USER_MODELS = {
  planner: {
    id: 'planner',
    name: 'Structured Planner',
    icon: '🗓️',
    short: 'Likes a clear plan, deadlines, and priorities.',
    traits: [
      'Plans the day ahead',
      'Works by deadlines and priorities',
      'Wants a clear order of tasks',
    ],
    helpText:
      'Suggestions plan your day: tasks are ranked by deadline and priority, and they must fit the work time you set.',

    sortBy: 'deadline',
    strategy: 'priority',
    panelTitle: 'Your plan for today',
    timeLabel: 'Work time I plan for today (minutes)',
    defaultMinutes: 180,
    askTimeOfDay: false,
    maxSuggestions: 3,
    modifyFields: ['date', 'priority'],
    emptyText: 'No suggestions. Add tasks with deadlines, or plan more work time.',
  },

  flexible: {
    id: 'flexible',
    name: 'Flexible Doer',
    icon: '🌊',
    short: 'Decides as they go, based on free time and energy.',
    traits: [
      'Works when free time comes up',
      'Picks tasks by mood and energy',
      'Wants quick ideas, not a strict plan',
    ],
    helpText:
      'Suggestions fit the free time you have right now and the time of day. No fixed schedule.',

    sortBy: 'quickest',
    strategy: 'freeTime',
    panelTitle: 'What fits right now',
    timeLabel: 'Free time I have right now (minutes)',
    defaultMinutes: 30,
    askTimeOfDay: true,
    maxSuggestions: 3,
    modifyFields: ['minutes'],
    emptyText: 'No suggestions. Add tasks, or enter more free time.',
  },
};

export function getUserModel(id) {
  return USER_MODELS[id] || USER_MODELS.planner;
}
