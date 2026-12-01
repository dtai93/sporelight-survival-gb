// Shows Pell's compact quest tracker and a detailed quest log on demand.
export function createQuestPanel(log) {
  const tracker = document.createElement('section');
  tracker.className = 'quest-tracker plate';
  tracker.setAttribute('aria-label', 'Quest tracker');
  const panel = document.createElement('section');
  panel.className = 'quest-full plate';
  panel.hidden = true;
  document.body.append(tracker, panel);

  function render() {
    const active = log.quests.find(quest => !log.completed(quest.id));
    tracker.innerHTML = `<b>PELL'S QUEST · J</b><span>${active ? active.title : 'All promises kept'}</span><strong>${active ? `${log.progress[active.id]}/${log.goal(active.id)}` : '5/5'}</strong>`;
    panel.innerHTML = `<header><b>OLD PELL'S QUEST LOG</b><span>J · CLOSE</span></header>${log.quests.map((quest, index) => {
      const done = log.completed(quest.id);
      return `<article class="${done ? 'done' : ''}"><i>${done ? '✓' : index + 1}</i><div><b>${quest.title}</b><small>${quest.reward}</small></div><strong>${log.progress[quest.id]}/${log.goal(quest.id)}</strong></article>`;
    }).join('')}`;
  }
  render();
  return {
    toggle() { panel.hidden = !panel.hidden; },
    render,
  };
}
