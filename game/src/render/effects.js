// Creates deterministic hit, pickup, and damage feedback.
import * as THREE from 'three';

const ITEM_GLYPHS = {
  WOOD: '▰', STONE: '◆', BERRIES: '●', GLOWCAP: '✦', RESIN: '◉', CHITIN: '⬟',
};

export function createEffects(scene, camera) {
  const flyers = [];
  const sparks = [];
  const sparkGeometry = new THREE.TetrahedronGeometry(0.13, 0);
  const colors = ['#fff4c8', '#ffca70', '#f27a65'];

  function hit(position) {
    for (let i = 0; i < 9; i++) {
      const material = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
      const spark = new THREE.Mesh(sparkGeometry, material);
      spark.position.copy(position).add(new THREE.Vector3(0, 1.25, 0));
      scene.add(spark);
      const angle = (i / 9) * Math.PI * 2;
      sparks.push({
        mesh: spark,
        velocity: new THREE.Vector3(Math.cos(angle) * (1.4 + (i % 3) * 0.4), 1.3 + (i % 2), Math.sin(angle) * 1.4),
        age: 0,
      });
    }
  }

  return {
    pickup(position, item, amount, slot) {
      const point = position.clone().add(new THREE.Vector3(0, 1.6, 0)).project(camera);
      const flyer = document.createElement('div');
      flyer.className = 'pickup-fly';
      flyer.textContent = `${ITEM_GLYPHS[item] ?? '✦'} +${amount} ${item}`;
      document.body.append(flyer);
      flyers.push({
        element: flyer,
        x: (point.x * 0.5 + 0.5) * innerWidth,
        y: (-point.y * 0.5 + 0.5) * innerHeight,
        slot,
        age: 0,
      });
    },
    hit,
    update(dt) {
      for (let i = flyers.length - 1; i >= 0; i--) {
        const flyer = flyers[i];
        flyer.age += dt;
        const t = Math.min(1, flyer.age / 0.68);
        const eased = t * t * (3 - 2 * t);
        const slot = document.querySelector(`#slots .slot:nth-child(${flyer.slot + 1})`);
        const rect = slot?.getBoundingClientRect();
        const targetX = rect ? rect.left + rect.width / 2 : innerWidth / 2;
        const targetY = rect ? rect.top + rect.height / 2 : innerHeight - 55;
        flyer.element.style.left = `${flyer.x + (targetX - flyer.x) * eased}px`;
        flyer.element.style.top = `${flyer.y + (targetY - flyer.y) * eased}px`;
        flyer.element.style.opacity = `${1 - t * 0.8}`;
        flyer.element.style.transform = `translate(-50%, -50%) scale(${1 - t * 0.62})`;
        if (t >= 1) {
          flyer.element.remove();
          flyers.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.age += dt;
        spark.velocity.y -= dt * 3;
        spark.mesh.position.addScaledVector(spark.velocity, dt);
        spark.mesh.rotation.x += dt * 8;
        spark.mesh.rotation.z += dt * 6;
        spark.mesh.scale.multiplyScalar(1 - dt * 1.8);
        if (spark.age > 0.42) {
          scene.remove(spark.mesh);
          spark.mesh.material.dispose();
          sparks.splice(i, 1);
        }
      }
    },
  };
}
