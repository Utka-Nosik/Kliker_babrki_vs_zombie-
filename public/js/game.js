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
  const hudCoins = document.getElementById('hud-coins');
  const hudWave = document.getElementById('hud-wave');
  const hudKills = document.getElementById('hud-kills');
  const hudDamage = document.getElementById('hud-damage');
  const comboLabel = document.getElementById('combo-label');
  const comboFill = document.getElementById('combo-fill');

  const btnShop = document.getElementById('btn-shop');
  const btnSound = document.getElementById('btn-sound');
  const btnLogout = document.getElementById('btn-logout');

  const shopModal = document.getElementById('shop-modal');
  const shopBackdrop = document.getElementById('shop-backdrop');
  const btnCloseShop = document.getElementById('btn-close-shop');
  const shopCoins = document.getElementById('shop-coins');
  const shopClickDmg = document.getElementById('shop-click-dmg');
  const shopClicks = document.getElementById('shop-clicks');
  const shopTotalCoins = document.getElementById('shop-total-coins');

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // ===== Звуки (Web Audio API, без внешних файлов) =====
  let soundEnabled = true;
  let audioCtx = null;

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
  let rafId = null;
  let lastFrameTime = 0;

  // Система комбо: чем чаще кликаешь — тем выше множитель урона!
  let comboEnergy = 0; // 0..100
  let clickTimestamps = [];

  // Игровые сущности
  let zombies = [];
  let needles = [];
  let coins = [];
  let floatingTexts = [];
  let particles = [];
  let nextZombieId = 1;

  // Бабка (слева)
  const granny = {
    x: 110,
    y: 260,
    width: 86,
    height: 110,
    recoil: 0, // отдача при выстреле
    shootFlash: 0,
  };

  // Размеры холста (в CSS-пикселях)
  let viewW = 900;
  let viewH = 520;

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

    // Позиционируем бабку слева по центру высоты
    const scale = viewW < 600 ? 0.78 : 1;
    granny.width = Math.round(84 * scale);
    granny.height = Math.round(112 * scale);
    granny.x = Math.max(56, Math.min(130, viewW * 0.14));
    granny.y = viewH * 0.54;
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

  // Сохранять при сворачивании/перезагрузке страницы
  window.addEventListener('beforeunload', () => {
    flushSave(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushSave(true);
    }
  });

  // Подстраховка: раз в 10 секунд проверяем несохранённые изменения
  setInterval(() => {
    if (gameRunning && isDirty) {
      flushSave(false);
    }
  }, 10000);

  // ===== Расчёт комбо и урона =====
  function getComboMultiplier() {
    // От x1.0 до x4.0 в зависимости от частоты кликов
    return 1 + (comboEnergy / 100) * 3;
  }

  function getCurrentClickDamage() {
    return Math.max(1, Math.round(state.clickDamage * getComboMultiplier()));
  }

  function updateHUD() {
    hudCoins.textContent = state.coins.toLocaleString('ru-RU');
    hudWave.textContent = String(state.wave);
    hudKills.textContent = state.zombiesKilled.toLocaleString('ru-RU');
    hudDamage.textContent = String(getCurrentClickDamage());

    const mult = getComboMultiplier();
    comboLabel.textContent = `Ярость вязания: x${mult.toFixed(1)}`;
    comboFill.style.width = `${Math.min(100, Math.round(comboEnergy))}%`;

    if (!shopModal.classList.contains('hidden')) {
      shopCoins.textContent = `${state.coins.toLocaleString('ru-RU')} 🪙`;
      shopClickDmg.textContent = String(state.clickDamage);
      shopClicks.textContent = state.totalClicks.toLocaleString('ru-RU');
      shopTotalCoins.textContent = `${state.totalCoinsEarned.toLocaleString('ru-RU')} 🪙`;
    }
  }

  // ===== Спавн зомби (чёрных квадратов) =====
  function getMaxZombiesOnScreen() {
    if (state.wave >= 6) return 4;
    if (state.wave >= 3) return 3;
    return 2;
  }

  function calcZombieMaxHp() {
    // Плавный рост здоровья по волнам
    return Math.round(8 + (state.wave - 1) * 6 + Math.pow(state.wave - 1, 1.35) * 2);
  }

  function calcZombieCoinReward() {
    return Math.max(2, Math.round(2 + state.wave * 1.4));
  }

  function spawnZombie() {
    const isSmall = viewW < 600;
    const size = isSmall ? 56 : 74;
    const minX = Math.max(granny.x + 150, viewW * 0.45);
    const maxX = Math.max(minX + 30, viewW - size - 36);
    const targetX = minX + Math.random() * (maxX - minX);

    const minY = Math.max(95, viewH * 0.24);
    const maxY = Math.max(minY + 20, viewH - 90);
    // Выбираем Y так, чтобы квадраты поменьше накладывались друг на друга
    let bestY = minY + Math.random() * (maxY - minY);
    for (let tries = 0; tries < 6; tries++) {
      const candidateY = minY + Math.random() * (maxY - minY);
      const overlaps = zombies.some((z) => Math.abs(z.y - candidateY) < size * 0.85);
      if (!overlaps) {
        bestY = candidateY;
        break;
      }
    }

    const maxHp = calcZombieMaxHp();
    const stopX = Math.max(granny.x + 120, Math.min(targetX, viewW * 0.56));

    zombies.push({
      id: nextZombieId++,
      x: viewW + size,
      y: bestY,
      targetX: stopX,
      size,
      hp: maxHp,
      maxHp,
      reward: calcZombieCoinReward(),
      speed: 75 + Math.random() * 45,
      hitFlash: 0,
      shake: 0,
      bobOffset: Math.random() * Math.PI * 2,
    });
  }

  function ensureZombies() {
    const needed = getMaxZombiesOnScreen();
    while (zombies.length < needed) {
      spawnZombie();
    }
  }

  // ===== Стрельба спицами =====
  function findTargetZombie(clickX, clickY) {
    if (zombies.length === 0) return null;

    // 1. Сначала проверяем, кликнул ли игрок прямо в конкретного зомби
    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      const half = z.size / 2 + 10;
      if (
        clickX >= z.x - half &&
        clickX <= z.x + half &&
        clickY >= z.y - half &&
        clickY <= z.y + half
      ) {
        return z;
      }
    }

    // 2. Иначе целимся в ближайшего к бабке (самого левого) зомби
    let closest = zombies[0];
    for (const z of zombies) {
      if (z.x < closest.x) closest = z;
    }
    return closest;
  }

  function shootNeedle(clickX, clickY) {
    if (!gameRunning) return;

    // Сначала проверим, не кликнул ли игрок по лежащей монетке
    let collectedAny = false;
    for (const c of coins) {
      if (!c.magnet && Math.hypot(c.x - clickX, c.y - clickY) < 36) {
        c.magnet = true;
        collectedAny = true;
      }
    }
    if (collectedAny) sfxCoin();

    const now = performance.now();
    clickTimestamps.push(now);
    clickTimestamps = clickTimestamps.filter((t) => now - t <= 2000);

    // Повышаем энергию комбо (чем чаще кликаешь, тем сильнее урон)
    comboEnergy = Math.min(100, comboEnergy + 11);
    state.totalClicks += 1;

    const target = findTargetZombie(clickX, clickY);
    if (!target) {
      ensureZombies();
      return;
    }

    const damage = getCurrentClickDamage();
    const startX = granny.x + granny.width * 0.45;
    const startY = granny.y - 8 + (Math.random() - 0.5) * 12;

    const dx = target.x - startX;
    const dy = target.y - startY;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = 1050;

    // Яркий цвет головки спицы (как у вязальных спиц)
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

    granny.recoil = 10;
    granny.shootFlash = 0.08;
    sfxShoot();
    updateHUD();
    markDirty(false);
  }

  // ===== Попадание по зомби и выпадение монет =====
  function damageZombie(zombie, damage, isCrit) {
    zombie.hp -= damage;
    zombie.hitFlash = 0.14;
    zombie.shake = 7;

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

    // Искры попадания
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
    // Новая волна каждые 5 убитых зомби
    const newWave = Math.floor(state.zombiesKilled / 5) + 1;
    if (newWave > state.wave) {
      state.wave = newWave;
      floatingTexts.push({
        x: viewW / 2,
        y: viewH * 0.28,
        text: `ВОЛНА ${state.wave}!`,
        color: '#60a5fa',
        size: 28,
        vy: -35,
        life: 1.4,
        maxLife: 1.4,
      });
    }

    // Разлёт чёрных осколков квадрата
    for (let i = 0; i < 14; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 210;
      particles.push({
        x: zombie.x,
        y: zombie.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 5 + Math.random() * 7,
        color: '#111111',
        life: 0.55,
        maxLife: 0.55,
      });
    }

    // Выпадение монет из зомби!
    const totalReward = zombie.reward;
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
        groundY: zombie.y + zombie.size * 0.45 + (Math.random() - 0.5) * 18,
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
    // Затухание комбо, если игрок перестаёт быстро кликать
    if (comboEnergy > 0) {
      const decayRate = 24 + comboEnergy * 0.22;
      comboEnergy = Math.max(0, comboEnergy - decayRate * dt);
      updateHUD();
    }

    // Анимация отдачи бабки
    if (granny.recoil > 0) {
      granny.recoil = Math.max(0, granny.recoil - 65 * dt);
    }
    if (granny.shootFlash > 0) {
      granny.shootFlash = Math.max(0, granny.shootFlash - dt);
    }

    // Движение зомби (выходят справа на позиции)
    for (const z of zombies) {
      if (z.x > z.targetX) {
        z.x = Math.max(z.targetX, z.x - z.speed * dt);
      }
      if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
      if (z.shake > 0) z.shake = Math.max(0, z.shake - 45 * dt);
      z.bobOffset += dt * 4.2;
    }

    // Полёт спиц
    for (let i = needles.length - 1; i >= 0; i--) {
      const n = needles[i];
      n.x += n.vx * dt;
      n.y += n.vy * dt;

      // Проверяем попадание в зомби
      let hit = null;
      for (const z of zombies) {
        const half = z.size / 2 + 6;
        if (
          n.x >= z.x - half &&
          n.x <= z.x + half &&
          n.y >= z.y - half &&
          n.y <= z.y + half
        ) {
          hit = z;
          break;
        }
      }

      if (hit) {
        needles.splice(i, 1);
        damageZombie(hit, n.damage, n.crit);
        continue;
      }

      // Удаляем, если спица улетела за край экрана
      if (n.x > viewW + 80 || n.x < -80 || n.y > viewH + 80 || n.y < -80) {
        needles.splice(i, 1);
      }
    }

    // Физика монет + автосбор к счётчику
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
        c.vy += 650 * dt; // гравитация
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

    // Всплывающий текст урона/монет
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
      ctx.drawImage(window.SPRITES.background, 0, 0, viewW, viewH);
      return;
    }

    // Светло-вечерний двор, чтобы чёрные квадраты (зомби) отлично выделялись!
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, '#2e3c54');
    grad.addColorStop(0.55, '#3b4e47');
    grad.addColorStop(1, '#2b3b34');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Ненавязчивая сетка поля
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    const cell = 64;
    for (let x = 0; x < viewW; x += cell) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, viewH);
      ctx.stroke();
    }
    for (let y = 0; y < viewH; y += cell) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(viewW, y);
      ctx.stroke();
    }

    // Линия обороны бабки
    const lineX = granny.x + granny.width * 0.75;
    ctx.save();
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lineX, 24);
    ctx.lineTo(lineX, viewH - 24);
    ctx.stroke();
    ctx.restore();
  }

  function drawGranny() {
    const gx = granny.x - granny.recoil;
    const gy = granny.y;
    const w = granny.width;
    const h = granny.height;

    // Тень под бабкой
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(gx, gy + h / 2 + 4, w * 0.48, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    if (window.SPRITES.granny) {
      ctx.drawImage(window.SPRITES.granny, gx - w / 2, gy - h / 2, w, h);
    } else {
      // Заглушка для Бабки (потом легко заменим на спрайт)
      ctx.save();
      ctx.fillStyle = '#7c3aed';
      ctx.strokeStyle = '#ddd6fe';
      ctx.lineWidth = 3;
      roundRect(ctx, gx - w / 2, gy - h / 2, w, h, 14);
      ctx.fill();
      ctx.stroke();

      // Платочек / акцент сверху
      ctx.fillStyle = '#f59e0b';
      roundRect(ctx, gx - w / 2 + 8, gy - h / 2 + 8, w - 16, 22, 8);
      ctx.fill();

      // Подпись "БАБКА"
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 15px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('БАБКА', gx, gy + 8);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.font = '600 11px "Segoe UI", sans-serif';
      ctx.fillText('(спрайт)', gx, gy + 28);
      ctx.restore();
    }

    // Вспышка при запуске спицы
    if (granny.shootFlash > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.beginPath();
      ctx.arc(gx + w * 0.52, gy - 8, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawZombies() {
    for (const z of zombies) {
      const shakeX = z.shake > 0 ? (Math.random() - 0.5) * z.shake : 0;
      const bobY = Math.sin(z.bobOffset) * 3;
      const zx = z.x + shakeX;
      const zy = z.y + bobY;
      const s = z.size;

      // Тень
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(zx, z.y + s / 2 + 5, s * 0.42, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      if (window.SPRITES.zombie) {
        ctx.drawImage(window.SPRITES.zombie, zx - s / 2, zy - s / 2, s, s);
      } else {
        // ЧЁРНЫЙ КВАДРАТ — заглушка зомби
        ctx.save();
        ctx.fillStyle = z.hitFlash > 0 ? '#3f1515' : '#08080a';
        ctx.strokeStyle = z.hitFlash > 0 ? '#ef4444' : 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = z.hitFlash > 0 ? 3 : 2;
        ctx.fillRect(zx - s / 2, zy - s / 2, s, s);
        ctx.strokeRect(zx - s / 2, zy - s / 2, s, s);
        ctx.restore();
      }

      // Полоска HP над зомби
      const barW = s + 12;
      const barH = 9;
      const barX = zx - barW / 2;
      const barY = zy - s / 2 - 20;
      const hpRatio = Math.max(0, z.hp / z.maxHp);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      roundRect(ctx, barX, barY, barW, barH, 4);
      ctx.fill();

      ctx.fillStyle = hpRatio > 0.45 ? '#22c55e' : hpRatio > 0.2 ? '#f59e0b' : '#ef4444';
      if (hpRatio > 0) {
        roundRect(ctx, barX + 1, barY + 1, (barW - 2) * hpRatio, barH - 2, 3);
        ctx.fill();
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.max(0, Math.ceil(z.hp))} / ${z.maxHp}`, zx, barY - 4);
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
        // Вязальная спица: металлический стержень + остриё + цветной шарик на конце
        ctx.strokeStyle = n.crit ? '#fde047' : '#e2e8f0';
        ctx.lineWidth = n.crit ? 3.5 : 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();

        // Острый наконечник
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(14, -3.5);
        ctx.lineTo(14, 3.5);
        ctx.closePath();
        ctx.fill();

        // Шарик-ограничитель вязальной спицы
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
      // Внешнее кольцо монеты
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      ctx.fill();

      // Внутренний блеск
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius - 3, 0, Math.PI * 2);
      ctx.fill();

      // Символ монеты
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
    if (rafId) cancelAnimationFrame(rafId);
    window.GameAPI.logout();
    currentUser = null;
    zombies = [];
    needles = [];
    coins = [];
    floatingTexts = [];
    particles = [];
    comboEnergy = 0;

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
    state.upgrades = p.upgrades || {};

    hudUsername.textContent = user.username;
    setSaveStatus('Сохранено ✓');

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
