// Tracks title, play, pause, failure, ledger, and victory transitions.
export function createGameState(ledger) {
  let mode = 'title';

  return {
    get mode() { return mode; },
    get playing() { return mode === 'playing'; },
    start() { if (mode === 'title') mode = 'playing'; },
    togglePause() {
      if (mode === 'playing') mode = 'paused';
      else if (mode === 'paused') mode = 'playing';
    },
    continueLedger() { if (mode === 'ledger') mode = 'playing'; },
    update(dt, time, safe, stats, inventory) {
      if (mode !== 'playing') return null;
      if (stats.health <= 0) {
        mode = 'failed';
        return { type: 'failed', night: ledger.nights + 1, time: `${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}` };
      }
      const report = ledger.update(dt, time.phase, safe, stats, inventory);
      if (!report) return null;
      mode = report.nights >= 5 ? 'victory' : 'ledger';
      return { type: mode, report };
    },
  };
}
