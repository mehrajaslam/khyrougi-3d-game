import * as THREE from 'three';
import { TECHNIQUES } from './animations.js';
import { MAT_BOUNDARY_RADIUS } from './arena.js';

export const DEFAULT_RULES = {
  version: 'kyorugi-sim-2025.1',
  roundDurationSec: 60,
  totalRounds: 3,
  pointGapLimit: 12,
  maxGamJeomPerRound: 5,
  scores: {
    punchBody: 1,
    kickBody: 2,
    turningKickBody: 4,
    kickHead: 3,
    turningKickHead: 5,
  },
};

export class CombatRulesEngine {
  constructor(rulesConfig = {}) {
    this.rules = {
      ...DEFAULT_RULES,
      ...rulesConfig,
      scores: { ...DEFAULT_RULES.scores, ...(rulesConfig.scores || {}) },
    };
    this.resetMatch();
  }

  updateRules(newRules) {
    this.rules = {
      ...this.rules,
      ...newRules,
      scores: { ...this.rules.scores, ...(newRules.scores || {}) },
    };
  }

  resetMatch() {
    this.currentRound = 1;
    this.roundTimeLeft = this.rules.roundDurationSec;
    this.blueRoundsWon = 0;
    this.redRoundsWon = 0;
    this.blueScore = 0;
    this.redScore = 0;
    this.blueHealth = 100;
    this.redHealth = 100;
    this.blueGamJeom = 0;
    this.redGamJeom = 0;
    this.matchEvents = [];
    this.roundOverCooldown = 0;
    this.winner = null; // 'blue' | 'red' | 'draw'
    this.winReason = '';
    this.stats = {
      blue: { strikesThrown: 0, strikesLanded: 0, headHits: 0, bodyHits: 0, blocks: 0 },
      red: { strikesThrown: 0, strikesLanded: 0, headHits: 0, bodyHits: 0, blocks: 0 },
    };
  }

  startNextRound() {
    this.currentRound += 1;
    this.roundTimeLeft = this.rules.roundDurationSec;
    this.blueScore = 0;
    this.redScore = 0;
    this.blueHealth = 100;
    this.redHealth = 100;
    this.blueGamJeom = 0;
    this.redGamJeom = 0;
  }

  recordStrikeThrown(corner) {
    this.stats[corner].strikesThrown += 1;
  }

  validateAttackHit(attackerCtrl, defenderCtrl, outContactPoint, isTrainingMode = false) {
    if (!attackerCtrl.isAttacking()) return null;
    if (attackerCtrl.getAttackPhase() !== 'active') return null;
    if (attackerCtrl.hasHitThisSwing) return null;
    if (defenderCtrl.hitCooldown > 0 || defenderCtrl.state === 'knockdown') return null;

    const tech = TECHNIQUES[attackerCtrl.state];
    if (!tech) return null;

    // Sample world-space bone hitbox & defender hurtboxes
    const hitPos = new THREE.Vector3();
    attackerCtrl.fighter.getAttackPoint(tech.limb, hitPos);

    const hurt = { body: new THREE.Vector3(), head: new THREE.Vector3() };
    defenderCtrl.fighter.getHurtboxes(hurt);

    // Distances to legal target spheres
    const distHead = hitPos.distanceTo(hurt.head);
    const distBody = hitPos.distanceTo(hurt.body);

    const headRadius = tech.targetBias === 'head' ? 0.34 : 0.25;
    const bodyRadius = 0.36;

    // Check legal contact (collision alone does NOT award points)
    let targetHit = null;
    if (tech.targetBias === 'head' && distHead <= headRadius) {
      targetHit = 'head';
    } else if (distHead <= headRadius && tech.id !== 'jireugi') {
      // Kicks can legally hit head even if biased mid-height
      targetHit = 'head';
    } else if (distBody <= bodyRadius) {
      targetHit = 'body';
    }

    if (!targetHit) return null;

    // Legal target rule: straight punch is only legal to trunk (Hogu), never head
    if (tech.id === 'jireugi' && targetHit === 'head') {
      return null;
    }

    attackerCtrl.hasHitThisSwing = true;

    // Check defender facing & block validity
    const toAttacker = new THREE.Vector3()
      .subVectors(attackerCtrl.fighter.root.position, defenderCtrl.fighter.root.position)
      .setY(0)
      .normalize();
    const defForward = new THREE.Vector3(
      Math.sin(defenderCtrl.facingYaw),
      0,
      Math.cos(defenderCtrl.facingYaw)
    );
    const facingDot = toAttacker.dot(defForward);

    const isDefenderBlocking = defenderCtrl.state === 'block' && facingDot > 0.35;
    // High downward/hook kicks can pierce a low guard 45% of the time if defender isn't evading
    const blocked =
      isDefenderBlocking &&
      !(targetHit === 'head' && (tech.id === 'naeryo_chagi' || tech.id === 'huryeo_chagi'));

    if (outContactPoint) {
      outContactPoint.copy(targetHit === 'head' ? hurt.head : hurt.body);
    }

    const attackerCorner = attackerCtrl.fighter.corner;
    const defenderCorner = defenderCtrl.fighter.corner;

    if (blocked) {
      this.stats[defenderCorner].blocks += 1;
      defenderCtrl.hitCooldown = 0.2;
      this.applyPushback(attackerCtrl, defenderCtrl, tech.knockback * 0.35);
      return {
        type: 'blocked',
        attacker: attackerCorner,
        defender: defenderCorner,
        technique: tech.label,
        target: targetHit,
        points: 0,
        pssForce: 22 + Math.floor(Math.random() * 14),
        pssTriggered: false,
      };
    }

    // Calculate official WT-style score
    let points = 0;
    if (tech.id === 'jireugi') {
      points = this.rules.scores.punchBody;
    } else if (targetHit === 'head') {
      points = tech.isTurning ? this.rules.scores.turningKickHead : this.rules.scores.kickHead;
    } else {
      points = tech.isTurning ? this.rules.scores.turningKickBody : this.rules.scores.kickBody;
    }

    const isCounter = defenderCtrl.isAttacking();
    this.stats[attackerCorner].strikesLanded += 1;
    if (targetHit === 'head') this.stats[attackerCorner].headHits += 1;
    else this.stats[attackerCorner].bodyHits += 1;

    if (attackerCorner === 'blue') this.blueScore += points;
    else this.redScore += points;

    // Apply realistic health damage based on technique power & counter timing
    const baseDmg = tech.id === 'jireugi'
      ? 7
      : targetHit === 'head'
        ? (tech.isTurning ? 28 : 18)
        : (tech.isTurning ? 20 : 12);
    const dmg = Math.round(baseDmg * (isCounter ? 1.2 : 1.0));
    const minHp = isTrainingMode ? 18 : 0;
    if (defenderCorner === 'blue') {
      this.blueHealth = Math.max(minHp, this.blueHealth - dmg);
    } else {
      this.redHealth = Math.max(minHp, this.redHealth - dmg);
    }
    const defenderHealthAfter = defenderCorner === 'blue' ? this.blueHealth : this.redHealth;

    const isKnockdown = !isTrainingMode && (
      defenderHealthAfter <= 0 ||
      (targetHit === 'head' && tech.isTurning && defenderCtrl.stamina < 30)
    );
    defenderCtrl.triggerHit(targetHit === 'head', isKnockdown);
    defenderCtrl.hitCooldown = isKnockdown ? 1.4 : 0.32;

    this.applyPushback(attackerCtrl, defenderCtrl, tech.knockback);

    const pssForce = Math.min(99, 64 + points * 6 + (isCounter ? 9 : 0));

    const event = {
      type: 'score',
      round: this.currentRound,
      timeLeft: Math.ceil(this.roundTimeLeft),
      attacker: attackerCorner,
      defender: defenderCorner,
      technique: tech.label,
      techniqueId: tech.id,
      target: targetHit,
      points,
      pssForce,
      pssTriggered: true,
      isTurning: tech.isTurning,
      isCounter,
      isKnockdown,
    };
    this.matchEvents.unshift(event);
    if (this.matchEvents.length > 40) this.matchEvents.pop();

    return event;
  }

  applyPushback(attackerCtrl, defenderCtrl, force) {
    const dir = new THREE.Vector3()
      .subVectors(defenderCtrl.fighter.root.position, attackerCtrl.fighter.root.position)
      .setY(0);
    if (dir.lengthSq() < 0.0001) dir.set(0, 0, 1);
    dir.normalize();
    defenderCtrl.fighter.root.position.addScaledVector(dir, force * 0.42);
  }

  enforceSeparationAndRingBounds(blueCtrl, redCtrl, isTrainingMode = false) {
    // 1. Body-to-body soft separation so fighters never overlap
    const pB = blueCtrl.fighter.root.position;
    const pR = redCtrl.fighter.root.position;
    const dx = pR.x - pB.x;
    const dz = pR.z - pB.z;
    const dist = Math.hypot(dx, dz);
    const minSep = 0.72;
    if (dist < minSep) {
      const nx = dist > 0.001 ? dx / dist : 1;
      const nz = dist > 0.001 ? dz / dist : 0;
      const push = (minSep - dist) * 0.5;
      pB.x -= nx * push;
      pB.z -= nz * push;
      pR.x += nx * push;
      pR.z += nz * push;
    }

    // 2. Octagonal boundary check (Gam-jeom penalty for stepping out)
    const penalties = [];
    [blueCtrl, redCtrl].forEach((ctrl) => {
      const pos = ctrl.fighter.root.position;
      const r = Math.hypot(pos.x, pos.z);
      if (r > MAT_BOUNDARY_RADIUS) {
        // Clamp back inside warning zone
        const scale = (MAT_BOUNDARY_RADIUS - 0.18) / r;
        pos.x *= scale;
        pos.z *= scale;

        if (!isTrainingMode && ctrl.hitCooldown <= 0) {
          ctrl.hitCooldown = 1.6;
          const corner = ctrl.fighter.corner;
          if (corner === 'blue') {
            this.blueGamJeom += 1;
            this.redScore += 1;
          } else {
            this.redGamJeom += 1;
            this.blueScore += 1;
          }
          const penEvent = {
            type: 'gamjeom',
            round: this.currentRound,
            timeLeft: Math.ceil(this.roundTimeLeft),
            offender: corner,
            beneficiary: corner === 'blue' ? 'red' : 'blue',
            reason: 'Boundary Exit',
            points: 1,
          };
          this.matchEvents.unshift(penEvent);
          penalties.push(penEvent);
        }
      }
    });
    return penalties;
  }

  checkRoundOutcome() {
    // Check Point Gap (12 pts) or 5 Gam-jeom or Time Expired
    const diff = this.blueScore - this.redScore;
    let roundWinner = null;
    let reason = '';

    if (this.blueHealth <= 0) {
      roundWinner = 'red';
      reason = 'Knockout (KO)';
    } else if (this.redHealth <= 0) {
      roundWinner = 'blue';
      reason = 'Knockout (KO)';
    } else if (this.blueGamJeom >= this.rules.maxGamJeomPerRound) {
      roundWinner = 'red';
      reason = '5 Gam-jeom Penalties';
    } else if (this.redGamJeom >= this.rules.maxGamJeomPerRound) {
      roundWinner = 'blue';
      reason = '5 Gam-jeom Penalties';
    } else if (Math.abs(diff) >= this.rules.pointGapLimit) {
      roundWinner = diff > 0 ? 'blue' : 'red';
      reason = 'Point Gap Victory';
    } else if (this.roundTimeLeft <= 0) {
      if (diff > 0) {
        roundWinner = 'blue';
        reason = 'Points Decision';
      } else if (diff < 0) {
        roundWinner = 'red';
        reason = 'Points Decision';
      } else {
        // Tiebreaker by turning/head strikes landed, else superiority
        const bQual = this.stats.blue.headHits * 2 + this.stats.blue.strikesLanded;
        const rQual = this.stats.red.headHits * 2 + this.stats.red.strikesLanded;
        roundWinner = bQual >= rQual ? 'blue' : 'red';
        reason = 'Superiority Decision';
      }
    }

    if (!roundWinner) return null;

    if (roundWinner === 'blue') this.blueRoundsWon += 1;
    else this.redRoundsWon += 1;

    const roundsToWin = Math.ceil(this.rules.totalRounds / 2);
    const matchComplete =
      this.blueRoundsWon >= roundsToWin ||
      this.redRoundsWon >= roundsToWin ||
      this.currentRound >= this.rules.totalRounds;

    if (matchComplete) {
      this.winner = this.blueRoundsWon >= this.redRoundsWon ? 'blue' : 'red';
      this.winReason = reason;
    }

    return {
      roundNumber: this.currentRound,
      roundWinner,
      reason,
      matchComplete,
      matchWinner: this.winner,
    };
  }
}
