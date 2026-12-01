// Lets the player eat a glowcap or burn it for extra light.
export function createChoiceCard(onChoose) {
  const card = document.createElement('section');
  card.id = 'glowcapChoice';
  card.className = 'plate glowcap-choice';
  card.hidden = true;
  card.innerHTML = '<b>GLOWCAP · CHOOSE</b><button type="button" data-choice="eat">EAT IT <strong>+30 HUNGER</strong><small>Q</small></button><button type="button" data-choice="burn">BURN IT <strong>+90s LIGHT · +2 RADIUS</strong><small>E</small></button>';
  document.body.append(card);
  let active = false;
  const choose = choice => {
    if (!active) return false;
    active = false;
    card.hidden = true;
    onChoose(choice);
    return true;
  };
  for (const button of card.querySelectorAll('button')) {
    button.addEventListener('click', () => choose(button.dataset.choice));
  }
  return {
    show(shotPosition = false) {
      active = true;
      card.classList.toggle('shot-position', shotPosition);
      card.hidden = false;
    },
    isOpen() { return active; },
    choose,
  };
}
