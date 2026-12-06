import * as THREE from 'three';
import { buildArena } from './arena.js';
import { createFighter } from './fighter.js';
import { createReferee, RefereeController } from './referee.js';
import { FighterController, TECHNIQUES, TECHNIQUE_LIST } from './animations.js';
import { CombatRulesEngine } from './combat_rules.js';
import { AdaptiveAIOpponent } from './ai_engine.js';
import { soundEngine } from './audio.js';
import { initWebUi } from './web_ui.js';

const webUi = initWebUi();

const canvas = document.getElementById('viewport');
const calloutLayer = document.getElementById('callout-layer');
const hudEls = {
  overlay: document.getElementById('hud-overlay'),
  round: document.getElementById('hud-round'),
  timer: document.getElementById('hud-timer'),
  blueName: document.getElementById('hud-blue-name'),
  redName: document.getElementById('hud-red-name'),
  blueScore: document.getElementById('hud-blue-score'),
  redScore: document.getElementById('hud-red-score'),
  blueHpFill: document.getElementById('hud-blue-hp-fill'),
  blueHpTrail: document.getElementById('hud-blue-hp-trail'),
  blueHpText: document.getElementById('hud-blue-hp-text'),
  redHpFill: document.getElementById('hud-red-hp-fill'),
  redHpTrail: document.getElementById('hud-red-hp-trail'),
  redHpText: document.getElementById('hud-red-hp-text'),
  blueRounds: document.getElementById('hud-blue-rounds'),
  redRounds: document.getElementById('hud-red-rounds'),
  pssLed: document.getElementById('pss-led'),
  pssStatus: document.getElementById('pss-status-text'),
  pssMeter: document.getElementById('pss-meter-fill'),
  refPill: document.getElementById('ref-command-pill'),
  musicPill: document.getElementById('wt-music-pill'),
  wlStrip: document.getElementById('winner-loser-strip'),
  wlWinner: document.getElementById('wl-winner-text'),
  wlReason: document.getElementById('wl-reason-text'),
  wlLoser: document.getElementById('wl-loser-text'),
};

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 80);

// Graphics Profile & Adaptive Scaling
let graphicsProfile = 'mobile'; // 'mobile' | 'high'
let isDarkArena = true;
function applyRendererScale() {
  const maxDpr = graphicsProfile === 'high' ? 2.0 : 1.45;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
}
applyRendererScale();
window.addEventListener('resize', applyRendererScale);

let arena = buildArena(scene, graphicsProfile);

// Fighters
let blueConfig = {
  corner: 'blue',
  gender: 'male',
  skinTone: 'medium',
  belt: 'black',
  name: 'LEE',
  country: 'KOR',
};
let redConfig = {
  corner: 'red',
  gender: 'male',
  skinTone: 'fair',
  belt: 'black',
  name: 'SILVA',
  country: 'BRA',
};

let blueFighter = createFighter(blueConfig);
let redFighter = createFighter(redConfig);
scene.add(blueFighter.root);
scene.add(redFighter.root);

let blueCtrl = new FighterController(blueFighter);
let redCtrl = new FighterController(redFighter);
blueCtrl.reset(-1.15, 0, Math.PI / 2);
redCtrl.reset(1.15, 0, -Math.PI / 2);

// WT Center Referee
const refereeMesh = createReferee();
scene.add(refereeMesh.root);
const refereeCtrl = new RefereeController(refereeMesh);
refereeCtrl.reset();

const rules = new CombatRulesEngine();
const ai = new AdaptiveAIOpponent('intermediate');

// Game Loop State
let matchMode = 'idle'; // 'idle' | 'quick' | 'tournament' | 'training' | 'showcase'
let matchPhase = 'preview'; // 'preview' | 'fighting' | 'paused' | 'round_end' | 'match_over' | 'showcase'
let cameraMode = 'competition'; // 'competition' | 'dynamic' | 'training' | 'replay'
let roundBannerTimer = 0;
let refBreakTimer = 0;
let hitStopTimer = 0;
let cameraShake = 0;
let elapsed = 0;
let lastFrame = performance.now();
let telemetryTimer = 0;
let fpsSamples = [];
let currentFps = 60;
let prevRedState = 'stance';

// 3D Kyorugi Kick Showcase state
const SHOWCASE_YAW = 0.56;
const SHOWCASE_LOOK_TARGET = new THREE.Vector3(Math.sin(SHOWCASE_YAW) * 4, 0, Math.cos(SHOWCASE_YAW) * 4);
let showcaseState = {
  techId: 'dollyo_chagi',
  index: 1,
  autoCycle: true,
  speed: 1.0,
  pauseTimer: 0.35,
};

// PSS Telemetry state shown on HTML HUD & 3D Jumbotron
let pssState = {
  text: 'PSS E-HOGU ARMED',
  force: 0,
  ledClass: '',
  decayTimer: 0,
};

// Touch / Keyboard Player Inputs
const inputState = {
  moveX: 0,
  moveZ: 0,
  blocking: false,
  keys: new Set(),
};

// Impact Sparks Pool
const sparkGroup = new THREE.Group();
scene.add(sparkGroup);
const activeSparks = [];
const sparkGeo = new THREE.SphereGeometry(0.032, 6, 6);

function spawnImpactSparks(pos, colorHex, count = 12) {
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? colorHex : 0xffd166,
      transparent: true,
      opacity: 1,
    });
    const m = new THREE.Mesh(sparkGeo, mat);
    m.position.copy(pos);
    const vel = new THREE.Vector3(
      (Math.random() - 0.5) * 4.5,
      Math.random() * 3.2 + 0.8,
      (Math.random() - 0.5) * 4.5
    );
    sparkGroup.add(m);
    activeSparks.push({ mesh: m, vel, life: 0.42 });
  }
}

function spawnCallout(worldPos, text, color) {
  const projected = worldPos.clone().project(camera);
  if (projected.z > 1) return;
  const x = (projected.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-projected.y * 0.5 + 0.5) * window.innerHeight;

  const el = document.createElement('div');
  el.className = 'hit-callout';
  el.style.left = `${Math.max(48, Math.min(window.innerWidth - 48, x))}px`;
  el.style.top = `${Math.max(56, Math.min(window.innerHeight - 80, y))}px`;
  el.style.color = color;
  el.style.fontSize = text.includes('+') ? '22px' : '15px';
  el.textContent = text;
  calloutLayer.appendChild(el);
  setTimeout(() => el.remove(), 950);
}

// Desktop Keyboard Support
window.addEventListener('keydown', (e) => {
  inputState.keys.add(e.code);
  if (matchPhase !== 'fighting' || refBreakTimer > 0) return;
  if (e.code === 'KeyJ') window.KyorugiEngine.triggerAction('ap_chagi');
  if (e.code === 'KeyK') window.KyorugiEngine.triggerAction('dollyo_chagi');
  if (e.code === 'KeyL') window.KyorugiEngine.triggerAction('yop_chagi');
  if (e.code === 'KeyU') window.KyorugiEngine.triggerAction('dwi_chagi');
  if (e.code === 'KeyI') window.KyorugiEngine.triggerAction('naeryo_chagi');
  if (e.code === 'KeyO') window.KyorugiEngine.triggerAction('huryeo_chagi');
  if (e.code === 'Space') window.KyorugiEngine.triggerAction('jireugi');
  if (e.code === 'ShiftLeft' || e.code === 'KeyH') window.KyorugiEngine.setBlock(true);
});
window.addEventListener('keyup', (e) => {
  inputState.keys.delete(e.code);
  if (e.code === 'ShiftLeft' || e.code === 'KeyH') window.KyorugiEngine.setBlock(false);
});

function computeKeyboardMove() {
  let kx = 0;
  let kz = 0;
  if (inputState.keys.has('KeyA') || inputState.keys.has('ArrowLeft')) kx -= 1;
  if (inputState.keys.has('KeyD') || inputState.keys.has('ArrowRight')) kx += 1;
  if (inputState.keys.has('KeyW') || inputState.keys.has('ArrowUp')) kz += 1;
  if (inputState.keys.has('KeyS') || inputState.keys.has('ArrowDown')) kz -= 1;
  return {
    x: Math.abs(inputState.moveX) > 0.05 ? inputState.moveX : kx,
    z: Math.abs(inputState.moveZ) > 0.05 ? inputState.moveZ : kz,
  };
}

// Camera Rig Update
const _camTarget = new THREE.Vector3();
const _camPos = new THREE.Vector3(0, 2.35, 5.4);
function updateCamera(dt) {
  const pB = blueFighter.root.position;
  const pR = redFighter.root.position;
  const midX = (pB.x + pR.x) * 0.5;
  const midZ = (pB.z + pR.z) * 0.5;
  const span = Math.max(1.6, Math.hypot(pB.x - pR.x, pB.z - pR.z));
  const isPortrait = window.innerHeight > window.innerWidth;
  const portraitZoomOut = isPortrait ? 1.38 : 1.0;

  if (matchPhase === 'showcase') {
    const orbit = Math.sin(elapsed * 0.32) * 0.55;
    const dist = isPortrait ? 3.55 : 2.85;
    _camPos.set(Math.sin(orbit) * dist, 1.38, Math.cos(orbit) * dist);
    _camTarget.set(0, 1.0, 0);
  } else if (matchPhase === 'preview') {
    const orbit = elapsed * 0.22;
    _camPos.set(Math.sin(orbit) * 4.5, 2.1, Math.cos(orbit) * 4.5);
    _camTarget.set(0, 1.05, 0);
  } else if (cameraMode === 'training') {
    _camPos.set(midX + 0.6, 1.65, midZ + (2.7 + span * 0.45) * portraitZoomOut);
    _camTarget.set(midX, 1.05, midZ);
  } else if (cameraMode === 'dynamic') {
    const perpX = -(pR.z - pB.z);
    const perpZ = pR.x - pB.x;
    const len = Math.max(0.01, Math.hypot(perpX, perpZ));
    const dist = (3.4 + span * 0.72) * portraitZoomOut;
    _camPos.set(midX + (perpX / len) * dist, 1.95, midZ + (perpZ / len) * dist);
    _camTarget.set(midX, 1.02, midZ);
  } else if (cameraMode === 'replay') {
    const orbit = elapsed * 0.85;
    _camPos.set(midX + Math.sin(orbit) * 3.1, 1.75, midZ + Math.cos(orbit) * 3.1);
    _camTarget.set(midX, 1.05, midZ);
  } else {
    const dist = (3.75 + span * 0.72) * portraitZoomOut;
    _camPos.set(midX, 2.05 + span * 0.14, midZ + dist);
    _camTarget.set(midX, 0.98, midZ);
  }

  if (cameraShake > 0) {
    cameraShake = Math.max(0, cameraShake - dt * 4.5);
    _camPos.x += (Math.random() - 0.5) * cameraShake * 0.18;
    _camPos.y += (Math.random() - 0.5) * cameraShake * 0.18;
  }

  camera.position.lerp(_camPos, Math.min(1, dt * 6.5));
  camera.lookAt(_camTarget);
}

function formatHudClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

function renderRoundPips(el, wonCount, totalRounds) {
  if (!el) return;
  const needed = Math.ceil(totalRounds / 2);
  let html = '';
  for (let i = 0; i < needed; i++) {
    html += `<span class="pip${i < wonCount ? ' won' : ''}"></span>`;
  }
  if (el.dataset.last !== `${wonCount}/${needed}`) {
    el.dataset.last = `${wonCount}/${needed}`;
    el.innerHTML = html;
  }
}

function updateDomHud() {
  if (!hudEls.overlay) return;
  const showHud = matchPhase !== 'preview' && matchPhase !== 'showcase';
  hudEls.overlay.classList.toggle('visible', showHud);
  if (!showHud) return;

  const isTraining = matchMode === 'training';
  hudEls.round.textContent = isTraining
    ? 'TRAINING'
    : `ROUND ${rules.currentRound}/${rules.rules.totalRounds}`;

  const timeLeft = Math.ceil(rules.roundTimeLeft);
  const clockStr = isTraining ? 'DOJO' : formatHudClock(timeLeft);
  hudEls.timer.textContent = clockStr;
  hudEls.timer.classList.toggle('urgent', !isTraining && timeLeft <= 10);

  hudEls.blueName.textContent = blueConfig.name || 'PLAYER';
  hudEls.redName.textContent = redConfig.name || 'AI';
  hudEls.blueScore.textContent = `${rules.blueScore}`;
  hudEls.redScore.textContent = `${rules.redScore}`;

  const bHp = Math.max(0, Math.min(100, Math.round(rules.blueHealth)));
  const rHp = Math.max(0, Math.min(100, Math.round(rules.redHealth)));
  hudEls.blueHpFill.style.width = `${bHp}%`;
  hudEls.blueHpTrail.style.width = `${bHp}%`;
  hudEls.blueHpFill.classList.toggle('low', bHp <= 25);
  hudEls.blueHpText.textContent = `HP ${bHp}`;

  hudEls.redHpFill.style.width = `${rHp}%`;
  hudEls.redHpTrail.style.width = `${rHp}%`;
  hudEls.redHpFill.classList.toggle('low', rHp <= 25);
  hudEls.redHpText.textContent = `HP ${rHp}`;

  renderRoundPips(hudEls.blueRounds, rules.blueRoundsWon, rules.rules.totalRounds);
  renderRoundPips(hudEls.redRounds, rules.redRoundsWon, rules.rules.totalRounds);

  // PSS Strip & Referee Pill
  if (hudEls.pssStatus) {
    hudEls.pssStatus.textContent = pssState.text;
    hudEls.pssMeter.style.width = `${pssState.force}%`;
    hudEls.pssLed.className = `pss-led ${pssState.ledClass}`.trim();
  }
  if (hudEls.refPill) {
    hudEls.refPill.textContent = `REF: ${refereeCtrl.commandLabel}`;
  }
  if (hudEls.musicPill) {
    hudEls.musicPill.textContent = soundEngine.musicPlaying ? '♪ FIGHT BEAT • WT' : 'WT KYORUGI PSS';
  }

  // Winner / Loser Showcase Strip
  if (hudEls.wlStrip) {
    const isOver = matchPhase === 'match_over' && rules.winner;
    hudEls.wlStrip.classList.toggle('visible', !!isOver);
    if (isOver) {
      const wName = rules.winner === 'blue' ? blueConfig.name : redConfig.name;
      const lName = rules.winner === 'blue' ? redConfig.name : blueConfig.name;
      const wCorner = rules.winner === 'blue' ? 'CHUNG' : 'HONG';
      const lCorner = rules.winner === 'blue' ? 'HONG' : 'CHUNG';
      hudEls.wlWinner.textContent = `WINNER: ${wName} (${wCorner})`;
      hudEls.wlReason.textContent = (rules.winReason || 'WT DECISION').toUpperCase();
      hudEls.wlLoser.textContent = `LOSER: ${lName} (${lCorner})`;
    }
  }

  // Update 3D Arena Jumbotron
  arena.updateJumbotron({
    round: rules.currentRound,
    clock: clockStr,
    blueName: blueConfig.name,
    redName: redConfig.name,
    blueScore: rules.blueScore,
    redScore: rules.redScore,
    winner: matchPhase === 'match_over' ? rules.winner : null,
    pssText: pssState.text,
    refCommand: refereeCtrl.commandLabel,
  });
}

function emitBridgeState(force = false) {
  updateDomHud();
  const payload = {
    matchMode,
    matchPhase,
    cameraMode,
    graphicsProfile,
    fps: currentFps,
    round: rules.currentRound,
    totalRounds: rules.rules.totalRounds,
    timeLeft: Math.ceil(rules.roundTimeLeft),
    blueScore: rules.blueScore,
    redScore: rules.redScore,
    blueHealth: Math.round(rules.blueHealth),
    redHealth: Math.round(rules.redHealth),
    blueRounds: rules.blueRoundsWon,
    redRounds: rules.redRoundsWon,
    blueGamJeom: rules.blueGamJeom,
    redGamJeom: rules.redGamJeom,
    blueStamina: Math.round(blueCtrl.stamina),
    redStamina: Math.round(redCtrl.stamina),
    blueState: blueCtrl.state,
    bluePhase: blueCtrl.getAttackPhase(),
    redState: redCtrl.state,
    aiDifficulty: ai.difficulty,
    aiFsmState: ai.fsmState,
    aiIntent: ai.aiIntent,
    aiAdaptation: ai.adaptationNote,
    refCommand: refereeCtrl.commandLabel,
    pssStatus: pssState.text,
    pssForce: pssState.force,
    winner: rules.winner,
    winReason: rules.winReason,
    events: rules.matchEvents.slice(0, 8),
    stats: rules.stats,
    showcaseTechId: showcaseState.techId,
    showcasePhase: blueCtrl.getAttackPhase(),
    showcaseSpeed: showcaseState.speed,
    showcaseAutoCycle: showcaseState.autoCycle,
  };
  webUi.sync(payload);
  if (!window.AndroidBridge || typeof window.AndroidBridge.onMatchState !== 'function') return;
  try {
    window.AndroidBridge.onMatchState(JSON.stringify(payload));
  } catch (_) {}
}

function handleHitResult(res, contactPos) {
  if (!res) return;
  if (res.type === 'blocked') {
    soundEngine.playHit(false, true, false);
    spawnImpactSparks(contactPos, 0x94a3b8, 7);
    spawnCallout(contactPos, 'GUARD BLOCK', '#cbd5e1');
    pssState = {
      text: `PSS BLOCKED (${res.pssForce}% < THRESHOLD)`,
      force: res.pssForce,
      ledClass: 'warn',
      decayTimer: 1.4,
    };
  } else if (res.type === 'score') {
    const isHead = res.target === 'head';
    soundEngine.playHit(isHead, false, res.isTurning);
    const colorHex = res.attacker === 'blue' ? 0x3b82f6 : 0xff2e43;
    const textColor = res.attacker === 'blue' ? '#60a5fa' : '#fb7185';
    spawnImpactSparks(contactPos, colorHex, isHead ? 18 : 12);
    arena.triggerImpactRipple(contactPos.x, contactPos.z, colorHex);
    arena.triggerExcitement(isHead ? 1.25 : 0.72);
    const tag = `${res.isCounter ? 'COUNTER ' : ''}+${res.points} ${isHead ? 'HEAD' : 'HOGU'}`;
    spawnCallout(contactPos, tag, isHead ? '#fbbf24' : textColor);

    // Update PSS Electronic System & Referee Point Signal
    const targetName = isHead ? 'E-HEADGEAR' : 'E-HOGU';
    const cornerLabel = res.attacker === 'blue' ? 'CHUNG' : 'HONG';
    pssState = {
      text: `PSS ${targetName} ${res.pssForce}% • +${res.points} ${cornerLabel}`,
      force: res.pssForce,
      ledClass: res.attacker,
      decayTimer: 1.8,
    };
    refereeCtrl.setCommand(
      res.attacker === 'blue' ? 'point_blue' : 'point_red',
      `+${res.points} ${cornerLabel}!`,
      0.85
    );

    cameraShake = isHead ? 1.15 : 0.6;
    if (isHead || res.isTurning) {
      hitStopTimer = 0.055;
      arena.triggerExcitement(isHead ? 1.1 : 0.7);
    }
    emitBridgeState(true);
  }
}

function stepMatch(dt) {
  if (matchPhase === 'paused') return;

  if (hitStopTimer > 0) {
    hitStopTimer -= dt;
    return;
  }

  elapsed += dt;

  // Decay PSS visual meter back to armed standby
  if (pssState.decayTimer > 0) {
    pssState.decayTimer -= dt;
    if (pssState.decayTimer <= 0) {
      pssState = { text: 'PSS E-HOGU ARMED', force: 0, ledClass: '', decayTimer: 0 };
    }
  }

  // 3D Kyorugi Kick Showcase Mode (single centered athlete performing named kicks)
  if (matchPhase === 'showcase') {
    const sDt = dt * showcaseState.speed;
    blueCtrl.stamina = 100;
    if (blueCtrl.canAct()) {
      showcaseState.pauseTimer -= sDt;
      if (showcaseState.pauseTimer <= 0) {
        if (showcaseState.autoCycle) {
          showcaseState.index = (showcaseState.index + 1) % TECHNIQUE_LIST.length;
          showcaseState.techId = TECHNIQUE_LIST[showcaseState.index].id;
        }
        blueCtrl.tryAttack(showcaseState.techId, true);
        soundEngine.playWhoosh(
          showcaseState.techId === 'dwi_chagi' || showcaseState.techId === 'huryeo_chagi' ? 0.95 : 0.72
        );
        showcaseState.pauseTimer = showcaseState.autoCycle ? 0.65 : 0.85;
        emitBridgeState(true);
      }
    }
    blueCtrl.update(sDt, elapsed, SHOWCASE_LOOK_TARGET, 0, 0, false);
    const activeTech = TECHNIQUES[showcaseState.techId] || TECHNIQUE_LIST[0];
    arena.updateJumbotron({
      round: 1,
      clock: `${showcaseState.speed < 0.9 ? '0.5X' : '1.0X'}`,
      blueName: (activeTech.korean || 'KYORUGI').toUpperCase(),
      redName: (activeTech.english || 'SHOWCASE').toUpperCase(),
      blueScore: activeTech.basePoints,
      redScore: 0,
      winner: null,
      pssText: `TECHNIQUE: ${activeTech.korean.toUpperCase()}`,
      refCommand: blueCtrl.getAttackPhase().toUpperCase(),
    });
    arena.update(elapsed, sDt);
    updateCamera(dt);
    return;
  }

  // Preview orbit mode when user is in menus
  if (matchPhase === 'preview') {
    blueCtrl.update(dt, elapsed, redFighter.root.position, 0, 0, false);
    redCtrl.update(dt, elapsed + 0.4, blueFighter.root.position, 0, 0, false);
    refereeCtrl.update(dt, elapsed, blueFighter.root.position, redFighter.root.position, matchPhase);
    arena.update(elapsed, dt);
    updateCamera(dt);
    return;
  }

  // Round transition celebration
  if (matchPhase === 'round_end') {
    roundBannerTimer -= dt;
    blueCtrl.update(dt, elapsed, redFighter.root.position, 0, 0, false);
    redCtrl.update(dt, elapsed, blueFighter.root.position, 0, 0, false);
    refereeCtrl.update(dt, elapsed, blueFighter.root.position, redFighter.root.position, matchPhase);
    if (roundBannerTimer <= 0) {
      rules.startNextRound();
      blueCtrl.reset(-1.15, 0, Math.PI / 2);
      redCtrl.reset(1.15, 0, -Math.PI / 2);
      matchPhase = 'fighting';
      refereeCtrl.setCommand('shijak', 'SHI-JAK!', 1.0);
      soundEngine.playRefereeCommand('Shi jak!', 'start');
      soundEngine.playRoundBell(false);
      soundEngine.startFightMusic();
      emitBridgeState(true);
    }
    arena.update(elapsed, dt);
    updateCamera(dt);
    return;
  }

  if (matchPhase === 'match_over') {
    blueCtrl.update(dt, elapsed, redFighter.root.position, 0, 0, false);
    redCtrl.update(dt, elapsed, blueFighter.root.position, 0, 0, false);
    refereeCtrl.update(dt, elapsed, blueFighter.root.position, redFighter.root.position, matchPhase);
    arena.update(elapsed, dt);
    updateCamera(dt);
    return;
  }

  // Referee Break ('Kal-yeo!') during boundary penalty / reset
  if (refBreakTimer > 0) {
    refBreakTimer -= dt;
    blueCtrl.update(dt, elapsed, redFighter.root.position, 0, 0, false);
    redCtrl.update(dt, elapsed, blueFighter.root.position, 0, 0, false);
    refereeCtrl.update(dt, elapsed, blueFighter.root.position, redFighter.root.position, matchPhase);
    if (refBreakTimer <= 0) {
      blueCtrl.reset(-1.15, 0, Math.PI / 2);
      redCtrl.reset(1.15, 0, -Math.PI / 2);
      refereeCtrl.setCommand('shijak', 'GYE-SOK!', 0.9);
      soundEngine.playRefereeCommand('Gye sok!', 'start');
    }
    arena.update(elapsed, dt);
    updateCamera(dt);
    return;
  }

  // Live Combat ('fighting')
  const isTraining = matchMode === 'training';
  if (!isTraining) {
    rules.roundTimeLeft = Math.max(0, rules.roundTimeLeft - dt);
    // Ramp music energy in final 12 seconds or final round
    soundEngine.setMusicIntensity(rules.roundTimeLeft <= 12 || rules.currentRound === rules.rules.totalRounds ? 1.32 : 1.0);
  } else {
    // Auto-recover HP smoothly in Training Dojo so both athletes stay active during practice
    if (blueCtrl.hitCooldown <= 0 && rules.blueHealth < 100) {
      rules.blueHealth = Math.min(100, rules.blueHealth + 10 * dt);
    }
    if (redCtrl.hitCooldown <= 0 && rules.redHealth < 100) {
      rules.redHealth = Math.min(100, rules.redHealth + 12 * dt);
    }
  }

  const pMove = computeKeyboardMove();
  const aiMove = ai.update(
    dt,
    redCtrl,
    blueCtrl,
    isTraining && window._trainingDummy === true,
    isTraining && window._practiceGuideOpen === true
  );

  blueCtrl.update(dt, elapsed, redFighter.root.position, pMove.x, pMove.z, true);
  redCtrl.update(dt, elapsed, blueFighter.root.position, aiMove.moveX, aiMove.moveZ, true);
  refereeCtrl.update(dt, elapsed, blueFighter.root.position, redFighter.root.position, matchPhase);

  // Play crisp whoosh audio whenever AI / training athlete initiates a kick or punch
  if (redCtrl.state !== prevRedState) {
    prevRedState = redCtrl.state;
    if (redCtrl.isAttacking()) {
      rules.recordStrikeThrown('red');
      soundEngine.playWhoosh(
        redCtrl.state === 'dwi_chagi' || redCtrl.state === 'huryeo_chagi' ? 0.95 : 0.68
      );
    }
  }

  // Physics separation + Mat Boundary Gam-jeom enforcement organized by Referee
  const penalties = rules.enforceSeparationAndRingBounds(blueCtrl, redCtrl, isTraining);
  if (penalties.length > 0) {
    soundEngine.playPenaltyBuzzer();
    soundEngine.playRefereeCommand('Kal yeo! Gam jeom!', 'break');
    refereeCtrl.setCommand('gamjeom', 'KAL-YEO! GAM-JEOM', 1.1);
    refBreakTimer = 1.05;
    penalties.forEach((p) => {
      const targetPos = p.offender === 'blue' ? blueFighter.root.position : redFighter.root.position;
      spawnCallout(targetPos.clone().setY(1.8), 'GAM-JEOM +1', '#fbbf24');
      pssState = {
        text: `GAM-JEOM PENALTY (${p.offender.toUpperCase()})`,
        force: 100,
        ledClass: 'warn',
        decayTimer: 1.8,
      };
    });
    emitBridgeState(true);
  }

  // Controlled Bone Hitbox Collision Validation
  const contactPos = new THREE.Vector3();
  const blueHit = rules.validateAttackHit(blueCtrl, redCtrl, contactPos, isTraining);
  if (blueHit) handleHitResult(blueHit, contactPos);

  const redHit = rules.validateAttackHit(redCtrl, blueCtrl, contactPos, isTraining);
  if (redHit) handleHitResult(redHit, contactPos);

  // Check Round / Match Completion
  if (!isTraining) {
    const outcome = rules.checkRoundOutcome();
    if (outcome) {
      soundEngine.playRoundBell(true);
      arena.triggerExcitement(1.4);
      if (outcome.matchComplete) {
        matchPhase = 'match_over';
        soundEngine.stopFightMusic();
        soundEngine.playVictoryFanfare();
        const isBlueWin = outcome.matchWinner === 'blue';
        refereeCtrl.setCommand(
          isBlueWin ? 'winner_blue' : 'winner_red',
          isBlueWin ? 'CHUNG SEUNG!' : 'HONG SEUNG!',
          5.0
        );
        soundEngine.playRefereeCommand(
          isBlueWin ? 'Keu man! Chung Seung!' : 'Keu man! Hong Seung!',
          'end'
        );
        if (isBlueWin) blueCtrl.triggerVictory();
        else redCtrl.triggerVictory();
      } else {
        matchPhase = 'round_end';
        roundBannerTimer = 2.6;
        refereeCtrl.setCommand('kalyeo', 'KEU-MAN!', 2.4);
        soundEngine.playRefereeCommand('Keu man!', 'end');
      }
      emitBridgeState(true);
    }
  }

  // Update Impact Sparks
  for (let i = activeSparks.length - 1; i >= 0; i--) {
    const sp = activeSparks[i];
    sp.life -= dt;
    sp.vel.y -= 9.8 * dt;
    sp.mesh.position.addScaledVector(sp.vel, dt);
    sp.mesh.material.opacity = Math.max(0, sp.life / 0.42);
    if (sp.life <= 0) {
      sparkGroup.remove(sp.mesh);
      sp.mesh.geometry = undefined;
      sp.mesh.material.dispose();
      activeSparks.splice(i, 1);
    }
  }

  arena.update(elapsed, dt);
  updateCamera(dt);
}

function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = (now - lastFrame) / 1000;
  lastFrame = now;
  const dt = Math.min(0.05, Math.max(0.001, rawDt));

  if (rawDt > 0) {
    fpsSamples.push(1 / rawDt);
    if (fpsSamples.length > 25) fpsSamples.shift();
  }

  stepMatch(dt);
  renderer.render(scene, camera);

  telemetryTimer += dt;
  if (telemetryTimer >= 0.05) {
    telemetryTimer = 0;
    if (fpsSamples.length > 0) {
      currentFps = Math.round(fpsSamples.reduce((a, b) => a + b, 0) / fpsSamples.length);
    }
    emitBridgeState(false);
  }
}

// Public Engine API invoked by Android Kotlin Bridge
window.KyorugiEngine = {
  startMatch(optionsJson) {
    const opts = typeof optionsJson === 'string' ? JSON.parse(optionsJson) : (optionsJson || {});
    matchMode = opts.mode || 'quick';
    window._trainingDummy = !!opts.trainingDummy;
    window._practiceGuideOpen = matchMode === 'training';
    prevRedState = 'stance';
    cameraMode = matchMode === 'training' ? 'training' : (opts.cameraMode || 'competition');

    blueFighter.root.visible = true;
    redFighter.root.visible = true;
    refereeMesh.root.visible = true;

    if (opts.difficulty) ai.setDifficulty(opts.difficulty);
    if (opts.rules) rules.updateRules(opts.rules);
    if (opts.blue) this.rebuildFighter('blue', opts.blue);
    if (opts.red) this.rebuildFighter('red', opts.red);

    rules.resetMatch();
    ai.reset();
    blueCtrl.reset(-1.15, 0, Math.PI / 2);
    redCtrl.reset(1.15, 0, -Math.PI / 2);
    refereeCtrl.reset();
    refBreakTimer = 0;
    pssState = { text: 'PSS E-HOGU ARMED', force: 0, ledClass: '', decayTimer: 0 };

    matchPhase = 'fighting';
    refereeCtrl.setCommand('shijak', 'SHI-JAK!', 1.1);
    soundEngine.playRoundBell(false);
    soundEngine.playRefereeCommand('Joon bi! Shi jak!', 'start');
    soundEngine.startFightMusic();
    emitBridgeState(true);
  },

  setPreviewMode() {
    matchPhase = 'preview';
    matchMode = 'idle';
    window._practiceGuideOpen = false;
    prevRedState = 'stance';
    soundEngine.stopFightMusic();
    blueFighter.root.visible = true;
    redFighter.root.visible = true;
    refereeMesh.root.visible = true;
    blueCtrl.reset(-1.05, 0, Math.PI / 2);
    redCtrl.reset(1.05, 0, -Math.PI / 2);
    refereeCtrl.reset();
    emitBridgeState(true);
  },

  startShowcase(techId = 'dollyo_chagi') {
    matchMode = 'showcase';
    matchPhase = 'showcase';
    soundEngine.stopFightMusic();
    blueFighter.root.visible = true;
    redFighter.root.visible = false;
    refereeMesh.root.visible = false;

    const idx = Math.max(0, TECHNIQUE_LIST.findIndex((t) => t.id === techId));
    showcaseState.index = idx;
    showcaseState.techId = TECHNIQUE_LIST[idx].id;
    showcaseState.pauseTimer = 0.25;

    blueCtrl.reset(0, 0, SHOWCASE_YAW);
    blueCtrl.tryAttack(showcaseState.techId, true);
    soundEngine.playWhoosh(0.75);
    emitBridgeState(true);
  },

  playShowcaseTech(techId) {
    if (matchPhase !== 'showcase') {
      this.startShowcase(techId);
      return;
    }
    const idx = TECHNIQUE_LIST.findIndex((t) => t.id === techId);
    if (idx >= 0) {
      showcaseState.index = idx;
      showcaseState.techId = TECHNIQUE_LIST[idx].id;
    }
    showcaseState.pauseTimer = showcaseState.autoCycle ? 0.65 : 0.85;
    blueCtrl.reset(0, 0, SHOWCASE_YAW);
    blueCtrl.tryAttack(showcaseState.techId, true);
    soundEngine.playWhoosh(
      showcaseState.techId === 'dwi_chagi' || showcaseState.techId === 'huryeo_chagi' ? 0.95 : 0.72
    );
    emitBridgeState(true);
  },

  setShowcaseSpeed(speed) {
    showcaseState.speed = Number(speed) < 0.8 ? 0.45 : 1.0;
    emitBridgeState(true);
  },

  setShowcaseAutoCycle(enabled) {
    showcaseState.autoCycle = !!enabled;
    emitBridgeState(true);
  },

  pauseMatch() {
    if (matchPhase === 'fighting') {
      matchPhase = 'paused';
      soundEngine.stopFightMusic();
      refereeCtrl.setCommand('kalyeo', 'KAL-YEO!', 1.0);
      emitBridgeState(true);
    }
  },

  resumeMatch() {
    if (matchPhase === 'paused') {
      matchPhase = 'fighting';
      soundEngine.startFightMusic();
      refereeCtrl.setCommand('shijak', 'GYE-SOK!', 0.9);
      emitBridgeState(true);
    }
  },

  restartMatch() {
    rules.resetMatch();
    ai.reset();
    blueCtrl.reset(-1.15, 0, Math.PI / 2);
    redCtrl.reset(1.15, 0, -Math.PI / 2);
    refereeCtrl.reset();
    refBreakTimer = 0;
    pssState = { text: 'PSS E-HOGU ARMED', force: 0, ledClass: '', decayTimer: 0 };
    matchPhase = 'fighting';
    refereeCtrl.setCommand('shijak', 'SHI-JAK!', 1.1);
    soundEngine.playRoundBell(false);
    soundEngine.playRefereeCommand('Shi jak!', 'start');
    soundEngine.startFightMusic();
    emitBridgeState(true);
  },

  setTouchMove(x, z) {
    inputState.moveX = Math.max(-1, Math.min(1, Number(x) || 0));
    inputState.moveZ = Math.max(-1, Math.min(1, Number(z) || 0));
  },

  triggerAction(actionId) {
    if (matchPhase !== 'fighting' || refBreakTimer > 0) return;
    if (actionId === 'evade') {
      if (blueCtrl.tryEvade()) soundEngine.playWhoosh(0.5);
      return;
    }
    if (blueCtrl.tryAttack(actionId)) {
      rules.recordStrikeThrown('blue');
      soundEngine.playWhoosh(actionId === 'dwi_chagi' || actionId === 'huryeo_chagi' ? 1.0 : 0.72);
    }
  },

  setBlock(active) {
    inputState.blocking = !!active;
    if (matchPhase === 'fighting') {
      blueCtrl.setBlock(!!active);
    }
  },

  setCameraMode(mode) {
    cameraMode = mode || 'competition';
    emitBridgeState(true);
  },

  setGraphicsProfile(profile) {
    const next = profile === 'high' ? 'high' : 'mobile';
    if (next === graphicsProfile) return;
    graphicsProfile = next;
    applyRendererScale();
    arena.dispose();
    arena = buildArena(scene, graphicsProfile);
    arena.setTheme(isDarkArena);
    emitBridgeState(true);
  },

  setArenaTheme(isDark) {
    isDarkArena = !!isDark;
    arena.setTheme(isDarkArena);
  },

  setSoundEnabled(enabled) {
    soundEngine.setEnabled(!!enabled);
  },

  setMusicEnabled(enabled) {
    soundEngine.setMusicEnabled(!!enabled);
    if (enabled && matchPhase === 'fighting') {
      soundEngine.startFightMusic();
    }
  },

  setTrainingDummy(isDummy) {
    window._trainingDummy = !!isDummy;
  },

  setPracticeGuideOpen(isOpen) {
    window._practiceGuideOpen = !!isOpen;
  },

  rebuildFighter(corner, cfg) {
    const merged = {
      ...(corner === 'blue' ? blueConfig : redConfig),
      ...cfg,
      corner,
    };
    if (corner === 'blue') {
      blueConfig = merged;
      const pos = blueFighter.root.position.clone();
      const yaw = blueFighter.root.rotation.y;
      scene.remove(blueFighter.root);
      blueFighter = createFighter(blueConfig);
      blueFighter.root.position.copy(pos);
      blueFighter.root.rotation.y = yaw;
      scene.add(blueFighter.root);
      blueCtrl = new FighterController(blueFighter);
    } else {
      redConfig = merged;
      const pos = redFighter.root.position.clone();
      const yaw = redFighter.root.rotation.y;
      scene.remove(redFighter.root);
      redFighter = createFighter(redConfig);
      redFighter.root.position.copy(pos);
      redFighter.root.rotation.y = yaw;
      scene.add(redFighter.root);
      redCtrl = new FighterController(redFighter);
    }
  },
};

requestAnimationFrame(animate);
emitBridgeState(true);
