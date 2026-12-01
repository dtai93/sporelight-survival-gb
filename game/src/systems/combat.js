// Resolves melee strikes, creature damage, hit-stop, and combat feedback.
import * as THREE from 'three';

export function createCombatSystem(scene, camera, onHit = () => {}) {
  const swing = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.075, 5, 18, Math.PI * 0.82),
    new THREE.MeshBasicMaterial({ color: '#ffe6a0', transparent: true, opacity: 0.9, depthWrite: false }),
  );
  swing.rotation.x = Math.PI / 2;
  swing.visible = false;
  scene.add(swing);
  const pops = [];
  const flashParts = [];
  let swingTime = 0;
  let flashTime = 0;
  let hitStopFrames = 0;
  let flash = null;

  function showDamage(position, value) {
    const element = document.createElement('div');
    element.className = 'damage-pop';
    element.textContent = `-${value}`;
    document.body.append(element);
    pops.push({ element, position: position.clone().add(new THREE.Vector3(0, 1.8, 0)), time: 0.65 });
  }

  return {
    strike(nodes, player, inventory) {
      swing.position.copy(player.position);
      swing.position.y = 0.72;
      swing.rotation.y = player.rotation.y;
      swing.visible = true;
      swingTime = 0.18;
      let target = null;
      let range = 3.6;
      for (const node of nodes) {
        if (!node.threat || !node.mesh.visible) continue;
        const distance = player.position.distanceTo(node.position);
        if (distance < range) { target = node; range = distance; }
      }
      if (!target) return null;
      hitStopFrames = 4;
      const damage = target.kind === 'SPOREMOTHER' ? 48 : 12;
      target.health = (target.health ?? 24) - damage;
      const direction = target.position.clone().sub(player.position);
      direction.y = 0;
      if (direction.lengthSq()) target.position.addScaledVector(direction.normalize(), 1.2);
      flashParts.length = 0;
      target.mesh.traverse(part => {
        const materials = Array.isArray(part.material) ? part.material : [part.material];
        for (const material of materials) {
          if (!material?.color) continue;
          flashParts.push({ material, color: material.color.getHex() });
          material.color.set('#ffffff');
        }
      });
      flashTime = 0.14;
      if (flash) scene.remove(flash);
      flash = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.52, 0),
        new THREE.MeshBasicMaterial({ color: '#fff8dc', transparent: true, opacity: 0.95, depthWrite: false }),
      );
      flash.position.copy(target.position);
      flash.position.y += 1.35;
      scene.add(flash);
      onHit(target.position);
      showDamage(target.position, damage);
      if (target.health <= 0) {
        target.mesh.visible = false;
        inventory.add('RESIN', 1);
        inventory.add('CHITIN', 1);
        return `${target.kind} DRIVEN OFF · +1 RESIN`;
      }
      return `-${damage} ${target.kind}`;
    },
    update(dt) {
      swingTime = Math.max(0, swingTime - dt);
      swing.visible = swingTime > 0;
      flashTime = Math.max(0, flashTime - dt);
      if (flashTime === 0 && flashParts.length) {
        for (const part of flashParts) part.material.color.setHex(part.color);
        flashParts.length = 0;
      }
      if (flash) {
        flash.material.opacity = Math.max(0, flash.material.opacity - dt * 5);
        if (flash.material.opacity === 0) { scene.remove(flash); flash = null; }
      }
      for (let index = pops.length - 1; index >= 0; index--) {
        const pop = pops[index];
        pop.time -= dt;
        pop.position.y += dt * 0.75;
        if (pop.time <= 0) {
          pop.element.remove();
          pops.splice(index, 1);
        }
      }
    },
    render() {
      for (const pop of pops) {
        const point = pop.position.clone().project(camera);
        pop.element.style.left = `${(point.x * 0.5 + 0.5) * innerWidth}px`;
        pop.element.style.top = `${(-point.y * 0.5 + 0.5) * innerHeight}px`;
        pop.element.style.opacity = `${Math.min(1, pop.time * 2)}`;
      }
    },
    consumeHitStop() {
      if (hitStopFrames <= 0) return false;
      hitStopFrames--;
      return true;
    },
  };
}
