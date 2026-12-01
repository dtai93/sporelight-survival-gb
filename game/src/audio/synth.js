// Synthesizes gameplay sound effects and the reactive tide drone.
const SOUNDS = {
  chop: [180, 92, 0.12, 'triangle'],
  mine: [260, 120, 0.15, 'triangle'],
  pickup: [620, 1040, 0.16, 'sine'],
  hit: [150, 58, 0.2, 'sawtooth'],
  build: [330, 520, 0.2, 'triangle'],
  eat: [480, 720, 0.14, 'sine'],
  light: [390, 780, 0.24, 'sine'],
  dawn: [440, 880, 0.75, 'sine'],
  flutter: [700, 530, 0.12, 'sine'],
  charge: [95, 48, 0.36, 'sawtooth'],
};

export function createSynth() {
  let context = null;
  let master = null;
  let drone = null;
  let droneGain = null;
  let muted = false;
  let tideLevel = 0;

  function unlock() {
    if (!context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      context = new AudioContextClass();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.55;
      master.connect(context.destination);
      drone = context.createOscillator();
      drone.type = 'sine';
      drone.frequency.value = 42;
      droneGain = context.createGain();
      droneGain.gain.value = 0;
      drone.connect(droneGain);
      droneGain.connect(master);
      drone.start();
      droneGain.gain.setTargetAtTime(tideLevel * 0.065, context.currentTime, 0.8);
    }
    if (context.state === 'suspended') context.resume();
  }

  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });

  return {
    play(name) {
      const sound = SOUNDS[name];
      if (!sound || !context || muted) return;
      const [startFrequency, endFrequency, duration, type] = sound;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const now = context.currentTime;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(startFrequency, now);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + duration);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(0.24, now + 0.018);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
    },
    setTide(active, strength = 1) {
      tideLevel = active ? Math.max(0, Math.min(1, strength)) : 0;
      if (droneGain && context) {
        droneGain.gain.setTargetAtTime(tideLevel * 0.065, context.currentTime, 0.8);
      }
    },
    toggleMuted() {
      muted = !muted;
      if (master && context) master.gain.setTargetAtTime(muted ? 0 : 0.55, context.currentTime, 0.04);
      return muted;
    },
  };
}
