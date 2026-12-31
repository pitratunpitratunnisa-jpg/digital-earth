import * as THREE from
  "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const container = document.getElementById("space");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02050b);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

camera.position.z = 5.0;

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 1.8)
);

renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

// ==================================
// 2. EARTH GROUP
// ==================================

const earthGroup = new THREE.Group();
scene.add(earthGroup);

const geometry = new THREE.SphereGeometry(
  1,
  96,
  96
);

// ==================================
// 3. EARTH TEXTURE
// ==================================

const loader = new THREE.TextureLoader();

const textureURL =
  "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg";

const earthTexture = loader.load(
  textureURL,

  () => {
    document.getElementById("loading").style.display =
      "none";

    console.log("EARTH TEXTURE LOADED");
  },

  undefined,

  (error) => {
    document.getElementById("loading").textContent =
      "TEXTURE ERROR - CHECK INTERNET";

    console.error(error);
  }
);

earthTexture.colorSpace = THREE.SRGBColorSpace;

const earthMaterial = new THREE.MeshPhongMaterial({
  map: earthTexture,
  color: 0xffffff,
  emissive: 0x102a3b,
  emissiveIntensity: 0.22,
  shininess: 25
});

const earth = new THREE.Mesh(
  geometry,
  earthMaterial
);

earthGroup.add(earth);

// ==================================
// 4. HOLOGRAM GRID
// ==================================

const gridMaterial = new THREE.MeshBasicMaterial({
  color: 0x16baff,
  wireframe: true,
  transparent: true,
  opacity: 0.075
});

const grid = new THREE.Mesh(
  new THREE.SphereGeometry(1.008, 32, 24),
  gridMaterial
);

earthGroup.add(grid);

// ==================================
// 5. ATMOSPHERE
// ==================================

const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.045, 64, 64),

  new THREE.MeshBasicMaterial({
    color: 0x008cff,
    transparent: true,
    opacity: 0.12,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending
  })
);

earthGroup.add(atmosphere);

// Outer glow
const glow = new THREE.Mesh(
  new THREE.SphereGeometry(1.09, 64, 64),

  new THREE.MeshBasicMaterial({
    color: 0x0879ff,
    transparent: true,
    opacity: 0.055,
    side: THREE.BackSide
  })
);

earthGroup.add(glow);

// ==================================
// 6. EARTH PARTICLES
// ==================================

const particlePositions = [];

for (let i = 0; i < 4500; i++) {

  const theta = Math.random() * Math.PI * 2;

  const phi = Math.acos(
    2 * Math.random() - 1
  );

  const radius = 1.012 + Math.random() * 0.025;

  const x = radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  particlePositions.push(x, y, z);
}

const particleGeometry = new THREE.BufferGeometry();

particleGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(
    particlePositions,
    3
  )
);

const particleMaterial = new THREE.PointsMaterial({
  color: 0x42dfff,
  size: 0.008,
  transparent: true,
  opacity: 0.55,
  blending: THREE.AdditiveBlending
});

const particles = new THREE.Points(
  particleGeometry,
  particleMaterial
);

earthGroup.add(particles);

// ==================================
// 7. OUTSIDE PARTICLES
// ==================================

const dustPositions = [];

for (let i = 0; i < 1200; i++) {

  const angle = Math.random() * Math.PI * 2;
  const radius = 1.1 + Math.random() * 0.55;

  const x = Math.cos(angle) * radius;
  const y = (Math.random() - 0.5) * 2.5;
  const z = Math.sin(angle) * radius;

  dustPositions.push(x, y, z);
}

const dustGeometry = new THREE.BufferGeometry();

dustGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(
    dustPositions,
    3
  )
);

const dust = new THREE.Points(
  dustGeometry,

  new THREE.PointsMaterial({
    color: 0x35aaff,
    size: 0.012,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending
  })
);

earthGroup.add(dust);

// ==================================
// 8. SPACE STARS
// ==================================

const starPositions = [];

for (let i = 0; i < 2500; i++) {

  starPositions.push(
    (Math.random() - 0.5) * 15,
    (Math.random() - 0.5) * 15,
    -Math.random() * 10
  );
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(
    starPositions,
    3
  )
);

const stars = new THREE.Points(
  starGeometry,

  new THREE.PointsMaterial({
    color: 0x9adfff,
    size: 0.012,
    transparent: true,
    opacity: 0.8
  })
);

scene.add(stars);

// ==================================
// 9. LIGHTING
// ==================================

scene.add(
  new THREE.AmbientLight(0x7899bb, 1.1)
);

const blueLight = new THREE.PointLight(
  0x008cff,
  3,
  8
);

blueLight.position.set(-3, 2, 4);
scene.add(blueLight);

const greenLight = new THREE.PointLight(
  0x19ffb0,
  2,
  8
);

greenLight.position.set(3, -1, 2);
scene.add(greenLight);

// ==================================
// 10. ROTATION & TOUCH
// ==================================

let dragging = false;

let previousX = 0;
let previousY = 0;

let rotationVelocityX = 0;
let rotationVelocityY = 0;

renderer.domElement.addEventListener(
  "pointerdown",
  (event) => {

    dragging = true;

    previousX = event.clientX;
    previousY = event.clientY;

    renderer.domElement.setPointerCapture(
      event.pointerId
    );
  }
);

renderer.domElement.addEventListener(
  "pointermove",
  (event) => {

    if (!dragging) return;

    const dx = event.clientX - previousX;
    const dy = event.clientY - previousY;

    rotationVelocityY = dx * 0.004;
    rotationVelocityX = dy * 0.004;

    previousX = event.clientX;
    previousY = event.clientY;
  }
);

renderer.domElement.addEventListener(
  "pointerup",
  () => {
    dragging = false;
  }
);

renderer.domElement.addEventListener(
  "pointercancel",
  () => {
    dragging = false;
  }
);

// ==================================
// 11. ANIMATION
// ==================================

const clock = new THREE.Clock();

function animate() {

  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  // Automatic rotation
  if (!dragging) {

    earthGroup.rotation.y += 0.0018;

    earthGroup.rotation.y += rotationVelocityY;
    earthGroup.rotation.x += rotationVelocityX;

    rotationVelocityY *= 0.96;
    rotationVelocityX *= 0.96;

  } else {

    earthGroup.rotation.y += rotationVelocityY;
    earthGroup.rotation.x += rotationVelocityX;

  }

  // Keep vertical rotation controlled
  earthGroup.rotation.x = THREE.MathUtils.clamp(
    earthGroup.rotation.x,
    -1.2,
    1.2
  );

  // Particle pulse
  particleMaterial.opacity =
    0.45 + Math.sin(time * 2) * 0.15;

  // Dust movement
  dust.rotation.y -= 0.0006;

  // Star movement
  stars.rotation.z = Math.sin(time * 0.1) * 0.02;

  // Moving lights
  blueLight.position.x = Math.sin(time * 0.5) * 3;

  greenLight.position.y = Math.cos(time * 0.4) * 2;

  renderer.render(scene, camera);
}

animate();

// ==================================
// 12. RESPONSIVE
// ==================================

window.addEventListener("resize", () => {

  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

});
