// Shows tide timing and directional markers for off-screen threats.
import * as THREE from 'three';

export function createTideRadar(nodes) {
  const compass = document.querySelector('.radar-needle');
  const arrows = nodes.filter(node => node.threat).map(node => {
    const element = document.createElement('div');
    element.className = `edge-arrow ${node.kind.toLowerCase()}`;
    element.innerHTML = '<i>▲</i><b></b>';
    document.body.append(element);
    return { node, element, label: element.querySelector('b'), point: new THREE.Vector3() };
  });

  return {
    update(camera, player, time) {
      const frontX = time.phase === 'DUSK'
        ? 15 - THREE.MathUtils.clamp((time.seconds - 210) / 45, 0, 1) * 24
        : time.phase === 'NIGHT' ? -9 : 15;
      const frontAngle = Math.atan2(-player.position.z, frontX - player.position.x);
      if (compass) compass.style.transform = `rotate(${frontAngle}rad)`;
      for (const entry of arrows) {
        const { node, element, point, label } = entry;
        if (!node.mesh.visible) { element.style.display = 'none'; continue; }
        point.copy(node.position);
        point.y += node.kind === 'MOTHWING' ? 2.5 : 1;
        point.project(camera);
        let dx = point.x;
        let dy = -point.y;
        if (point.z > 1) { dx = -dx; dy = -dy; }
        const x = (dx * 0.5 + 0.5) * innerWidth;
        const y = (dy * 0.5 + 0.5) * innerHeight;
        const onScreen = point.z < 1 && x > 52 && x < innerWidth - 52 && y > 155 && y < innerHeight - 110;
        element.style.display = onScreen ? 'none' : 'flex';
        if (onScreen) continue;
        const vx = x - innerWidth / 2;
        const vy = y - innerHeight / 2;
        const scale = Math.min(
          (innerWidth / 2 - 88) / Math.max(Math.abs(vx), 1),
          (innerHeight / 2 - 130) / Math.max(Math.abs(vy), 1),
        );
        element.style.left = `${innerWidth / 2 + vx * scale}px`;
        element.style.top = `${innerHeight / 2 + vy * scale}px`;
        element.querySelector('i').style.transform = `rotate(${Math.atan2(vy, vx) + Math.PI / 2}rad)`;
        label.textContent = `${node.kind} · ${Math.round(player.position.distanceTo(node.position))} m`;
      }
    },
  };
}
