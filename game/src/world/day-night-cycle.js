// Advances daylight phases and blends the sky and lighting palette.
import * as THREE from 'three';
import { DAY_LENGTH } from '../core/config.js';

const palette = {
  day: new THREE.Color('#a5bdad'),
  dusk: new THREE.Color('#e98272'),
  night: new THREE.Color('#252b56'),
  dawn: new THREE.Color('#f2b784'),
};

export function createDayNightCycle(scene, sun, initialSeconds = 0, ambient = null) {
  let seconds = initialSeconds;
  const color = new THREE.Color();
  return {
    update(dt) {
      seconds += dt;
      const time = seconds % DAY_LENGTH;
      const day = Math.floor(seconds / DAY_LENGTH) + 1;
      let phase;
      let hour;
      if (time < 210) {
        phase = 'DAY'; hour = 6 + time / 35; color.copy(palette.day);
        sun.color.set('#fff0c9'); sun.intensity = 3.3;
        if (ambient) { ambient.color.set('#e5f5e2'); ambient.groundColor.set('#32424c'); ambient.intensity = 2.1; }
      }
      else if (time < 255) {
        phase = 'DUSK'; hour = 12 + (time - 210) / 7.5;
        const blend = (time - 210) / 45;
        color.copy(palette.day).lerp(palette.dusk, blend);
        sun.color.set('#ffb38b'); sun.intensity = 1.8;
        if (ambient) { ambient.color.set('#ffc6a5'); ambient.groundColor.set('#3c344f'); ambient.intensity = 1.55; }
      } else if (time < 330) {
        phase = 'NIGHT'; hour = 18 + (time - 255) * 9 / 75;
        color.copy(palette.night);
        sun.color.set('#8296e8'); sun.intensity = 0.48;
        if (ambient) { ambient.color.set('#8593dc'); ambient.groundColor.set('#27243f'); ambient.intensity = 1.05; }
      } else {
        phase = 'DAWN'; hour = 3 + (time - 330) / 10;
        color.copy(palette.night).lerp(palette.dawn, (time - 330) / 30);
        sun.color.set('#ffd2a0'); sun.intensity = 2.7;
        if (ambient) { ambient.color.set('#ffe0b6'); ambient.groundColor.set('#495267'); ambient.intensity = 1.8; }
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
