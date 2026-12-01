// Shows the coming five-night threat schedule and highlights tonight.
const NIGHTS = [
  ['N1', 'CLEAR', 'Mothwings'],
  ['N2', 'RAIN', 'Thornback'],
  ['N3', 'BOSS', 'Sporemother'],
  ['N4', 'SPORE STORM', '2 Thornbacks'],
  ['N5', 'BOSS', 'Sporemother'],
];

export function createTideForecast() {
  const panel = document.createElement('section');
  panel.className = 'plate tide-forecast';
  panel.innerHTML = `<b>5-NIGHT TIDE FORECAST</b><div class="forecast-list">${NIGHTS.map(([night, weather, threat], index) =>
    `<article data-night="${index + 1}"><strong>${night}</strong><span>${weather}</span><small>${threat}</small></article>`,
  ).join('')}</div>`;
  document.body.append(panel);
  return {
    update(day, phase) {
      for (const entry of panel.querySelectorAll('[data-night]')) {
        const night = Number(entry.dataset.night);
        entry.classList.toggle('tonight', night === day && (phase === 'DUSK' || phase === 'NIGHT'));
        entry.classList.toggle('passed', night < day);
      }
    },
  };
}
