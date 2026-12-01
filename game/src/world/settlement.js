// Adds a lived-in supply rack and a short palisade around the camp.
import * as THREE from 'three';

export function createSettlement(scene) {
  const wood = new THREE.MeshStandardMaterial({ color: '#76513d', flatShading: true });
  const bark = new THREE.MeshStandardMaterial({ color: '#a16b48', flatShading: true });
  const stores = new THREE.Group();
  for (const x of [-1.25, 1.25]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, 3.2, 6), wood);
    post.position.set(x, 1.6, 0);
    post.castShadow = true;
    stores.add(post);
  }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.8, 6), wood);
  beam.rotation.z = Math.PI / 2;
  beam.position.set(0, 3.1, 0);
  stores.add(beam);
  for (let index = 0; index < 3; index++) {
    const x = (index - 1) * 0.74;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 4), bark);
    cord.position.set(x, 2.58, 0);
    stores.add(cord);
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.13, 0.3, 6), bark);
    basket.position.set(x, 2.1, 0);
    basket.castShadow = true;
    stores.add(basket);
    const produce = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({
        color: index === 1 ? '#61d8bc' : '#d97b62',
        emissive: index === 1 ? '#1b6557' : '#000000',
        flatShading: true,
      }),
    );
    produce.position.set(x, 2.31, 0);
    stores.add(produce);
  }
  stores.position.set(-3, 0, -3.2);
  scene.add(stores);

  const palisade = new THREE.Group();
  for (let index = -2; index <= 2; index++) {
    const stake = new THREE.Mesh(new THREE.ConeGeometry(0.27, 2.2, 5), wood);
    stake.position.set(index * 0.72, 0.75, 0);
    stake.rotation.z = index % 2 ? 0.06 : -0.06;
    stake.castShadow = true;
    palisade.add(stake);
  }
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 3.5, 6), bark);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.y = 0.72;
  palisade.add(crossbar);
  palisade.position.set(1.7, 0, -3.5);
  scene.add(palisade);
  return { stores, palisade };
}
