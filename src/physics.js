export function updatePlanetPosition(planet, deltaTime) {
  const maxAngle = Math.PI * 2;
  planet.userData.angle += planet.userData.currentSpeed * deltaTime * 0.1;
  planet.userData.angle = planet.userData.angle % maxAngle;
  if (planet.userData.angle < 0) {
    planet.userData.angle += maxAngle;
  }

  const x = Math.cos(planet.userData.angle) * planet.userData.distance;
  const z = Math.sin(planet.userData.angle) * planet.userData.distance;
  const y = Math.sin(planet.userData.angle * 3) * 2;

  planet.position.set(x, y, z);
}

export function calculateOrbitalVelocity(speed, distance) {
  return speed / Math.sqrt(distance);
}

export function applyGravity(planet, otherPlanets, deltaTime) {
  const G = 0.0001;
  const softening = 0.1;

  otherPlanets.forEach(other => {
    if (planet === other) return;

    const dx = other.position.x - planet.position.x;
    const dy = other.position.y - planet.position.y;
    const dz = other.position.z - planet.position.z;
    const distSq = dx * dx + dy * dy + dz * dz + softening * softening;
    const dist = Math.sqrt(distSq);

    const force = G / distSq;
    const ax = (dx / dist) * force;
    const ay = (dy / dist) * force;
    const az = (dz / dist) * force;

    planet.userData.velocityX = (planet.userData.velocityX || 0) + ax * deltaTime;
    planet.userData.velocityY = (planet.userData.velocityY || 0) + ay * deltaTime;
    planet.userData.velocityZ = (planet.userData.velocityZ || 0) + az * deltaTime;
  });
}

export function validateOrbit(planet) {
  const distance = Math.sqrt(
    planet.position.x ** 2 +
    planet.position.y ** 2 +
    planet.position.z ** 2
  );

  if (distance > 100 || distance < 2) {
    console.warn(`Planet ${planet.userData.name} orbit unstable: distance = ${distance}`);
  }

  return distance;
}