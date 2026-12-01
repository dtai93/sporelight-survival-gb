// Selects the deterministic daily weather event and presents its survival effect.
const DETAILS = {
  CLEAR: ['CLEAR SKIES', 'Forage freely · no lamp penalty'],
  RAIN: ['RAIN', 'Lantern fuel burns 25% faster'],
  SPORE_STORM: ['SPORE STORM', 'Tide surges · violet rain · lamps drain faster'],
};

export function createWeatherEvents() {
  const plate = document.createElement('aside');
  plate.className = 'plate weather-event';
  plate.innerHTML = '<b></b><span></span>';
  document.body.append(plate);
  let active = '';
  return {
    update(time, forced = null) {
      const event = forced || (time.phase === 'DUSK' || time.phase === 'NIGHT'
        ? time.day === 3 || time.day === 5 ? 'SPORE_STORM' : time.day % 2 === 0 ? 'RAIN' : 'CLEAR'
        : 'CLEAR');
      if (!DETAILS[event]) throw new Error(`Unknown weather event: ${event}`);
      active = event;
      plate.className = `plate weather-event ${event.toLowerCase().replace('_', '-')}`;
      plate.querySelector('b').textContent = event.replace('_', ' ');
      plate.querySelector('span').textContent = DETAILS[event][1];
      return active;
    },
    current() { return active; },
  };
}
