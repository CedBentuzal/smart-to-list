// DEMO TASKS FOR TESTING
// Deadlines are set relative to today, so the demo always looks fresh.

import { addDaysKey } from '../js/utils/dates.js';

export function sampleTasks() {
  return [
    { title: 'Finish lab report', deadline: addDaysKey(1), priority: 'high', minutes: 90 },
    { title: 'Review for quiz', deadline: addDaysKey(3), priority: 'medium', minutes: 45 },
    { title: 'Reply to group chat about the project', deadline: addDaysKey(0), priority: 'low', minutes: 10 },
    { title: 'Pay electric bill', deadline: addDaysKey(-1), priority: 'medium', minutes: 15 },
    { title: 'Clean my desk', deadline: '', priority: 'low', minutes: 20 },
    { title: 'Read chapter 5 of the textbook', deadline: addDaysKey(5), priority: 'medium', minutes: 60 },
    { title: 'Go for a walk', deadline: '', priority: 'low', minutes: 30 },
    { title: 'Prepare slides for group report', deadline: addDaysKey(2), priority: 'high', minutes: 120 },
  ];
}
