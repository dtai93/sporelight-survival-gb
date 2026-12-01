// Builds the title, pause, failure, and victory overlays.
export function createScreens({ onStart, onDailySeed, onRetry, onResume }) {
  const overlay = document.createElement('div');
  overlay.className = 'screen-overlay';
  overlay.hidden = true;
  document.body.append(overlay);

  function show(mode, title, lines, actions) {
    overlay.replaceChildren();
    overlay.className = `screen-overlay ${mode}`;
    const panel = document.createElement('section');
    panel.className = 'screen-panel plate';
    const heading = document.createElement('h1');
    heading.textContent = title;
    panel.append(heading);
    for (const text of lines) {
      const line = document.createElement('p');
      line.textContent = text;
      panel.append(line);
    }
    const buttons = document.createElement('div');
    buttons.className = 'screen-actions';
    for (const [label, action] of actions) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', action, { once: true });
      buttons.append(button);
    }
    panel.append(buttons);
    overlay.append(panel);
    overlay.hidden = false;
  }

  return {
    showTitle(seed) {
      show('title-screen', 'SPORELIGHT', [
        'SURVIVE THE SPORE TIDE',
        'WASD move · Shift sprint · Click gather or fight · B build · E eat',
        'At dusk, retreat to light. Glowcaps can feed you or fuel a lantern.',
        `WORLD SEED ${seed}`,
      ], [['START FORAGING', onStart], ['DAILY SEED', onDailySeed]]);
    },
    showPause() {
      show('pause-screen', 'PAUSED', ['The tide waits beyond the light.'], [['RESUME', onResume]]);
    },
    showFailure(night, time) {
      document.body.classList.add('dead');
      show('failure-screen', 'THE TIDE TOOK YOU', [`Night ${night} · ${time}`, 'Your trail ends in the Mycel Wood.'], [['RETRY', onRetry]]);
    },
    showVictory(seed) {
      show('victory-screen', '5 NIGHTS SURVIVED', [`Dawn held · ${seed}`, 'The spore tide breaks against your lantern line.'], [['PLAY AGAIN', onRetry]]);
    },
    hide() { overlay.hidden = true; },
  };
}
