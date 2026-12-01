// Tracks the five lampwright milestones and their visible rewards.
const QUESTS = [
  { id: 'lantern', title: 'Light the first lantern', reward: 'A safer first night' },
  { id: 'glowcap', title: 'Gather 3 glowcaps', reward: '+1 lamp oil' },
  { id: 'wall', title: 'Raise the thorn wall', reward: 'A stronger camp' },
  { id: 'sporemother', title: 'Survive the Sporemother', reward: 'The tide weakens' },
  { id: 'greatLamp', title: 'Rekindle the Great Lamp', reward: 'Dawn victory' },
];

export function createQuestLog() {
  const progress = Object.fromEntries(QUESTS.map(quest => [quest.id, 0]));
  const goals = { lantern: 1, glowcap: 3, wall: 3, sporemother: 1, greatLamp: 1 };
  return {
    quests: QUESTS,
    progress,
    record(id, amount = 1) {
      if (!(id in goals) || progress[id] >= goals[id]) return false;
      progress[id] = Math.min(goals[id], progress[id] + amount);
      return progress[id] === goals[id];
    },
    set(id, amount) {
      if (id in goals) progress[id] = Math.min(goals[id], Math.max(progress[id], amount));
    },
    completed(id) { return progress[id] >= goals[id]; },
    goal(id) { return goals[id]; },
  };
}
