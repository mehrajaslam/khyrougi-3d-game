import * as THREE from 'three';
import {
  createDobokTexture,
  createHoguTexture,
  createBackBannerTexture,
} from './textures.js';

const BELT_COLORS = {
  white: 0xf1f5f9,
  yellow: 0xfacc15,
  green: 0x16a34a,
  blue: 0x2563eb,
  red: 0xdc2626,
  black: 0x111827,
};

const SKIN_TONES = {
  fair: 0xf0c4a8,
  medium: 0xdca57e,
  olive: 0xc28a5e,
  deep: 0x7c4e32,
};

export function createFighter(config = {}) {
  const {
    corner = 'blue', // 'blue' | 'red'
    gender = 'male', // 'male' | 'female'
    skinTone = 'medium',
    belt = 'black',
    name = corner === 'blue' ? 'LEE' : 'SILVA',
    country = corner === 'blue' ? 'KOR' : 'BRA',
  } = config;

  const isFemale = gender === 'female';
  const heightScale = isFemale ? 0.945 : 1.0;
  const shoulderHalf = isFemale ? 0.188 : 0.222;
  const hipHalf = isFemale ? 0.104 : 0.098;
  const chestRadius = isFemale ? 0.148 : 0.172;
  const waistRadius = isFemale ? 0.112 : 0.132;

  const root = new THREE.Group();
  root.scale.setScalar(heightScale);

  // Physically-Based Materials
  const dobokTex = createDobokTexture();
  const dobokMat = new THREE.MeshStandardMaterial({
    map: dobokTex,
    color: 0xf6f8fc,
    roughness: 0.68,
    metalness: 0.04,
  });

  const dobokTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.6,
    metalness: 0.05,
  });

  const collarMat = new THREE.MeshStandardMaterial({
    color: belt === 'black' ? 0x0f172a : 0x1e293b,
    roughness: 0.58,
  });

  const skinColor = SKIN_TONES[skinTone] ?? SKIN_TONES.medium;
  const skinMat = new THREE.MeshStandardMaterial({
    color: skinColor,
    roughness: 0.46,
    metalness: 0.03,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x17171b,
    roughness: 0.58,
    metalness: 0.08,
  });

  const cornerHex = corner === 'blue' ? 0x1565ff : 0xff2e43;
  const cornerBrightHex = corner === 'blue' ? 0x60a5fa : 0xfb7185;
  const hoguTex = createHoguTexture(corner);
  const hoguMat = new THREE.MeshStandardMaterial({
    map: hoguTex,
    roughness: 0.34,
    metalness: 0.18,
    emissive: cornerHex,
    emissiveIntensity: 0.08,
  });

  const gearMat = new THREE.MeshStandardMaterial({
    color: cornerHex,
    roughness: 0.30,
    metalness: 0.16,
    emissive: cornerHex,
    emissiveIntensity: 0.06,
  });

  const sensorLedMat = new THREE.MeshBasicMaterial({
    color: cornerBrightHex,
  });

  const whiteTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.42,
    metalness: 0.08,
  });

  const darkGearMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.48,
    metalness: 0.15,
  });

  const beltMat = new THREE.MeshStandardMaterial({
    color: BELT_COLORS[belt] ?? BELT_COLORS.black,
    roughness: 0.52,
    metalness: 0.06,
  });

  // Ground Contact Shadow & Subtle Corner Ring
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.008;
  root.add(shadowDisc);

  const footRing = new THREE.Mesh(
    new THREE.RingGeometry(0.41, 0.455, 28),
    new THREE.MeshBasicMaterial({
      color: cornerHex,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  footRing.rotation.x = -Math.PI / 2;
  footRing.position.y = 0.01;
  root.add(footRing);

  // Pelvis / Athletic Hips Root Bone
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.915, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(hipHalf * 1.18, hipHalf * 0.72, 6, 12),
    dobokMat
  );
  pelvisMesh.rotation.z = Math.PI / 2;
  pelvisMesh.scale.set(0.95, 1.0, 0.76);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  // Tailored Dobok Skirt Hem Flare around Hips
  const skirtHem = new THREE.Mesh(
    new THREE.CylinderGeometry(waistRadius * 1.05, hipHalf * 1.62, 0.19, 16, 1, true),
    dobokMat
  );
  skirtHem.scale.set(1.08, 1, 0.76);
  skirtHem.position.y = -0.02;
  skirtHem.material = dobokMat.clone();
  skirtHem.material.side = THREE.DoubleSide;
  pelvis.add(skirtHem);

  // Contoured Competition Belt Wrap + Tie Knot + Dynamic Tails
  const beltWrap = new THREE.Mesh(
    new THREE.TorusGeometry(waistRadius * 1.08, 0.028, 8, 20),
    beltMat
  );
  beltWrap.rotation.x = Math.PI / 2;
  beltWrap.scale.set(1.06, 0.78, 1.15);
  beltWrap.position.y = 0.075;
  beltWrap.castShadow = true;
  pelvis.add(beltWrap);

  const beltKnot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), beltMat);
  beltKnot.scale.set(1.1, 0.9, 0.8);
  beltKnot.position.set(0, 0.075, waistRadius * 0.88);
  pelvis.add(beltKnot);

  const beltTailL = new THREE.Group();
  beltTailL.position.set(0.025, 0.065, waistRadius * 0.88);
  const beltTailLMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.22, 4, 8), beltMat);
  beltTailLMesh.scale.set(1.2, 1, 0.45);
  beltTailLMesh.position.set(0.02, -0.12, 0.01);
  beltTailLMesh.rotation.z = -0.22;
  beltTailL.add(beltTailLMesh);
  pelvis.add(beltTailL);

  const beltTailR = new THREE.Group();
  beltTailR.position.set(-0.025, 0.065, waistRadius * 0.88);
  const beltTailRMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.20, 4, 8), beltMat);
  beltTailRMesh.scale.set(1.2, 1, 0.45);
  beltTailRMesh.position.set(-0.02, -0.11, 0.01);
  beltTailRMesh.rotation.z = 0.25;
  beltTailR.add(beltTailRMesh);
  pelvis.add(beltTailR);

  // Spine & Sculpted V-Taper Upper Torso
  const spine = new THREE.Group();
  spine.position.set(0, 0.09, 0);
  pelvis.add(spine);

  // Sculpted athletic lower waist / obliques
  const waistMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(waistRadius * 1.06, waistRadius * 0.98, 0.16, 14),
    dobokMat
  );
  waistMesh.scale.set(1.1, 1, 0.72);
  waistMesh.position.y = 0.06;
  spine.add(waistMesh);

  const chest = new THREE.Group();
  chest.position.set(0, 0.23, 0);
  spine.add(chest);

  // Athletic Ribcage & Broad Upper Back / Chest V-Taper
  const torsoMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(chestRadius * 1.12, waistRadius * 1.02, 0.36, 16),
    dobokMat
  );
  torsoMesh.scale.set(1.16, 1, 0.74);
  torsoMesh.position.y = 0.03;
  torsoMesh.castShadow = true;
  chest.add(torsoMesh);

  // Sculpted Upper Trapezius / Collar Slope
  const shoulderBridge = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.072, shoulderHalf * 1.45, 6, 12),
    dobokMat
  );
  shoulderBridge.rotation.z = Math.PI / 2;
  shoulderBridge.scale.set(0.82, 1, 0.88);
  shoulderBridge.position.set(0, 0.19, 0);
  chest.add(shoulderBridge);

  // WT Black-Trimmed V-Neck Collar
  const vCollarL = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.18, 4, 8), collarMat);
  vCollarL.position.set(0.052, 0.14, 0.125);
  vCollarL.rotation.z = 0.38;
  vCollarL.rotation.x = -0.18;
  chest.add(vCollarL);
  const vCollarR = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.18, 4, 8), collarMat);
  vCollarR.position.set(-0.052, 0.14, 0.125);
  vCollarR.rotation.z = -0.38;
  vCollarR.rotation.x = -0.18;
  chest.add(vCollarR);

  // Modern Ergonomic Electronic PSS Hogu (Body Armor)
  const hoguMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(chestRadius * 1.18, waistRadius * 1.10, 0.34, 18),
    hoguMat
  );
  hoguMesh.scale.set(1.18, 1, 0.84);
  hoguMesh.position.y = -0.015;
  hoguMesh.castShadow = true;
  chest.add(hoguMesh);

  // Padded Hogu Collar Lip & Electronic Sensor Core Bar
  const hoguRim = new THREE.Mesh(
    new THREE.TorusGeometry(chestRadius * 0.92, 0.018, 8, 18),
    whiteTrimMat
  );
  hoguRim.rotation.x = Math.PI / 2;
  hoguRim.scale.set(1.15, 0.82, 1);
  hoguRim.position.y = 0.15;
  chest.add(hoguRim);

  const pssChestPod = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.016, 0.06, 4, 8),
    sensorLedMat
  );
  pssChestPod.rotation.z = Math.PI / 2;
  pssChestPod.position.set(0, 0.08, chestRadius * 0.96);
  chest.add(pssChestPod);

  // Sculpted Hogu Shoulder Straps (curved capsules instead of boxes)
  [-1, 1].forEach((side) => {
    const strap = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.16, 4, 8), gearMat);
    strap.rotation.x = Math.PI / 2;
    strap.scale.set(1.15, 1, 0.45);
    strap.position.set(side * 0.118, 0.195, 0);
    chest.add(strap);
  });

  // Back Country + Name Plate
  const backTex = createBackBannerTexture(name, country, corner);
  const backPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.115),
    new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.65 })
  );
  backPlate.position.set(0, 0.04, -(chestRadius * 0.96));
  backPlate.rotation.y = Math.PI;
  chest.add(backPlate);

  // Neck + Anatomical Head + Modern Ergonomic Headgear
  const neck = new THREE.Group();
  neck.position.set(0, 0.24, 0);
  chest.add(neck);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, 0.105, 12), skinMat);
  neckMesh.position.y = 0.045;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.105, 0);
  neck.add(head);

  // Sculpted Cranium + Tapered Jawline / Chin
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.104, 18, 16), skinMat);
  cranium.scale.set(0.86, 1.04, 0.96);
  cranium.position.set(0, 0.082, -0.005);
  cranium.castShadow = true;
  head.add(cranium);

  const jaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.045, 6, 12), skinMat);
  jaw.scale.set(0.92, 0.95, 0.96);
  jaw.position.set(0, 0.032, 0.018);
  jaw.rotation.x = 0.22;
  head.add(jaw);

  // Anatomical Nose Bridge, Cheek/Brow Contour, Eyes & Eyebrows
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.025, 4, 8), skinMat);
  nose.position.set(0, 0.066, 0.098);
  nose.rotation.x = -0.22;
  head.add(nose);

  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });
  [-1, 1].forEach((s) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), eyeWhiteMat);
    sclera.scale.set(1.15, 0.72, 0.65);
    sclera.position.set(s * 0.034, 0.088, 0.088);
    head.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 8), irisMat);
    iris.position.set(s * 0.034, 0.088, 0.095);
    head.add(iris);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.005, 0.022, 3, 6), hairMat);
    brow.rotation.z = Math.PI / 2 - s * 0.12;
    brow.position.set(s * 0.035, 0.104, 0.093);
    head.add(brow);
  });

  // Realistic Athletic Hair (Ponytail for female, close-cropped fade for male)
  if (isFemale) {
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.106, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      hairMat
    );
    hairCrown.scale.set(0.88, 1.05, 0.98);
    hairCrown.position.set(0, 0.084, -0.006);
    head.add(hairCrown);

    const ponytail = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.14, 6, 10), hairMat);
    ponytail.position.set(0, 0.062, -0.125);
    ponytail.rotation.x = 0.75;
    head.add(ponytail);
  } else {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.106, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
      hairMat
    );
    hairCap.scale.set(0.88, 1.05, 0.98);
    hairCap.position.set(0, 0.085, -0.006);
    head.add(hairCap);
  }

  // Modern Contoured Competition Headgear (WT E-Headgear)
  const headgear = new THREE.Group();
  const helmetShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.121, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.72),
    gearMat
  );
  helmetShell.scale.set(0.94, 1.06, 1.03);
  helmetShell.position.set(0, 0.086, -0.005);
  helmetShell.rotation.x = -0.18;
  helmetShell.castShadow = true;
  headgear.add(helmetShell);

  // Curved Forehead Bumper + Cheek Pads + Chin Strap + Ear Guards
  const browRoll = new THREE.Mesh(
    new THREE.TorusGeometry(0.096, 0.022, 8, 16, Math.PI * 0.82),
    gearMat
  );
  browRoll.rotation.x = Math.PI / 2;
  browRoll.rotation.z = -Math.PI * 0.91;
  browRoll.position.set(0, 0.132, 0.015);
  headgear.add(browRoll);

  [-1, 1].forEach((s) => {
    const cheekPad = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.045, 4, 8), gearMat);
    cheekPad.position.set(s * 0.086, 0.048, 0.045);
    cheekPad.rotation.z = s * 0.35;
    cheekPad.rotation.x = 0.25;
    headgear.add(cheekPad);

    const earGuard = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.014, 8, 14), gearMat);
    earGuard.rotation.y = Math.PI / 2;
    earGuard.position.set(s * 0.11, 0.072, -0.008);
    headgear.add(earGuard);
  });

  // Chin strap
  const chinStrap = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.008, 6, 14, Math.PI * 1.05),
    whiteTrimMat
  );
  chinStrap.rotation.y = Math.PI / 2;
  chinStrap.rotation.x = 0.2;
  chinStrap.position.set(0, 0.032, 0.002);
  headgear.add(chinStrap);
  head.add(headgear);

  // Helper to build Sculpted Muscular Arms + Forearm Pads + Anatomical Sparring Mitts
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * shoulderHalf, 0.175, 0);
    chest.add(shoulder);

    // Sculpted Deltoid Cap
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 12), dobokMat);
    deltoid.scale.set(0.95, 1.08, 0.95);
    shoulder.add(deltoid);

    // Dobok Upper Sleeve (slightly billowing athletic cut)
    const upperArmMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.049, 0.26, 12),
      dobokMat
    );
    upperArmMesh.position.y = -0.13;
    upperArmMesh.castShadow = true;
    shoulder.add(upperArmMesh);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.265, 0);
    shoulder.add(elbow);

    // Joint sphere so elbow never shows a seam gap when bent
    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), dobokMat);
    elbow.add(elbowJoint);

    // Dobok Forearm Sleeve Cuff + Tapered Muscular Forearm
    const sleeveCuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.045, 0.095, 12),
      dobokMat
    );
    sleeveCuff.position.y = -0.048;
    elbow.add(sleeveCuff);

    const forearmMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.032, 0.165, 12),
      skinMat
    );
    forearmMesh.position.y = -0.175;
    forearmMesh.castShadow = true;
    elbow.add(forearmMesh);

    // Ergonomic Contoured Forearm Guard
    const armGuard = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.025, 0.11, 5, 10),
      whiteTrimMat
    );
    armGuard.scale.set(0.75, 1.0, 1.15);
    armGuard.position.set(side * 0.024, -0.145, 0.008);
    elbow.add(armGuard);

    const hand = new THREE.Group();
    hand.position.set(0, -0.26, 0);
    elbow.add(hand);

    // Anatomical Fingerless Taekwondo Mitt + Wrist Strap + Curled Knuckles
    const wristStrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.033, 0.033, 0.032, 12),
      gearMat
    );
    wristStrap.position.y = -0.01;
    hand.add(wristStrap);

    const mittBody = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.028, 0.045, 6, 10),
      whiteTrimMat
    );
    mittBody.scale.set(0.88, 1.0, 1.22);
    mittBody.position.set(0, -0.048, 0.008);
    mittBody.castShadow = true;
    hand.add(mittBody);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.022, 4, 8), skinMat);
    thumb.position.set(-side * 0.024, -0.045, 0.028);
    thumb.rotation.x = 0.55;
    hand.add(thumb);

    return { shoulder, elbow, hand };
  }

  // Helper to build Sculpted Athletic Legs + Bare Ankle + Anatomical E-Sock Footgear
  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * hipHalf, -0.038, 0);
    pelvis.add(hip);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), dobokMat);
    hip.add(hipJoint);

    // Athletic Dobok Trouser Thigh (tapered athletic silhouette)
    const thighMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.094, 0.076, 0.42, 14),
      dobokMat
    );
    thighMesh.position.y = -0.21;
    thighMesh.castShadow = true;
    hip.add(thighMesh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.42, 0);
    hip.add(knee);

    // Rounded Knee Cap inside Trouser Fold
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.074, 12, 12), dobokMat);
    knee.add(kneeCap);

    // Tapered Dobok Shin + Slim Exposed Athletic Ankle
    const shinMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.074, 0.056, 0.34, 14),
      dobokMat
    );
    shinMesh.position.y = -0.17;
    shinMesh.castShadow = true;
    knee.add(shinMesh);

    // Slim Shin Guard Ridge
    const shinPad = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.024, 0.16, 4, 8),
      dobokTrimMat
    );
    shinPad.scale.set(0.85, 1.0, 0.72);
    shinPad.position.set(0, -0.18, 0.048);
    knee.add(shinPad);

    const bareAnkle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.041, 0.036, 0.07, 12),
      skinMat
    );
    bareAnkle.position.y = -0.365;
    knee.add(bareAnkle);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.4, 0);
    knee.add(ankle);

    // Anatomical Foot + Electronic PSS E-Sock (Heel, Arch, Instep & Forefoot)
    const heel = new THREE.Mesh(new THREE.SphereGeometry(0.039, 10, 10), skinMat);
    heel.position.set(0, -0.025, -0.015);
    ankle.add(heel);

    const footMid = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036, 0.125, 6, 12),
      whiteTrimMat
    );
    footMid.rotation.x = Math.PI / 2;
    footMid.scale.set(1.12, 1.0, 0.72);
    footMid.position.set(0, -0.034, 0.062);
    footMid.castShadow = true;
    ankle.add(footMid);

    // Corner-Colored Electronic PSS Instep Sensor Pad
    const instepPad = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.034, 0.085, 5, 10),
      gearMat
    );
    instepPad.rotation.x = Math.PI / 2;
    instepPad.scale.set(1.15, 1.0, 0.52);
    instepPad.position.set(0, -0.016, 0.062);
    ankle.add(instepPad);

    // Exposed Ball-of-Foot / Toes Tip (authentic barefoot Taekwondo look!)
    const toes = new THREE.Mesh(new THREE.SphereGeometry(0.037, 10, 10), skinMat);
    toes.scale.set(1.12, 0.58, 1.15);
    toes.position.set(0, -0.040, 0.145);
    ankle.add(toes);

    // Ankle sensor cuff
    const ankleBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.045, 12),
      darkGearMat
    );
    ankleBand.position.set(0, -0.005, 0);
    ankle.add(ankleBand);

    return { hip, knee, ankle };
  }

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);
  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  // Reusable temp vectors for zero-GC hitbox sampling
  const _v = new THREE.Vector3();
  const sampleWorld = (obj, out, offsetY = 0, offsetZ = 0) => {
    out.set(0, offsetY, offsetZ);
    return obj.localToWorld(out);
  };

  let hoguFlash = 0;

  return {
    root,
    corner,
    gender,
    name,
    country,
    bones: {
      pelvis,
      spine,
      chest,
      neck,
      head,
      beltTailL,
      beltTailR,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
    },
    flashHit(isHead = false) {
      hoguFlash = isHead ? 0.65 : 0.95;
    },
    updateVisualFX(dt) {
      if (hoguFlash > 0) {
        hoguFlash = Math.max(0, hoguFlash - dt * 3.5);
        hoguMat.emissive.setHex(hoguFlash > 0.25 ? 0xffffff : cornerHex);
        hoguMat.emissiveIntensity = 0.08 + hoguFlash * 1.25;
        sensorLedMat.color.setHex(hoguFlash > 0.15 ? 0xfbbf24 : cornerBrightHex);
      }
    },
    // Controlled world-space bone hitboxes & hurtboxes
    getHurtboxes(out) {
      sampleWorld(chest, out.body, 0.0, 0.02);
      sampleWorld(head, out.head, 0.075, 0.0);
      return out;
    },
    getAttackPoint(limb, out) {
      if (limb === 'rightFoot') return sampleWorld(rightLeg.ankle, out, -0.03, 0.11);
      if (limb === 'leftFoot') return sampleWorld(leftLeg.ankle, out, -0.03, 0.11);
      if (limb === 'rightShin') return sampleWorld(rightLeg.knee, out, -0.25, 0.05);
      if (limb === 'rightHand') return sampleWorld(rightArm.hand, out, -0.04, 0.02);
      return sampleWorld(rightLeg.ankle, out, -0.03, 0.11);
    },
    setNameplate(newName, newCountry) {
      const tex = createBackBannerTexture(newName, newCountry, corner);
      backPlate.material.map = tex;
      backPlate.material.needsUpdate = true;
    },
    setColors(newSkin, newBelt) {
      skinMat.color.setHex(SKIN_TONES[newSkin] ?? SKIN_TONES.medium);
      beltMat.color.setHex(BELT_COLORS[newBelt] ?? BELT_COLORS.black);
    },
    getGroundPosition(out = _v) {
      out.copy(root.position);
      return out;
    },
  };
}
