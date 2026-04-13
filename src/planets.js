import * as THREE from 'three';

export function createPlanet(data) {
  const geometry = new THREE.SphereGeometry(data.radius, 32, 32);
  const material = new THREE.MeshStandardMaterial({
    color: data.color,
    roughness: 0.8,
    metalness: 0.2
  });

  const planet = new THREE.Mesh(geometry, material);

  if (data.hasRings) {
    const ringGeometry = new THREE.RingGeometry(data.radius * 1.4, data.radius * 2.2, 64);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xffcc99,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    planet.add(ring);
  }

  const cloudGeometry = new THREE.SphereGeometry(data.radius * 1.01, 32, 32);
  const cloudMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.1,
    side: THREE.BackSide
  });
  const clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
  planet.add(clouds);

  return planet;
}

export function createOrbitPath(radius) {
  const segments = 128;
  const points = [];

  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      0,
      Math.sin(angle) * radius
    ));
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color: 0x333333,
    transparent: true,
    opacity: 0.5
  });

  return new THREE.Line(geometry, material);
}