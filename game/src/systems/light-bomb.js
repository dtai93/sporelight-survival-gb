// Animates thrown Light Bombs and resolves their bright area burst.
import * as THREE from 'three';
import { createGlowSprite } from '../render/materials.js';

export function createLightBombs(scene, onBurst) {
  const projectiles = [];
  const bursts = [];
  return {
    throw(origin, target) {
      const orb = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.28, 1),
        new THREE.MeshStandardMaterial({ color: '#fff2b0', emissive: '#ffb636', emissiveIntensity: 3 }),
      );
      const halo = createGlowSprite('#fff0ad', 2, 0.9);
      orb.add(halo);
      orb.position.copy(origin);
      scene.add(orb);
      projectiles.push({ orb, start: origin.clone(), target: target.clone(), time: 0 });
    },
    update(dt) {
      for (let index = projectiles.length - 1; index >= 0; index--) {
        const projectile = projectiles[index];
        projectile.time += dt;
        const progress = Math.min(1, projectile.time / 0.42);
        projectile.orb.position.lerpVectors(projectile.start, projectile.target, progress);
        projectile.orb.position.y += Math.sin(progress * Math.PI) * 2.2;
        if (progress < 1) continue;
        const flash = new THREE.Mesh(
          new THREE.SphereGeometry(1, 12, 8),
          new THREE.MeshBasicMaterial({ color: '#fff4bd', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
        );
        flash.position.copy(projectile.target);
        flash.position.y += 0.8;
        scene.add(flash);
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1, 0.13, 6, 32),
          new THREE.MeshBasicMaterial({ color: '#ffe28b', transparent: true, opacity: 0.95, depthWrite: false }),
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.copy(projectile.target);
        ring.position.y += 0.08;
        scene.add(ring);
        bursts.push({ flash, ring, time: 0 });
        onBurst(projectile.target);
        scene.remove(projectile.orb);
        projectiles.splice(index, 1);
      }
      for (let index = bursts.length - 1; index >= 0; index--) {
        const burst = bursts[index];
        burst.time += dt;
        const scale = 1 + burst.time * 12;
        burst.flash.scale.setScalar(scale);
        burst.ring.scale.setScalar(scale);
        burst.flash.material.opacity = Math.max(0, 0.9 - burst.time * 2.8);
        burst.ring.material.opacity = Math.max(0, 0.95 - burst.time * 2.8);
        if (burst.time < 0.34) continue;
        scene.remove(burst.flash, burst.ring);
        burst.flash.geometry.dispose();
        burst.flash.material.dispose();
        burst.ring.geometry.dispose();
        burst.ring.material.dispose();
        bursts.splice(index, 1);
      }
    },
  };
}
