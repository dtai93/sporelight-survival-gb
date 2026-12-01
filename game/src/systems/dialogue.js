// Routes notable survival events to brief character dialogue.
export function createDialogue(bubbles, wren, pell) {
  const spoken = new Set();
  const lines = {
    dusk: ['Back to the light — NOW!', 'Hold the line, child!'],
    boss: ['That heart! Strike when it glows!', 'The Sporemother wakes! Guard the lamp!'],
    quest: ['One promise kept. Keep moving!', 'Good work, child. The wood remembers.'],
    lowHealth: ['I need the light. I need it now!', 'Stay inside the ring, Wren!'],
    glowcap: ['Eat it, or feed the lantern. Choose!', 'A rare glowcap. Its light can save us.'],
  };
  return {
    trigger(event) {
      if (spoken.has(event) || !lines[event]) return;
      spoken.add(event);
      const [wrenLine, pellLine] = lines[event];
      if (wrenLine) bubbles.wren(wren, wrenLine, 3.5, 4.5);
      if (pellLine) bubbles.pell(pell, pellLine, 3.8, 4.5);
    },
  };
}
