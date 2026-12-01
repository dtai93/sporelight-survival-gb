// Harvests nearby resources and animates the remaining world props.
import * as THREE from 'three';

const HITS = { WOOD: 3, STONE: 2, RESIN: 2, BERRIES: 1, GLOWCAP: 1 };

function burst(scene, node, particles) {
  const color = node.mesh.material.color.clone();
  for (let i = 0; i < 5; i++) {
    const mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.11, 0),
      new THREE.MeshBasicMaterial({ color }),
    );
    mesh.position.copy(node.position).add(new THREE.Vector3(0, 0.8, 0));
    scene.add(mesh);
    particles.push({
      mesh,
      velocity: new THREE.Vector3((i - 2) * 0.7, 1.4 + (i % 2) * 0.4, (2 - i) * 0.55),
      life: 0.55,
      node,
    });
  }
}

export function createGatheringSystem(scene) {
  const particles = [];
  return {
    gather(nodes, position, inventory) {
      let nearest = null;
      let distance = 3.2;
      for (const node of nodes) {
        if (node.threat || !node.mesh.visible) continue;
        const next = position.distanceTo(node.position);
        if (next < distance) { nearest = node; distance = next; }
      }
      if (!nearest) return null;
      nearest.hitsTaken = (nearest.hitsTaken ?? 0) + 1;
      nearest.wobble = 0.32;
      nearest.baseRotationZ ??= nearest.mesh.rotation.z;
      burst(scene, nearest, particles);
      const required = HITS[nearest.kind] ?? 1;
      if (nearest.hitsTaken < required) {
        return `${nearest.kind === 'WOOD' ? 'CHOP' : nearest.kind === 'STONE' ? 'MINE' : 'GATHER'} · ${required - nearest.hitsTaken} HIT${required - nearest.hitsTaken === 1 ? '' : 'S'} LEFT`;
      }
      nearest.mesh.visible = false;
      const added = inventory.add(nearest.kind, nearest.amount);
      return added ? `+${added} ${nearest.kind}` : 'SATCHEL STACK FULL';
    },
    update(dt, nodes) {
      for (const node of nodes) {
        if (node.wobble > 0) {
          node.wobble = Math.max(0, node.wobble - dt);
          node.mesh.rotation.z = node.baseRotationZ + Math.sin((0.32 - node.wobble) * 32) * node.wobble * 0.8;
          if (node.wobble === 0) node.mesh.rotation.z = node.baseRotationZ;
        }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        particle.life -= dt;
        particle.velocity.y -= dt * 3.8;
        particle.mesh.position.addScaledVector(particle.velocity, dt);
        particle.mesh.rotation.x += dt * 5;
        particle.mesh.rotation.z += dt * 4;
        particle.mesh.scale.multiplyScalar(Math.max(0, 1 - dt * 1.2));
        if (particle.life <= 0) {
          scene.remove(particle.mesh);
          particle.mesh.geometry.dispose();
          particle.mesh.material.dispose();
          particles.splice(i, 1);
        }
      }
    },
  };
}
