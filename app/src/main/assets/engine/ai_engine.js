import { TECHNIQUES } from './animations.js';
import { MAT_BOUNDARY_RADIUS } from './arena.js';

export const AI_PROFILES = {
  beginner: {
    label: 'Beginner',
    reactionInterval: 0.72,
    aggression: 0.42,
    blockChance: 0.18,
    comboChance: 0.08,
    adaptRate: 0.05,
    preferredDist: 1.55,
  },
  intermediate: {
    label: 'Intermediate',
    reactionInterval: 0.48,
    aggression: 0.58,
    blockChance: 0.38,
    comboChance: 0.24,
    adaptRate: 0.18,
    preferredDist: 1.48,
  },
  advanced: {
    label: 'Advanced',
    reactionInterval: 0.32,
    aggression: 0.72,
    blockChance: 0.56,
    comboChance: 0.42,
    adaptRate: 0.35,
    preferredDist: 1.42,
  },
  professional: {
    label: 'Professional',
    reactionInterval: 0.20,
    aggression: 0.82,
    blockChance: 0.72,
    comboChance: 0.62,
    adaptRate: 0.55,
    preferredDist: 1.38,
  },
  champion: {
    label: 'Champion',
    reactionInterval: 0.14,
    aggression: 0.90,
    blockChance: 0.84,
    comboChance: 0.78,
    adaptRate: 0.80,
    preferredDist: 1.35,
  },
};

// Combines FSM + Behaviour Tree + Utility AI + Observable Adaptive Strategy (Zero Cheating)
export class AdaptiveAIOpponent {
  constructor(difficulty = 'intermediate') {
    this.setDifficulty(difficulty);
    this.reset();
  }

  setDifficulty(diff) {
    this.difficulty = AI_PROFILES[diff] ? diff : 'intermediate';
    this.profile = AI_PROFILES[this.difficulty];
  }

  reset() {
    this.fsmState = 'IDLE'; // IDLE | APPROACH | REPOSITION | ATTACK | DEFEND | RECOVER | RING_ESCAPE
    this.decisionTimer = 0.25;
    this.blockHoldTimer = 0;
    this.moveX = 0;
    this.moveZ = 0;
    this.circleDir = 1;
    this.aiIntent = 'Observing stance';
    this.adaptationNote = 'Learning opponent rhythm';

    // Observable player behavior memory (only reads visible animations, never raw inputs)
    this.observedPlayerHistory = [];
    this.lastObservedState = 'stance';
    this.playerHeadKickRate = 0;
    this.playerGuardRate = 0;
    this.playerAggressionRate = 0;
    this.comboQueued = null;
  }

  observePlayer(playerCtrl) {
    const s = playerCtrl.state;
    if (s !== this.lastObservedState) {
      this.lastObservedState = s;
      if (TECHNIQUES[s] || s === 'block' || s === 'evade') {
        this.observedPlayerHistory.push(s);
        if (this.observedPlayerHistory.length > 14) {
          this.observedPlayerHistory.shift();
        }
        this.recomputeAdaptationModel();
      }
    }
  }

  recomputeAdaptationModel() {
    const hist = this.observedPlayerHistory;
    if (hist.length < 3) return;
    let headKicks = 0;
    let guards = 0;
    let attacks = 0;
    hist.forEach((h) => {
      if (h === 'naeryo_chagi' || h === 'huryeo_chagi') headKicks += 1;
      if (h === 'block' || h === 'evade') guards += 1;
      if (TECHNIQUES[h]) attacks += 1;
    });
    this.playerHeadKickRate = headKicks / hist.length;
    this.playerGuardRate = guards / hist.length;
    this.playerAggressionRate = attacks / hist.length;

    if (this.playerHeadKickRate > 0.28) {
      this.adaptationNote = 'Countering high head-kicks with evade & Dwi Chagi';
    } else if (this.playerGuardRate > 0.35) {
      this.adaptationNote = 'Breaking heavy guard via Axe Kick & angle shifts';
    } else if (this.playerAggressionRate > 0.65) {
      this.adaptationNote = 'Baiting whiffs into counter Roundhouse';
    } else {
      this.adaptationNote = 'Balanced tactical spacing & pressure';
    }
  }

  update(dt, aiCtrl, playerCtrl, isTrainingDummy = false, isPracticeOverlayOpen = false) {
    if (isPracticeOverlayOpen) {
      this.fsmState = 'IDLE';
      this.aiIntent = 'Waiting for practice start';
      aiCtrl.setBlock(false);
      return { moveX: 0, moveZ: 0 };
    }

    if (isTrainingDummy) {
      const pPos = playerCtrl.fighter.root.position;
      const aPos = aiCtrl.fighter.root.position;
      const dist = Math.hypot(pPos.x - aPos.x, pPos.z - aPos.z);

      this.decisionTimer -= dt;
      if (this.decisionTimer <= 0) {
        this.decisionTimer = 1.6;
        // Periodically practice guard-breaking or stay open
        if (Math.random() < 0.28) {
          aiCtrl.setBlock(true);
          this.blockHoldTimer = 0.9;
        } else {
          aiCtrl.setBlock(false);
        }
      }
      if (this.blockHoldTimer > 0) {
        this.blockHoldTimer -= dt;
        if (this.blockHoldTimer <= 0) aiCtrl.setBlock(false);
      }

      this.fsmState = aiCtrl.state === 'block' ? 'DEFEND' : 'IDLE';
      this.aiIntent = 'Static Training Partner';
      // Gently re-center into comfortable kicking range if knocked far back
      const moveZ = dist > 2.35 ? 0.48 : dist < 0.95 ? -0.35 : 0;
      return { moveX: 0, moveZ };
    }

    this.observePlayer(playerCtrl);

    if (this.blockHoldTimer > 0) {
      this.blockHoldTimer -= dt;
      if (this.blockHoldTimer <= 0) {
        aiCtrl.setBlock(false);
      }
    }

    this.decisionTimer -= dt;
    const pPos = playerCtrl.fighter.root.position;
    const aPos = aiCtrl.fighter.root.position;
    const dist = Math.hypot(pPos.x - aPos.x, pPos.z - aPos.z);
    const radiusFromCenter = Math.hypot(aPos.x, aPos.z);

    // Immediate Behaviour Tree Reactive Branch: Defend against visible player startup/active attack
    const playerAttacking = playerCtrl.isAttacking();
    const playerPhase = playerCtrl.getAttackPhase();
    const playerTech = TECHNIQUES[playerCtrl.state];

    if (
      this.decisionTimer <= 0 &&
      aiCtrl.canAct()
    ) {
      this.decisionTimer = this.profile.reactionInterval * (0.8 + Math.random() * 0.4);

      // 1. Ring Boundary Safety (Behaviour Tree Priority 1)
      if (radiusFromCenter > MAT_BOUNDARY_RADIUS - 0.75) {
        this.fsmState = 'RING_ESCAPE';
        this.aiIntent = 'Circling away from boundary';
        this.circleDir = Math.random() > 0.5 ? 1 : -1;
        this.moveZ = 0.85;
        this.moveX = this.circleDir * 0.75;
        return { moveX: this.moveX, moveZ: this.moveZ };
      }

      // 2. Reactive Defense if player is visibly attacking in range
      if (playerAttacking && (playerPhase === 'startup' || playerPhase === 'active') && dist < 1.95) {
        const reactScore = this.profile.blockChance + this.playerAggressionRate * 0.15 * this.profile.adaptRate;
        if (Math.random() < reactScore) {
          if (playerTech && playerTech.targetBias === 'head' && Math.random() < 0.55) {
            if (aiCtrl.tryEvade()) {
              this.fsmState = 'DEFEND';
              this.aiIntent = 'Evading high kick';
              return { moveX: 0, moveZ: 0 };
            }
          }
          aiCtrl.setBlock(true);
          this.blockHoldTimer = 0.36;
          this.fsmState = 'DEFEND';
          this.aiIntent = 'Guarding incoming strike';
          return { moveX: 0, moveZ: 0 };
        }
      }

      // 3. Stamina Recovery Branch
      if (aiCtrl.stamina < 20) {
        this.fsmState = 'RECOVER';
        this.aiIntent = 'Regenerating stamina';
        this.moveZ = dist < 1.8 ? -0.85 : 0;
        this.moveX = this.circleDir * 0.65;
        return { moveX: this.moveX, moveZ: this.moveZ };
      }

      // 4. Counter-Attack Opportunity (Player in recovery phase!)
      const counterOpportunity = playerAttacking && playerPhase === 'recovery' && dist < 1.85;

      // 5. Utility AI Scoring for candidate actions
      const candidates = [
        { id: 'ap_chagi', score: this.scoreTech('ap_chagi', dist, aiCtrl, playerCtrl, counterOpportunity) },
        { id: 'dollyo_chagi', score: this.scoreTech('dollyo_chagi', dist, aiCtrl, playerCtrl, counterOpportunity) },
        { id: 'yop_chagi', score: this.scoreTech('yop_chagi', dist, aiCtrl, playerCtrl, counterOpportunity) },
        { id: 'dwi_chagi', score: this.scoreTech('dwi_chagi', dist, aiCtrl, playerCtrl, counterOpportunity) },
        { id: 'naeryo_chagi', score: this.scoreTech('naeryo_chagi', dist, aiCtrl, playerCtrl, counterOpportunity) },
        { id: 'huryeo_chagi', score: this.scoreTech('huryeo_chagi', dist, aiCtrl, playerCtrl, counterOpportunity) },
        { id: 'jireugi', score: this.scoreTech('jireugi', dist, aiCtrl, playerCtrl, counterOpportunity) },
      ];

      candidates.sort((a, b) => b.score - a.score);
      const best = candidates[0];

      // Execute best attack if utility threshold passes
      if (best.score > (counterOpportunity ? 0.32 : 0.58) && Math.random() < this.profile.aggression + (counterOpportunity ? 0.25 : 0)) {
        if (aiCtrl.tryAttack(best.id)) {
          this.fsmState = 'ATTACK';
          this.aiIntent = counterOpportunity
            ? `Countering with ${TECHNIQUES[best.id].label}`
            : `Executing ${TECHNIQUES[best.id].label}`;
          this.moveX = 0;
          this.moveZ = 0;
          return { moveX: 0, moveZ: 0 };
        }
      }

      // 6. Footwork / Spacing Branch
      if (dist > this.profile.preferredDist + 0.35) {
        this.fsmState = 'APPROACH';
        this.aiIntent = 'Closing distance';
        this.moveZ = 0.92;
        this.moveX = (Math.random() - 0.5) * 0.45;
      } else if (dist < 0.95) {
        this.fsmState = 'REPOSITION';
        this.aiIntent = 'Creating kicking angle';
        this.circleDir = Math.random() > 0.5 ? 1 : -1;
        this.moveZ = -0.65;
        this.moveX = this.circleDir * 0.85;
      } else {
        this.fsmState = 'REPOSITION';
        this.aiIntent = 'Lateral angle & bounce';
        if (Math.random() < 0.3) this.circleDir *= -1;
        this.moveZ = (Math.random() - 0.4) * 0.35;
        this.moveX = this.circleDir * 0.65;
      }
    }

    return { moveX: this.moveX, moveZ: this.moveZ };
  }

  scoreTech(techId, dist, aiCtrl, playerCtrl, isCounter) {
    const tech = TECHNIQUES[techId];
    if (!tech || aiCtrl.stamina < tech.staminaCost) return 0;

    // Range fit score [0..1]
    const rangeDiff = Math.abs(dist - (tech.range - 0.22));
    let score = Math.max(0, 1 - rangeDiff / 0.85);

    // Reward higher-scoring turning/head kicks on counters or high difficulty
    if (tech.isTurning) {
      score *= 0.55 + this.profile.adaptRate * 0.5;
      if (isCounter) score += 0.28;
    }

    // Adaptive strategy adjustments based on observable player behavior
    const adapt = this.profile.adaptRate;
    if (playerCtrl.state === 'block' || this.playerGuardRate > 0.35) {
      if (techId === 'naeryo_chagi' || techId === 'huryeo_chagi') score += 0.38 * adapt;
      if (techId === 'jireugi') score -= 0.25 * adapt;
    }

    if (this.playerHeadKickRate > 0.28 && techId === 'dwi_chagi') {
      score += 0.30 * adapt;
    }

    // Small noise so beginner/intermediate feel human and less robotic
    const noise = (1 - adapt) * 0.28 * Math.random();
    return score + noise;
  }
}
