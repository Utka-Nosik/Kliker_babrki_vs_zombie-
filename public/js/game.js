(function () {
  // ===== DOM элементы =====
  const authScreen = document.getElementById('auth-screen');
  const gameScreen = document.getElementById('game-screen');
  const authTabs = document.querySelectorAll('.auth-tab');
  const authForm = document.getElementById('auth-form');
  const authUsername = document.getElementById('auth-username');
  const authPassword = document.getElementById('auth-password');
  const authError = document.getElementById('auth-error');
  const authSubmit = document.getElementById('auth-submit');

  const hudUsername = document.getElementById('hud-username');
  const saveStatus = document.getElementById('save-status');
  const hudHp = document.getElementById('hud-hp');
  const statHpBox = hudHp ? hudHp.closest('.stat-hp') : null;
  const hudCoins = document.getElementById('hud-coins');
  const hudWave = document.getElementById('hud-wave');
  const hudKills = document.getElementById('hud-kills');
  const hudDamage = document.getElementById('hud-damage');
  const comboLabel = document.getElementById('combo-label');
  const comboFill = document.getElementById('combo-fill');

  const btnShop = document.getElementById('btn-shop');
  const shopBadge = document.getElementById('shop-badge');
  const btnSound = document.getElementById('btn-sound');
  const btnLogout = document.getElementById('btn-logout');

  const shopModal = document.getElementById('shop-modal');
  const shopBackdrop = document.getElementById('shop-backdrop');
  const btnCloseShop = document.getElementById('btn-close-shop');
  const shopCoins = document.getElementById('shop-coins');
  const shopClickDmg = document.getElementById('shop-click-dmg');
  const shopAutoDps = document.getElementById('shop-auto-dps');
  const shopClicks = document.getElementById('shop-clicks');
  const shopItemsList = document.getElementById('shop-items-list');

  const gameoverModal = document.getElementById('gameover-modal');
  const goWave = document.getElementById('go-wave');
  const goCoins = document.getElementById('go-coins');
  const goKills = document.getElementById('go-kills');
  const btnRestart = document.getElementById('btn-restart');

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // ===== Звуки (Web Audio API + озвучка бабки из видео) =====
  let soundEnabled = true;
  let audioCtx = null;

  const voiceClips = [
    new Audio('/assets/voice-poluchi.mp3'),
    new Audio('/assets/voice-natebe.mp3'),
  ];
  voiceClips.forEach((a) => {
    a.volume = 0.55;
    a.preload = 'auto';
  });
  let lastVoiceTime = 0;
  let nextVoiceIdx = 0;

  function maybePlayGrannyVoice(force = false) {
    if (!soundEnabled) return;
    const now = performance.now();
    if (!force && now - lastVoiceTime < 4500) return;
    lastVoiceTime = now;

    const clip = voiceClips[nextVoiceIdx % voiceClips.length];
    nextVoiceIdx += 1;
    try {
      clip.currentTime = 0;
      clip.play().catch(() => {});
    } catch {
      // ignore autoplay errors
    }
  }

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, endFreq, duration, type = 'triangle', volume = 0.06) {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), ac.currentTime + duration);

      gain.gain.setValueAtTime(volume, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + duration);
    } catch {
      // ignore audio errors
    }
  }

  function sfxShoot() {
    playTone(540, 260, 0.06, 'sine', 0.045);
  }
  function sfxHit() {
    playTone(190, 95, 0.05, 'square', 0.035);
  }
  function sfxZombieDie() {
    playTone(220, 70, 0.16, 'sawtooth', 0.05);
  }
  function sfxCoin() {
    playTone(880, 1320, 0.09, 'sine', 0.05);
  }
  function sfxGrannyHurt() {
    playTone(140, 55, 0.14, 'sawtooth', 0.075);
  }
  function sfxGameOver() {
    playTone(260, 75, 0.55, 'sawtooth', 0.08);
  }
  function sfxBuy() {
    playTone(620, 940, 0.08, 'triangle', 0.07);
    setTimeout(() => playTone(940, 1260, 0.1, 'sine', 0.06), 75);
  }

  // ===== Состояние авторизации =====
  let authMode = 'login';
  let currentUser = null;

  function showAuthError(msg) {
    if (!msg) {
      authError.classList.add('hidden');
      authError.textContent = '';
      return;
    }
    authError.textContent = msg;
    authError.classList.remove('hidden');
  }

  authTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      authTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      authMode = tab.dataset.tab;
      authSubmit.textContent = authMode === 'login' ? 'Войти в игру' : 'Создать аккаунт';
      authPassword.autocomplete = authMode === 'login' ? 'current-password' : 'new-password';
      showAuthError('');
    });
  });

  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showAuthError('');
    const username = authUsername.value.trim();
    const password = authPassword.value;

    authSubmit.disabled = true;
    authSubmit.textContent = authMode === 'login' ? 'Входим...' : 'Регистрируем...';

    try {
      const user =
        authMode === 'login'
          ? await window.GameAPI.login(username, password)
          : await window.GameAPI.register(username, password);
      enterGame(user);
    } catch (err) {
      showAuthError(err.message || 'Не удалось выполнить вход');
    } finally {
      authSubmit.disabled = false;
      authSubmit.textContent = authMode === 'login' ? 'Войти в игру' : 'Создать аккаунт';
    }
  });

  // ===== Состояние игры =====
  const state = {
    coins: 0,
    totalCoinsEarned: 0,
    zombiesKilled: 0,
    totalClicks: 0,
    wave: 1,
    clickDamage: 1,
    autoDamage: 0,
    upgrades: {},
  };

  let gameRunning = false;
  let isGameOver = false;
  let rafId = null;
  let lastFrameTime = 0;

  // Система комбо: чем чаще кликаешь — тем выше множитель урона!
  let comboEnergy = 0; // 0..100
  let clickTimestamps = [];
  let autoShootTimer = 0;

  // ===== Балансные улучшения в Лавке Бабки =====
  const UPGRADE_DEFS = [
    {
      id: 'sharp_needles',
      icon: '🪡',
      title: 'Заточенные спицы',
      baseCost: 15,
      growth: 1.48,
      maxLevel: 50,
      describe: (lvl) =>
        `+2 к базовому урону каждого клика (сейчас базовый урон: ${1 + lvl * 2})`,
    },
    {
      id: 'auto_yarn',
      icon: '🧶',
      title: 'Клубок авто-стрельбы',
      baseCost: 40,
      growth: 1.55,
      maxLevel: 25,
      describe: (lvl) =>
        lvl === 0
          ? 'Бабка сама запускает спицы в ближайшего зомби каждую секунду'
          : `Авто-спицы: ${getAutoFireRate(lvl).toFixed(1)} выстр./сек по ${getAutoNeedleDamage(lvl)} урона`,
    },
    {
      id: 'hot_tea',
      icon: '☕',
      title: 'Горячий чай с малиной',
      baseCost: 55,
      growth: 1.65,
      maxLevel: 8,
      describe: (lvl) =>
        `Ярость растёт быстрее и держится дольше, макс. комбо: x${(4 + lvl * 0.5).toFixed(1)} → x${(4 + (lvl + 1) * 0.5).toFixed(1)}`,
    },
    {
      id: 'heavy_needles',
      icon: '🥿',
      title: 'Тяжёлые спицы',
      baseCost: 45,
      growth: 1.6,
      maxLevel: 10,
      describe: (lvl) =>
        `Отталкивает зомби сильнее при попадании (+${lvl * 4} → +${(lvl + 1) * 4} отброс)`,
    },
    {
      id: 'piggy_bank',
      icon: '🪙',
      title: 'Бабушкина копилка',
      baseCost: 65,
      growth: 1.65,
      maxLevel: 10,
      describe: (lvl) =>
        `+20% монет с каждого зомби (сейчас бонус: +${lvl * 20}%)`,
    },
    {
      id: 'warm_shawl',
      icon: '🧣',
      title: 'Тёплая шаль',
      baseCost: 35,
      growth: 1.52,
      maxLevel: 12,
      describe: (lvl) =>
        `+25 к макс. HP бабки и сразу лечит +35 HP (сейчас макс. HP: ${100 + lvl * 25})`,
    },
  ];

  function getUpgradeLevel(id) {
    return Math.max(0, Math.floor(Number((state.upgrades && state.upgrades[id]) || 0)));
  }

  function getUpgradeCost(def, lvl) {
    return Math.round(def.baseCost * Math.pow(def.growth, lvl));
  }

  function getHealJamCost() {
    return Math.round(20 + (state.wave - 1) * 5);
  }

  function getAutoFireRate(lvl = getUpgradeLevel('auto_yarn')) {
    if (lvl <= 0) return 0;
    return Math.min(7.5, 0.9 + (lvl - 1) * 0.42);
  }

  function getAutoNeedleDamage(lvl = getUpgradeLevel('auto_yarn')) {
    if (lvl <= 0) return 0;
    return Math.max(1, Math.round(lvl * 2 + state.clickDamage * 0.3));
  }

  function getCoinBonusMultiplier() {
    return 1 + getUpgradeLevel('piggy_bank') * 0.2;
  }

  function getKnockbackBonus() {
    return getUpgradeLevel('heavy_needles') * 4;
  }

  function applyUpgradeStats(healFromShawl = false) {
    state.clickDamage = 1 + getUpgradeLevel('sharp_needles') * 2;
    state.autoDamage = getAutoNeedleDamage();
    const newMaxHp = 100 + getUpgradeLevel('warm_shawl') * 25;
    granny.maxHp = newMaxHp;
    if (healFromShawl) {
      granny.hp = Math.min(granny.maxHp, granny.hp + 35);
    } else if (granny.hp > granny.maxHp) {
      granny.hp = granny.maxHp;
    }
  }

  function hasAffordableUpgrade() {
    for (const def of UPGRADE_DEFS) {
      const lvl = getUpgradeLevel(def.id);
      if (lvl < def.maxLevel && state.coins >= getUpgradeCost(def, lvl)) {
        return true;
      }
    }
    return false;
  }

  function buyUpgrade(id) {
    const def = UPGRADE_DEFS.find((u) => u.id === id);
    if (!def) return;
    const lvl = getUpgradeLevel(id);
    if (lvl >= def.maxLevel) return;

    const cost = getUpgradeCost(def, lvl);
    if (state.coins < cost) return;

    state.coins -= cost;
    if (!state.upgrades || typeof state.upgrades !== 'object') {
      state.upgrades = {};
    }
    state.upgrades[id] = lvl + 1;

    applyUpgradeStats(id === 'warm_shawl');
    sfxBuy();
    updateHUD();
    renderShop();
    markDirty(true);
  }

  function buyHealJam() {
    const cost = getHealJamCost();
    if (granny.hp >= granny.maxHp || state.coins < cost) return;
    state.coins -= cost;
    granny.hp = granny.maxHp;
    sfxBuy();
    floatingTexts.push({
      x: granny.x,
      y: granny.y - granny.height * 0.42,
      text: `ПОЛНОЕ HP! ❤️`,
      color: '#4ade80',
      size: 20,
      vy: -55,
      life: 1.0,
      maxLife: 1.0,
    });
    updateHUD();
    renderShop();
    markDirty(true);
  }

  function renderShop() {
    if (!shopItemsList) return;
    shopItemsList.innerHTML = '';

    // 1. Расходник: банка малинового варенья (лечение до 100% HP)
    const healCost = getHealJamCost();
    const isFullHp = granny.hp >= granny.maxHp;
    const healRow = document.createElement('div');
    healRow.className = 'shop-item consumable';
    healRow.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-head">
          <span class="shop-item-title">🍓 Малиновое варенье</span>
          <span class="shop-item-lvl">HP: ${Math.ceil(granny.hp)}/${granny.maxHp}</span>
        </div>
        <div class="shop-item-desc">Мгновенно восстанавливает здоровье бабки до 100%</div>
      </div>
    `;
    const healBtn = document.createElement('button');
    healBtn.type = 'button';
    healBtn.className = 'btn-buy';
    healBtn.textContent = isFullHp ? 'Полное HP' : `${healCost} 🪙`;
    healBtn.disabled = isFullHp || state.coins < healCost;
    healBtn.addEventListener('click', buyHealJam);
    healRow.appendChild(healBtn);
    shopItemsList.appendChild(healRow);

    // 2. Постоянные улучшения
    for (const def of UPGRADE_DEFS) {
      const lvl = getUpgradeLevel(def.id);
      const isMax = lvl >= def.maxLevel;
      const cost = getUpgradeCost(def, lvl);

      const row = document.createElement('div');
      row.className = 'shop-item';
      row.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-head">
            <span class="shop-item-title">${def.icon} ${def.title}</span>
            <span class="shop-item-lvl">Ур. ${lvl}/${def.maxLevel}</span>
          </div>
          <div class="shop-item-desc">${def.describe(lvl)}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-buy' + (isMax ? ' maxed' : '');
      if (isMax) {
        btn.textContent = 'МАКС.';
        btn.disabled = true;
      } else {
        btn.textContent = `${cost.toLocaleString('ru-RU')} 🪙`;
        btn.disabled = state.coins < cost;
        btn.addEventListener('click', () => buyUpgrade(def.id));
      }

      row.appendChild(btn);
      shopItemsList.appendChild(row);
    }
  }

  // Игровые сущности
  let zombies = [];
  let needles = [];
  let coins = [];
  let floatingTexts = [];
  let particles = [];
  let nextZombieId = 1;
  let screenDamageFlash = 0;

  // Бабка (слева) с HP и анимацией злой атаки
  const granny = {
    x: 130,
    y: 270,
    width: 170,
    height: 225,
    hp: 100,
    maxHp: 100,
    recoil: 0,
    shootFlash: 0,
    hitFlash: 0,
    hurtShake: 0,
    attackTimer: 0,       // > 0 значит бабка сейчас злится и атакует
    attackFrameIdx: 0,    // текущий кадр анимации атаки
    attackFrameTimer: 0,
    attackTilt: 0,        // небольшой наклон кресла-качалки при броске
  };

  // Размеры холста (в CSS-пикселях) и геометрия дачной дорожки
  let viewW = 900;
  let viewH = 520;
  let bgRect = { x: 0, y: 0, w: 900, h: 520 };
  let pathBounds = { topY: 320, bottomY: 465 };

  function computeDachaLayout() {
    const bgImg = window.SPRITES.background;
    const imgW = bgImg && bgImg.naturalWidth ? bgImg.naturalWidth : 1344;
    const imgH = bgImg && bgImg.naturalHeight ? bgImg.naturalHeight : 756;

    // Cover-масштабирование с привязкой к нижней дорожке и крыльцу слева
    const scale = Math.max(viewW / imgW, viewH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const drawX = (viewW - drawW) * 0.22; // сохраняем крыльцо дома слева
    const drawY = viewH - drawH;          // привязываем к низу, чтобы дорожка всегда была в кадре

    bgRect = { x: drawX, y: drawY, w: drawW, h: drawH };

    // На иллюстрации кирпично-земляная дорожка занимает примерно 65%..90% высоты
    const topY = Math.max(viewH * 0.52, drawY + drawH * 0.66);
    const bottomY = Math.min(viewH - 22, drawY + drawH * 0.90);
    pathBounds = {
      topY,
      bottomY: Math.max(topY + 40, bottomY),
    };
  }

  function resizeCanvas() {
    const wrap = canvas.parentElement;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    viewW = Math.max(320, rect.width);
    viewH = Math.max(260, rect.height);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    computeDachaLayout();

    // Пропорциональный масштаб персонажей относительно дома и дорожки на фоне!
    const idealGrannyH = Math.min(viewH * 0.58, Math.max(155, bgRect.h * 0.37));
    granny.height = Math.round(idealGrannyH);
    granny.width = Math.round(granny.height * 0.72);

    // Ставим бабку у крыльца во дворе (чуть правее лавки и тазика, на краю кирпичной площадки)
    granny.x = Math.max(
      granny.width * 0.52,
      Math.min(viewW * 0.24, bgRect.x + bgRect.w * 0.235)
    );

    const grannyFeetY = pathBounds.topY + (pathBounds.bottomY - pathBounds.topY) * 0.62;
    granny.y = grannyFeetY - granny.height * 0.45;

    // Обновляем масштаб и позицию уже идущих зомби, чтобы пропорции совпадали с бабкой и калиткой
    for (const z of zombies) {
      const baseZombieH = Math.round(granny.height * 0.90);
      const depthRatio = Math.max(
        0,
        Math.min(1, ((z.y + (z.height || baseZombieH) * 0.44) - pathBounds.topY) / Math.max(1, pathBounds.bottomY - pathBounds.topY))
      );
      const persp = 0.86 + depthRatio * 0.18;
      z.height = Math.round(baseZombieH * persp);
      z.width = Math.round(z.height * 0.65);
      z.size = z.width;

      const minCenterY = pathBounds.topY + 12 - z.height * 0.44;
      const maxCenterY = pathBounds.bottomY - 6 - z.height * 0.44;
      z.y = Math.max(minCenterY, Math.min(maxCenterY, z.y));
    }
  }

  window.addEventListener('resize', resizeCanvas);

  // ===== Автосохранение в MongoDB =====
  let isDirty = false;
  let saveTimeout = null;
  let isSaving = false;

  function setSaveStatus(text, cls = '') {
    saveStatus.textContent = text;
    saveStatus.className = 'save-status' + (cls ? ` ${cls}` : '');
  }

  function markDirty(immediate = false) {
    isDirty = true;
    if (immediate) {
      if (saveTimeout) {
        clearTimeout(saveTimeout);
        saveTimeout = null;
      }
      flushSave();
      return;
    }

    if (!saveTimeout) {
      saveTimeout = setTimeout(() => {
        saveTimeout = null;
        flushSave();
      }, 1500);
    }
  }

  async function flushSave(keepalive = false) {
    if (!currentUser || !isDirty) return;
    if (keepalive) {
      isDirty = false;
      window.GameAPI.saveProgress(state, true);
      return;
    }
    if (isSaving) return;

    isSaving = true;
    isDirty = false;
    setSaveStatus('Сохранение...', 'saving');
    try {
      await window.GameAPI.saveProgress(state, false);
      setSaveStatus('Сохранено ✓');
    } catch {
      isDirty = true;
      setSaveStatus('Ошибка сохранения', 'error');
    } finally {
      isSaving = false;
    }
  }

  window.addEventListener('beforeunload', () => {
    flushSave(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushSave(true);
    }
  });

  setInterval(() => {
    if (gameRunning && isDirty) {
      flushSave(false);
    }
  }, 10000);

  // ===== Расчёт комбо и урона =====
  function getComboMultiplier() {
    const maxBonus = 3 + getUpgradeLevel('hot_tea') * 0.5;
    return 1 + (comboEnergy / 100) * maxBonus;
  }

  function getCurrentClickDamage() {
    return Math.max(1, Math.round(state.clickDamage * getComboMultiplier()));
  }

  function updateHUD() {
    if (hudHp) {
      hudHp.textContent = `${Math.max(0, Math.ceil(granny.hp))} / ${granny.maxHp}`;
    }
    if (statHpBox) {
      statHpBox.classList.toggle('low-hp', granny.hp <= granny.maxHp * 0.3);
    }

    hudCoins.textContent = state.coins.toLocaleString('ru-RU');
    hudWave.textContent = String(state.wave);
    hudKills.textContent = state.zombiesKilled.toLocaleString('ru-RU');
    hudDamage.textContent = String(getCurrentClickDamage());

    const mult = getComboMultiplier();
    comboLabel.textContent = `Ярость вязания: x${mult.toFixed(1)}`;
    comboFill.style.width = `${Math.min(100, Math.round(comboEnergy))}%`;

    if (shopBadge) {
      shopBadge.classList.toggle('hidden', !hasAffordableUpgrade());
    }

    if (!shopModal.classList.contains('hidden')) {
      shopCoins.textContent = `${state.coins.toLocaleString('ru-RU')} 🪙`;
      shopClickDmg.textContent = String(state.clickDamage);
      if (shopAutoDps) {
        const rate = getAutoFireRate();
        shopAutoDps.textContent = rate > 0 ? `${rate.toFixed(1)}/с (${state.autoDamage})` : '0';
      }
      shopClicks.textContent = `${state.totalClicks.toLocaleString('ru-RU')} / ${state.totalCoinsEarned.toLocaleString('ru-RU')} 🪙`;
    }
  }

  // ===== Проигрыш: Зомби съел твоих котов =====
  function triggerGameOver() {
    if (isGameOver) return;
    isGameOver = true;
    granny.hp = 0;
    updateHUD();
    sfxGameOver();
    flushSave(false);

    goWave.textContent = String(state.wave);
    goCoins.textContent = `${state.coins.toLocaleString('ru-RU')} 🪙`;
    goKills.textContent = state.zombiesKilled.toLocaleString('ru-RU');
    gameoverModal.classList.remove('hidden');
  }

  function restartAfterGameOver() {
    isGameOver = false;
    granny.hp = granny.maxHp;
    granny.hitFlash = 0;
    granny.hurtShake = 0;
    granny.attackTimer = 0;
    screenDamageFlash = 0;
    comboEnergy = 0;

    zombies = [];
    needles = [];
    particles = [];
    floatingTexts = [];

    gameoverModal.classList.add('hidden');
    ensureZombies();
    updateHUD();
  }

  if (btnRestart) {
    btnRestart.addEventListener('click', restartAfterGameOver);
  }

  // ===== Нанесение урона бабке от зомби =====
  function damageGranny(amount, attackerZombie) {
    if (isGameOver) return;

    granny.hp = Math.max(0, granny.hp - amount);
    granny.hitFlash = 0.22;
    granny.hurtShake = 11;
    screenDamageFlash = 0.35;

    floatingTexts.push({
      x: granny.x + (Math.random() - 0.5) * 30,
      y: granny.y - granny.height * 0.45,
      text: `-${amount} ❤️`,
      color: '#f87171',
      size: 20,
      vy: -65,
      life: 0.85,
      maxLife: 0.85,
    });

    // Красные искры удара
    const impactX = granny.x + granny.width * 0.25;
    const impactY = attackerZombie ? (granny.y + attackerZombie.y) * 0.5 : granny.y;
    for (let i = 0; i < 7; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 140;
      particles.push({
        x: impactX,
        y: impactY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 4 + Math.random() * 4,
        color: '#ef4444',
        life: 0.38,
        maxLife: 0.38,
      });
    }

    sfxGrannyHurt();
    updateHUD();

    if (granny.hp <= 0) {
      triggerGameOver();
    }
  }

  // ===== Спавн зомби (3 уникальных типа со спрайтами) =====
  const ZOMBIE_TYPES = [
    {
      type: 'doctor',
      name: 'Врач',
      hpMult: 1.0,
      speedMult: 1.0,
      rewardMult: 1.0,
      dmgMult: 1.0,
      weight: 40,
      badgeColor: '#6ee7b7',
    },
    {
      type: 'controller',
      name: 'Контролёр',
      hpMult: 0.85,
      speedMult: 1.32,
      rewardMult: 1.2,
      dmgMult: 1.0,
      weight: 35,
      badgeColor: '#93c5fd',
    },
    {
      type: 'scammer',
      name: 'Мошенник',
      hpMult: 1.35,
      speedMult: 0.84,
      rewardMult: 2.0,
      dmgMult: 1.15,
      weight: 25,
      badgeColor: '#fcd34d',
    },
  ];

  function pickZombieType() {
    const total = ZOMBIE_TYPES.reduce((s, t) => s + t.weight, 0);
    let r = Math.random() * total;
    for (const zt of ZOMBIE_TYPES) {
      r -= zt.weight;
      if (r <= 0) return zt;
    }
    return ZOMBIE_TYPES[0];
  }

  function getMaxZombiesOnScreen() {
    if (state.wave >= 6) return 4;
    if (state.wave >= 3) return 3;
    return 2;
  }

  function calcZombieMaxHp() {
    return Math.round(8 + (state.wave - 1) * 6 + Math.pow(state.wave - 1, 1.35) * 2);
  }

  function calcZombieCoinReward() {
    return Math.max(2, Math.round(2 + state.wave * 1.4));
  }

  function calcZombieAttackDamage() {
    return Math.round(7 + (state.wave - 1) * 1.5);
  }

  function spawnZombie(extraOffset = 0) {
    const zt = pickZombieType();

    // Зомби идут строго ногами по кирпично-земляной дачной дорожке!
    const minFeetY = pathBounds.topY + 12;
    const maxFeetY = Math.max(minFeetY + 14, pathBounds.bottomY - 6);
    let bestFeetY = minFeetY + Math.random() * (maxFeetY - minFeetY);
    for (let tries = 0; tries < 6; tries++) {
      const candidateFeetY = minFeetY + Math.random() * (maxFeetY - minFeetY);
      const overlaps = zombies.some(
        (z) => Math.abs((z.y + (z.height || z.size) * 0.44) - candidateFeetY) < 34
      );
      if (!overlaps) {
        bestFeetY = candidateFeetY;
        break;
      }
    }

    // Рост взрослого стоящего зомби пропорционален бабке в кресле + лёгкая перспектива по глубине дорожки
    const depthRatio = Math.max(
      0,
      Math.min(1, (bestFeetY - pathBounds.topY) / Math.max(1, pathBounds.bottomY - pathBounds.topY))
    );
    const persp = 0.86 + depthRatio * 0.18;
    const height = Math.round(granny.height * 0.90 * persp);
    const width = Math.round(height * 0.65);
    const bestY = bestFeetY - height * 0.44;

    const maxHp = Math.max(4, Math.round(calcZombieMaxHp() * zt.hpMult));
    const baseSpeed = 42 + Math.min(34, (state.wave - 1) * 3.2) + Math.random() * 14;

    zombies.push({
      id: nextZombieId++,
      type: zt.type,
      name: zt.name,
      badgeColor: zt.badgeColor,
      x: viewW + width + extraOffset + Math.random() * 90,
      y: bestY,
      width,
      height,
      size: width, // совместимость хитбокса
      hp: maxHp,
      maxHp,
      reward: Math.max(2, Math.round(calcZombieCoinReward() * zt.rewardMult)),
      damage: Math.max(4, Math.round(calcZombieAttackDamage() * zt.dmgMult)),
      speed: baseSpeed * zt.speedMult,
      attackCooldown: 0.45,
      lunge: 0,
      isAttacking: false,
      hitFlash: 0,
      shake: 0,
      bobOffset: Math.random() * Math.PI * 2,
    });
  }

  function ensureZombies() {
    const needed = getMaxZombiesOnScreen();
    let offset = 0;
    while (zombies.length < needed) {
      spawnZombie(offset);
      offset += 110;
    }
  }

  // ===== Стрельба спицами и злая анимация бабки =====
  function findTargetZombie(clickX, clickY) {
    if (zombies.length === 0) return null;

    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      const halfW = (z.width || z.size) / 2 + 14;
      const halfH = (z.height || z.size) / 2 + 10;
      if (
        clickX >= z.x - halfW &&
        clickX <= z.x + halfW &&
        clickY >= z.y - halfH &&
        clickY <= z.y + halfH
      ) {
        return z;
      }
    }

    // Иначе целимся в самого близкого к бабке (самого опасного!) зомби
    let closest = zombies[0];
    for (const z of zombies) {
      if (z.x < closest.x) closest = z;
    }
    return closest;
  }

  function shootNeedle(clickX, clickY) {
    if (!gameRunning || isGameOver) return;

    // Сбор монет при клике
    let collectedAny = false;
    for (const c of coins) {
      if (!c.magnet && Math.hypot(c.x - clickX, c.y - clickY) < 38) {
        c.magnet = true;
        collectedAny = true;
      }
    }
    if (collectedAny) sfxCoin();

    const now = performance.now();
    clickTimestamps.push(now);
    clickTimestamps = clickTimestamps.filter((t) => now - t <= 2000);

    const teaLvl = getUpgradeLevel('hot_tea');
    const comboGain = 11 * (1 + teaLvl * 0.16);
    comboEnergy = Math.min(100, comboEnergy + comboGain);
    state.totalClicks += 1;

    // Запускаем злую анимацию атаки бабки на каждый клик!
    granny.attackTimer = 0.42;
    granny.attackFrameTimer = 0;
    const attackFramesCount = Math.max(1, window.SPRITES.grannyAttackFrames.length);
    // Переключаем позу злой атаки на каждом клике, чтобы она живо злилась и метала спицы
    granny.attackFrameIdx = (granny.attackFrameIdx + 1) % attackFramesCount;
    granny.recoil = 8;
    granny.attackTilt = 0.06;
    granny.shootFlash = 0.09;

    // Иногда кричит голосом из видео ("Получи!" / "На тебе ещё!")
    if (state.totalClicks === 1 || comboEnergy >= 45) {
      maybePlayGrannyVoice(state.totalClicks === 1);
    }

    const target = findTargetZombie(clickX, clickY);
    if (!target) {
      ensureZombies();
      return;
    }

    const damage = getCurrentClickDamage();
    // Спица вылетает из рук бабки справа
    const startX = granny.x + granny.width * 0.28;
    const startY = granny.y - granny.height * 0.08 + (Math.random() - 0.5) * 14;

    const dx = target.x - startX;
    const dy = target.y - startY;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = 1100;

    const tipColors = ['#ef4444', '#f59e0b', '#3b82f6', '#ec4899', '#10b981'];
    const tipColor = tipColors[state.totalClicks % tipColors.length];

    needles.push({
      x: startX,
      y: startY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      angle: Math.atan2(dy, dx),
      targetId: target.id,
      damage,
      tipColor,
      crit: getComboMultiplier() >= 2.2,
    });

    sfxShoot();
    updateHUD();
    markDirty(false);
  }

  function fireAutoNeedle() {
    if (zombies.length === 0) return;
    // Целимся в самого опасного (ближнего) зомби
    let closest = zombies[0];
    for (const z of zombies) {
      if (z.x < closest.x) closest = z;
    }

    const startX = granny.x + granny.width * 0.28;
    const startY = granny.y - granny.height * 0.08 + (Math.random() - 0.5) * 10;
    const dx = closest.x - startX;
    const dy = closest.y - startY;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = 1040;

    needles.push({
      x: startX,
      y: startY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      angle: Math.atan2(dy, dx),
      targetId: closest.id,
      damage: getAutoNeedleDamage(),
      tipColor: '#facc15',
      crit: false,
      isAuto: true,
    });

    if (granny.attackTimer <= 0.05) {
      granny.attackTimer = 0.22;
      const cnt = Math.max(1, window.SPRITES.grannyAttackFrames.length);
      granny.attackFrameIdx = (granny.attackFrameIdx + 1) % cnt;
    }
    granny.recoil = Math.max(granny.recoil, 4);
    granny.shootFlash = Math.max(granny.shootFlash, 0.05);
  }

  // ===== Попадание по зомби и выпадение монет =====
  function damageZombie(zombie, damage, isCrit, isAuto = false) {
    zombie.hp -= damage;
    zombie.hitFlash = 0.14;
    zombie.shake = isAuto ? 4 : 7;

    // Отбрасывание зомби назад при попадании спицы (усиливается улучшением «Тяжёлые спицы»!)
    const baseKb = isAuto ? 4 : isCrit ? 15 : 8;
    const knockback = baseKb + getKnockbackBonus() * (isAuto ? 0.5 : 1);
    zombie.x = Math.min(viewW - zombie.size * 0.4, zombie.x + knockback);

    floatingTexts.push({
      x: zombie.x + (Math.random() - 0.5) * 28,
      y: zombie.y - zombie.size / 2 - 8,
      text: isCrit ? `-${damage}!` : `-${damage}`,
      color: isCrit ? '#fbbf24' : '#ffffff',
      size: isCrit ? 22 : 17,
      vy: -75,
      life: 0.75,
      maxLife: 0.75,
    });

    for (let i = 0; i < 5; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 140;
      particles.push({
        x: zombie.x - zombie.size * 0.25,
        y: zombie.y + (Math.random() - 0.5) * 24,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 3,
        color: isCrit ? '#fbbf24' : '#e2e8f0',
        life: 0.35,
        maxLife: 0.35,
      });
    }

    if (zombie.hp <= 0) {
      killZombie(zombie);
    } else {
      sfxHit();
    }
  }

  function killZombie(zombie) {
    const idx = zombies.indexOf(zombie);
    if (idx !== -1) zombies.splice(idx, 1);

    state.zombiesKilled += 1;
    const newWave = Math.floor(state.zombiesKilled / 5) + 1;
    if (newWave > state.wave) {
      state.wave = newWave;
      // Небольшое восстановление HP бабки за новую волну
      granny.hp = Math.min(granny.maxHp, granny.hp + 15);
      floatingTexts.push({
        x: viewW / 2,
        y: viewH * 0.28,
        text: `ВОЛНА ${state.wave}! (+15 ❤️)`,
        color: '#60a5fa',
        size: 26,
        vy: -35,
        life: 1.4,
        maxLife: 1.4,
      });
    }

    // Зелёные брызги / искры при победе над зомби
    const deathColors =
      zombie.type === 'scammer'
        ? ['#fbbf24', '#4ade80', '#3f6212']
        : ['#84cc16', '#4d7c0f', '#a3e635'];
    for (let i = 0; i < 14; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 210;
      particles.push({
        x: zombie.x,
        y: zombie.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 5 + Math.random() * 7,
        color: deathColors[i % deathColors.length],
        life: 0.55,
        maxLife: 0.55,
      });
    }

    const totalReward = Math.max(2, Math.round(zombie.reward * getCoinBonusMultiplier()));
    const coinCount = Math.min(5, Math.max(2, Math.ceil(totalReward / 2)));
    const basePerCoin = Math.floor(totalReward / coinCount);
    let remainder = totalReward - basePerCoin * coinCount;

    for (let i = 0; i < coinCount; i++) {
      const value = basePerCoin + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder--;

      coins.push({
        x: zombie.x + (Math.random() - 0.5) * 24,
        y: zombie.y,
        vx: (Math.random() - 0.5) * 180,
        vy: -170 - Math.random() * 120,
        groundY: zombie.y + (zombie.height || zombie.size) * 0.42 + (Math.random() - 0.5) * 16,
        value,
        age: 0,
        magnet: false,
        radius: 13,
      });
    }

    sfxZombieDie();
    ensureZombies();
    updateHUD();
    markDirty(true);
  }

  function collectCoin(coin) {
    state.coins += coin.value;
    state.totalCoinsEarned += coin.value;

    floatingTexts.push({
      x: coin.x,
      y: coin.y - 10,
      text: `+${coin.value} 🪙`,
      color: '#fde047',
      size: 16,
      vy: -55,
      life: 0.8,
      maxLife: 0.8,
    });

    sfxCoin();
    updateHUD();
    markDirty(false);
  }

  // ===== Игровой цикл (Update & Render) =====
  function update(dt) {
    if (isGameOver || !shopModal.classList.contains('hidden')) return;

    if (comboEnergy > 0) {
      const teaLvl = getUpgradeLevel('hot_tea');
      const decayMult = Math.max(0.42, 1 - teaLvl * 0.08);
      const decayRate = (24 + comboEnergy * 0.22) * decayMult;
      comboEnergy = Math.max(0, comboEnergy - decayRate * dt);
      updateHUD();
    }

    // Авто-стрельба спицами (улучшение «Клубок авто-стрельбы»)
    const autoRate = getAutoFireRate();
    if (autoRate > 0 && zombies.length > 0) {
      autoShootTimer += dt;
      const interval = 1 / autoRate;
      if (autoShootTimer >= interval) {
        autoShootTimer -= interval;
        fireAutoNeedle();
      }
    }

    // Таймеры анимации бабки
    if (granny.recoil > 0) granny.recoil = Math.max(0, granny.recoil - 65 * dt);
    if (granny.shootFlash > 0) granny.shootFlash = Math.max(0, granny.shootFlash - dt);
    if (granny.hitFlash > 0) granny.hitFlash = Math.max(0, granny.hitFlash - dt);
    if (granny.hurtShake > 0) granny.hurtShake = Math.max(0, granny.hurtShake - 55 * dt);
    if (granny.attackTilt > 0) granny.attackTilt = Math.max(0, granny.attackTilt - 0.35 * dt);
    if (screenDamageFlash > 0) screenDamageFlash = Math.max(0, screenDamageFlash - dt * 1.4);

    if (granny.attackTimer > 0) {
      granny.attackTimer = Math.max(0, granny.attackTimer - dt);
      granny.attackFrameTimer += dt;
      if (granny.attackFrameTimer >= 0.095) {
        granny.attackFrameTimer = 0;
        const cnt = Math.max(1, window.SPRITES.grannyAttackFrames.length);
        granny.attackFrameIdx = (granny.attackFrameIdx + 1) % cnt;
      }
    }

    // Движение зомби прямо к бабке и атака вплотную!
    const grannyEdgeX = granny.x + granny.width * 0.36;
    for (const z of zombies) {
      const stopX = grannyEdgeX + z.size * 0.52;

      if (z.x > stopX) {
        z.isAttacking = false;
        z.x = Math.max(stopX, z.x - z.speed * dt);
        // Когда подходят к двору бабки — плавно сворачивают к её крыльцу, не сходя с дорожки
        if (z.x < grannyEdgeX + 170) {
          const targetCenterY = (granny.y + granny.height * 0.44) - (z.height || z.size) * 0.44;
          const dy = targetCenterY - z.y;
          z.y += Math.sign(dy) * Math.min(Math.abs(dy), 26 * dt);
        }
      } else {
        // Зомби подошёл слишком близко — начинает бить бабку!
        z.isAttacking = true;
        z.attackCooldown -= dt;
        if (z.attackCooldown <= 0) {
          z.attackCooldown = 1.05;
          z.lunge = 18;
          damageGranny(z.damage, z);
          if (isGameOver) return;
        }
      }

      if (z.lunge > 0) z.lunge = Math.max(0, z.lunge - 90 * dt);
      if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
      if (z.shake > 0) z.shake = Math.max(0, z.shake - 45 * dt);
      z.bobOffset += dt * (z.isAttacking ? 7.5 : 4.2);
    }

    // Полёт спиц
    for (let i = needles.length - 1; i >= 0; i--) {
      const n = needles[i];
      n.x += n.vx * dt;
      n.y += n.vy * dt;

      let hit = null;
      for (const z of zombies) {
        const halfW = (z.width || z.size) / 2 + 6;
        const halfH = (z.height || z.size) / 2 + 6;
        if (
          n.x >= z.x - halfW &&
          n.x <= z.x + halfW &&
          n.y >= z.y - halfH &&
          n.y <= z.y + halfH
        ) {
          hit = z;
          break;
        }
      }

      if (hit) {
        needles.splice(i, 1);
        damageZombie(hit, n.damage, n.crit, !!n.isAuto);
        continue;
      }

      if (n.x > viewW + 80 || n.x < -80 || n.y > viewH + 80 || n.y < -80) {
        needles.splice(i, 1);
      }
    }

    // Физика монет + автосбор
    const collectTargetX = viewW * 0.35;
    const collectTargetY = 12;

    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      c.age += dt;

      if (!c.magnet && c.age >= 1.05) {
        c.magnet = true;
      }

      if (c.magnet) {
        const dx = collectTargetX - c.x;
        const dy = collectTargetY - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 28) {
          coins.splice(i, 1);
          collectCoin(c);
          continue;
        }
        const pullSpeed = 720;
        c.x += (dx / dist) * pullSpeed * dt;
        c.y += (dy / dist) * pullSpeed * dt;
      } else {
        c.vy += 650 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vx *= 0.96;

        if (c.y >= c.groundY) {
          c.y = c.groundY;
          if (Math.abs(c.vy) > 45) {
            c.vy = -c.vy * 0.42;
          } else {
            c.vy = 0;
          }
        }
      }
    }

    // Частицы
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += 380 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Всплывающий текст
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        floatingTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
    }
  }

  function drawBackground() {
    if (window.SPRITES.background) {
      computeDachaLayout();
      ctx.drawImage(
        window.SPRITES.background,
        bgRect.x,
        bgRect.y,
        bgRect.w,
        bgRect.h
      );

      // Мягкая красная подсветка у двора бабки, только когда зомби уже вплотную атакует
      if (zombies.some((z) => z.isAttacking)) {
        const dangerX = granny.x + granny.width * 0.42;
        ctx.save();
        const warnGrad = ctx.createLinearGradient(dangerX - 30, 0, dangerX + 35, 0);
        warnGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
        warnGrad.addColorStop(0.5, 'rgba(239, 68, 68, 0.22)');
        warnGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = warnGrad;
        ctx.fillRect(dangerX - 30, pathBounds.topY - 20, 65, pathBounds.bottomY - pathBounds.topY + 30);
        ctx.restore();
      }
      return;
    }

    // Фоллбэк, пока загружается фон дачи
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, '#c8a97e');
    grad.addColorStop(0.55, '#6b8c4e');
    grad.addColorStop(1, '#8c6239');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  function getActiveGrannySprite() {
    if (granny.attackTimer > 0) {
      const frames = window.SPRITES.grannyAttackFrames.filter(Boolean);
      if (frames.length > 0) {
        return frames[granny.attackFrameIdx % frames.length];
      }
    }
    return window.SPRITES.granny;
  }

  function drawGranny() {
    const hurtShakeX = granny.hurtShake > 0 ? (Math.random() - 0.5) * granny.hurtShake : 0;
    const gx = granny.x - granny.recoil + hurtShakeX;
    const gy = granny.y;
    const w = granny.width;
    const h = granny.height;

    // Тень под креслом бабки
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(gx, gy + h * 0.46, w * 0.45, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Красная аура при получении урона или яростная аура при комбо
    if (granny.hitFlash > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.beginPath();
      ctx.arc(gx, gy, w * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (granny.attackTimer > 0 && comboEnergy > 35) {
      ctx.save();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.beginPath();
      ctx.arc(gx, gy - 10, w * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const sprite = getActiveGrannySprite();

    ctx.save();
    ctx.translate(gx, gy);
    if (granny.attackTilt > 0) {
      ctx.rotate(-granny.attackTilt);
    }

    if (sprite) {
      // Сохраняем пропорции картинки бабки
      const aspect = sprite.naturalWidth / Math.max(1, sprite.naturalHeight);
      const drawH = h;
      const drawW = drawH * aspect;

      if (granny.hitFlash > 0) {
        ctx.filter = 'brightness(1.25) sepia(0.45) hue-rotate(-35deg) saturate(2.2)';
      }
      ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.filter = 'none';
    } else {
      // Фоллбэк, пока спрайт грузится
      ctx.fillStyle = '#7c3aed';
      ctx.strokeStyle = '#ddd6fe';
      ctx.lineWidth = 3;
      roundRect(ctx, -w / 2, -h / 2, w, h, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 16px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('БАБКА', 0, 0);
    }
    ctx.restore();

    // Вспышка при запуске спицы
    if (granny.shootFlash > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
      ctx.beginPath();
      ctx.arc(gx + w * 0.28, gy - h * 0.08, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Полоска HP прямо над бабкой
    const barW = Math.max(96, w * 0.68);
    const barH = 11;
    const barX = gx - barW / 2;
    const barY = gy - h * 0.52 - 14;
    const hpRatio = Math.max(0, granny.hp / granny.maxHp);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    roundRect(ctx, barX, barY, barW, barH, 5);
    ctx.fill();

    ctx.fillStyle = hpRatio > 0.5 ? '#22c55e' : hpRatio > 0.25 ? '#f59e0b' : '#ef4444';
    if (hpRatio > 0) {
      roundRect(ctx, barX + 1.5, barY + 1.5, (barW - 3) * hpRatio, barH - 3, 4);
      ctx.fill();
    }

    ctx.font = '800 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
    const hpText = `❤️ ${Math.max(0, Math.ceil(granny.hp))} / ${granny.maxHp}`;
    ctx.strokeText(hpText, gx, barY - 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(hpText, gx, barY - 4);
  }

  function drawZombies() {
    // Сортируем по Y, чтобы нижние зомби красиво перекрывали верхних
    const sorted = [...zombies].sort((a, b) => a.y - b.y);

    for (const z of sorted) {
      const shakeX = z.shake > 0 ? (Math.random() - 0.5) * z.shake : 0;
      const bobY = Math.abs(Math.sin(z.bobOffset)) * -6;
      const walkTilt = Math.sin(z.bobOffset) * 0.045;
      const attackTilt = z.lunge > 0 ? -0.14 : 0;
      const hitTilt = z.hitFlash > 0 ? 0.1 : 0;

      // Выпад влево в сторону бабки во время удара!
      const zx = z.x + shakeX - z.lunge;
      const zy = z.y + bobY;
      const zh = z.height || z.size;
      const zw = z.width || z.size;

      // Тень под ногами зомби
      ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
      ctx.beginPath();
      ctx.ellipse(zx, z.y + zh * 0.46, zw * 0.42, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      const sprite = window.SPRITES.zombies && window.SPRITES.zombies[z.type];

      ctx.save();
      ctx.translate(zx, zy);
      ctx.rotate(walkTilt + attackTilt + hitTilt);

      if (sprite) {
        const aspect = sprite.naturalWidth / Math.max(1, sprite.naturalHeight);
        const drawH = zh;
        const drawW = drawH * aspect;

        if (z.hitFlash > 0) {
          ctx.filter = 'brightness(1.35) sepia(0.4) hue-rotate(-35deg) saturate(2.1)';
        }
        ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.filter = 'none';
      } else {
        ctx.fillStyle = z.hitFlash > 0 ? '#3f1515' : '#08080a';
        ctx.strokeStyle = z.isAttacking ? '#f87171' : 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 2;
        ctx.fillRect(-zw / 2, -zh / 2, zw, zh);
        ctx.strokeRect(-zw / 2, -zh / 2, zw, zh);
      }
      ctx.restore();

      // Полоска HP и подпись типа над зомби
      const barW = Math.max(76, zw * 0.85);
      const barH = 9;
      const barX = zx - barW / 2;
      const barY = zy - zh / 2 - 14;
      const hpRatio = Math.max(0, z.hp / z.maxHp);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
      roundRect(ctx, barX, barY, barW, barH, 4);
      ctx.fill();

      ctx.fillStyle = hpRatio > 0.45 ? '#22c55e' : hpRatio > 0.2 ? '#f59e0b' : '#ef4444';
      if (hpRatio > 0) {
        roundRect(ctx, barX + 1, barY + 1, (barW - 2) * hpRatio, barH - 2, 3);
        ctx.fill();
      }

      ctx.font = '800 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.82)';
      const label = z.type === 'scammer' ? `${z.name} (x2🪙)` : z.name;
      const fullLabel = `${label} • ${Math.max(0, Math.ceil(z.hp))}/${z.maxHp}`;
      ctx.strokeText(fullLabel, zx, barY - 4);
      ctx.fillStyle = z.badgeColor || '#ffffff';
      ctx.fillText(fullLabel, zx, barY - 4);
    }
  }

  function drawNeedles() {
    for (const n of needles) {
      ctx.save();
      ctx.translate(n.x, n.y);
      ctx.rotate(n.angle);

      if (window.SPRITES.needle) {
        ctx.drawImage(window.SPRITES.needle, -20, -6, 40, 12);
      } else {
        ctx.strokeStyle = n.crit ? '#fde047' : '#e2e8f0';
        ctx.lineWidth = n.crit ? 3.5 : 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(14, -3.5);
        ctx.lineTo(14, 3.5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = n.tipColor;
        ctx.beginPath();
        ctx.arc(-22, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawCoins() {
    for (const c of coins) {
      if (window.SPRITES.coin) {
        ctx.drawImage(window.SPRITES.coin, c.x - 14, c.y - 14, 28, 28);
        continue;
      }

      ctx.save();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius - 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#92400e';
      ctx.font = '800 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', c.x, c.y + 0.5);
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }
  }

  function drawFloatingTexts() {
    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `800 ${ft.size}px "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawDamageVignette() {
    if (screenDamageFlash <= 0) return;
    ctx.save();
    const grad = ctx.createRadialGradient(
      viewW / 2, viewH / 2, viewW * 0.25,
      viewW / 2, viewH / 2, viewW * 0.72
    );
    grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
    grad.addColorStop(1, `rgba(239, 68, 68, ${Math.min(0.42, screenDamageFlash)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

  function roundRect(context, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + w, y, x + w, y + h, radius);
    context.arcTo(x + w, y + h, x, y + h, radius);
    context.arcTo(x, y + h, x, y, radius);
    context.arcTo(x, y, x + w, y, radius);
    context.closePath();
  }

  function render() {
    drawBackground();
    drawGranny();
    drawZombies();
    drawCoins();
    drawNeedles();
    drawParticles();
    drawFloatingTexts();
    drawDamageVignette();
  }

  function loop(timestamp) {
    if (!gameRunning) return;
    const dt = Math.min(0.05, (timestamp - lastFrameTime) / 1000 || 0.016);
    lastFrameTime = timestamp;

    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  // ===== Обработка кликов / касаний по арене =====
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    shootNeedle(x, y);
  });

  // ===== Кнопки HUD =====
  btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btnSound.textContent = soundEnabled ? '🔊' : '🔇';
  });

  function openShop() {
    shopModal.classList.remove('hidden');
    updateHUD();
    renderShop();
  }

  function closeShop() {
    shopModal.classList.add('hidden');
  }

  btnShop.addEventListener('click', openShop);
  btnCloseShop.addEventListener('click', closeShop);
  shopBackdrop.addEventListener('click', closeShop);

  btnLogout.addEventListener('click', async () => {
    await flushSave(false);
    gameRunning = false;
    isGameOver = false;
    if (rafId) cancelAnimationFrame(rafId);
    window.GameAPI.logout();
    currentUser = null;
    zombies = [];
    needles = [];
    coins = [];
    floatingTexts = [];
    particles = [];
    comboEnergy = 0;

    gameoverModal.classList.add('hidden');
    gameScreen.classList.add('hidden');
    authScreen.classList.remove('hidden');
    authPassword.value = '';
    showAuthError('');
  });

  // ===== Запуск игры после входа =====
  function enterGame(user) {
    currentUser = user;
    const p = user.progress || {};
    state.coins = Number(p.coins) || 0;
    state.totalCoinsEarned = Number(p.totalCoinsEarned) || 0;
    state.zombiesKilled = Number(p.zombiesKilled) || 0;
    state.totalClicks = Number(p.totalClicks) || 0;
    state.wave = Math.max(1, Number(p.wave) || 1);
    state.clickDamage = Math.max(1, Number(p.clickDamage) || 1);
    state.autoDamage = Number(p.autoDamage) || 0;
    state.upgrades = p.upgrades && typeof p.upgrades === 'object' ? { ...p.upgrades } : {};

    applyUpgradeStats(false);
    granny.hp = granny.maxHp;
    autoShootTimer = 0;
    granny.hitFlash = 0;
    granny.hurtShake = 0;
    granny.attackTimer = 0;
    isGameOver = false;
    screenDamageFlash = 0;

    hudUsername.textContent = user.username;
    setSaveStatus('Сохранено ✓');

    gameoverModal.classList.add('hidden');
    authScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');

    zombies = [];
    needles = [];
    coins = [];
    floatingTexts = [];
    particles = [];
    comboEnergy = 0;

    resizeCanvas();
    ensureZombies();
    updateHUD();

    gameRunning = true;
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  // ===== Инициализация при загрузке страницы =====
  async function init() {
    const user = await window.GameAPI.getMe();
    if (user) {
      enterGame(user);
    } else {
      authScreen.classList.remove('hidden');
      gameScreen.classList.add('hidden');
    }
  }

  init();
})();
