// Displays oversized outlined headlines for major survival events.
export function createEventCaptions() {
  const plate = document.createElement('div');
  plate.className = 'event-caption';
  plate.hidden = true;
  const title = document.createElement('strong');
  const subtitle = document.createElement('span');
  plate.append(title, subtitle);
  document.body.append(plate);
  let remaining = 0;
  return {
    show(headline, detail, duration = 4) {
      title.textContent = headline;
      subtitle.textContent = detail;
      remaining = duration;
      plate.hidden = false;
      plate.classList.remove('caption-live');
      void plate.offsetWidth;
      plate.classList.add('caption-live');
    },
    update(dt) {
      if (remaining === Infinity || plate.hidden) return;
      remaining -= dt;
      if (remaining <= 0) plate.hidden = true;
    },
  };
}
