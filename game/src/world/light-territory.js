// Burns light fuel and tests whether positions are sheltered from spores.
const DARK_PHASES = new Set(['DUSK', 'NIGHT']);

export function createLightTerritory(lights) {
  function active(light) {
    return light.radius > 0 && light.fuelSeconds > 0;
  }
  function nearest(position) {
    return lights.filter(active).sort((a, b) =>
      a.position.distanceTo(position) - b.position.distanceTo(position),
    )[0] ?? null;
  }
  return {
    isLit(position) {
      return lights.some(light => active(light) && light.position.distanceTo(position) <= light.radius);
    },
    nearestSeconds(position) {
      const light = nearest(position);
      return light ? light.fuelSeconds : 0;
    },
    update(dt, phase, raining = false) {
      if (!DARK_PHASES.has(phase)) {
        for (const light of lights) {
          if (light.dome) light.dome.visible = false;
          if (light.disc) light.disc.visible = false;
          for (const rib of light.domeRibs ?? []) rib.visible = false;
        }
        return;
      }
      const burnRate = raining ? 1.25 : 1;
      for (const light of lights) {
        if (!light.radius || light.fuelSeconds <= 0) continue;
        light.fuelSeconds = Math.max(0, light.fuelSeconds - dt * burnRate);
        const strength = Math.min(1, light.fuelSeconds / 12);
        if (light.pointLight) light.pointLight.intensity = light.baseIntensity * strength;
        if (light.ring) {
          light.ring.visible = light.fuelSeconds > 0;
          light.ring.material.opacity = light.baseOpacity * strength;
          const scale = light.radius / light.baseRadius;
          light.ring.scale.set(scale, scale, scale);
        }
        if (light.disc) {
          light.disc.visible = light.fuelSeconds > 0;
          light.disc.material.opacity = light.baseDiscOpacity * strength;
          light.disc.scale.setScalar(light.radius / light.baseRadius);
        }
        if (light.dome) {
          light.dome.visible = light.fuelSeconds > 0;
          light.dome.material.opacity = 0.07 * strength;
          light.dome.scale.set(light.radius / light.baseRadius, 0.62, light.radius / light.baseRadius);
        }
        for (const rib of light.domeRibs ?? []) {
          rib.visible = light.fuelSeconds > 0;
          rib.material.opacity = 0.44 * strength;
        }
      }
    },
  };
}
