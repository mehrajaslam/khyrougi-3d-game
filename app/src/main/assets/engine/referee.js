import * as THREE from 'three';

// Official WT-Style Center Referee 3D Character & Gesture Controller
export function createReferee() {
  const root = new THREE.Group();

  const blazerMat = new THREE.MeshStandardMaterial({
    color: 0x16223b, // Navy WT referee blazer
    roughness: 0.62,
    metalness: 0.08,
  });
  const slacksMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.72,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.65,
  });
  const tieMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.45,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xdca57e,
    roughness: 0.52,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.7,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
  });

  // Ground shadow
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 18),
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.008;
  root.add(shadowDisc);

  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.94, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.19), slacksMat);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  const torso = new THREE.Group();
  torso.position.set(0, 0.30, 0);
  pelvis.add(torso);

  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.16, 0.46, 14), blazerMat);
  jacket.scale.set(1.12, 1, 0.72);
  jacket.castShadow = true;
  torso.add(jacket);

  const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.24, 0.03), shirtMat);
  shirtFront.position.set(0, 0.11, 0.12);
  torso.add(shirtFront);

  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.21, 0.036), tieMat);
  tie.position.set(0, 0.09, 0.125);
  torso.add(tie);

  const head = new THREE.Group();
  head.position.set(0, 0.33, 0);
  torso.add(head);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), skinMat);
  headMesh.scale.set(0.88, 1.06, 0.96);
  headMesh.position.y = 0.06;
  headMesh.castShadow = true;
  head.add(headMesh);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.107, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.46),
    hairMat
  );
  hair.position.y = 0.066;
  head.add(hair);

  function buildRefArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.215, 0.17, 0);
    torso.add(shoulder);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.048, 0.26, 10), blazerMat);
    upper.position.y = -0.13;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.26, 0);
    shoulder.add(elbow);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.24, 10), blazerMat);
    lower.position.y = -0.12;
    lower.castShadow = true;
    elbow.add(lower);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), skinMat);
    hand.position.y = -0.25;
    elbow.add(hand);

    return { shoulder, elbow };
  }

  function buildRefLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, -0.04, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.43, 10), slacksMat);
    thigh.position.y = -0.215;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.43, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.056, 0.41, 10), slacksMat);
    shin.position.y = -0.205;
    shin.castShadow = true;
    knee.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.06, 0.2), shoeMat);
    shoe.position.set(0, -0.42, 0.045);
    knee.add(shoe);

    return { hip, knee };
  }

  const leftArm = buildRefArm(1);
  const rightArm = buildRefArm(-1);
  const leftLeg = buildRefLeg(1);
  const rightLeg = buildRefLeg(-1);

  return {
    root,
    bones: { pelvis, torso, head, leftArm, rightArm, leftLeg, rightLeg },
  };
}

export class RefereeController {
  constructor(referee) {
    this.referee = referee;
    this.action = 'idle'; // idle | shijak | kalyeo | point_blue | point_red | gamjeom | winner_blue | winner_red
    this.actionTimer = 0;
    this.commandLabel = 'READY';
    this.pose = {
      lShX: -0.22, lShZ: 0.14, lElX: -0.55,
      rShX: -0.22, rShZ: -0.14, rElX: -0.55,
    };
  }

  setCommand(action, label, duration = 1.2) {
    this.action = action;
    this.commandLabel = label;
    this.actionTimer = duration;
  }

  reset() {
    this.action = 'idle';
    this.actionTimer = 0;
    this.commandLabel = 'ACTIVE';
    this.referee.root.position.set(0, 0, -2.35);
    this.referee.root.rotation.y = 0;
  }

  update(dt, elapsed, bluePos, redPos, matchPhase) {
    if (this.actionTimer > 0) {
      this.actionTimer -= dt;
      if (this.actionTimer <= 0 && matchPhase === 'fighting') {
        this.action = 'idle';
        this.commandLabel = 'ACTIVE';
      }
    }

    const midX = (bluePos.x + redPos.x) * 0.5;
    const midZ = (bluePos.z + redPos.z) * 0.5;

    // Position referee cleanly behind & between fighters unless announcing winner
    let targetX = midX;
    let targetZ = Math.max(-3.6, Math.min(2.8, midZ - 2.25));
    let lookX = midX;
    let lookZ = midZ;

    if (this.action === 'kalyeo' || this.action === 'gamjeom') {
      targetZ = Math.max(-3.4, midZ - 1.55);
    } else if (this.action === 'winner_blue' || this.action === 'winner_red') {
      targetX = midX;
      targetZ = midZ - 0.15;
      lookX = midX;
      lookZ = targetZ + 4.0; // Face broadcast camera
    }

    const pos = this.referee.root.position;
    const moveDist = Math.hypot(targetX - pos.x, targetZ - pos.z);
    pos.x += (targetX - pos.x) * Math.min(1, dt * 3.8);
    pos.z += (targetZ - pos.z) * Math.min(1, dt * 3.8);

    const desiredYaw = Math.atan2(lookX - pos.x, lookZ - pos.z);
    let diff = desiredYaw - this.referee.root.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.referee.root.rotation.y += diff * Math.min(1, dt * 7);

    // Target arm gestures per WT Referee Signal
    const t = { lShX: -0.22, lShZ: 0.14, lElX: -0.55, rShX: -0.22, rShZ: -0.14, rElX: -0.55 };

    if (this.action === 'shijak') {
      // Both arms brought forward & down ("Shi-jak!")
      t.lShX = -1.35; t.lElX = -0.35;
      t.rShX = -1.35; t.rElX = -0.35;
    } else if (this.action === 'kalyeo') {
      // Right arm extended straight vertically/forward ("Kal-yeo!")
      t.rShX = -1.65; t.rElX = -0.1;
    } else if (this.action === 'gamjeom') {
      // Finger pointed up for Gam-jeom penalty
      t.rShX = -2.45; t.rElX = -0.2;
    } else if (this.action === 'point_blue') {
      // Point toward Chung (Blue) corner
      t.rShX = -1.1; t.rShZ = -0.85; t.rElX = -0.15;
    } else if (this.action === 'point_red') {
      // Point toward Hong (Red) corner
      t.lShX = -1.1; t.lShZ = 0.85; t.lElX = -0.15;
    } else if (this.action === 'winner_blue') {
      // Raise Blue corner's hand high (left side of screen / Blue side)
      t.rShX = -2.65; t.rShZ = -0.25; t.rElX = -0.15;
    } else if (this.action === 'winner_red') {
      // Raise Red corner's hand high
      t.lShX = -2.65; t.lShZ = 0.25; t.lElX = -0.15;
    }

    const alpha = Math.min(1, dt * 11);
    for (const k of Object.keys(t)) {
      this.pose[k] += (t[k] - this.pose[k]) * alpha;
    }

    const b = this.referee.bones;
    b.leftArm.shoulder.rotation.set(this.pose.lShX, 0, this.pose.lShZ);
    b.leftArm.elbow.rotation.set(this.pose.lElX, 0, 0);
    b.rightArm.shoulder.rotation.set(this.pose.rShX, 0, this.pose.rShZ);
    b.rightArm.elbow.rotation.set(this.pose.rElX, 0, 0);

    // Subtle stepping animation when referee repositions around fighters
    const stride = moveDist > 0.08 ? Math.sin(elapsed * 9) * 0.24 : 0;
    b.leftLeg.hip.rotation.x = stride;
    b.rightLeg.hip.rotation.x = -stride;
    b.leftLeg.knee.rotation.x = Math.max(0, -stride * 0.6);
    b.rightLeg.knee.rotation.x = Math.max(0, stride * 0.6);
  }
}
