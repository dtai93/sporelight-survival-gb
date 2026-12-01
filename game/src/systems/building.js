// Creates light structures, build previews, and placed defenses.
import * as THREE from 'three';
import { createGlowSprite } from '../render/materials.js';

function makeLightDisc(radius, opacity) {
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 64),
    new THREE.MeshBasicMaterial({
      color: '#f77c35', transparent: true, opacity, depthWrite: false,
      side: THREE.DoubleSide, fog: false,
    }),
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.06;
  disc.renderOrder = 3;
  return disc;
}

export function placeLantern(scene, position) {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: '#76513d', flatShading: true });
  const glow = new THREE.MeshStandardMaterial({ color: '#ffcb68', emissive: '#ff9c3d', emissiveIntensity: 2.2, flatShading: true });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 2.3, 6), wood);
  post.position.y = 1.15;
  post.castShadow = true;
  group.add(post);
  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), glow);
  lantern.position.y = 2.25;
  group.add(lantern);
  const halo = createGlowSprite('#ffbd63', 3.8, 0.58);
  halo.position.y = 2.25;
  group.add(halo);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(6, 0.22, 5, 48), new THREE.MeshBasicMaterial({ color: '#ffe28a', transparent: true, opacity: 1 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.075;
  const disc = makeLightDisc(6, 0.7);
  group.add(disc, ring);
  const light = new THREE.PointLight('#ffbb65', 30, 12, 1.7);
  light.position.y = 2.1;
  group.add(light);
  group.position.copy(position);
  scene.add(group);
  return { kind: 'lantern', position: group.position, radius: 6, baseRadius: 6, fuelSeconds: 90, baseIntensity: 30, baseOpacity: 0.9, baseDiscOpacity: 0.7, disc, ring, pointLight: light, group };
}

export function placeHearth(scene, position) {
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 0.4, 8), new THREE.MeshStandardMaterial({ color: '#5d5148', flatShading: true }));
  base.position.copy(position);
  base.position.y = 0.2;
  base.castShadow = true;
  scene.add(base);
  const halo = createGlowSprite('#ff9b50', 5.2, 0.5);
  halo.position.set(position.x, 1.3, position.z);
  scene.add(halo);
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.4, 6), new THREE.MeshStandardMaterial({ color: '#ffab53', emissive: '#ff641f', emissiveIntensity: 2.8, flatShading: true }));
  fire.position.copy(position);
  fire.position.y = 1.1;
  scene.add(fire);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(9, 0.15, 5, 56), new THREE.MeshBasicMaterial({ color: '#ffbd65', transparent: true, opacity: 0.92 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(position.x, 0.075, position.z);
  const disc = makeLightDisc(9, 0.7);
  disc.position.x = position.x;
  disc.position.z = position.z;
  scene.add(disc, ring);
  const light = new THREE.PointLight('#ff9b50', 48, 18, 1.5);
  light.position.set(position.x, 2.5, position.z);
  scene.add(light);
  return { kind: 'hearth', position, radius: 9, baseRadius: 9, fuelSeconds: 180, baseIntensity: 48, baseOpacity: 0.92, baseDiscOpacity: 0.7, disc, ring, pointLight: light, group: base };
}

export function buildStructure(scene, id, position, rotation = 0) {
  if (id === 'lantern') return placeLantern(scene, position);
  if (id === 'hearth') return placeHearth(scene, position);
  if (id === 'great-lamp') {
    const group = new THREE.Group();
    const stone = new THREE.MeshStandardMaterial({ color: '#78817a', flatShading: true });
    const bronze = new THREE.MeshStandardMaterial({ color: '#986743', flatShading: true });
    const glow = new THREE.MeshStandardMaterial({ color: '#ffe49a', emissive: '#ffac44', emissiveIntensity: 3.2, flatShading: true });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 0.8, 8), stone);
    plinth.position.y = 0.4;
    group.add(plinth);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.75, 6.2, 7), bronze);
    pillar.position.y = 3.7;
    pillar.castShadow = true;
    group.add(pillar);
    for (let height = 5.25; height <= 6.6; height += 0.45) {
      const brace = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.12, 5, 8), stone);
      brace.position.y = height;
      brace.rotation.x = Math.PI / 2;
      group.add(brace);
    }
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.92, 1), glow);
    crown.position.y = 7.35;
    crown.castShadow = true;
    group.add(crown);
    const halo = createGlowSprite('#ffd06e', 7, 0.8);
    halo.position.y = 7.35;
    group.add(halo);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(14, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: '#ffc86b', transparent: true, opacity: 0.07,
        side: THREE.DoubleSide, depthWrite: false,
      }),
    );
    dome.scale.y = 0.62;
    dome.position.y = 0.05;
    dome.renderOrder = 2;
    group.add(dome);
    const ribMaterial = new THREE.MeshBasicMaterial({
      color: '#ffb84d', transparent: true, opacity: 0.44, depthWrite: false,
    });
    const domeRibs = [];
    for (let rib = 0; rib < 4; rib++) {
      const angle = rib * Math.PI / 4;
      const points = [];
      for (let step = 0; step <= 16; step++) {
        const arc = step / 16 * Math.PI / 2;
        points.push(new THREE.Vector3(
          Math.cos(angle) * Math.cos(arc) * 14,
          0.05 + Math.sin(arc) * 14 * 0.62,
          Math.sin(angle) * Math.cos(arc) * 14,
        ));
      }
      const curve = new THREE.CatmullRomCurve3(points);
      const ribArch = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.04, 4, false), ribMaterial);
      group.add(ribArch);
      domeRibs.push(ribArch);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(14, 0.18, 6, 64),
      new THREE.MeshBasicMaterial({ color: '#ffd06e', transparent: true, opacity: 0.96 }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.075;
    const disc = makeLightDisc(14, 0.62);
    group.add(disc, ring);
    const light = new THREE.PointLight('#ffd06e', 90, 30, 1.4);
    light.position.y = 7;
    group.add(light);
    group.position.copy(position);
    group.rotation.y = rotation;
    scene.add(group);
    return { kind: 'great-lamp', position: group.position, radius: 14, baseRadius: 14, fuelSeconds: 300, baseIntensity: 90, baseOpacity: 0.96, baseDiscOpacity: 0.62, disc, ring, pointLight: light, dome, domeRibs, group };
  }
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: '#87533c', flatShading: true });
  if (id === 'thorn-wall') {
    for (let index = -1; index <= 1; index++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.8, 6), wood);
      log.rotation.z = Math.PI / 2;
      log.position.set(index * 0.6, 0.5 + (index % 2) * 0.12, 0);
      log.castShadow = true;
      group.add(log);
    }
  } else if (id === 'spore-sieve') {
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.65, 8), new THREE.MeshStandardMaterial({ color: '#798a87', flatShading: true }));
    const glow = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 5, 24), new THREE.MeshStandardMaterial({ color: '#72e5d0', emissive: '#35bda7', emissiveIntensity: 1.2 }));
    stone.position.y = 0.32; glow.rotation.x = -Math.PI / 2; glow.position.y = 0.68;
    group.add(stone, glow);
  } else if (id === 'bedroll') {
    const roll = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.25, 1), new THREE.MeshStandardMaterial({ color: '#d58c59', flatShading: true }));
    roll.position.y = 0.14; group.add(roll);
  } else {
    throw new Error(`Unknown structure recipe: ${id}`);
  }
  group.position.copy(position);
  group.rotation.y = rotation;
  scene.add(group);
  return { kind: id, position: group.position, radius: 0, group, rotation };
}

export function createBuildPreview(scene) {
  const material = new THREE.MeshStandardMaterial({
    color: '#48e58d', emissive: '#23a85c', emissiveIntensity: 1.4,
    transparent: true, opacity: 0.68, depthWrite: false, flatShading: true,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 0.9), material);
  body.position.y = 0.9;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.045, 5, 32), new THREE.MeshBasicMaterial({ color: '#48e58d', transparent: true, opacity: 0.8 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04;
  const group = new THREE.Group();
  group.add(body, ring);
  body.renderOrder = 5;
  ring.renderOrder = 6;
  scene.add(group);
  group.visible = false;
  return {
    show(position, valid, rotation = 0, recipeId = 'lantern') {
      group.visible = true;
      group.position.copy(position);
      group.rotation.y = rotation;
      const dimensions = recipeId === 'thorn-wall' ? [2, 1, 0.35]
        : recipeId === 'bedroll' ? [1.7, 0.3, 1]
          : recipeId === 'great-lamp' ? [2.4, 5.8, 2.4] : [1.1, 1.8, 0.9];
      body.scale.set(...dimensions);
      body.position.y = dimensions[1] / 2;
      material.color.set(valid ? '#48e58d' : '#f25361');
      material.emissive.set(valid ? '#23a85c' : '#b32239');
      ring.material.color.set(valid ? '#48e58d' : '#f25361');
    },
    hide() { group.visible = false; },
  };
}
