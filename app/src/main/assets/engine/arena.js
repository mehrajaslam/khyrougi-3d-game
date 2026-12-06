import * as THREE from 'three';
import { createOctagonMatTextures } from './textures.js';

export const MAT_BOUNDARY_RADIUS = 4.35;

export function buildArena(scene, profile = 'mobile') {
  const arenaGroup = new THREE.Group();
  const isHigh = profile === 'high';

  // Deep Championship Stadium Atmosphere
  scene.background = new THREE.Color(0x050914);
  scene.fog = new THREE.FogExp2(0x050914, 0.021);

  // Studio Three-Point + Arena Rim Lighting
  const hemi = new THREE.HemisphereLight(0xb2d4ff, 0x161f33, 1.05);
  arenaGroup.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff8f0, 2.35);
  keyLight.position.set(4.5, 11.5, 6.8);
  keyLight.castShadow = true;
  const shadowSize = isHigh ? 1024 : 512;
  keyLight.shadow.mapSize.set(shadowSize, shadowSize);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 26;
  keyLight.shadow.camera.left = -6;
  keyLight.shadow.camera.right = 6;
  keyLight.shadow.camera.top = 6;
  keyLight.shadow.camera.bottom = -6;
  keyLight.shadow.bias = -0.0005;
  arenaGroup.add(keyLight);

  // Dynamic Chung (Blue) and Hong (Red) corner spotlights
  const blueRim = new THREE.SpotLight(0x2563eb, 48, 24, Math.PI / 4.2, 0.52, 1.4);
  blueRim.position.set(-7.2, 7.6, -3.2);
  arenaGroup.add(blueRim);

  const redRim = new THREE.SpotLight(0xff2e43, 48, 24, Math.PI / 4.2, 0.52, 1.4);
  redRim.position.set(7.2, 7.6, -3.2);
  arenaGroup.add(redRim);

  const backRim = new THREE.DirectionalLight(0xdbeafe, 1.35);
  backRim.position.set(0, 6.2, -8.5);
  arenaGroup.add(backRim);

  // Competition Mat (Octagon top surface with Federation emblem)
  const { map: matMap, bumpMap: matBump } = createOctagonMatTextures();
  const matGeo = new THREE.CylinderGeometry(5.32, 5.48, 0.24, 8, 1);
  matGeo.rotateY(Math.PI / 8);
  const matMaterial = new THREE.MeshStandardMaterial({
    map: matMap,
    bumpMap: matBump,
    bumpScale: 0.015,
    roughness: 0.56,
    metalness: 0.06,
  });
  const mainMat = new THREE.Mesh(matGeo, matMaterial);
  mainMat.position.y = -0.12;
  mainMat.receiveShadow = true;
  arenaGroup.add(mainMat);

  // Multi-Tier Modern Championship Stage Apron
  const stageGeo = new THREE.CylinderGeometry(6.75, 7.15, 0.44, 8);
  stageGeo.rotateY(Math.PI / 8);
  const stageMat = new THREE.MeshStandardMaterial({
    color: 0x0d1526,
    roughness: 0.44,
    metalness: 0.48,
  });
  const stage = new THREE.Mesh(stageGeo, stageMat);
  stage.position.y = -0.46;
  stage.receiveShadow = true;
  arenaGroup.add(stage);

  // Lower metallic plinth base
  const plinthGeo = new THREE.CylinderGeometry(7.55, 7.85, 0.22, 8);
  plinthGeo.rotateY(Math.PI / 8);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x090f1d,
    roughness: 0.35,
    metalness: 0.65,
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = -0.78;
  arenaGroup.add(plinth);

  // Dual Glowing Neon Perimeter Strips (Mat Rim + Stage Underglow)
  const ringGeo = new THREE.RingGeometry(5.34, 5.47, 8);
  ringGeo.rotateX(-Math.PI / 2);
  ringGeo.rotateY(Math.PI / 8);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });
  const neonRing = new THREE.Mesh(ringGeo, ringMat);
  neonRing.position.y = 0.006;
  arenaGroup.add(neonRing);

  const underRingGeo = new THREE.RingGeometry(6.78, 6.96, 8);
  underRingGeo.rotateX(-Math.PI / 2);
  underRingGeo.rotateY(Math.PI / 8);
  const underRingMat = new THREE.MeshBasicMaterial({
    color: 0x1565ff,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
  });
  const underRing = new THREE.Mesh(underRingGeo, underRingMat);
  underRing.position.y = -0.235;
  arenaGroup.add(underRing);

  // Reflective Dark Arena Floor
  const floorGeo = new THREE.CircleGeometry(30, 36);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x060a14,
    roughness: 0.68,
    metalness: 0.28,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -0.89;
  arenaGroup.add(floor);

  // Sleek LED Perimeter Boards with Corner Energy Pylons
  const boardGeo = new THREE.BoxGeometry(4.1, 0.58, 0.16);
  const blueBoardMat = new THREE.MeshStandardMaterial({
    color: 0x0b1938,
    emissive: 0x1565ff,
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.3,
  });
  const redBoardMat = new THREE.MeshStandardMaterial({
    color: 0x2b0a14,
    emissive: 0xff2e43,
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.3,
  });
  const darkBoardMat = new THREE.MeshStandardMaterial({
    color: 0x101829,
    emissive: 0x1e3a5f,
    emissiveIntensity: 0.42,
    roughness: 0.32,
  });

  for (let i = 0; i < 8; i++) {
    if (i === 1 || i === 2) continue; // Keep camera front arc clear
    const angle = (i * Math.PI) / 4;
    const dist = 8.0;
    const matChoice = i >= 3 && i <= 4 ? blueBoardMat : i === 0 || i === 7 ? redBoardMat : darkBoardMat;
    const board = new THREE.Mesh(boardGeo, matChoice);
    board.position.set(Math.cos(angle) * dist, -0.42, Math.sin(angle) * dist);
    board.lookAt(0, -0.42, 0);
    arenaGroup.add(board);
  }

  // 4 Modern Angled Stadium Light Pylons framing the Arena
  const pylonBars = [];
  const pylonBodyGeo = new THREE.BoxGeometry(0.32, 3.6, 0.26);
  const pylonStripGeo = new THREE.BoxGeometry(0.10, 3.1, 0.08);
  const pylonMetalMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    metalness: 0.72,
    roughness: 0.30,
  });
  const pylonAngles = [
    { angle: Math.PI * 1.18, color: 0x3b82f6 },
    { angle: Math.PI * 1.38, color: 0x38bdf8 },
    { angle: Math.PI * 1.62, color: 0xfb7185 },
    { angle: Math.PI * 1.82, color: 0xff2e43 },
  ];
  pylonAngles.forEach((cfg, idx) => {
    const r = 8.65;
    const group = new THREE.Group();
    group.position.set(Math.cos(cfg.angle) * r, 0.9, Math.sin(cfg.angle) * r);
    group.lookAt(0, 0.9, 0);
    group.rotation.x += 0.16; // lean inward dramatically

    const body = new THREE.Mesh(pylonBodyGeo, pylonMetalMat);
    group.add(body);

    const stripMat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0.85,
    });
    const strip = new THREE.Mesh(pylonStripGeo, stripMat);
    strip.position.z = 0.14;
    group.add(strip);
    pylonBars.push({ mesh: strip, mat: stripMat, phase: idx * 0.9, baseColor: cfg.color });
    arenaGroup.add(group);
  });

  // Overhead Octagonal Lighting Truss + Sweeping Volumetric Beams
  const trussGeo = new THREE.TorusGeometry(6.9, 0.10, 8, 8);
  trussGeo.rotateX(Math.PI / 2);
  trussGeo.rotateY(Math.PI / 8);
  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.82,
    roughness: 0.28,
  });
  const truss = new THREE.Mesh(trussGeo, trussMat);
  truss.position.y = 7.45;
  arenaGroup.add(truss);

  const trussGlowGeo = new THREE.TorusGeometry(6.9, 0.035, 6, 8);
  trussGlowGeo.rotateX(Math.PI / 2);
  trussGlowGeo.rotateY(Math.PI / 8);
  const trussGlowMat = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.6,
  });
  const trussGlow = new THREE.Mesh(trussGlowGeo, trussGlowMat);
  trussGlow.position.y = 7.34;
  arenaGroup.add(trussGlow);

  // Sweeping Spot Cones (enabled smoothly on both mobile & high)
  const beamCones = [];
  const coneGeo = new THREE.ConeGeometry(2.6, 7.8, 16, 1, true);
  const beamConfigs = [
    { x: -4.2, z: -2.4, color: 0x2563eb, rx: 0.26, rz: -0.34 },
    { x: 4.2, z: -2.4, color: 0xff2e43, rx: 0.26, rz: 0.34 },
    ...(isHigh ? [{ x: 0, z: -4.5, color: 0xfbbf24, rx: 0.36, rz: 0 }] : []),
  ];
  beamConfigs.forEach((p, i) => {
    const cMat = new THREE.MeshBasicMaterial({
      color: p.color,
      transparent: true,
      opacity: isHigh ? 0.075 : 0.045,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const cone = new THREE.Mesh(coneGeo, cMat);
    cone.position.set(p.x, 3.85, p.z);
    cone.rotation.set(p.rx, 0, p.rz);
    arenaGroup.add(cone);
    beamCones.push({ mesh: cone, mat: cMat, baseRx: p.rx, baseRz: p.rz, phase: i * 1.7 });
  });

  // Animated Instanced Stadium Crowd (both mobile & high!)
  const crowdCount = isHigh ? 340 : 140;
  const personGeo = new THREE.CapsuleGeometry(0.18, 0.38, 4, 6);
  const personMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.06,
  });
  const crowdMesh = new THREE.InstancedMesh(personGeo, personMat, crowdCount);
  const dummy = new THREE.Object3D();
  const basePositions = [];
  const palette = [
    new THREE.Color(0x1e293b),
    new THREE.Color(0x334155),
    new THREE.Color(0x1d4ed8),
    new THREE.Color(0xdc2626),
    new THREE.Color(0x0ea5e9),
    new THREE.Color(0x94a3b8),
  ];

  for (let i = 0; i < crowdCount; i++) {
    const tier = i % 4;
    const tAngle = -Math.PI * 0.15 + ((i / crowdCount) * Math.PI * 1.3) + (Math.random() - 0.5) * 0.06;
    const radius = 10.6 + tier * 1.65 + (Math.random() - 0.5) * 0.4;
    const x = Math.cos(tAngle) * radius;
    const z = -Math.abs(Math.sin(tAngle) * radius) - 1.6;
    const y = 0.25 + tier * 0.95;

    dummy.position.set(x, y, z);
    dummy.lookAt(0, 1.0, 0);
    dummy.updateMatrix();
    crowdMesh.setMatrixAt(i, dummy.matrix);
    crowdMesh.setColorAt(i, palette[i % palette.length]);
    basePositions.push({ x, y, z, phase: Math.random() * Math.PI * 2 });
  }
  crowdMesh.instanceMatrix.needsUpdate = true;
  if (crowdMesh.instanceColor) crowdMesh.instanceColor.needsUpdate = true;
  arenaGroup.add(crowdMesh);

  // Subtle Stadium Camera Flashes in Bleachers
  const flashGroup = new THREE.Group();
  const flashMeshes = [];
  const flashGeo = new THREE.SphereGeometry(0.08, 6, 6);
  for (let i = 0; i < 10; i++) {
    const fm = new THREE.Mesh(
      flashGeo,
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })
    );
    const bp = basePositions[(i * 13) % basePositions.length];
    fm.position.set(bp.x, bp.y + 0.35, bp.z);
    flashGroup.add(fm);
    flashMeshes.push({ mesh: fm, timer: Math.random() * 4 });
  }
  arenaGroup.add(flashGroup);

  // Expanding Mat Shockwave Ripples on Clean Strikes
  const activeRipples = [];
  const rippleGeo = new THREE.RingGeometry(0.22, 0.34, 28);
  rippleGeo.rotateX(-Math.PI / 2);

  // Modern Wide Stadium PSS Electronic Scoreboard Jumbotron
  const jumboCanvas = document.createElement('canvas');
  jumboCanvas.width = 512;
  jumboCanvas.height = 192;
  const jCtx = jumboCanvas.getContext('2d');
  const jumboTex = new THREE.CanvasTexture(jumboCanvas);
  jumboTex.colorSpace = THREE.SRGBColorSpace;

  const jumboFrame = new THREE.Mesh(
    new THREE.BoxGeometry(6.1, 2.28, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x0b1222, metalness: 0.78, roughness: 0.25 })
  );
  jumboFrame.position.set(0, 3.25, -8.1);
  arenaGroup.add(jumboFrame);

  // Winged LED accent fins flanking jumbotron
  [-1, 1].forEach((side) => {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 2.1, 0.18),
      new THREE.MeshBasicMaterial({ color: side < 0 ? 0x1565ff : 0xff2e43 })
    );
    fin.position.set(side * 3.22, 3.25, -8.02);
    fin.rotation.y = side * -0.22;
    arenaGroup.add(fin);
  });

  const jumboScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(5.78, 1.98),
    new THREE.MeshBasicMaterial({ map: jumboTex })
  );
  jumboScreen.position.set(0, 3.25, -7.96);
  arenaGroup.add(jumboScreen);

  function drawJumbotron(info) {
    const w = 512;
    const h = 192;
    const grad = jCtx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#070d1c');
    grad.addColorStop(1, '#0b1428');
    jCtx.fillStyle = grad;
    jCtx.fillRect(0, 0, w, h);

    // Header strip
    jCtx.fillStyle = '#101d38';
    jCtx.fillRect(0, 0, w, 34);
    jCtx.fillStyle = '#ffb800';
    jCtx.font = 'bold 16px sans-serif';
    jCtx.textAlign = 'center';
    jCtx.fillText(
      info.winner
        ? `OFFICIAL RESULT • WINNER: ${info.winner === 'blue' ? info.blueName : info.redName}`
        : `WT KYORUGI PSS • ROUND ${info.round} • ${info.refCommand || 'ACTIVE'}`,
      w / 2,
      23
    );

    // Blue Score Block
    jCtx.fillStyle = '#1565ff';
    jCtx.fillRect(16, 46, 170, 96);
    jCtx.fillStyle = '#ffffff';
    jCtx.font = 'bold 17px sans-serif';
    jCtx.fillText((info.blueName || 'CHUNG').slice(0, 14), 101, 72);
    jCtx.font = '900 50px sans-serif';
    jCtx.fillText(`${info.blueScore ?? 0}`, 101, 126);

    // Red Score Block
    jCtx.fillStyle = '#ff2e43';
    jCtx.fillRect(w - 186, 46, 170, 96);
    jCtx.fillStyle = '#ffffff';
    jCtx.font = 'bold 17px sans-serif';
    jCtx.fillText((info.redName || 'HONG').slice(0, 14), w - 101, 72);
    jCtx.font = '900 50px sans-serif';
    jCtx.fillText(`${info.redScore ?? 0}`, w - 101, 126);

    // Center Clock & PSS Status
    jCtx.fillStyle = '#f8fafc';
    jCtx.font = '900 32px monospace';
    jCtx.fillText(info.clock || '1:00', w / 2, 92);
    jCtx.fillStyle = '#60a5fa';
    jCtx.font = 'bold 13px sans-serif';
    jCtx.fillText((info.pssText || 'PSS SENSORS ARMED').slice(0, 22), w / 2, 128);

    // Bottom Winner/Loser or PSS Bar
    jCtx.fillStyle = '#0f172a';
    jCtx.fillRect(16, 152, w - 32, 28);
    jCtx.fillStyle = info.winner ? '#fbbf24' : '#94a3b8';
    jCtx.font = 'bold 13px sans-serif';
    jCtx.fillText(
      info.winner
        ? `WIN: ${info.winner === 'blue' ? info.blueName : info.redName}  |  LOSE: ${info.winner === 'blue' ? info.redName : info.blueName}`
        : `E-HOGU & E-HEADGEAR ELECTRONIC SCORING ACTIVE`,
      w / 2,
      171
    );

    jumboTex.needsUpdate = true;
  }

  drawJumbotron({
    round: 1,
    clock: '1:00',
    blueName: 'CHUNG',
    redName: 'HONG',
    blueScore: 0,
    redScore: 0,
    pssText: 'PSS STANDBY',
  });

  scene.add(arenaGroup);

  let excitement = 0;
  let lastJumboHash = '';
  let isDarkTheme = true;
  return {
    group: arenaGroup,
    setTheme(isDark) {
      isDarkTheme = !!isDark;
      if (isDarkTheme) {
        scene.background.setHex(0x050914);
        scene.fog.color.setHex(0x050914);
        scene.fog.density = 0.021;
        hemi.color.setHex(0xb2d4ff);
        hemi.groundColor.setHex(0x161f33);
        hemi.intensity = 1.05;
        keyLight.intensity = 2.35;
        stageMat.color.setHex(0x0d1526);
        plinthMat.color.setHex(0x090f1d);
        floorMat.color.setHex(0x060a14);
      } else {
        scene.background.setHex(0xdbeafe);
        scene.fog.color.setHex(0xdbeafe);
        scene.fog.density = 0.013;
        hemi.color.setHex(0xffffff);
        hemi.groundColor.setHex(0xcbd5e1);
        hemi.intensity = 1.65;
        keyLight.intensity = 2.65;
        stageMat.color.setHex(0xdbe5f4);
        plinthMat.color.setHex(0xb8c7df);
        floorMat.color.setHex(0xe8effa);
      }
      beamCones.forEach((b) => {
        b.mesh.visible = isDarkTheme;
      });
    },
    triggerExcitement(amount = 1.0) {
      excitement = Math.min(1.8, excitement + amount);
    },
    triggerImpactRipple(x, z, colorHex = 0x38bdf8) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(rippleGeo, mat);
      mesh.position.set(x, 0.018, z);
      arenaGroup.add(mesh);
      activeRipples.push({ mesh, mat, life: 0.45 });
    },
    updateJumbotron(info) {
      const hash = `${info.round}|${info.clock}|${info.blueName}|${info.redName}|${info.blueScore}|${info.redScore}|${info.winner}|${info.pssText}|${info.refCommand}`;
      if (hash === lastJumboHash) return;
      lastJumboHash = hash;
      drawJumbotron(info);
    },
    update(time, dt) {
      excitement = Math.max(0, excitement - dt * 0.85);

      // Animate crowd wave across both mobile and high profiles
      for (let i = 0; i < crowdCount; i++) {
        const bp = basePositions[i];
        const bounce = Math.sin(time * (2.6 + excitement * 4.2) + bp.phase) * (0.025 + excitement * 0.13);
        dummy.position.set(bp.x, bp.y + Math.max(0, bounce), bp.z);
        dummy.lookAt(0, 1.0, 0);
        dummy.updateMatrix();
        crowdMesh.setMatrixAt(i, dummy.matrix);
      }
      crowdMesh.instanceMatrix.needsUpdate = true;

      // Animate perimeter LED neon rings & stadium pylons
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.8);
      ringMat.opacity = 0.42 + pulse * 0.18 + excitement * 0.25;
      underRingMat.opacity = 0.35 + pulse * 0.2 + excitement * 0.22;
      trussGlowMat.opacity = 0.42 + pulse * 0.22 + excitement * 0.25;

      pylonBars.forEach((p) => {
        const wave = 0.55 + 0.45 * Math.sin(time * 3.4 + p.phase);
        p.mat.opacity = Math.min(1, wave * 0.85 + excitement * 0.35);
      });

      // Gentle sweeping overhead spotlights
      beamCones.forEach((b) => {
        b.mesh.rotation.z = b.baseRz + Math.sin(time * 0.7 + b.phase) * 0.12;
        b.mesh.rotation.x = b.baseRx + Math.cos(time * 0.55 + b.phase) * 0.06;
        b.mat.opacity = (isHigh ? 0.07 : 0.04) + excitement * 0.04;
      });

      // Bleacher camera flashes
      flashMeshes.forEach((f) => {
        f.timer -= dt * (1 + excitement * 2.5);
        if (f.timer <= 0) {
          f.timer = 1.6 + Math.random() * 4.2;
          f.mesh.material.opacity = 0.85;
        } else {
          f.mesh.material.opacity = Math.max(0, f.mesh.material.opacity - dt * 4.5);
        }
      });

      // Mat shockwave ripples
      for (let i = activeRipples.length - 1; i >= 0; i--) {
        const rp = activeRipples[i];
        rp.life -= dt;
        const t = 1 - Math.max(0, rp.life / 0.45);
        const s = 1 + t * 5.2;
        rp.mesh.scale.set(s, 1, s);
        rp.mat.opacity = Math.max(0, (1 - t) * 0.85);
        if (rp.life <= 0) {
          arenaGroup.remove(rp.mesh);
          rp.mat.dispose();
          activeRipples.splice(i, 1);
        }
      }
    },
    dispose() {
      scene.remove(arenaGroup);
    },
  };
}
