import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createPlanet, createOrbitPath } from './planets.js';
import { updatePlanetPosition } from './physics.js';

let scene, camera, renderer, controls;
let planets = [];
let timeScale = 1;
let lastTimestamp = 0;
let simulationTime = 0;

const planetData = [
  { name: '水星', radius: 0.4, distance: 10, color: 0xaaaaaa, speed: 4.15, selfRotation: 0.01 },
  { name: '金星', radius: 0.6, distance: 15, color: 0xffcc00, speed: 1.62, selfRotation: 0.005 },
  { name: '地球', radius: 0.65, distance: 20, color: 0x0000ff, speed: 1.0, selfRotation: 0.02 },
  { name: '火星', radius: 0.5, distance: 26, color: 0xff4400, speed: 0.53, selfRotation: 0.018 },
  { name: '木星', radius: 1.2, distance: 38, color: 0xffaa66, speed: 0.084, selfRotation: 0.04 },
  { name: '土星', radius: 1.0, distance: 50, color: 0xffdd99, speed: 0.034, selfRotation: 0.035, hasRings: true },
  { name: '天王星', radius: 0.8, distance: 62, color: 0x66ffff, speed: 0.012, selfRotation: 0.025 },
  { name: '海王星', radius: 0.7, distance: 74, color: 0x0066ff, speed: 0.006, selfRotation: 0.022 }
];

function init() {
  const container = document.getElementById('container');
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 50, 80);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
  scene.add(ambientLight);

  const sunLight = new THREE.PointLight(0xffffff, 2, 200);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);

  const sunGeometry = new THREE.SphereGeometry(3, 32, 32);
  const sunMaterial = new THREE.MeshBasicMaterial({
    color: 0xffff00,
    emissive: 0xffaa00,
    emissiveIntensity: 1
  });
  const sun = new THREE.Mesh(sunGeometry, sunMaterial);
  scene.add(sun);

  createStarfield();

  planetData.forEach(data => {
    const orbitPath = createOrbitPath(data.distance);
    scene.add(orbitPath);

    const planet = createPlanet(data);
    planet.userData = {
      initialAngle: Math.random() * Math.PI * 2,
      baseSpeed: data.speed * 0.0001,
      distance: data.distance,
      selfRotation: data.selfRotation
    };
    planets.push(planet);
    scene.add(planet);
  });

  setupControls();
  window.addEventListener('resize', onWindowResize);
  animate(0);
}

function createStarfield() {
  const starGeometry = new THREE.BufferGeometry();
  const starCount = 2000;
  const positions = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount; i++) {
    const radius = 200 + Math.random() * 300;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
  }

  starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const starMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.5,
    transparent: true,
    opacity: 0.8
  });

  const stars = new THREE.Points(starGeometry, starMaterial);
  scene.add(stars);
}

function setupControls() {
  document.getElementById('speed-up').addEventListener('click', () => {
    timeScale *= 1.5;
    updatePlanetSpeeds();
  });

  document.getElementById('slow-down').addEventListener('click', () => {
    timeScale *= 0.7;
    if (timeScale < 0.01) timeScale = 0.01;
    updatePlanetSpeeds();
  });

  document.getElementById('reset').addEventListener('click', () => {
    timeScale = 1;
    simulationTime = 0;
    planets.forEach(planet => {
      planet.userData.initialAngle = Math.random() * Math.PI * 2;
    });
  });
}

// Speed changes are now applied in real-time via timeScale
// No need to update individual planet speeds
function updatePlanetSpeeds() {
  // timeScale is used directly in animate loop
}

function onWindowResize() {
  const container = document.getElementById('container');
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

function animate(timestamp) {
  requestAnimationFrame(animate);

  const deltaTime = timestamp - lastTimestamp;
  lastTimestamp = timestamp;

  if (deltaTime > 0 && deltaTime < 1000) {
    // Accumulate simulation time with current timeScale
    simulationTime += deltaTime * timeScale * 0.1;

    planets.forEach(planet => {
      updatePlanetPosition(planet, simulationTime);
    });
  }

  planets.forEach(planet => {
    planet.rotation.y += planet.userData.selfRotation * timeScale;
  });

  controls.update();
  renderer.render(scene, camera);
}

init();