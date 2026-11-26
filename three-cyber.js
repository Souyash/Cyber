/* ==========================================================================
   Trapsdetect 3D Cyber Deception Engine - three-cyber.js
   Interactive WebGL 3D Holographic Core, Attack Simulation & Particle Mesh
   ========================================================================== */

class CyberGlobe3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container || typeof THREE === 'undefined') return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.coreGroup = null;
    this.particles = null;
    this.nodes = [];
    this.connections = null;
    this.orbitingAttackers = [];
    this.shockwaves = [];
    
    this.isDragging = false;
    this.previousMousePosition = { x: 0, y: 0 };
    this.targetRotation = { x: 0.2, y: 0 };
    this.currentRotation = { x: 0.2, y: 0 };
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.autoRotate = true;
    this.clock = new THREE.Clock();

    // Theme colors
    this.colors = {
      cyan: 0x00A3FF,
      electric: 0x00E5FF,
      crimson: 0xFF2A5F,
      amber: 0xFF9838,
      emerald: 0x34D399,
      darkBlue: 0x0B1B3D
    };

    this.init();
  }

  init() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    // 1. Scene
    this.scene = new THREE.Scene();

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.z = 240;

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(this.colors.electric, 2.5, 300);
    pointLight1.position.set(120, 100, 100);
    this.scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(this.colors.crimson, 2, 300);
    pointLight2.position.set(-120, -100, -80);
    this.scene.add(pointLight2);

    // 5. Main Core Group
    this.coreGroup = new THREE.Group();
    this.scene.add(this.coreGroup);

    this.buildDeceptionSphere();
    this.buildNetworkNodes();
    this.buildParticleCloud();
    this.buildOrbitingAttackers();
    this.buildDefenseShieldRings();

    // 6. Event Listeners
    this.bindEvents();

    // 7. Render Loop
    this.animate();
  }

  buildDeceptionSphere() {
    // Outer wireframe defense shield
    const shieldGeometry = new THREE.IcosahedronGeometry(70, 2);
    const shieldMaterial = new THREE.MeshStandardMaterial({
      color: this.colors.cyan,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
      roughness: 0.1,
      metalness: 0.9
    });
    this.shieldMesh = new THREE.Mesh(shieldGeometry, shieldMaterial);
    this.coreGroup.add(this.shieldMesh);

    // Inner glowing geometric core (crown jewels)
    const coreGeometry = new THREE.DodecahedronGeometry(42, 1);
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: 0x051329,
      emissive: this.colors.cyan,
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.85,
      transparent: true,
      opacity: 0.85
    });
    this.innerCoreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    this.coreGroup.add(this.innerCoreMesh);

    // Inner wireframe accent
    const innerWire = new THREE.Mesh(
      new THREE.DodecahedronGeometry(42.5, 1),
      new THREE.MeshBasicMaterial({
        color: this.colors.electric,
        wireframe: true,
        transparent: true,
        opacity: 0.4
      })
    );
    this.coreGroup.add(innerWire);
  }

  buildNetworkNodes() {
    this.nodeGroup = new THREE.Group();
    this.coreGroup.add(this.nodeGroup);

    const nodeCount = 38;
    const radius = 70;
    const positions = [];
    const colors = [];

    const sphereGeom = new THREE.SphereGeometry(1.6, 8, 8);

    for (let i = 0; i < nodeCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / nodeCount);
      const theta = Math.sqrt(nodeCount * Math.PI) * phi;

      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);

      const isCanary = i % 3 === 0; // 1 out of 3 is a Canary Trap node
      const nodeColor = isCanary ? this.colors.amber : this.colors.electric;

      const mat = new THREE.MeshBasicMaterial({
        color: nodeColor,
        transparent: true,
        opacity: 0.95
      });
      const nodeMesh = new THREE.Mesh(sphereGeom, mat);
      nodeMesh.position.set(x, y, z);
      nodeMesh.userData = {
        isCanary: isCanary,
        baseColor: nodeColor,
        pulseOffset: Math.random() * Math.PI * 2,
        origPosition: new THREE.Vector3(x, y, z)
      };

      this.nodeGroup.add(nodeMesh);
      this.nodes.push(nodeMesh);
      positions.push(new THREE.Vector3(x, y, z));
    }

    // Connect close neighbors with laser lines
    const linePositions = [];
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const dist = positions[i].distanceTo(positions[j]);
        if (dist < 42) {
          linePositions.push(positions[i].x, positions[i].y, positions[i].z);
          linePositions.push(positions[j].x, positions[j].y, positions[j].z);
        }
      }
    }

    const lineGeom = new THREE.BufferGeometry();
    lineGeom.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: this.colors.cyan,
      transparent: true,
      opacity: 0.18
    });
    this.connections = new THREE.LineSegments(lineGeom, lineMat);
    this.coreGroup.add(this.connections);
  }

  buildParticleCloud() {
    const particleCount = 450;
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const c1 = new THREE.Color(this.colors.cyan);
    const c2 = new THREE.Color(this.colors.crimson);

    for (let i = 0; i < particleCount * 3; i += 3) {
      const r = 110 + Math.random() * 90;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i] = r * Math.sin(phi) * Math.cos(theta);
      positions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i + 2] = r * Math.cos(phi);

      const mixed = Math.random() > 0.3 ? c1 : c2;
      colors[i] = mixed.r;
      colors[i + 1] = mixed.g;
      colors[i + 2] = mixed.b;
    }

    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 1.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.55
    });

    this.particles = new THREE.Points(geom, mat);
    this.scene.add(this.particles);
  }

  buildOrbitingAttackers() {
    // Red team simulated attack probes orbiting the globe
    const count = 4;
    for (let i = 0; i < count; i++) {
      const geom = new THREE.SphereGeometry(2.2, 8, 8);
      const mat = new THREE.MeshBasicMaterial({
        color: this.colors.crimson,
        transparent: true,
        opacity: 0.95
      });
      const mesh = new THREE.Mesh(geom, mat);

      // Trailing ring/orbit
      const radius = 86 + i * 14;
      mesh.userData = {
        radius: radius,
        speed: 0.45 + i * 0.25,
        angle: (i * Math.PI) / 2,
        inclination: (i * 0.4) - 0.6
      };

      this.scene.add(mesh);
      this.orbitingAttackers.push(mesh);
    }
  }

  buildDefenseShieldRings() {
    this.shieldRings = [];
    for (let i = 0; i < 2; i++) {
      const ringGeom = new THREE.RingGeometry(76 + i * 8, 77.2 + i * 8, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: this.colors.cyan,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.15
      });
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.rotation.x = Math.PI / 2 + (i * 0.2);
      this.coreGroup.add(ring);
      this.shieldRings.push(ring);
    }
  }

  triggerShockwave(origin, color = this.colors.cyan) {
    const shockGeom = new THREE.RingGeometry(1, 4, 32);
    const shockMat = new THREE.MeshBasicMaterial({
      color: color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1
    });
    const shockMesh = new THREE.Mesh(shockGeom, shockMat);
    shockMesh.position.copy(origin);
    shockMesh.lookAt(0, 0, 0);

    shockMesh.userData = {
      scale: 1,
      maxScale: 35,
      opacity: 1
    };

    this.coreGroup.add(shockMesh);
    this.shockwaves.push(shockMesh);
  }

  injectAdversaryAttack() {
    // Pick a random canary node and trigger an intercept event in 3D
    const canaryNodes = this.nodes.filter(n => n.userData.isCanary);
    const targetNode = canaryNodes[Math.floor(Math.random() * canaryNodes.length)] || this.nodes[0];

    // Beam effect from outside into node
    const beamGeom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(targetNode.position.x * 2.2, targetNode.position.y * 2.2, targetNode.position.z * 2.2),
      targetNode.position
    ]);
    const beamMat = new THREE.LineBasicMaterial({
      color: this.colors.crimson,
      linewidth: 3,
      transparent: true,
      opacity: 1
    });
    const beam = new THREE.Line(beamGeom, beamMat);
    this.coreGroup.add(beam);

    // Pulse target node
    targetNode.scale.set(3, 3, 3);
    targetNode.material.color.setHex(this.colors.crimson);

    // Trigger deflection shockwave
    setTimeout(() => {
      this.triggerShockwave(targetNode.position, this.colors.electric);
      targetNode.material.color.setHex(this.colors.electric);
      targetNode.scale.set(1, 1, 1);
      this.coreGroup.remove(beam);
    }, 280);
  }

  pulseShield() {
    this.triggerShockwave(new THREE.Vector3(0, 0, 70), this.colors.electric);
    this.triggerShockwave(new THREE.Vector3(0, 0, -70), this.colors.cyan);
  }

  bindEvents() {
    const dom = this.renderer.domElement;

    // Mouse / Touch Interaction for 3D rotation
    dom.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      const rect = this.container.getBoundingClientRect();
      this.mouse.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.targetY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.isDragging) {
        const deltaX = e.clientX - this.previousMousePosition.x;
        const deltaY = e.clientY - this.previousMousePosition.y;

        this.targetRotation.y += deltaX * 0.007;
        this.targetRotation.x += deltaY * 0.007;

        this.previousMousePosition = { x: e.clientX, y: e.clientY };
      }
    });

    // Touch support
    dom.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    });

    window.addEventListener('touchend', () => {
      this.isDragging = false;
    });

    window.addEventListener('touchmove', (e) => {
      if (this.isDragging && e.touches.length === 1) {
        const deltaX = e.touches[0].clientX - this.previousMousePosition.x;
        const deltaY = e.touches[0].clientY - this.previousMousePosition.y;

        this.targetRotation.y += deltaX * 0.008;
        this.targetRotation.x += deltaY * 0.008;

        this.previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    });

    // Click on 3D canvas
    dom.addEventListener('click', (e) => {
      this.injectAdversaryAttack();
    });

    // Window resize
    window.addEventListener('resize', () => {
      if (!this.container) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });

    // Interactive button controls on canvas HUD
    const attackBtn = document.getElementById('3d-inject-attack-btn');
    const pulseBtn = document.getElementById('3d-shield-pulse-btn');
    const rotateBtn = document.getElementById('3d-toggle-rotate-btn');

    if (attackBtn) {
      attackBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.injectAdversaryAttack();
      });
    }

    if (pulseBtn) {
      pulseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.pulseShield();
      });
    }

    if (rotateBtn) {
      rotateBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.autoRotate = !this.autoRotate;
        rotateBtn.classList.toggle('text-electric-cyan');
      });
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = this.clock.getDelta();
    const elapsedTime = this.clock.getElapsedTime();

    // Smooth mouse tilt
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;

    // Rotation interpolation
    if (this.autoRotate && !this.isDragging) {
      this.targetRotation.y += delta * 0.18;
    }

    this.currentRotation.x += (this.targetRotation.x - this.currentRotation.x) * 0.08;
    this.currentRotation.y += (this.targetRotation.y - this.currentRotation.y) * 0.08;

    this.coreGroup.rotation.x = this.currentRotation.x + (this.mouse.y * 0.15);
    this.coreGroup.rotation.y = this.currentRotation.y + (this.mouse.x * 0.15);

    // Inner core gentle breathing
    if (this.innerCoreMesh) {
      const s = 1 + Math.sin(elapsedTime * 2) * 0.03;
      this.innerCoreMesh.scale.set(s, s, s);
      this.innerCoreMesh.rotation.y -= delta * 0.3;
    }

    // Outer shield counter-rotation
    if (this.shieldMesh) {
      this.shieldMesh.rotation.y += delta * 0.05;
    }

    // Nodes pulsing
    this.nodes.forEach((node, i) => {
      const pulse = 1 + Math.sin(elapsedTime * 3 + node.userData.pulseOffset) * 0.2;
      node.scale.set(pulse, pulse, pulse);
    });

    // Background particle drift
    if (this.particles) {
      this.particles.rotation.y -= delta * 0.04;
      this.particles.rotation.x += delta * 0.02;
    }

    // Orbiting attackers
    this.orbitingAttackers.forEach((mesh) => {
      mesh.userData.angle += delta * mesh.userData.speed;
      const rad = mesh.userData.radius;
      const angle = mesh.userData.angle;
      const inc = mesh.userData.inclination;

      mesh.position.x = rad * Math.cos(angle);
      mesh.position.y = rad * Math.sin(angle) * Math.cos(inc);
      mesh.position.z = rad * Math.sin(angle) * Math.sin(inc);
    });

    // Expanding shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.userData.scale += delta * 35;
      sw.userData.opacity -= delta * 1.6;

      sw.scale.set(sw.userData.scale, sw.userData.scale, sw.userData.scale);
      sw.material.opacity = Math.max(0, sw.userData.opacity);

      if (sw.userData.opacity <= 0 || sw.userData.scale >= sw.userData.maxScale) {
        this.coreGroup.remove(sw);
        this.shockwaves.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('hero-3d-cyber-canvas');
  if (container) {
    window.traps3dCore = new CyberGlobe3D('hero-3d-cyber-canvas');
  }
});
