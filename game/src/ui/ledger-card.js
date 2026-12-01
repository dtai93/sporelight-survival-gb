// Displays the nightly report and five-night victory receipt.
export function createLedgerCard(onContinue) {
  const card = document.createElement('section');
  card.className = 'runtime-ledger plate';
  card.hidden = true;
  document.body.append(card);
  return {
    show(report) {
      const nights = Array.from({ length: 5 }, (_, index) =>
        index < report.nights ? `<b> N${index + 1} ✓</b>` : `<span> N${index + 1} ·</span>`,
      ).join('');
      card.innerHTML = `<b class="ledger-heading">NIGHT ${report.nights} LEDGER</b>
        <strong>${report.lightPercent}% OF NIGHT IN LIGHT</strong>
        <span>GLOWCAPS EATEN ${report.glowcapsEaten} · BURNED ${report.glowcapsBurned}</span>
        <span>WALLS BROKEN ${report.wallsBroken} · CREATURES DRIVEN OFF ${report.creaturesDrivenOff}</span>
        <span>FOOD LEFT ${report.foodLeft} · SEED ${report.seed}</span>
        <div class="runtime-strip">${nights}</div>
        <button type="button">CONTINUE AT DAWN</button>`;
      card.hidden = false;
      card.querySelector('button').addEventListener('click', () => {
        card.hidden = true;
        onContinue();
      }, { once: true });
    },
    hide() { card.hidden = true; },
  };
}
