// Places readable name labels over visible creatures.
import * as THREE from 'three';

export function createThreatTags(nodes) {
  const coverShot = new URLSearchParams(location.search).get('shot') === 'cover';
  const entries = nodes.filter(node => node.threat).map(node => {
    const tag = document.createElement('div');
    tag.className = `threat-tag ${node.kind.toLowerCase()}`;
    if (node.kind === 'SPOREMOTHER') tag.style.transform = 'translate(-110%,-100%)';
    tag.textContent = node.kind;
    document.body.append(tag);
    return { node, tag, point: new THREE.Vector3() };
  });
  return {
    update(camera) {
      for (const { node, tag, point } of entries) {
        if (coverShot && (node.kind === 'MOTHWING' || node.kind === 'SPOREWIGHT')) {
          tag.style.display = 'none';
          continue;
        }
        const intent = node.kind === 'SPOREMOTHER'
          ? node.coreExposed ? 'CORE EXPOSED' : node.surgeTime > 0 ? 'SPORE SURGE' : 'CORE SEALED'
          : node.kind === 'THORNBACK'
            ? node.windup > 0 ? 'WALL CHARGE' : 'BREAKING WALL'
            : node.kind === 'MOTHWING'
              ? node.mesh.userData.dimming > 0 ? 'LAMP DIM' : 'CIRCLING LIGHT'
              : 'HUNTING EXPOSED';
        tag.textContent = `${node.kind} · ${intent}`;
        point.copy(node.position);
        point.y += node.kind === 'MOTHWING' ? 3.2 : node.kind === 'SPOREWIGHT' ? 3.4
          : node.kind === 'SPOREMOTHER' ? 5.2 : 2;
        point.project(camera);
        const x = (point.x * 0.5 + 0.5) * innerWidth;
        const y = (-point.y * 0.5 + 0.5) * innerHeight;
        const visible = node.mesh.visible && point.z < 1
          && x > 30 && x < innerWidth - 30 && y > 115 && y < innerHeight - 100;
        tag.style.display = visible ? 'block' : 'none';
        tag.style.left = `${x}px`;
        tag.style.top = `${y}px`;
      }
    },
  };
}
