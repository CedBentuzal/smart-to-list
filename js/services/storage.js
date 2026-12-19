// SAVE AND LOAD (browser localStorage)
// Each user type has its own task list and activity history.

const SETTINGS_KEY = 'smartTodo.settings';
const dataKey = (userType) => `smartTodo.data.${userType}`;

export function loadSettings() {
  return readJSON(SETTINGS_KEY, { userType: null, showSuggestions: true });
}

export function saveSettings(settings) {
  writeJSON(SETTINGS_KEY, settings);
}

export function loadData(userType) {
  return readJSON(dataKey(userType), { tasks: [], activity: [] });
}

export function saveData(userType, data) {
  writeJSON(dataKey(userType), data);
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked (for example in private mode). The app still works until refresh.
  }
}
