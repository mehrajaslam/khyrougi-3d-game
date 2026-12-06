// Realistic Procedural Taekwondo Kyorugi Biomechanical Pose & Phase State Machine
// Models bladed Kyorugi guard, chamber -> ballistic whip/snap -> rechamber -> recovery

export const TECHNIQUES = {
  ap_chagi: {
    id: 'ap_chagi',
    korean: 'Ap Chagi',
    english: 'Front Snap Kick',
    label: 'Ap Chagi (Front Kick)',
    duration: 0.50,
    startupEnd: 0.26,
    activeEnd: 0.56,
    staminaCost: 11,
    limb: 'rightFoot',
    targetBias: 'body',
    basePoints: 2,
    isTurning: false,
    range: 1.54,
    knockback: 0.72,
    formTip: 'Drive knee straight up, snap ball of foot forward, rechamber before landing.',
  },
  dollyo_chagi: {
    id: 'dollyo_chagi',
    korean: 'Dollyo Chagi',
    english: 'Roundhouse Kick',
    label: 'Dollyo Chagi (Roundhouse)',
    duration: 0.52,
    startupEnd: 0.28,
    activeEnd: 0.60,
    staminaCost: 13,
    limb: 'rightFoot',
    targetBias: 'body',
    basePoints: 2,
    isTurning: false,
    range: 1.64,
    knockback: 0.9,
    formTip: 'Pivot standing foot 90°, turn hips horizontal, whip instep cleanly into the hogu.',
  },
  yop_chagi: {
    id: 'yop_chagi',
    korean: 'Yop Chagi',
    english: 'Side Thrust Kick',
    label: 'Yop Chagi (Side Thrust)',
    duration: 0.60,
    startupEnd: 0.30,
    activeEnd: 0.64,
    staminaCost: 15,
    limb: 'rightFoot',
    targetBias: 'body',
    basePoints: 2,
    isTurning: false,
    range: 1.76,
    knockback: 1.4,
    formTip: 'Chamber knee tight to chest, align hip sideways, drive heel straight through target.',
  },
  dwi_chagi: {
    id: 'dwi_chagi',
    korean: 'Dwi Chagi',
    english: 'Spinning Back Kick',
    label: 'Dwi Chagi (Spinning Back)',
    duration: 0.72,
    startupEnd: 0.36,
    activeEnd: 0.66,
    staminaCost: 22,
    limb: 'rightFoot',
    targetBias: 'body',
    basePoints: 4,
    isTurning: true,
    range: 1.74,
    knockback: 1.65,
    formTip: 'Pivot 180°, spot target over shoulder, thrust heel linearly straight back.',
  },
  naeryo_chagi: {
    id: 'naeryo_chagi',
    korean: 'Naeryo Chagi',
    english: 'Axe Kick',
    label: 'Naeryo Chagi (Axe Kick)',
    duration: 0.68,
    startupEnd: 0.38,
    activeEnd: 0.66,
    staminaCost: 20,
    limb: 'rightFoot',
    targetBias: 'head',
    basePoints: 3,
    isTurning: false,
    range: 1.58,
    knockback: 0.95,
    formTip: 'Swing straight leg high above head height, then chop heel forcefully downward.',
  },
  huryeo_chagi: {
    id: 'huryeo_chagi',
    korean: 'Momdollyo Huryeo Chagi',
    english: 'Spinning Hook Kick',
    label: 'Spinning Hook Kick',
    duration: 0.76,
    startupEnd: 0.40,
    activeEnd: 0.70,
    staminaCost: 25,
    limb: 'rightFoot',
    targetBias: 'head',
    basePoints: 5,
    isTurning: true,
    range: 1.70,
    knockback: 1.45,
    formTip: 'Full 360° rotational momentum, whip heel across head height and hook through.',
  },
  jireugi: {
    id: 'jireugi',
    korean: 'Momtong Jireugi',
    english: 'Straight Body Punch',
    label: 'Jireugi (Body Punch)',
    duration: 0.38,
    startupEnd: 0.22,
    activeEnd: 0.56,
    staminaCost: 7,
    limb: 'rightHand',
    targetBias: 'body',
    basePoints: 1,
    isTurning: false,
    range: 1.22,
    knockback: 0.48,
    formTip: 'Drop stance, twist hips forward, drive rear fist straight while retracting lead guard.',
  },
};

export const TECHNIQUE_LIST = Object.values(TECHNIQUES);

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

// Explosive martial-arts acceleration curve (fast chamber & snap)
function easeOutExpo(x) {
  const t = clamp01(x);
  return t >= 1 ? 1 : 1 - Math.pow(2, -9 * t);
}

function easeOutCubic(x) {
  const t = 1 - clamp01(x);
  return 1 - t * t * t;
}

// Bell curve with explosive rise & crisp snap-back
function snapPulse(p, riseStart, peakStart, peakEnd, fallEnd) {
  if (p <= riseStart || p >= fallEnd) return 0;
  if (p < peakStart) return easeOutExpo((p - riseStart) / (peakStart - riseStart));
  if (p <= peakEnd) return 1;
  return 1 - smoothstep(peakEnd, fallEnd, p);
}

// Compute target bone pose angles for the current action & normalized time p in [0, 1]
function evaluatePose(state, p, time, moveX, moveZ, stanceMirror = 1) {
  // Authentic Kyorugi rhythmic ball-of-foot bounce in bladed 45° sideways stance
  const bounce = Math.sin(time * 10.2);
  const bounceLift = Math.abs(bounce);
  const breath = Math.sin(time * 3.1) * 0.025;

  const pose = {
    pelvisY: 0.915 + bounceLift * 0.028,
    pelvisRotY: -0.76 * stanceMirror, // Bladed Kyorugi side-on profile
    pelvisRotX: 0.04,
    pelvisRotZ: 0,
    spineRotX: 0.11 + breath,
    spineRotY: 0.36 * stanceMirror,
    spineRotZ: 0,
    headRotY: 0.40 * stanceMirror, // Eyes locked squarely on opponent
    headRotX: 0.06,

    // Lead (Left) arm: high mobile jam/parry guard
    lShX: -0.96 + bounce * 0.03,
    lShY: -0.22,
    lShZ: 0.24,
    lElX: -1.42,
    // Rear (Right) arm: compact chest/hogu guard near ribs
    rShX: -0.68 - bounce * 0.03,
    rShY: 0.18,
    rShZ: -0.22,
    rElX: -1.86,

    // Lead (Left) leg forward, light on ball of foot
    lHipX: -0.28 + bounce * 0.045,
    lHipY: 0.10,
    lHipZ: 0.08,
    lKneeX: 0.44 + bounceLift * 0.04,
    lAnkleX: -0.14,

    // Rear (Right) leg loaded like a spring
    rHipX: 0.25 - bounce * 0.045,
    rHipY: -0.10,
    rHipZ: -0.08,
    rKneeX: 0.36 + bounceLift * 0.04,
    rAnkleX: 0.12,
  };

  // Athletic Kyorugi step/skip footwork
  if (state === 'move') {
    const stride = Math.sin(time * 14.5);
    const absStride = Math.abs(stride);
    pose.pelvisY = 0.895 + absStride * 0.042;
    pose.spineRotX += moveZ * 0.14;
    pose.pelvisRotZ = -moveX * 0.12;
    pose.lHipX = -0.32 + stride * 0.32 * (moveZ >= 0 ? 1 : -1);
    pose.rHipX = 0.28 - stride * 0.32 * (moveZ >= 0 ? 1 : -1);
    pose.lKneeX = 0.48 + Math.max(0, stride) * 0.26;
    pose.rKneeX = 0.42 + Math.max(0, -stride) * 0.26;
    pose.lShX = -0.98 + stride * 0.1;
    pose.rShX = -0.70 - stride * 0.1;
  }

  // Tight Kyorugi Block / Double Forearm Cover
  if (state === 'block') {
    pose.pelvisY = 0.87;
    pose.pelvisRotY = -0.42 * stanceMirror;
    pose.spineRotX = 0.20;
    pose.headRotX = 0.14;
    pose.headRotY = 0.26 * stanceMirror;
    pose.lShX = -1.42;
    pose.lShY = -0.48;
    pose.lElX = -2.02;
    pose.rShX = -1.34;
    pose.rShY = 0.45;
    pose.rElX = -2.05;
    pose.lHipX = -0.38;
    pose.lKneeX = 0.60;
    pose.rHipX = 0.34;
    pose.rKneeX = 0.52;
  }

  // Quick Evade / Back-slip lean
  if (state === 'evade') {
    const e = snapPulse(p, 0.0, 0.25, 0.6, 1.0);
    pose.pelvisY = 0.88 - e * 0.08;
    pose.spineRotX = -0.40 * e;
    pose.lHipX = -0.42 * e;
    pose.lKneeX = 0.68;
    pose.rHipX = 0.36;
  }

  // 1. Ap Chagi (Explosive Front Snap Kick with Chamber -> Snap -> Rechamber)
  if (state === 'ap_chagi') {
    const chamber = snapPulse(p, 0.0, 0.22, 0.62, 0.96);
    const snap = snapPulse(p, 0.20, 0.34, 0.50, 0.72);
    pose.pelvisY = 0.93 + chamber * 0.04;
    pose.pelvisRotY = lerp(pose.pelvisRotY, 0.08 * stanceMirror, chamber);
    pose.spineRotY = lerp(pose.spineRotY, 0.05 * stanceMirror, chamber);
    pose.spineRotX = lerp(0.10, -0.26, snap);
    pose.headRotY = lerp(pose.headRotY, 0.0, chamber);
    pose.rHipX = lerp(0.25, -1.56, chamber) - snap * 0.16;
    pose.rKneeX = lerp(0.36, 1.84, chamber) - snap * 1.76;
    pose.rAnkleX = lerp(0.12, 0.48, snap);
    pose.lKneeX = lerp(0.44, 0.14, chamber);
    pose.lShX = lerp(-0.96, -1.25, chamber);
    pose.rShX = lerp(-0.68, -0.32, snap);
    pose.rElX = lerp(-1.86, -2.05, chamber);
  }

  // 2. Dollyo Chagi (Ballistic Kyorugi Roundhouse: 90° Hip Pivot + Horizontal Whip)
  if (state === 'dollyo_chagi') {
    const pivot = snapPulse(p, 0.0, 0.24, 0.66, 0.98);
    const whip = snapPulse(p, 0.22, 0.35, 0.54, 0.76);
    pose.pelvisY = 0.94 + pivot * 0.05;
    pose.pelvisRotY = lerp(pose.pelvisRotY, 1.48 * stanceMirror, pivot);
    pose.pelvisRotZ = lerp(0, -0.52 * stanceMirror, pivot);
    pose.spineRotX = lerp(0.10, -0.22, whip);
    pose.spineRotY = lerp(pose.spineRotY, -0.74 * stanceMirror, pivot);
    pose.headRotY = lerp(pose.headRotY, -0.70 * stanceMirror, pivot);
    // Chamber tight -> whip instep horizontally into hogu/head
    pose.rHipX = lerp(0.25, -1.62, pivot);
    pose.rHipZ = lerp(-0.08, -0.32, whip);
    pose.rKneeX = lerp(0.36, 1.76, pivot) - whip * 1.68;
    pose.rAnkleX = 0.62 * whip;
    pose.lKneeX = lerp(0.44, 0.14, pivot);
    pose.lShX = lerp(-0.96, -1.24, pivot);
    pose.lElX = -1.95;
    pose.rShX = lerp(-0.68, -0.45, pivot);
    pose.rElX = -2.02;
  }

  // 3. Yop Chagi (Side Thrust Kick: Deep Chamber + Sideways Piston Heel Drive)
  if (state === 'yop_chagi') {
    const chamber = snapPulse(p, 0.0, 0.26, 0.68, 0.98);
    const thrust = snapPulse(p, 0.24, 0.38, 0.58, 0.80);
    pose.pelvisY = 0.94 + chamber * 0.04;
    pose.pelvisRotY = lerp(pose.pelvisRotY, 1.58 * stanceMirror, chamber);
    pose.pelvisRotZ = lerp(0, -0.64 * stanceMirror, chamber);
    pose.spineRotZ = 0.32 * stanceMirror * chamber;
    pose.spineRotX = lerp(0.10, -0.14, thrust);
    pose.spineRotY = lerp(pose.spineRotY, -0.60 * stanceMirror, chamber);
    pose.headRotY = lerp(pose.headRotY, -0.92 * stanceMirror, chamber);
    pose.rHipX = lerp(0.25, -1.68, chamber);
    pose.rKneeX = lerp(0.36, 1.84, chamber) - thrust * 1.78;
    pose.rAnkleX = -0.34 * thrust; // heel flexed toward target
    pose.lKneeX = lerp(0.44, 0.12, chamber);
    pose.lShX = -1.18;
    pose.rShX = -0.48;
  }

  // 4. Dwi Chagi (Spinning Back Kick: 180° Pivot + Look Over Shoulder + Linear Heel Thrust)
  if (state === 'dwi_chagi') {
    const spin = easeOutCubic(p / 0.34);
    const kick = snapPulse(p, 0.28, 0.42, 0.60, 0.80);
    const unwind = smoothstep(0.68, 1.0, p);
    pose.pelvisY = 0.93 + kick * 0.04;
    pose.pelvisRotY = lerp(-0.76 * stanceMirror, Math.PI * stanceMirror, spin) + unwind * Math.PI * stanceMirror;
    pose.pelvisRotZ = -0.34 * kick * stanceMirror;
    pose.spineRotX = 0.48 * kick; // forward torso lean counterbalance
    pose.spineRotY = -0.35 * kick * stanceMirror;
    pose.headRotY = -0.82 * kick * stanceMirror; // spot target over shoulder
    pose.rHipX = lerp(0.25, 1.38, kick);
    pose.rKneeX = lerp(0.36, 1.25, snapPulse(p, 0.10, 0.24, 0.34, 0.45)) * (1 - kick) + 0.06 * kick;
    pose.rAnkleX = -0.30 * kick;
    pose.lKneeX = 0.22;
    pose.lShX = -1.05;
    pose.rShX = -0.85;
  }

  // 5. Naeryo Chagi (Axe Kick: High Apex Lift + Vertical Heel Chop)
  if (state === 'naeryo_chagi') {
    const rise = easeOutExpo(p / 0.38) * (1 - smoothstep(0.68, 1.0, p));
    const chop = smoothstep(0.38, 0.62, p) * (1 - smoothstep(0.72, 1.0, p));
    pose.pelvisY = 0.95 + rise * 0.06;
    pose.pelvisRotY = lerp(pose.pelvisRotY, 0.12 * stanceMirror, rise);
    pose.spineRotX = lerp(0.10, -0.40, rise) + chop * 0.64;
    pose.headRotY = lerp(pose.headRotY, 0.0, rise);
    pose.rHipX = lerp(0.25, -2.42, rise) + chop * 1.55;
    pose.rKneeX = lerp(0.36, 0.18, rise) - chop * 0.12;
    pose.rAnkleX = -0.26 * (rise + chop);
    pose.lKneeX = 0.12;
    pose.lShX = -1.25;
    pose.rShX = -0.52;
  }

  // 6. Momdollyo Huryeo Chagi (360° Spinning Hook Kick across head height)
  if (state === 'huryeo_chagi') {
    const spin = smoothstep(0.0, 0.72, p);
    const whip = snapPulse(p, 0.32, 0.46, 0.66, 0.88);
    const finish = smoothstep(0.70, 1.0, p);
    // Spin full 360° so foot whips forward across opponent's headgear during active window [0.40..0.70]
    pose.pelvisY = 0.94 + whip * 0.05;
    pose.pelvisRotY = -0.76 * stanceMirror + spin * Math.PI * 2.0 * stanceMirror;
    pose.pelvisRotZ = -0.58 * whip * stanceMirror;
    pose.spineRotX = -0.26 * whip;
    pose.spineRotZ = 0.22 * whip * stanceMirror;
    pose.rHipX = lerp(0.25, -1.94, whip);
    pose.rHipY = 0.42 * whip * stanceMirror;
    pose.rHipZ = -0.28 * whip;
    // Straight extension sweeping into tight hook bend at impact
    pose.rKneeX = lerp(0.14, 1.28, smoothstep(0.52, 0.72, p)) * (1 - finish);
    pose.rAnkleX = 0.35 * whip;
    pose.lKneeX = 0.16;
  }

  // 7. Momtong Jireugi (Kyorugi Straight Body Punch with Hip Twist + Hikite Guard Pull)
  if (state === 'jireugi') {
    const thrust = snapPulse(p, 0.06, 0.22, 0.48, 0.86);
    pose.pelvisY = 0.90 - thrust * 0.075; // drop center of gravity
    pose.pelvisRotY = lerp(pose.pelvisRotY, 0.46 * stanceMirror, thrust);
    pose.spineRotY = lerp(pose.spineRotY, 0.82 * stanceMirror, thrust);
    pose.spineRotX = 0.12 + thrust * 0.18;
    pose.headRotY = lerp(pose.headRotY, -0.35 * stanceMirror, thrust);
    // Rear right arm drives straight forward; lead left arm pulls cleanly back to ribs
    pose.rShX = lerp(-0.68, -1.62, thrust);
    pose.rShY = lerp(0.18, -0.14, thrust);
    pose.rShZ = lerp(-0.22, -0.05, thrust);
    pose.rElX = lerp(-1.86, -0.06, thrust);
    pose.lShX = lerp(-0.96, 0.32, thrust);
    pose.lElX = lerp(-1.42, -1.95, thrust);
    pose.lHipX = lerp(-0.28, -0.48, thrust);
    pose.lKneeX = lerp(0.44, 0.66, thrust);
    pose.rHipX = lerp(0.25, 0.40, thrust);
    pose.rKneeX = lerp(0.36, 0.48, thrust);
  }

  // Hit reactions
  if (state === 'hit_body') {
    const h = Math.sin(p * Math.PI);
    pose.pelvisY = 0.88 - h * 0.05;
    pose.spineRotX = 0.46 * h;
    pose.headRotX = 0.28 * h;
    pose.lElX = -0.85;
    pose.rElX = -0.85;
  }

  if (state === 'hit_head') {
    const h = Math.sin(p * Math.PI);
    pose.pelvisY = 0.90;
    pose.spineRotX = -0.48 * h;
    pose.headRotX = -0.66 * h;
    pose.headRotY = 0.45 * h;
    pose.lShX = -0.45;
    pose.rShX = -0.45;
  }

  if (state === 'knockdown') {
    const f = smoothstep(0.0, 0.55, p);
    pose.pelvisY = lerp(0.92, 0.18, f);
    pose.pelvisRotX = lerp(0, -1.45, f);
    pose.spineRotX = lerp(0.1, -0.25, f);
    pose.lHipX = -0.2;
    pose.rHipX = -0.1;
    pose.lKneeX = 0.4;
    pose.rKneeX = 0.3;
  }

  if (state === 'victory') {
    const v = smoothstep(0, 0.35, p);
    pose.pelvisRotY = 0;
    pose.spineRotY = 0;
    pose.headRotY = 0;
    pose.lShX = lerp(-0.96, -2.75, v);
    pose.lElX = lerp(-1.42, -0.22, v);
    pose.rShX = lerp(-0.68, -2.75, v);
    pose.rElX = lerp(-1.86, -0.22, v);
  }

  return pose;
}

export class FighterController {
  constructor(fighter) {
    this.fighter = fighter;
    this.state = 'stance'; // stance | move | block | evade | <techId> | hit_body | hit_head | knockdown | victory
    this.stateTime = 0;
    this.stateDuration = 0.4;
    this.hasHitThisSwing = false;
    this.moveInputX = 0;
    this.moveInputZ = 0;
    this.stamina = 100;
    this.maxStamina = 100;
    this.balance = 100;
    this.stanceMirror = 1;
    this.facingYaw = 0;
    this.hitCooldown = 0;
    this.currentPose = evaluatePose('stance', 0, 0, 0, 0, 1);
  }

  isAttacking() {
    return Boolean(TECHNIQUES[this.state]);
  }

  getAttackPhase() {
    const tech = TECHNIQUES[this.state];
    if (!tech) return 'none';
    const p = this.stateTime / tech.duration;
    if (p < tech.startupEnd) return 'startup';
    if (p <= tech.activeEnd) return 'active';
    return 'recovery';
  }

  canAct() {
    return this.state === 'stance' || this.state === 'move' || this.state === 'block';
  }

  tryAttack(techId, ignoreStamina = false) {
    const tech = TECHNIQUES[techId];
    if (!tech) return false;
    if (!ignoreStamina && !this.canAct()) return false;
    if (!ignoreStamina && this.stamina < tech.staminaCost * 0.7) return false;

    if (!ignoreStamina) {
      this.stamina = Math.max(0, this.stamina - tech.staminaCost);
    }
    this.state = techId;
    this.stateTime = 0;
    this.stateDuration = tech.duration;
    this.hasHitThisSwing = false;
    return true;
  }

  setBlock(active) {
    if (active) {
      if (this.canAct()) this.state = 'block';
    } else if (this.state === 'block') {
      this.state = 'stance';
    }
  }

  tryEvade() {
    if (!this.canAct() || this.stamina < 8) return false;
    this.stamina = Math.max(0, this.stamina - 8);
    this.state = 'evade';
    this.stateTime = 0;
    this.stateDuration = 0.34;
    return true;
  }

  triggerHit(isHead, isKnockdown = false) {
    this.state = isKnockdown ? 'knockdown' : isHead ? 'hit_head' : 'hit_body';
    this.stateTime = 0;
    this.stateDuration = isKnockdown ? 1.5 : isHead ? 0.42 : 0.30;
    this.hasHitThisSwing = true;
    this.fighter.flashHit(isHead);
  }

  triggerVictory() {
    this.state = 'victory';
    this.stateTime = 0;
    this.stateDuration = 3.0;
  }

  reset(posX, posZ, facingYaw) {
    this.fighter.root.position.set(posX, 0, posZ);
    this.facingYaw = facingYaw;
    this.fighter.root.rotation.y = facingYaw;
    this.state = 'stance';
    this.stateTime = 0;
    this.stamina = 100;
    this.balance = 100;
    this.hasHitThisSwing = false;
  }

  update(dt, elapsedTime, targetPos, moveX, moveZ, allowMove = true) {
    this.hitCooldown = Math.max(0, this.hitCooldown - dt);
    this.moveInputX = moveX;
    this.moveInputZ = moveZ;

    // Stamina regeneration (slower when blocking, fastest in neutral stance)
    const regenRate = this.state === 'block' ? 5.5 : this.state === 'stance' ? 16.5 : this.state === 'move' ? 11.5 : 1.5;
    this.stamina = Math.min(this.maxStamina, this.stamina + regenRate * dt);

    // State timer progression
    if (this.state !== 'stance' && this.state !== 'move' && this.state !== 'block') {
      this.stateTime += dt;
      if (this.stateTime >= this.stateDuration) {
        if (this.state !== 'victory') {
          this.state = 'stance';
          this.stateTime = 0;
        }
      }
    } else if (this.state !== 'block') {
      const mag = Math.hypot(moveX, moveZ);
      this.state = mag > 0.14 ? 'move' : 'stance';
    }

    // Face target smoothly when in neutral or move
    if (targetPos) {
      const dx = targetPos.x - this.fighter.root.position.x;
      const dz = targetPos.z - this.fighter.root.position.z;
      const desiredYaw = Math.atan2(dx, dz);
      if (this.canAct()) {
        let diff = desiredYaw - this.facingYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.facingYaw += diff * Math.min(1, dt * 11);
      }
    }
    this.fighter.root.rotation.y = this.facingYaw;

    // Movement relative to facing vector (forward = toward opponent, lateral = circle around mat)
    if (allowMove && (this.state === 'move' || this.state === 'stance' || this.state === 'evade')) {
      const forwardX = Math.sin(this.facingYaw);
      const forwardZ = Math.cos(this.facingYaw);
      const rightX = Math.cos(this.facingYaw);
      const rightZ = -Math.sin(this.facingYaw);

      const speed = this.state === 'evade' ? 3.2 : 2.55;
      const vx = this.state === 'evade' ? -forwardX * speed : (forwardX * moveZ + rightX * (-moveX)) * speed;
      const vz = this.state === 'evade' ? -forwardZ * speed : (forwardZ * moveZ + rightZ * (-moveX)) * speed;

      this.fighter.root.position.x += vx * dt;
      this.fighter.root.position.z += vz * dt;
    }

    // Forward lunge during attack startup (skipped when allowMove === false, e.g. stationary showcase)
    if (allowMove && this.isAttacking() && this.getAttackPhase() === 'startup') {
      const forwardX = Math.sin(this.facingYaw);
      const forwardZ = Math.cos(this.facingYaw);
      const lunge = this.state === 'jireugi' ? 1.25 : 0.78;
      this.fighter.root.position.x += forwardX * lunge * dt;
      this.fighter.root.position.z += forwardZ * lunge * dt;
    }

    // Pose evaluation & high-response damped blend for snappy Taekwondo execution
    const p = this.stateDuration > 0 ? clamp01(this.stateTime / this.stateDuration) : 0;
    const targetPose = evaluatePose(this.state, p, elapsedTime, moveX, moveZ, this.stanceMirror);
    const blendAlpha = Math.min(1, dt * (this.isAttacking() ? 34 : 15));

    for (const key of Object.keys(targetPose)) {
      this.currentPose[key] = lerp(this.currentPose[key], targetPose[key], blendAlpha);
    }

    // Apply pose to hierarchical 3D bones
    const b = this.fighter.bones;
    const c = this.currentPose;

    b.pelvis.position.y = c.pelvisY;
    b.pelvis.rotation.set(c.pelvisRotX, c.pelvisRotY, c.pelvisRotZ);
    b.spine.rotation.set(c.spineRotX, c.spineRotY, c.spineRotZ);
    b.head.rotation.set(c.headRotX, c.headRotY, 0);

    b.leftArm.shoulder.rotation.set(c.lShX, c.lShY, c.lShZ);
    b.leftArm.elbow.rotation.set(c.lElX, 0, 0);
    b.rightArm.shoulder.rotation.set(c.rShX, c.rShY, c.rShZ);
    b.rightArm.elbow.rotation.set(c.rElX, 0, 0);

    b.leftLeg.hip.rotation.set(c.lHipX, c.lHipY, c.lHipZ);
    b.leftLeg.knee.rotation.set(c.lKneeX, 0, 0);
    b.leftLeg.ankle.rotation.set(c.lAnkleX, 0, 0);

    b.rightLeg.hip.rotation.set(c.rHipX, c.rHipY, c.rHipZ);
    b.rightLeg.knee.rotation.set(c.rKneeX, 0, 0);
    b.rightLeg.ankle.rotation.set(c.rAnkleX, 0, 0);

    // Secondary cloth/belt motion
    b.beltTailL.rotation.x = 0.14 + Math.sin(elapsedTime * 8) * 0.08 + (this.isAttacking() ? 0.38 : 0);
    b.beltTailR.rotation.x = 0.12 - Math.sin(elapsedTime * 8) * 0.08 + (this.isAttacking() ? 0.30 : 0);

    this.fighter.updateVisualFX(dt);
  }
}
