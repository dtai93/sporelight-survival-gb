// Projects short character dialogue above actors in the world.
import * as THREE from 'three';

export function createSpeechBubbles() {
  const entries = [];
  function make(name, color) {
    const bubble = document.createElement('div');
    bubble.className = `speech-bubble ${name.toLowerCase()}`;
    bubble.style.setProperty('--speaker-color', color);
    const portrait = document.createElement('strong');
    portrait.className = 'speech-portrait';
    portrait.textContent = name[0];
    const label = document.createElement('b');
    label.textContent = name;
    const line = document.createElement('span');
    bubble.append(portrait, label, line);
    bubble.hidden = true;
    bubble.style.display = 'none';
    document.body.append(bubble);
    const entry = { bubble, line, actor: null, height: 3.2, point: new THREE.Vector3() };
    entries.push(entry);
    return {
      show(actor, text, height = 3.2) {
        entry.actor = actor;
        entry.height = height;
        line.textContent = text;
        bubble.hidden = false;
        bubble.style.display = 'block';
      },
    };
  }
  const wren = make('WREN', '#ec9b4d');
  const pell = make('PELL', '#a8e688');
  return {
    wren: wren.show,
    pell: pell.show,
    render(camera) {
      for (const entry of entries) {
        if (!entry.actor || entry.bubble.hidden) continue;
        entry.point.copy(entry.actor.position);
        entry.point.y += entry.height;
        entry.point.project(camera);
        const x = (entry.point.x * 0.5 + 0.5) * innerWidth;
        const y = (-entry.point.y * 0.5 + 0.5) * innerHeight;
        entry.bubble.style.left = `${x}px`;
        entry.bubble.style.top = `${y}px`;
        entry.bubble.style.display = entry.point.z < 1 ? 'block' : 'none';
      }
    },
  };
}
