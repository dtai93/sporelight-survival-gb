import * as THREE from 'three';
import { DAY_LENGTH } from '../core/config.js';

const palette = {
  day: new THREE.Color('#a5bdad'),
  dusk: new THREE.Color('#db886f'),
  night: new THREE.Color('#222c55'),
  dawn: new THREE.Color('#f0b37e'),
};

export function createDayNightCycle(scene, sun, initialSeconds = 0) {
  let seconds = initialSeconds;
  const color = new THREE.Color();
  return {
    update(dt) {
      seconds += dt;
      const time = seconds % DAY_LENGTH;
      const day = Math.floor(seconds / DAY_LENGTH) + 1;
      let phase;
      let hour;
      if (time < 210) { phase = 'DAY'; hour = 6 + time / 35; color.copy(palette.day); sun.intensity = 3.3; }
      else if (time < 255) {
        phase = 'DUSK'; hour = 12 + (time - 210) / 7.5;
        color.copy(palette.day).lerp(palette.dusk, (time - 210) / 45); sun.intensity = 1.7;
      } else if (time < 330) {
        phase = 'NIGHT'; hour = 18 + (time - 255) * 9 / 75;
        color.copy(palette.night); sun.intensity = 0.3;
      } else {
        phase = 'DAWN'; hour = 3 + (time - 330) / 10;
        color.copy(palette.night).lerp(palette.dawn, (time - 330) / 30); sun.intensity = 2.4;
      }
      const tint = color;
      scene.background.copy(tint);
      scene.fog.color.copy(tint);
      sun.position.set(Math.cos(time / DAY_LENGTH * Math.PI * 2) * 14, phase === 'NIGHT' ? 8 : 17, 8);
      const h = Math.floor(hour) % 24;
      const minute = Math.floor((hour % 1) * 60);
      return { phase, day, hour: h, minute, seconds: time };
    },
  };
}
