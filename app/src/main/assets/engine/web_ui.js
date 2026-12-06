const KICK_TECHS = [
  { id: 'ap_chagi', korean: 'Ap Chagi', english: 'Front Snap Kick', zone: 'Hogu / Trunk', pts: '+2 PTS', tip: 'Drive knee up straight, snap ball of foot forward, rechamber fast.' },
  { id: 'dollyo_chagi', korean: 'Dollyo Chagi', english: 'Roundhouse Kick', zone: 'Hogu / Head', pts: '+2 / +3 PTS', tip: 'Pivot standing foot 90°, rotate hips horizontal, whip instep cleanly.' },
  { id: 'yop_chagi', korean: 'Yop Chagi', english: 'Side Thrust Kick', zone: 'Hogu / Trunk', pts: '+2 PTS', tip: 'Chamber knee tight to chest, align hip sideways, drive heel linear.' },
  { id: 'dwi_chagi', korean: 'Dwi Chagi', english: 'Spinning Back Kick', zone: 'Hogu (Turning)', pts: '+4 PTS', tip: 'Pivot 180°, spot target over shoulder, thrust heel straight back.' },
  { id: 'naeryo_chagi', korean: 'Naeryo Chagi', english: 'Axe Kick', zone: 'Headgear', pts: '+3 PTS', tip: 'Swing leg high above head height, then chop heel forcefully down.' },
  { id: 'huryeo_chagi', korean: 'Momdollyo Huryeo Chagi', english: 'Spinning Hook Kick', zone: 'Head (Turning)', pts: '+5 PTS', tip: 'Full 360° rotational momentum, whip heel across head and hook.' },
  { id: 'jireugi', korean: 'Momtong Jireugi', english: 'Straight Body Punch', zone: 'Hogu / Trunk', pts: '+1 PT', tip: 'Drop stance, twist hips forward, drive rear fist with crisp hikite.' },
];

const DIFFICULTIES = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
  { id: 'professional', label: 'Professional' },
  { id: 'champion', label: 'Champion' },
];

export function initWebUi() {
  const isAndroid = typeof window !== 'undefined' && typeof window.AndroidBridge !== 'undefined';
  if (isAndroid) {
    return { sync() {} };
  }

  document.body.classList.add('web-standalone');

  const shell = document.getElementById('web-shell');
  if (!shell) return { sync() {} };

  const prefs = {
    darkMode: localStorage.getItem('kyorugi_dark') !== 'false',
    difficulty: localStorage.getItem('kyorugi_diff') || 'intermediate',
    cameraMode: localStorage.getItem('kyorugi_cam') || 'competition',
    graphics: localStorage.getItem('kyorugi_gfx') || 'mobile',
    sound: localStorage.getItem('kyorugi_sound') !== 'false',
    music: localStorage.getItem('kyorugi_music') !== 'false',
    trainingDummy: false,
    practiceGuideOpen: false,
    lastMode: 'idle',
    lastPhase: 'preview',
    autoOpenedGuideForTraining: false,
  };

  shell.innerHTML = `
    <!-- 1. Home / Setup Screen (shown in preview mode) -->
    <div id="web-home" class="ws-screen ws-home">
      <div class="ws-card ws-home-card">
        <div class="ws-topbar">
          <div class="ws-brand">
            <img src="./logo_ptf.png" alt="Pakistan Taekwondo Federation" class="ws-logo" />
            <div>
              <div class="ws-title">KYORUGI 3D</div>
              <div class="ws-sub">WT-Style 3D Taekwondo • Web Edition</div>
            </div>
          </div>
          <label class="ws-theme-pill" title="Toggle Bright or Dark Mode">
            <span id="ws-theme-label">DARK</span>
            <input id="ws-theme-toggle" type="checkbox" />
            <span class="ws-slider"></span>
          </label>
        </div>

        <div class="ws-hero-strip">
          <span class="ws-corner blue">CHUNG • LEE (KOR)</span>
          <span class="ws-vs">VS</span>
          <span class="ws-corner red">HONG • SILVA (BRA)</span>
        </div>

        <div class="ws-section">
          <div class="ws-label">AI OPPONENT DIFFICULTY</div>
          <div id="ws-diff-row" class="ws-chip-row"></div>
        </div>

        <div class="ws-section ws-split">
          <div>
            <div class="ws-label">CAMERA</div>
            <div id="ws-cam-row" class="ws-chip-row">
              <button class="ws-chip active" data-cam="competition">Broadcast</button>
              <button class="ws-chip" data-cam="dynamic">Dynamic</button>
              <button class="ws-chip" data-cam="training">Close-Up</button>
            </div>
          </div>
          <div>
            <div class="ws-label">AUDIO & QUALITY</div>
            <div class="ws-chip-row">
              <button id="ws-sound-btn" class="ws-chip active">SFX ON</button>
              <button id="ws-music-btn" class="ws-chip active">MUSIC ON</button>
              <button id="ws-gfx-btn" class="ws-chip">MOBILE</button>
            </div>
          </div>
        </div>

        <div class="ws-actions">
          <button id="ws-quick-btn" class="ws-btn primary">⚡ QUICK FIGHT</button>
          <button id="ws-train-btn" class="ws-btn secondary">🥋 TRAINING DOJO</button>
          <button id="ws-showcase-btn" class="ws-btn gold">🦵 KICK SHOWCASE</button>
        </div>

        <div class="ws-hint">
          Desktop Keys: <b>WASD / Arrows</b> Move • <b>J K L U I O</b> Kicks • <b>Space</b> Punch • <b>Shift</b> Guard • <b>Esc</b> Pause
        </div>
      </div>
    </div>

    <!-- 2. Live Match Utility Bar & Virtual Touch Controls -->
    <div id="web-match" class="ws-screen ws-match hidden">
      <div class="ws-match-bar">
        <div class="ws-bar-left">
          <button id="ws-pause-btn" class="ws-mini-btn">⏸ PAUSE</button>
          <button id="ws-cam-cycle-btn" class="ws-mini-btn">🎥 CAM</button>
          <button id="ws-match-theme-btn" class="ws-mini-btn">☀ / 🌙</button>
        </div>
        <div id="ws-training-tools" class="ws-bar-right hidden">
          <button id="ws-dummy-btn" class="ws-mini-btn">Dummy: Sparring</button>
          <button id="ws-guide-btn" class="ws-mini-btn accent">🎮 Controls</button>
        </div>
      </div>

      <!-- Left Virtual Touch Joystick -->
      <div id="ws-joystick" class="ws-joystick" aria-label="Movement Joystick">
        <div id="ws-joystick-knob" class="ws-joystick-knob"></div>
      </div>

      <!-- Right Action Buttons -->
      <div class="ws-combat-pad">
        <div class="ws-pad-row">
          <button class="ws-act gold" data-act="naeryo_chagi"><span>AXE</span><small>3P • I</small></button>
          <button class="ws-act gold" data-act="dwi_chagi"><span>BACK</span><small>4P • U</small></button>
          <button class="ws-act red" data-act="huryeo_chagi"><span>HOOK</span><small>5P • O</small></button>
        </div>
        <div class="ws-pad-row">
          <button class="ws-act blue" data-act="ap_chagi"><span>FRONT</span><small>AP • J</small></button>
          <button class="ws-act blue" data-act="dollyo_chagi"><span>ROUND</span><small>2P • K</small></button>
          <button class="ws-act blue" data-act="yop_chagi"><span>SIDE</span><small>YOP • L</small></button>
        </div>
        <div class="ws-pad-row">
          <button class="ws-act slate" data-act="evade"><span>EVADE</span><small>SLIP</small></button>
          <button class="ws-act green" data-act="jireugi"><span>PUNCH</span><small>1P • SPC</small></button>
          <button id="ws-guard-btn" class="ws-act guard"><span>GUARD</span><small>HOLD</small></button>
        </div>
      </div>
    </div>

    <!-- 3. Practice Control Scheme Overlay -->
    <div id="ws-guide-modal" class="ws-modal hidden">
      <div class="ws-card ws-modal-card">
        <div class="ws-modal-head">
          <div>
            <div class="ws-modal-title">TAEKWONDO CONTROL SCHEME</div>
            <div class="ws-modal-sub">Practice Dojo • Movement, Punches & Kicks</div>
          </div>
          <button id="ws-guide-close" class="ws-mini-btn">✕</button>
        </div>
        <div class="ws-guide-grid">
          <div class="ws-guide-box">
            <div class="ws-g-title">MOVEMENT & DEFENSE</div>
            <div><b>Joystick / WASD / Arrows</b> — Footwork</div>
            <div><b>GUARD (Hold Shift / H)</b> — Forearm Block</div>
            <div><b>EVADE</b> — Quick Back-Slip Dodge</div>
          </div>
          <div class="ws-guide-box">
            <div class="ws-g-title">PUNCHES</div>
            <div><b>PUNCH (Space)</b> — Momtong Jireugi (+1 PT)</div>
          </div>
          <div class="ws-guide-box">
            <div class="ws-g-title">KYORUGI KICKS</div>
            <div><b>J / FRONT</b> — Ap Chagi (+2)</div>
            <div><b>K / ROUND</b> — Dollyo Chagi (+2/+3)</div>
            <div><b>L / SIDE</b> — Yop Chagi (+2)</div>
            <div><b>I / AXE</b> — Naeryo Chagi (+3)</div>
            <div><b>U / BACK</b> — Dwi Chagi (+4)</div>
            <div><b>O / HOOK</b> — Huryeo Chagi (+5)</div>
          </div>
        </div>
        <button id="ws-guide-start" class="ws-btn primary">▶ GOT IT — START PRACTICE</button>
      </div>
    </div>

    <!-- 4. Pause & Post-Match Result Modal -->
    <div id="ws-pause-modal" class="ws-modal hidden">
      <div class="ws-card ws-modal-card small">
        <div id="ws-modal-heading" class="ws-modal-title center">MATCH PAUSED</div>
        <div id="ws-result-summary" class="ws-result-summary hidden"></div>
        <div class="ws-modal-stack">
          <button id="ws-resume-btn" class="ws-btn primary">▶ RESUME</button>
          <button id="ws-restart-btn" class="ws-btn secondary">↻ RESTART / REMATCH</button>
          <button id="ws-exit-btn" class="ws-btn danger">EXIT TO MENU</button>
        </div>
      </div>
    </div>

    <!-- 5. Kick Showcase Overlay -->
    <div id="web-showcase" class="ws-screen ws-showcase hidden">
      <div class="ws-card ws-showcase-top">
        <div class="ws-topbar">
          <button id="ws-sc-back" class="ws-mini-btn">← BACK</button>
          <div class="ws-sc-title-wrap">
            <div id="ws-sc-korean" class="ws-sc-korean">DOLLYO CHAGI</div>
            <div id="ws-sc-english" class="ws-sc-english">Roundhouse Kick • Hogu / Head</div>
          </div>
          <div class="ws-bar-right">
            <button id="ws-sc-slow" class="ws-mini-btn">1.0x</button>
            <button id="ws-sc-auto" class="ws-mini-btn active">AUTO</button>
            <button id="ws-sc-play" class="ws-mini-btn accent">▶ PERFORM</button>
          </div>
        </div>
        <div id="ws-sc-tip" class="ws-sc-tip"></div>
      </div>
      <div id="ws-sc-list" class="ws-showcase-deck"></div>
    </div>
  `;

  const el = (id) => document.getElementById(id);
  const homeEl = el('web-home');
  const matchEl = el('web-match');
  const showcaseEl = el('web-showcase');
  const guideModal = el('ws-guide-modal');
  const pauseModal = el('ws-pause-modal');
  const trainingTools = el('ws-training-tools');

  function applyTheme(dark) {
    prefs.darkMode = !!dark;
    localStorage.setItem('kyorugi_dark', String(prefs.darkMode));
    document.body.classList.toggle('web-bright', !prefs.darkMode);
    el('ws-theme-toggle').checked = !prefs.darkMode;
    el('ws-theme-label').textContent = prefs.darkMode ? 'DARK' : 'BRIGHT';
    window.KyorugiEngine?.setArenaTheme?.(prefs.darkMode);
  }

  function renderDifficultyChips() {
    const row = el('ws-diff-row');
    row.innerHTML = DIFFICULTIES.map(
      (d) => `<button class="ws-chip ${d.id === prefs.difficulty ? 'active' : ''}" data-diff="${d.id}">${d.label}</button>`
    ).join('');
    row.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        prefs.difficulty = btn.dataset.diff;
        localStorage.setItem('kyorugi_diff', prefs.difficulty);
        renderDifficultyChips();
      });
    });
  }

  function renderShowcaseChips(activeId) {
    const list = el('ws-sc-list');
    list.innerHTML = KICK_TECHS.map(
      (t) => `<button class="ws-sc-chip ${t.id === activeId ? 'active' : ''}" data-tech="${t.id}">
        <small>${t.pts}</small>
        <b>${t.korean}</b>
        <span>${t.english}</span>
      </button>`
    ).join('');
    list.querySelectorAll('[data-tech]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.KyorugiEngine?.playShowcaseTech?.(btn.dataset.tech);
      });
    });
  }

  renderDifficultyChips();
  renderShowcaseChips('dollyo_chagi');

  // Sync initial preferences to Three.js Engine
  setTimeout(() => {
    applyTheme(prefs.darkMode);
    window.KyorugiEngine?.setGraphicsProfile?.(prefs.graphics);
    window.KyorugiEngine?.setSoundEnabled?.(prefs.sound);
    window.KyorugiEngine?.setMusicEnabled?.(prefs.music);
  }, 50);

  // Home screen events
  el('ws-theme-toggle').addEventListener('change', (e) => applyTheme(!e.target.checked));
  el('ws-match-theme-btn').addEventListener('click', () => applyTheme(!prefs.darkMode));

  el('ws-cam-row').querySelectorAll('[data-cam]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.cam === prefs.cameraMode);
    btn.addEventListener('click', () => {
      prefs.cameraMode = btn.dataset.cam;
      localStorage.setItem('kyorugi_cam', prefs.cameraMode);
      el('ws-cam-row').querySelectorAll('[data-cam]').forEach((b) => b.classList.toggle('active', b === btn));
      window.KyorugiEngine?.setCameraMode?.(prefs.cameraMode);
    });
  });

  const syncAudioButtons = () => {
    el('ws-sound-btn').classList.toggle('active', prefs.sound);
    el('ws-sound-btn').textContent = prefs.sound ? 'SFX ON' : 'SFX OFF';
    el('ws-music-btn').classList.toggle('active', prefs.music);
    el('ws-music-btn').textContent = prefs.music ? 'MUSIC ON' : 'MUSIC OFF';
    el('ws-gfx-btn').textContent = prefs.graphics === 'high' ? 'HIGH' : 'MOBILE';
    el('ws-gfx-btn').classList.toggle('active', prefs.graphics === 'high');
  };
  syncAudioButtons();

  el('ws-sound-btn').addEventListener('click', () => {
    prefs.sound = !prefs.sound;
    localStorage.setItem('kyorugi_sound', String(prefs.sound));
    window.KyorugiEngine?.setSoundEnabled?.(prefs.sound);
    syncAudioButtons();
  });
  el('ws-music-btn').addEventListener('click', () => {
    prefs.music = !prefs.music;
    localStorage.setItem('kyorugi_music', String(prefs.music));
    window.KyorugiEngine?.setMusicEnabled?.(prefs.music);
    syncAudioButtons();
  });
  el('ws-gfx-btn').addEventListener('click', () => {
    prefs.graphics = prefs.graphics === 'mobile' ? 'high' : 'mobile';
    localStorage.setItem('kyorugi_gfx', prefs.graphics);
    window.KyorugiEngine?.setGraphicsProfile?.(prefs.graphics);
    syncAudioButtons();
  });

  el('ws-quick-btn').addEventListener('click', () => {
    prefs.autoOpenedGuideForTraining = false;
    window.KyorugiEngine?.startMatch?.({
      mode: 'quick',
      difficulty: prefs.difficulty,
      cameraMode: prefs.cameraMode,
      trainingDummy: false,
    });
  });

  el('ws-train-btn').addEventListener('click', () => {
    prefs.autoOpenedGuideForTraining = false;
    prefs.practiceGuideOpen = true;
    window.KyorugiEngine?.startMatch?.({
      mode: 'training',
      difficulty: 'intermediate',
      cameraMode: 'training',
      trainingDummy: prefs.trainingDummy,
    });
  });

  el('ws-showcase-btn').addEventListener('click', () => {
    window.KyorugiEngine?.startShowcase?.('dollyo_chagi');
  });

  // Match & Training buttons
  el('ws-pause-btn').addEventListener('click', () => window.KyorugiEngine?.pauseMatch?.());
  el('ws-cam-cycle-btn').addEventListener('click', () => {
    const order = ['competition', 'dynamic', 'training', 'replay'];
    const next = order[(order.indexOf(prefs.cameraMode) + 1) % order.length];
    prefs.cameraMode = next;
    window.KyorugiEngine?.setCameraMode?.(next);
  });

  el('ws-dummy-btn').addEventListener('click', () => {
    prefs.trainingDummy = !prefs.trainingDummy;
    el('ws-dummy-btn').textContent = prefs.trainingDummy ? 'Dummy: Static' : 'Dummy: Sparring';
    window.KyorugiEngine?.setTrainingDummy?.(prefs.trainingDummy);
  });

  const setGuideOpen = (open) => {
    prefs.practiceGuideOpen = !!open;
    guideModal.classList.toggle('hidden', !prefs.practiceGuideOpen);
    window.KyorugiEngine?.setPracticeGuideOpen?.(prefs.practiceGuideOpen);
  };
  el('ws-guide-btn').addEventListener('click', () => setGuideOpen(!prefs.practiceGuideOpen));
  el('ws-guide-close').addEventListener('click', () => setGuideOpen(false));
  el('ws-guide-start').addEventListener('click', () => setGuideOpen(false));

  // Pause & Result modal buttons
  el('ws-resume-btn').addEventListener('click', () => window.KyorugiEngine?.resumeMatch?.());
  el('ws-restart-btn').addEventListener('click', () => window.KyorugiEngine?.restartMatch?.());
  el('ws-exit-btn').addEventListener('click', () => {
    setGuideOpen(false);
    window.KyorugiEngine?.setPreviewMode?.();
  });

  // Escape shortcut for pause/resume in desktop browsers
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      if (prefs.lastPhase === 'fighting') window.KyorugiEngine?.pauseMatch?.();
      else if (prefs.lastPhase === 'paused') window.KyorugiEngine?.resumeMatch?.();
    }
  });

  // Combat Touch/Click Buttons
  shell.querySelectorAll('[data-act]').forEach((btn) => {
    const fire = (e) => {
      e.preventDefault();
      window.KyorugiEngine?.triggerAction?.(btn.dataset.act);
    };
    btn.addEventListener('pointerdown', fire);
  });

  const guardBtn = el('ws-guard-btn');
  const guardDown = (e) => {
    e.preventDefault();
    guardBtn.classList.add('held');
    window.KyorugiEngine?.setBlock?.(true);
  };
  const guardUp = () => {
    guardBtn.classList.remove('held');
    window.KyorugiEngine?.setBlock?.(false);
  };
  guardBtn.addEventListener('pointerdown', guardDown);
  guardBtn.addEventListener('pointerup', guardUp);
  guardBtn.addEventListener('pointercancel', guardUp);
  guardBtn.addEventListener('pointerleave', guardUp);

  // Virtual Joystick (Touch & Mouse Drag)
  const joy = el('ws-joystick');
  const knob = el('ws-joystick-knob');
  let joyPointerId = null;
  const updateJoystick = (clientX, clientY) => {
    const rect = joy.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR && dist > 0.001) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    window.KyorugiEngine?.setTouchMove?.(dx / maxR, -dy / maxR);
  };
  const resetJoystick = () => {
    joyPointerId = null;
    knob.style.transform = 'translate(0px, 0px)';
    window.KyorugiEngine?.setTouchMove?.(0, 0);
  };
  joy.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    joyPointerId = e.pointerId;
    joy.setPointerCapture?.(e.pointerId);
    updateJoystick(e.clientX, e.clientY);
  });
  joy.addEventListener('pointermove', (e) => {
    if (e.pointerId === joyPointerId) updateJoystick(e.clientX, e.clientY);
  });
  joy.addEventListener('pointerup', (e) => {
    if (e.pointerId === joyPointerId) resetJoystick();
  });
  joy.addEventListener('pointercancel', (e) => {
    if (e.pointerId === joyPointerId) resetJoystick();
  });

  // Showcase Controls
  let slowMo = false;
  let autoCycle = true;
  let activeScTech = 'dollyo_chagi';
  el('ws-sc-back').addEventListener('click', () => window.KyorugiEngine?.setPreviewMode?.());
  el('ws-sc-slow').addEventListener('click', () => {
    slowMo = !slowMo;
    el('ws-sc-slow').textContent = slowMo ? '0.5x' : '1.0x';
    el('ws-sc-slow').classList.toggle('active', slowMo);
    window.KyorugiEngine?.setShowcaseSpeed?.(slowMo ? 0.45 : 1.0);
  });
  el('ws-sc-auto').addEventListener('click', () => {
    autoCycle = !autoCycle;
    el('ws-sc-auto').classList.toggle('active', autoCycle);
    window.KyorugiEngine?.setShowcaseAutoCycle?.(autoCycle);
  });
  el('ws-sc-play').addEventListener('click', () => window.KyorugiEngine?.playShowcaseTech?.(activeScTech));

  return {
    sync(state) {
      prefs.lastMode = state.matchMode;
      prefs.lastPhase = state.matchPhase;

      const isPreview = state.matchPhase === 'preview';
      const isShowcase = state.matchPhase === 'showcase';
      const isMatch = !isPreview && !isShowcase;
      const isTraining = state.matchMode === 'training';

      homeEl.classList.toggle('hidden', !isPreview);
      showcaseEl.classList.toggle('hidden', !isShowcase);
      matchEl.classList.toggle('hidden', !isMatch);
      trainingTools.classList.toggle('hidden', !isTraining);

      if (isTraining && state.matchPhase === 'fighting' && !prefs.autoOpenedGuideForTraining) {
        prefs.autoOpenedGuideForTraining = true;
        setGuideOpen(true);
      } else if (!isTraining) {
        guideModal.classList.add('hidden');
      }

      // Pause / Match Over Modal
      const showPauseOrResult = state.matchPhase === 'paused' || state.matchPhase === 'match_over';
      pauseModal.classList.toggle('hidden', !showPauseOrResult);
      if (showPauseOrResult) {
        const isOver = state.matchPhase === 'match_over';
        el('ws-resume-btn').classList.toggle('hidden', isOver);
        const sum = el('ws-result-summary');
        sum.classList.toggle('hidden', !isOver);
        if (isOver) {
          const blueWin = state.winner === 'blue';
          el('ws-modal-heading').textContent = blueWin ? 'CHUNG VICTORY!' : 'HONG VICTORY!';
          sum.innerHTML = `
            <div><b>${state.winReason || 'WT Decision'}</b> • Rounds ${state.blueRounds} - ${state.redRounds}</div>
            <div>Score: CHUNG ${state.blueScore} — ${state.redScore} HONG</div>
          `;
        } else {
          el('ws-modal-heading').textContent = 'MATCH PAUSED';
        }
      }

      if (isShowcase && state.showcaseTechId && state.showcaseTechId !== activeScTech) {
        activeScTech = state.showcaseTechId;
        const info = KICK_TECHS.find((t) => t.id === activeScTech) || KICK_TECHS[1];
        el('ws-sc-korean').textContent = info.korean.toUpperCase();
        el('ws-sc-english').textContent = `${info.english} • ${info.zone} (${info.pts})`;
        el('ws-sc-tip').textContent = info.tip;
        renderShowcaseChips(activeScTech);
      } else if (isShowcase) {
        const info = KICK_TECHS.find((t) => t.id === activeScTech) || KICK_TECHS[1];
        el('ws-sc-korean').textContent = info.korean.toUpperCase();
        el('ws-sc-english').textContent = `${info.english} • ${info.zone} (${info.pts})`;
        el('ws-sc-tip').textContent = info.tip;
      }
    },
  };
}
