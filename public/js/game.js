(function () {
  // ===== Хелпер рисованных SVG-иконок (без системных эмодзи!) =====
  function ico(name) {
    return (window.GAME_ICONS && window.GAME_ICONS[name]) || '';
  }

  // Компактное форматирование больших чисел (4 382 -> 14.5K -> 1.85M -> 2.4B)
  function formatNum(val) {
    const n = Number(val) || 0;
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (abs < 10000) return sign + Math.round(abs).toLocaleString('ru-RU');
    if (abs < 1e6) return sign + (abs / 1e3).toFixed(abs >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K';
    if (abs < 1e9) return sign + (abs / 1e6).toFixed(abs >= 1e8 ? 1 : 2).replace(/\.?0+$/, '') + 'M';
    if (abs < 1e12) return sign + (abs / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B';
    return sign + (abs / 1e12).toFixed(2).replace(/\.?0+$/, '') + 'T';
  }

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-ico]').forEach((el) => {
      const key = el.getAttribute('data-ico');
      if (key && window.GAME_ICONS && window.GAME_ICONS[key]) {
        el.innerHTML = window.GAME_ICONS[key];
      }
    });
  }
  hydrateStaticIcons();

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
  const hpBarFill = document.getElementById('hp-bar-fill');
  const statHpBox = hudHp ? hudHp.closest('.stat-hp') : null;
  const hudCoins = document.getElementById('hud-coins');
  const hudCrystals = document.getElementById('hud-crystals');
  const hudWave = document.getElementById('hud-wave');
  const hudKills = document.getElementById('hud-kills');
  const hudDamage = document.getElementById('hud-damage');
  const comboLabel = document.getElementById('combo-label');
  const comboFill = document.getElementById('combo-fill');

  const btnWaveToggle = document.getElementById('btn-wave-toggle');
  const peaceBanner = document.getElementById('peace-banner');
  const btnNextWave = document.getElementById('btn-next-wave');
  const btnShop = document.getElementById('btn-shop');
  const shopBadge = document.getElementById('shop-badge');
  const btnSound = document.getElementById('btn-sound');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnLogout = document.getElementById('btn-logout');

  const rotateOverlay = document.getElementById('rotate-overlay');
  const btnAutoLandscape = document.getElementById('btn-auto-landscape');
  const btnSkipRotate = document.getElementById('btn-skip-rotate');

  const shopModal = document.getElementById('shop-modal');
  const shopBackdrop = document.getElementById('shop-backdrop');
  const btnCloseShop = document.getElementById('btn-close-shop');
  const shopTabs = document.querySelectorAll('.shop-tab');
  const shopCoins = document.getElementById('shop-coins');
  const shopClickDmg = document.getElementById('shop-click-dmg');
  const shopAutoDps = document.getElementById('shop-auto-dps');
  const shopClicks = document.getElementById('shop-clicks');
  const shopItemsList = document.getElementById('shop-items-list');

  const slotModal = document.getElementById('slot-modal');
  const slotBackdrop = document.getElementById('slot-backdrop');
  const btnCloseSlot = document.getElementById('btn-close-slot');
  const slotModalTitle = document.getElementById('slot-modal-title');
  const slotModalBody = document.getElementById('slot-modal-body');

  const confirmModal = document.getElementById('confirm-modal');
  const confirmDialog = document.getElementById('confirm-dialog');
  const confirmMedallion = document.getElementById('confirm-medallion');
  const confirmBadge = document.getElementById('confirm-badge');
  const confirmBackdrop = document.getElementById('confirm-backdrop');
  const confirmTitle = document.getElementById('confirm-title');
  const confirmMessage = document.getElementById('confirm-message');
  const btnCloseConfirm = document.getElementById('btn-close-confirm');
  const btnConfirmCancel = document.getElementById('btn-confirm-cancel');
  const btnConfirmOk = document.getElementById('btn-confirm-ok');
  let pendingConfirmAction = null;

  // Письмо со списком обновлений (патчноуты для игроков)
  const btnMail = document.getElementById('btn-mail');
  const mailBadge = document.getElementById('mail-badge');
  const mailModal = document.getElementById('mail-modal');
  const mailBackdrop = document.getElementById('mail-backdrop');
  const btnCloseMail = document.getElementById('btn-close-mail');
  const mailPatchesList = document.getElementById('mail-patches-list');
  const MAIL_READ_STORAGE_KEY = 'babki_last_read_patch';

  function updateMailBadge() {
    if (!mailBadge) return;
    const patches = Array.isArray(window.GAME_PATCHES) ? window.GAME_PATCHES : [];
    const latestVer = patches.length > 0 ? patches[0].version : '';
    let lastRead = '';
    try {
      lastRead = localStorage.getItem(MAIL_READ_STORAGE_KEY) || '';
    } catch {
      lastRead = '';
    }
    const hasUnread = !!latestVer && latestVer !== lastRead;
    mailBadge.classList.toggle('hidden', !hasUnread);
  }

  function renderMailPatches() {
    if (!mailPatchesList) return;
    mailPatchesList.innerHTML = '';
    const patches = Array.isArray(window.GAME_PATCHES) ? window.GAME_PATCHES : [];
    patches.forEach((patch, idx) => {
      const card = document.createElement('div');
      card.className = 'patch-card' + (idx === 0 ? ' is-latest' : '');

      const itemsHtml = (patch.items || [])
        .map((it) => {
          const tagCls =
            it.kind === 'balance'
              ? 'patch-tag-balance'
              : it.kind === 'improve'
                ? 'patch-tag-improve'
                : 'patch-tag-new';
          return `<li class="patch-item"><span class="patch-tag ${tagCls}">${it.tag || 'НОВОЕ'}</span><span>${it.text}</span></li>`;
        })
        .join('');

      card.innerHTML = `
        <div class="patch-card-head">
          <div class="patch-version-group">
            <span class="patch-ver-pill">${patch.version}</span>
            ${idx === 0 ? '<span class="patch-new-ribbon">НОВЫЙ</span>' : ''}
          </div>
          <span class="patch-title">${patch.title || ''}</span>
        </div>
        <ul class="patch-items">${itemsHtml}</ul>
      `;
      mailPatchesList.appendChild(card);
    });
  }

  function openMailModal() {
    if (!mailModal) return;
    renderMailPatches();
    mailModal.classList.remove('hidden');
    const patches = Array.isArray(window.GAME_PATCHES) ? window.GAME_PATCHES : [];
    if (patches.length > 0) {
      try {
        localStorage.setItem(MAIL_READ_STORAGE_KEY, patches[0].version);
      } catch {
        // ignore
      }
    }
    updateMailBadge();
  }

  function closeMailModal() {
    if (!mailModal) return;
    mailModal.classList.add('hidden');
  }

  if (btnMail) btnMail.addEventListener('click', openMailModal);
  if (btnCloseMail) btnCloseMail.addEventListener('click', closeMailModal);
  if (mailBackdrop) mailBackdrop.addEventListener('click', closeMailModal);
  updateMailBadge();

  // ===== Зомби-альманах (бестиарий) и система Кристаллов =====
  const btnAlmanac = document.getElementById('btn-almanac');
  const almanacBadge = document.getElementById('almanac-badge');
  const almanacModal = document.getElementById('almanac-modal');
  const almanacBackdrop = document.getElementById('almanac-backdrop');
  const btnCloseAlmanac = document.getElementById('btn-close-almanac');
  const almanacSummary = document.getElementById('almanac-summary');
  const almanacBody = document.getElementById('almanac-body');
  let selectedAlmanacType = 'doctor';

  const ZOMBIE_ALMANAC = [
    {
      type: 'doctor',
      name: 'Врач',
      role: 'Самолечение',
      isBossEntry: false,
      img: '/assets/zombie-doctor.png',
      rewardCrystals: 5,
      waveHint: 'С 1-й волны',
      hpLabel: 'Среднее (1.05x)',
      speedLabel: 'Средняя',
      dmgLabel: 'Обычный (1.0x)',
      kbLabel: '0%',
      powerDesc: 'Каждые 1.5 сек пассивно подлечивает сам себя на 5.5% от макс. HP (у босса — 3%). Если не добить быстро — будет бесконечно отхиливаться!',
    },
    {
      type: 'controller',
      name: 'Контролёрша',
      role: 'Тяжёлый танк',
      isBossEntry: false,
      img: '/assets/zombie-controller.png',
      rewardCrystals: 8,
      waveHint: 'С 1-й волны',
      hpLabel: 'Высокое (1.95x)',
      speedLabel: 'Медленная',
      dmgLabel: 'Сильный (1.35x)',
      kbLabel: '55% стойкость',
      powerDesc: 'Крупный и очень живучий враг: почти вдвое больше здоровья, бьёт на 35% больнее и сопротивляется отбрасыванию спиц на 55%!',
    },
    {
      type: 'scammer',
      name: 'Мошенник',
      role: 'Вор монет',
      isBossEntry: false,
      img: '/assets/zombie-scammer.png',
      rewardCrystals: 8,
      waveHint: 'С 1-й волны',
      hpLabel: 'Среднее (1.15x)',
      speedLabel: 'Быстрая',
      dmgLabel: 'Обычный (0.95x)',
      kbLabel: '0%',
      powerDesc: 'При каждом ударе по бабке крадёт золото прямо из казны в свой чемодан! После смерти возвращает только ПОЛОВИНУ (50%) украденного — бей его первым!',
    },
    {
      type: 'diva',
      name: 'НЕ шалава',
      role: 'Дальний бой',
      isBossEntry: false,
      img: '/assets/zombie-diva.png',
      rewardCrystals: 10,
      waveHint: 'С 1-й волны',
      hpLabel: 'Низкое (0.72x)',
      speedLabel: 'Быстрая',
      dmgLabel: 'Дальний (0.85x)',
      kbLabel: '0%',
      powerDesc: 'Останавливается в центре дорожки и издалека кидает бюстгальтер по дуге прямо в бабку! Хрупкая, но опасная — снимай её точечным кликом или Яростной бабкой.',
    },
    {
      type: 'deputy',
      name: 'Депутат',
      role: 'Призыватель охраны',
      isBossEntry: false,
      img: '/assets/zombie-deputy.png',
      rewardCrystals: 15,
      waveHint: 'С 3-й волны',
      hpLabel: 'Повышенное (1.48x)',
      speedLabel: 'Умеренная',
      dmgLabel: 'Обычный (1.05x)',
      kbLabel: '24% стойкость',
      powerDesc: 'Когда остаётся <= 45% HP, включает сирену с мигалкой и призывает 3 Зомби-Охранников из-под земли! Пока жива охрана, получает на 25% меньше урона.',
    },
    {
      type: 'guard',
      name: 'Охранник',
      role: 'Телохранитель',
      isBossEntry: false,
      img: '/assets/zombie-guard.png',
      rewardCrystals: 10,
      waveHint: 'Призыв Депутата (3+ волна)',
      hpLabel: 'Лёгкое (0.52x)',
      speedLabel: 'Быстрая',
      dmgLabel: 'Лёгкий (0.78x)',
      kbLabel: '12% стойкость',
      powerDesc: 'Выпрыгивает из-под плитки по зову Депутата, прикрывает его спереди и по флангам. Пока жив — снижает входящий урон по своему Депутату!',
    },
    {
      type: 'sinyak',
      name: 'Игорь Синяк',
      role: 'Мега-босс 20-й волны',
      isBossEntry: true,
      img: '/assets/zombie-sinyak.png',
      rewardCrystals: 30,
      waveHint: 'Волна 20, 40, 60...',
      hpLabel: 'ОГРОМНОЕ (Мега-босс)',
      speedLabel: 'Тяжёлая',
      dmgLabel: 'Сокрушительный',
      kbLabel: '90% стойкость',
      powerDesc: 'Гламурный мега-босс в пышной шубке и с сумкой Hermès! Каждые ~6.8с подпрыгивает и с размаху шлёпается попой на землю — ударная волна оглушает ВСЕХ бабок на 2.3 секунды!',
    },
  ];

  function getCrystals() {
    return getUpgradeLevel('crystals');
  }

  function addCrystals(amount) {
    const val = Math.max(0, Math.floor(Number(amount) || 0));
    if (val <= 0) return;
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
    state.upgrades.crystals = getCrystals() + val;
    updateHUD();
    markDirty(true);
  }

  function isZombieSeen(type) {
    return getUpgradeLevel(`zb_seen_${type}`) > 0;
  }

  function isZombieClaimed(type) {
    return getUpgradeLevel(`zb_claim_${type}`) > 0;
  }

  function getZombieTypeKills(type) {
    return getUpgradeLevel(`zb_kills_${type}`);
  }

  function hasUnclaimedAlmanac() {
    return ZOMBIE_ALMANAC.some((z) => isZombieSeen(z.type) && !isZombieClaimed(z.type));
  }

  function updateAlmanacBadge() {
    if (!almanacBadge) return;
    almanacBadge.classList.toggle('hidden', !hasUnclaimedAlmanac());
  }

  function recordZombieAlmanacKill(zombie) {
    if (!zombie || !zombie.type) return;
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
    const kKey = `zb_kills_${zombie.type}`;
    state.upgrades[kKey] = (Number(state.upgrades[kKey]) || 0) + 1;

    if (!isZombieSeen(zombie.type)) {
      state.upgrades[`zb_seen_${zombie.type}`] = 1;
      updateAlmanacBadge();
      const entry = ZOMBIE_ALMANAC.find((e) => e.type === zombie.type);
      if (entry) {
        floatingTexts.push({
          x: Math.max(150, Math.min(viewW - 150, zombie.x)),
          y: Math.max(96, zombie.y - (zombie.height || 90) * 0.68),
          text: `АЛЬМАНАХ: ${entry.name.toUpperCase()} (+${entry.rewardCrystals} КЛ.)`,
          color: '#fde047',
          size: 18,
          vy: -38,
          life: 1.9,
          maxLife: 1.9,
        });
      }
      markDirty(false);
    }
  }

  function claimAlmanacReward(entry) {
    if (!entry || !isZombieSeen(entry.type) || isZombieClaimed(entry.type)) return;
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
    state.upgrades[`zb_claim_${entry.type}`] = 1;
    addCrystals(entry.rewardCrystals);
    sfxCrystal();
    updateAlmanacBadge();
    renderAlmanac();
  }

  function renderAlmanac() {
    if (!almanacBody || !almanacSummary) return;
    const discoveredCount = ZOMBIE_ALMANAC.filter((z) => isZombieClaimed(z.type)).length;
    const readyCount = ZOMBIE_ALMANAC.filter((z) => isZombieSeen(z.type) && !isZombieClaimed(z.type)).length;

    almanacSummary.innerHTML = `
      <span>Изучено видов: <strong>${discoveredCount} / ${ZOMBIE_ALMANAC.length}</strong>${readyCount > 0 ? ` • Готово наград: <strong style="color:#fde047;">${readyCount}</strong>` : ''}</span>
      <span class="almanac-summary-right">${ico('crystal')} ${formatNum(getCrystals())}</span>
    `;

    almanacBody.innerHTML = '';

    // 1. Сетка карточек всех видов зомби (неубитые — под знаком вопроса!)
    const grid = document.createElement('div');
    grid.className = 'almanac-grid';

    for (const entry of ZOMBIE_ALMANAC) {
      const seen = isZombieSeen(entry.type);
      const claimed = isZombieClaimed(entry.type);
      const unlocked = claimed;
      const claimable = seen && !claimed;
      const isSelected = entry.type === selectedAlmanacType;

      const card = document.createElement('button');
      card.type = 'button';
      card.className =
        'almanac-card' +
        (isSelected ? ' selected' : '') +
        (claimable ? ' is-claimable' : '') +
        (!seen ? ' is-locked' : '');

      let tagHtml = `? • ${entry.waveHint.split(' ')[0]}`;
      let tagCls = '';
      if (claimable) {
        tagHtml = `+${entry.rewardCrystals} ${ico('crystal')}`;
        tagCls = ' tag-claim';
      } else if (unlocked) {
        tagHtml = entry.isBossEntry ? 'МЕГА-БОСС' : 'Изучен';
        tagCls = entry.isBossEntry ? ' tag-boss' : ' tag-done';
      } else {
        tagHtml = `+${entry.rewardCrystals} ${ico('crystal')}`;
      }

      card.innerHTML = `
        <div class="almanac-card-thumb">
          <img src="${entry.img}" alt="${seen ? entry.name : 'Неизвестный зомби'}" />
          ${!seen ? '<span class="almanac-qmark">?</span>' : ''}
        </div>
        <div class="almanac-card-name">${seen ? entry.name : '???'}</div>
        <span class="almanac-card-tag${tagCls}">${tagHtml}</span>
      `;
      card.addEventListener('click', () => {
        selectedAlmanacType = entry.type;
        renderAlmanac();
      });
      grid.appendChild(card);
    }
    almanacBody.appendChild(grid);

    // 2. Подробное досье выбранного вида зомби
    const cur = ZOMBIE_ALMANAC.find((z) => z.type === selectedAlmanacType) || ZOMBIE_ALMANAC[0];
    const seen = isZombieSeen(cur.type);
    const claimed = isZombieClaimed(cur.type);
    const kills = getZombieTypeKills(cur.type);

    const dossier = document.createElement('div');
    dossier.className = 'almanac-dossier';

    if (!seen) {
      dossier.innerHTML = `
        <div class="almanac-dossier-stage is-locked">
          <img src="${cur.img}" alt="???" />
          <span class="almanac-qmark" style="font-size:48px;">?</span>
        </div>
        <div class="almanac-dossier-info">
          <div class="almanac-dossier-head">
            <h3>Неизвестный зомби (???)</h3>
            <span class="shop-item-lvl">${cur.waveHint}</span>
          </div>
          <div class="almanac-power-box">
            <span class="almanac-power-label">Досье закрыто</span><br/>
            Победи этого вида зомби хотя бы один раз в бою, чтобы открыть его характеристики, силу и получить награду <strong>+${cur.rewardCrystals} золотых клубков</strong>!
          </div>
          <div class="slot-summary-stats">
            <span class="slot-stat-chip"><span class="inline-ico">${ico('crystal')}</span> Награда: +${cur.rewardCrystals}</span>
            <span class="slot-stat-chip"><span class="inline-ico">${ico('flag')}</span> ${cur.waveHint}</span>
          </div>
        </div>
      `;
    } else if (!claimed) {
      dossier.innerHTML = `
        <div class="almanac-dossier-stage">
          <img src="${cur.img}" alt="${cur.name}" />
        </div>
        <div class="almanac-dossier-info">
          <div class="almanac-dossier-head">
            <h3>${cur.name}</h3>
            <span class="shop-item-lvl">${cur.role}</span>
          </div>
          <div class="almanac-power-box">
            <span class="almanac-power-label">Новый вид побеждён!</span><br/>
            Открой досье этого зомби, чтобы узнать его точную силу и забрать <strong>+${cur.rewardCrystals} золотых клубков</strong> для Дачной Гачи и будущих скинов!
          </div>
          <div class="slot-summary-stats">
            <span class="slot-stat-chip"><span class="inline-ico">${ico('skull')}</span> Побеждено: ${formatNum(kills)}</span>
            <span class="slot-stat-chip"><span class="inline-ico">${ico('flag')}</span> ${cur.waveHint}</span>
          </div>
        </div>
      `;
      const claimBtn = document.createElement('button');
      claimBtn.type = 'button';
      claimBtn.className = 'btn-claim-crystal';
      claimBtn.innerHTML = `Открыть досье и забрать +${cur.rewardCrystals} ${ico('crystal')}`;
      claimBtn.addEventListener('click', () => claimAlmanacReward(cur));
      dossier.querySelector('.almanac-dossier-info').appendChild(claimBtn);
    } else {
      dossier.innerHTML = `
        <div class="almanac-dossier-stage">
          <img src="${cur.img}" alt="${cur.name}" />
        </div>
        <div class="almanac-dossier-info">
          <div class="almanac-dossier-head">
            <h3>${cur.name}</h3>
            <span class="shop-item-lvl">${cur.role}</span>
          </div>
          <div class="slot-summary-stats">
            <span class="slot-stat-chip"><span class="inline-ico">${ico('heart')}</span> HP: ${cur.hpLabel}</span>
            <span class="slot-stat-chip"><span class="inline-ico">${ico('bolt')}</span> Скорость: ${cur.speedLabel}</span>
            <span class="slot-stat-chip"><span class="inline-ico">${ico('flame')}</span> Урон: ${cur.dmgLabel}</span>
            <span class="slot-stat-chip"><span class="inline-ico">${ico('shield')}</span> Отброс: ${cur.kbLabel}</span>
            <span class="slot-stat-chip"><span class="inline-ico">${ico('skull')}</span> Убито: ${formatNum(kills)}</span>
          </div>
          <div class="almanac-power-box">
            <span class="almanac-power-label">Особая сила</span><br/>
            ${cur.powerDesc}
          </div>
        </div>
      `;
    }

    almanacBody.appendChild(dossier);
  }

  function openAlmanacModal() {
    if (!almanacModal) return;
    // Если есть зомби с незабранными кристаллами — сразу выделяем его!
    const ready = ZOMBIE_ALMANAC.find((z) => isZombieSeen(z.type) && !isZombieClaimed(z.type));
    if (ready) selectedAlmanacType = ready.type;
    renderAlmanac();
    almanacModal.classList.remove('hidden');
  }

  function closeAlmanacModal() {
    if (!almanacModal) return;
    almanacModal.classList.add('hidden');
  }

  if (btnAlmanac) btnAlmanac.addEventListener('click', openAlmanacModal);
  if (btnCloseAlmanac) btnCloseAlmanac.addEventListener('click', closeAlmanacModal);
  if (almanacBackdrop) almanacBackdrop.addEventListener('click', closeAlmanacModal);

  // ===== Дачная Гача в стиле Cookie Run: Kingdom (Баннер + 60fps анимация кошки, клубка и дверного проёма!) =====
  const btnGacha = document.getElementById('btn-gacha');
  const gachaBadge = document.getElementById('gacha-badge');
  const gachaFabSub = document.getElementById('gacha-fab-sub');
  const gachaModal = document.getElementById('gacha-modal');
  const gachaBackdrop = document.getElementById('gacha-backdrop');
  const btnCloseGacha = document.getElementById('btn-close-gacha');
  const btnGachaOdds = document.getElementById('btn-gacha-odds');
  const gachaBalanceVal = document.getElementById('gacha-balance-val');
  const gachaBody = document.getElementById('gacha-body');
  const gachaAnimStage = document.getElementById('gacha-anim-stage');
  const gachaSummonVideo = document.getElementById('gacha-summon-video');
  const gachaAnimCanvas = document.getElementById('gacha-anim-canvas');
  const btnGachaSkip = document.getElementById('btn-gacha-skip');
  const gachaRevealOverlay = document.getElementById('gacha-reveal-overlay');

  const btnQuests = document.getElementById('btn-quests');
  const questsBadge = document.getElementById('quests-badge');
  const questsModal = document.getElementById('quests-modal');
  const questsBackdrop = document.getElementById('quests-backdrop');
  const btnCloseQuests = document.getElementById('btn-close-quests');
  const questsSummary = document.getElementById('quests-summary');
  const questsList = document.getElementById('quests-list');

  const GACHA_COST_1 = 10;
  const GACHA_COST_5 = 45;
  const GACHA_PITY_MAX = 15;
  let gachaActiveBanner = 'heroes';
  let gachaShowOdds = false;
  let lastGachaDrops = [];

  // Полная шкала редкостей в стиле Cookie Run: Kingdom (Common -> Rare -> Epic -> Super Epic -> Legendary -> Ancient)
  const RARITY_ORDER = {
    common: 0,
    rare: 1,
    epic: 2,
    super_epic: 3,
    legendary: 4,
    ancient: 5,
  };

  const RARITY_META = {
    common: {
      label: 'Обычная',
      short: 'ОБ',
      cls: 'rarity-common',
      borderCls: 'rarity-border-common',
      dropCls: 'drop-common',
      puzzlesMin: 3,
      puzzlesMax: 5,
      glow: '#e7c89b',
      bright: '#fef3c7',
      beam: 'rgba(231, 200, 155, 0.78)',
      sparks: ['#fef3c7', '#d4a373', '#ffffff'],
    },
    rare: {
      label: 'Редкая',
      short: 'РЕД',
      cls: 'rarity-rare',
      borderCls: 'rarity-border-rare',
      dropCls: 'drop-rare',
      puzzlesMin: 2,
      puzzlesMax: 4,
      glow: '#38bdf8',
      bright: '#bae6fd',
      beam: 'rgba(56, 189, 248, 0.88)',
      sparks: ['#38bdf8', '#7dd3fc', '#e0f2fe', '#ffffff'],
    },
    epic: {
      label: 'Эпическая',
      short: 'ЭП',
      cls: 'rarity-epic',
      borderCls: 'rarity-border-epic',
      dropCls: 'drop-epic',
      puzzlesMin: 2,
      puzzlesMax: 3,
      glow: '#d946ef',
      bright: '#f5d0fe',
      beam: 'rgba(217, 70, 239, 0.92)',
      sparks: ['#f472b6', '#d946ef', '#c084fc', '#fde047', '#ffffff'],
    },
    super_epic: {
      label: 'Супер-эпик',
      short: 'СЭ',
      cls: 'rarity-super_epic',
      borderCls: 'rarity-border-super_epic',
      dropCls: 'drop-super_epic',
      puzzlesMin: 1,
      puzzlesMax: 3,
      glow: '#fb7185',
      bright: '#fde68a',
      beam: 'rgba(251, 113, 133, 0.94)',
      sparks: ['#fb7185', '#fde047', '#38bdf8', '#f472b6', '#ffffff'],
    },
    legendary: {
      label: 'Легендарная',
      short: 'ЛЕГ',
      cls: 'rarity-legendary',
      borderCls: 'rarity-border-legendary',
      dropCls: 'drop-legendary',
      puzzlesMin: 1,
      puzzlesMax: 2,
      glow: '#facc15',
      bright: '#fef08a',
      beam: 'rgba(250, 204, 21, 0.96)',
      sparks: ['#22d3ee', '#fde047', '#f97316', '#ffffff', '#34d399'],
    },
    ancient: {
      label: 'Древняя',
      short: 'ДР',
      cls: 'rarity-ancient',
      borderCls: 'rarity-border-ancient',
      dropCls: 'drop-ancient',
      puzzlesMin: 1,
      puzzlesMax: 2,
      glow: '#c084fc',
      bright: '#fef08a',
      beam: 'rgba(192, 132, 252, 0.96)',
      sparks: ['#c084fc', '#fde047', '#ffffff', '#f472b6'],
    },
  };

  function getRarityRank(rarity) {
    return RARITY_ORDER[rarity] !== undefined ? RARITY_ORDER[rarity] : 1;
  }

  function getHeroPuzzles(heroId) {
    return getUpgradeLevel(`pz_${heroId}`);
  }

  function addHeroPuzzles(heroId, amt) {
    const val = Math.max(0, Math.floor(Number(amt) || 0));
    if (val <= 0) return;
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
    state.upgrades[`pz_${heroId}`] = getHeroPuzzles(heroId) + val;
  }

  // Сколько пазлов нужно для улучшения бабки с lvl -> lvl+1 (найм на Ур.1 за монеты, а прокачка Ур.2+ требует золото + пазлы!)
  function getHeroPuzzleReq(def, lvl) {
    if (lvl <= 0) return 0;
    const rar = (def && def.rarity) || 'rare';
    if (rar === 'ancient' || rar === 'legendary') return Math.min(16, 1 + Math.floor(lvl / 3.2));
    if (rar === 'super_epic') return Math.min(18, 1 + Math.floor(lvl / 2.8));
    if (rar === 'epic') return Math.min(22, 1 + Math.floor(lvl / 2.4));
    return Math.min(25, 1 + Math.floor(lvl / 2));
  }

  function canAffordHeroUpgrade(def, lvl) {
    if (!def || lvl >= def.maxLevel) return false;
    const cost = getHeroCost(def, lvl);
    const pzReq = getHeroPuzzleReq(def, lvl);
    return state.coins >= cost && getHeroPuzzles(def.id) >= pzReq;
  }

  function getGachaPity() {
    return getUpgradeLevel('gacha_pity');
  }

  function getTotalGachaSpins() {
    return getUpgradeLevel('gacha_spins');
  }

  function updateGachaBadge() {
    const bal = getCrystals();
    if (gachaBadge) {
      const pulls = Math.floor(bal / GACHA_COST_1);
      gachaBadge.textContent = pulls > 1 ? String(Math.min(99, pulls)) : '!';
      gachaBadge.classList.toggle('hidden', bal < GACHA_COST_1);
    }
    if (gachaFabSub) {
      gachaFabSub.textContent = formatNum(bal);
    }
    if (gachaBalanceVal) {
      gachaBalanceVal.textContent = formatNum(bal);
    }
  }

  function rollSingleGacha(forceEpicOrBetter = false) {
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
    let pity = getGachaPity() + 1;
    let picked = null;
    let isPityHit = false;

    if (pity >= GACHA_PITY_MAX) {
      const legPool = HERO_DEFS.filter((h) => h.rarity === 'legendary' || h.rarity === 'ancient');
      picked = legPool.length > 0 ? legPool[Math.floor(Math.random() * legPool.length)] : HERO_DEFS[HERO_DEFS.length - 1];
      pity = 0;
      isPityHit = true;
    } else {
      const pool = forceEpicOrBetter
        ? HERO_DEFS.filter((h) => getRarityRank(h.rarity) >= RARITY_ORDER.epic)
        : HERO_DEFS;
      const totalW = pool.reduce((s, h) => s + (h.gachaWeight || 10), 0);
      let r = Math.random() * totalW;
      picked = pool[0];
      for (const h of pool) {
        r -= h.gachaWeight || 10;
        if (r <= 0) {
          picked = h;
          break;
        }
      }
      if (picked.rarity === 'legendary' || picked.rarity === 'ancient') pity = 0;
    }

    state.upgrades.gacha_pity = pity;
    state.upgrades.gacha_spins = getTotalGachaSpins() + 1;

    const rMeta = RARITY_META[picked.rarity] || RARITY_META.rare;
    const minP = isPityHit ? 3 : rMeta.puzzlesMin;
    const maxP = isPityHit ? 3 : rMeta.puzzlesMax;
    const amount = minP + Math.floor(Math.random() * (maxP - minP + 1));
    addHeroPuzzles(picked.id, amount);

    return {
      hero: picked,
      rarity: picked.rarity || 'rare',
      amount,
      isPityHit,
    };
  }

  // ===== 60fps Театральная Анимация Гачи (Кошка -> Клубок -> Дверь -> Силуэт -> ВАУ!) =====
  let gachaAnim = null;
  let gachaAnimRafId = null;
  const heroSilhouetteCache = new Map();

  function getHeroSilhouetteCanvas(heroId, img) {
    if (!img || !img.complete || !img.naturalWidth) return null;
    if (heroSilhouetteCache.has(heroId)) return heroSilhouetteCache.get(heroId);
    const off = document.createElement('canvas');
    off.width = img.naturalWidth;
    off.height = img.naturalHeight;
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0);
    octx.globalCompositeOperation = 'source-in';
    octx.fillStyle = '#12071b';
    octx.fillRect(0, 0, off.width, off.height);
    heroSilhouetteCache.set(heroId, off);
    return off;
  }

  function stopGachaAnim() {
    stopAllGachaAudio();
    if (gachaAnimRafId) {
      cancelAnimationFrame(gachaAnimRafId);
      gachaAnimRafId = null;
    }
    if (gachaSummonVideo) {
      try {
        gachaSummonVideo.pause();
        gachaSummonVideo.currentTime = 0;
      } catch {
        // ignore
      }
    }
    gachaAnim = null;
    if (gachaAnimStage) {
      gachaAnimStage.style.transform = '';
      gachaAnimStage.style.boxShadow = '';
      gachaAnimStage.classList.add('hidden');
    }
    if (gachaRevealOverlay) {
      gachaRevealOverlay.classList.add('hidden');
      gachaRevealOverlay.innerHTML = '';
    }
    if (gachaBody) gachaBody.classList.remove('hidden');
  }

  function drawAnimatedGoldenYarn(gctx, x, y, r, rot, glowColor = '#fde047') {
    gctx.save();
    gctx.translate(x, y);

    // Магическое сияние вокруг клубка
    const gl = gctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.4);
    gl.addColorStop(0, 'rgba(255, 250, 210, 0.92)');
    gl.addColorStop(0.45, glowColor === '#fde047' ? 'rgba(250, 204, 21, 0.45)' : glowColor + '66');
    gl.addColorStop(1, 'rgba(250, 204, 21, 0)');
    gctx.fillStyle = gl;
    gctx.beginPath();
    gctx.arc(0, 0, r * 2.4, 0, Math.PI * 2);
    gctx.fill();

    gctx.rotate(rot);
    const yg = gctx.createRadialGradient(-r * 0.32, -r * 0.32, 2, 0, 0, r);
    yg.addColorStop(0, '#fffbeb');
    yg.addColorStop(0.42, '#ffd43b');
    yg.addColorStop(1, '#d97706');
    gctx.fillStyle = yg;
    gctx.strokeStyle = '#241206';
    gctx.lineWidth = Math.max(1.8, r * 0.12);
    gctx.beginPath();
    gctx.arc(0, 0, r, 0, Math.PI * 2);
    gctx.fill();
    gctx.stroke();

    // Витки пряжи
    gctx.strokeStyle = '#92400e';
    gctx.lineWidth = Math.max(1.2, r * 0.085);
    gctx.beginPath();
    gctx.arc(0, r * 0.55, r * 0.88, Math.PI * 1.15, Math.PI * 1.85);
    gctx.stroke();
    gctx.beginPath();
    gctx.arc(0, -r * 0.55, r * 0.88, Math.PI * 0.15, Math.PI * 0.85);
    gctx.stroke();
    gctx.beginPath();
    gctx.arc(-r * 0.5, 0, r * 0.82, -Math.PI * 0.38, Math.PI * 0.38);
    gctx.stroke();

    // Яркий блик
    gctx.fillStyle = '#ffffff';
    gctx.beginPath();
    gctx.arc(-r * 0.3, -r * 0.32, Math.max(2, r * 0.17), 0, Math.PI * 2);
    gctx.fill();
    gctx.restore();
  }

  function showGachaRevealOverlay(anim, forceMultiGrid = false) {
    if (!gachaRevealOverlay) return;
    const drops = anim.drops;
    const featured = anim.featuredDrop;
    const rm = RARITY_META[featured.rarity] || RARITY_META.rare;
    const bal = getCrystals();

    if (btnGachaSkip) btnGachaSkip.classList.add('hidden');
    gachaRevealOverlay.classList.remove('hidden');

    if (drops.length === 1 || (!forceMultiGrid && drops.length > 1 && !anim.multiGridShown)) {
      gachaRevealOverlay.className = 'gacha-reveal-overlay mode-single';
      const totalPz = getHeroPuzzles(featured.hero.id);
      const isMultiSpotlight = drops.length > 1;

      gachaRevealOverlay.innerHTML = `
        <div class="gacha-single-top">
          <span class="rarity-pill ${rm.cls}">${featured.isPityHit ? 'ГАРАНТ • ' : ''}${rm.label}</span>
          <div class="gacha-single-name">${featured.hero.name}</div>
        </div>
        <div class="gacha-single-bottom">
          <div class="gacha-single-reward-pill">
            ${ico('puzzle')} +${featured.amount} пазл${featured.amount === 1 ? '' : featured.amount < 5 ? 'а' : 'ов'} (всего ${totalPz})
          </div>
          <div class="gacha-reveal-btns" id="gacha-reveal-btns"></div>
        </div>
      `;

      const btns = gachaRevealOverlay.querySelector('#gacha-reveal-btns');
      if (isMultiSpotlight) {
        const showAllBtn = document.createElement('button');
        showAllBtn.type = 'button';
        showAllBtn.className = 'btn-gacha-pull pull-5';
        showAllBtn.style.minWidth = '200px';
        showAllBtn.innerHTML = `<span class="gacha-pull-main">Показать все ${drops.length} наград &gt;&gt;</span>`;
        showAllBtn.addEventListener('click', () => {
          anim.multiGridShown = true;
          showGachaRevealOverlay(anim, true);
        });
        btns.appendChild(showAllBtn);
      } else {
        const againBtn = document.createElement('button');
        againBtn.type = 'button';
        againBtn.className = 'btn-gacha-pull pull-1';
        againBtn.disabled = bal < GACHA_COST_1;
        againBtn.innerHTML = `
          <span class="gacha-pull-main">Крутить ещё x1</span>
          <span class="gacha-pull-cost">${ico('crystal')} ${GACHA_COST_1} клубков</span>
        `;
        againBtn.addEventListener('click', () => performGachaPull(1));

        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.className = 'btn-gacha-back';
        backBtn.textContent = 'Забрать';
        backBtn.addEventListener('click', () => {
          stopGachaAnim();
          renderGachaModal();
        });

        btns.appendChild(againBtn);
        btns.appendChild(backBtn);
      }
      return;
    }

    // Итоговая 5-карточная веерная раскладка в стиле Cookie Run: Kingdom!
    gachaRevealOverlay.className = 'gacha-reveal-overlay mode-multi';
    const cardsHtml = drops
      .map((drop, idx) => {
        const drm = RARITY_META[drop.rarity] || RARITY_META.rare;
        const totalPz = getHeroPuzzles(drop.hero.id);
        return `
          <div class="gacha-drop-card ${drm.dropCls}" style="animation-delay:${(idx * 0.08).toFixed(2)}s">
            <span class="rarity-pill ${drm.cls}">${drop.isPityHit ? 'ГАРАНТ!' : drm.label}</span>
            <img src="${drop.hero.previewImg}" alt="${drop.hero.name}" />
            <div class="gacha-drop-name">${drop.hero.name}</div>
            <span class="gacha-drop-amt">${ico('puzzle')} +${drop.amount} (${totalPz})</span>
          </div>
        `;
      })
      .join('');

    gachaRevealOverlay.innerHTML = `
      <div class="gacha-single-top">
        <div class="gacha-single-name" style="font-size:22px;">Награды Дачной Гачи</div>
      </div>
      <div class="gacha-multi-grid">${cardsHtml}</div>
      <div class="gacha-reveal-btns" id="gacha-reveal-btns"></div>
    `;

    const btns = gachaRevealOverlay.querySelector('#gacha-reveal-btns');
    const again5Btn = document.createElement('button');
    again5Btn.type = 'button';
    again5Btn.className = 'btn-gacha-pull pull-5';
    again5Btn.disabled = bal < GACHA_COST_5;
    again5Btn.innerHTML = `
      <span class="gacha-pull-main">Крутить x5 ещё!</span>
      <span class="gacha-pull-cost">${ico('crystal')} ${GACHA_COST_5} клубков</span>
    `;
    again5Btn.addEventListener('click', () => performGachaPull(5));

    const doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'btn-gacha-back';
    doneBtn.textContent = 'Забрать все';
    doneBtn.addEventListener('click', () => {
      stopGachaAnim();
      renderGachaModal();
    });

    btns.appendChild(again5Btn);
    btns.appendChild(doneBtn);
  }

  function startGachaSummonAnim(drops) {
    if (!gachaAnimStage || !gachaAnimCanvas) {
      renderGachaModal();
      return;
    }
    stopGachaAnim();

    // Выбираем самую редкую выпавшую бабку для шоу в дверном проёме!
    let featured = drops[0];
    for (const d of drops) {
      if (getRarityRank(d.rarity) > getRarityRank(featured.rarity)) {
        featured = d;
      }
    }

    const theme = RARITY_META[featured.rarity] || RARITY_META.rare;
    const isHighRarity = getRarityRank(featured.rarity) >= RARITY_ORDER.epic;

    // Убедимся, что спрайт выпавшей бабки загружен (иначе подгружаем напрямую из previewImg)
    let heroSprite = (window.SPRITES && window.SPRITES.heroes && window.SPRITES.heroes[featured.hero.id]) || null;
    if (!heroSprite && featured.hero.previewImg) {
      const tmp = new Image();
      tmp.src = featured.hero.previewImg;
      heroSprite = tmp;
    }

    const rarityKey = featured.rarity || 'rare';
    const isSuperEpic = rarityKey === 'super_epic';
    const isLegendTier = rarityKey === 'legendary' || rarityKey === 'ancient';
    const BAT_TIME = 3.75;
    const DOOR_TIME = 4.62;
    const SIL_START = 4.92;
    const tensionDur = isLegendTier ? 1.85 : isSuperEpic ? 1.45 : isHighRarity ? 1.15 : 0.85;
    const REVEAL_TIME = SIL_START + tensionDur;

    gachaAnim = {
      drops,
      featuredDrop: featured,
      rarityKey,
      theme,
      isHighRarity,
      isSuperEpic,
      isLegendTier,
      heroSprite,
      silStart: SIL_START,
      revealTime: REVEAL_TIME,
      t: 0,
      lastTs: performance.now(),
      batPlayed: false,
      doorPlayed: false,
      videoPausedForSil: false,
      videoHasAudio: false,
      upgradeFlashPlayed: false,
      lastThunderT: 0,
      revealPlayed: false,
      multiGridShown: false,
      particles: [],
      vortexParticles: [],
      shockRings: [],
    };

    if (gachaBody) gachaBody.classList.add('hidden');
    if (gachaRevealOverlay) {
      gachaRevealOverlay.classList.add('hidden');
      gachaRevealOverlay.innerHTML = '';
    }
    gachaAnimStage.style.transform = '';
    gachaAnimStage.style.boxShadow = '';
    gachaAnimStage.classList.remove('hidden');
    if (btnGachaSkip) btnGachaSkip.classList.remove('hidden');

    // Запускаем настоящий ИИ-мультфильм (Veo 3.1) со звуком кошки и полёта Золотого клубка!
    if (gachaSummonVideo) {
      try {
        gachaSummonVideo.pause();
        gachaSummonVideo.currentTime = 0;
        gachaSummonVideo.style.opacity = '1';
        gachaSummonVideo.muted = soundMode === 'muted';
        gachaSummonVideo.volume = 0.82;
        gachaAnim.videoHasAudio = !gachaSummonVideo.muted;
        const p = gachaSummonVideo.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            try {
              gachaSummonVideo.muted = true;
              if (gachaAnim) gachaAnim.videoHasAudio = false;
              gachaSummonVideo.play().catch(() => {});
            } catch {
              // ignore
            }
          });
        }
      } catch {
        // fallback handled smoothly on canvas
      }
    }

    if (!gachaAnim.videoHasAudio) {
      sfxGachaCatPlay(isHighRarity);
    }

    const spawnGachaSparks = (x, y, count, speed, colors) => {
      if (!gachaAnim) return;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = speed * (0.35 + Math.random() * 0.9);
        gachaAnim.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          size: 3 + Math.random() * 6.5,
          color: colors[i % colors.length],
          life: 0.65 + Math.random() * 0.7,
          maxLife: 1.35,
          star: Math.random() < 0.62,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 9,
        });
      }
    };

    const drawStarShape = (gctx, x, y, r, rot, color, alpha) => {
      gctx.save();
      gctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      gctx.translate(x, y);
      gctx.rotate(rot);
      gctx.fillStyle = color;
      gctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.36;
        const a = (i * Math.PI) / 4;
        if (i === 0) gctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else gctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      gctx.closePath();
      gctx.fill();
      gctx.restore();
    };

    const drawLightningBolt = (gctx, x1, y1, x2, y2, color, width = 3) => {
      const segs = 7;
      const pts = [{ x: x1, y: y1 }];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      for (let i = 1; i < segs; i++) {
        const f = i / segs;
        const jitter = (Math.random() - 0.5) * len * 0.22;
        pts.push({ x: x1 + dx * f + nx * jitter, y: y1 + dy * f + ny * jitter });
      }
      pts.push({ x: x2, y: y2 });

      gctx.save();
      gctx.lineCap = 'round';
      gctx.lineJoin = 'round';
      gctx.shadowColor = color;
      gctx.shadowBlur = 18;
      gctx.strokeStyle = color;
      gctx.lineWidth = width * 2.1;
      gctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? gctx.moveTo(p.x, p.y) : gctx.lineTo(p.x, p.y)));
      gctx.stroke();

      gctx.strokeStyle = '#ffffff';
      gctx.lineWidth = Math.max(1.2, width * 0.85);
      gctx.stroke();
      gctx.restore();
    };

    const tick = (now) => {
      if (!gachaAnim) return;
      try {
        const dt = Math.min(0.05, Math.max(0.001, (now - gachaAnim.lastTs) / 1000));
        gachaAnim.lastTs = now;

        // Синхронизируем таймер с видео во время ролика (или идём по dt, если видео на паузе/не успело стартовать)
        if (
          gachaSummonVideo &&
          !gachaAnim.videoPausedForSil &&
          gachaAnim.t < SIL_START &&
          !gachaSummonVideo.paused &&
          gachaSummonVideo.currentTime > 0
        ) {
          gachaAnim.t = Math.max(gachaAnim.t, gachaSummonVideo.currentTime);
        } else {
          gachaAnim.t += dt;
        }

        const t = gachaAnim.t;
        const rect = gachaAnimStage.getBoundingClientRect();
        const W = Math.max(640, Math.round(rect.width || 840));
        const H = Math.max(360, Math.round(rect.height || 472));
        if (gachaAnimCanvas.width !== W || gachaAnimCanvas.height !== H) {
          gachaAnimCanvas.width = W;
          gachaAnimCanvas.height = H;
        }

        const gctx = gachaAnimCanvas.getContext('2d');
        gctx.clearRect(0, 0, W, H);

        // Запасной фон на случай, если браузер ещё подгружает MP4
        const videoReady = gachaSummonVideo && gachaSummonVideo.readyState >= 2;
        if (!videoReady) {
          const bgImg = window.SPRITES && window.SPRITES.gachaBg;
          if (bgImg && bgImg.complete && bgImg.naturalWidth) {
            gctx.drawImage(bgImg, 0, 0, W, H);
          } else {
            const fb = gctx.createLinearGradient(0, 0, 0, H);
            fb.addColorStop(0, '#4a2511');
            fb.addColorStop(1, '#241206');
            gctx.fillStyle = fb;
            gctx.fillRect(0, 0, W, H);
          }
        }

        // Триггеры звука и событий строго по таймкодам ИИ-ролика Veo 3.1!
        if (t >= BAT_TIME && !gachaAnim.batPlayed) {
          gachaAnim.batPlayed = true;
          if (!gachaAnim.videoHasAudio) sfxGachaCatBat();
          spawnGachaSparks(W * 0.45, H * 0.45, 22, 210, ['#fde047', '#fffbeb', gachaAnim.theme.glow]);
        }
        if (t >= DOOR_TIME && !gachaAnim.doorPlayed) {
          gachaAnim.doorPlayed = true;
          sfxGachaDoorBoom(gachaAnim.rarityKey);
          spawnGachaSparks(W * 0.5, H * 0.5, gachaAnim.isLegendTier ? 62 : gachaAnim.isHighRarity ? 40 : 24, 340, gachaAnim.theme.sparks);
        }
        if (t >= SIL_START && !gachaAnim.videoPausedForSil) {
          gachaAnim.videoPausedForSil = true;
          if (gachaSummonVideo) {
            try {
              gachaSummonVideo.pause();
            } catch {
              // ignore
            }
          }
        }

        // Определяем активную тему свечения (для Супер-Эпика первые 40% идёт пурпурный fake-out, затем ПРОРЫВ в розово-золотой!)
        const silProgress = t >= SIL_START ? Math.min(1, (t - SIL_START) / tensionDur) : 0;
        let activeTheme = gachaAnim.theme;
        if (gachaAnim.isSuperEpic && t >= SIL_START && t < REVEAL_TIME && silProgress < 0.42) {
          activeTheme = RARITY_META.epic;
        }
        if (gachaAnim.isSuperEpic && t >= SIL_START && silProgress >= 0.42 && !gachaAnim.upgradeFlashPlayed) {
          gachaAnim.upgradeFlashPlayed = true;
          sfxGachaUpgradeFlash();
          spawnGachaSparks(W * 0.5, H * 0.5, 58, 390, RARITY_META.super_epic.sparks);
          gachaAnim.shockRings.push({ r: 24, maxR: W * 0.62, life: 0.55, maxLife: 0.55, color: '#fb7185', lw: 8 });
          gachaAnim.shockRings.push({ r: 12, maxR: W * 0.48, life: 0.45, maxLife: 0.45, color: '#fde047', lw: 5 });
        }

        // Легендарное напряжение: периодические разряды молний + вихрь частиц, втягивающихся внутрь силуэта!
        if (gachaAnim.isLegendTier && t >= SIL_START && t < REVEAL_TIME) {
          if (t - gachaAnim.lastThunderT >= Math.max(0.2, 0.38 - silProgress * 0.16)) {
            gachaAnim.lastThunderT = t;
            sfxGachaLegendThunder(silProgress);
          }
          // Вдох суперновой: искры с краёв затягиваются к центру двери!
          const spawnCount = silProgress > 0.6 ? 4 : 2;
          for (let k = 0; k < spawnCount; k++) {
            const ang = Math.random() * Math.PI * 2;
            const dist = Math.max(W, H) * (0.42 + Math.random() * 0.25);
            gachaAnim.vortexParticles.push({
              ang,
              dist,
              speed: 360 + silProgress * 460,
              spin: (Math.random() < 0.5 ? 1 : -1) * (1.8 + silProgress * 2.2),
              size: 3.5 + Math.random() * 5.5,
              color: gachaAnim.theme.sparks[Math.floor(Math.random() * gachaAnim.theme.sparks.length)],
            });
          }
        }

        // Нарастающая тряска всей сцены (у каждой редкости свой уровень напряжения: у Леги — настоящее землетрясение!)
        let shakeAmp = 0;
        if (t >= SIL_START && t < REVEAL_TIME) {
          if (gachaAnim.isLegendTier) {
            shakeAmp = 4 + Math.pow(silProgress, 1.55) * 18;
          } else if (gachaAnim.isSuperEpic) {
            shakeAmp = silProgress < 0.42 ? 2.5 + silProgress * 4 : 7 + (silProgress - 0.42) * 11;
          } else if (gachaAnim.isHighRarity) {
            shakeAmp = 1.5 + silProgress * 4.5;
          }
        } else if (t >= REVEAL_TIME && t < REVEAL_TIME + 0.42) {
          const dec = 1 - (t - REVEAL_TIME) / 0.42;
          shakeAmp = dec * (gachaAnim.isLegendTier ? 20 : gachaAnim.isSuperEpic ? 12 : gachaAnim.isHighRarity ? 7 : 3);
        }

        if (shakeAmp > 0.3) {
          const sx = (Math.random() - 0.5) * shakeAmp * 2;
          const sy = (Math.random() - 0.5) * shakeAmp * 2;
          gachaAnimStage.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
          if (gachaAnim.isLegendTier) {
            const glowPx = Math.round(14 + silProgress * 32);
            gachaAnimStage.style.boxShadow = `0 0 ${glowPx}px rgba(250, 204, 21, 0.92), inset 0 0 36px rgba(34, 211, 238, 0.55)`;
          } else if (gachaAnim.isSuperEpic && silProgress >= 0.42) {
            gachaAnimStage.style.boxShadow = `0 0 26px rgba(251, 113, 133, 0.85), inset 0 0 28px rgba(253, 224, 71, 0.45)`;
          }
        } else if (gachaAnimStage.style.transform) {
          gachaAnimStage.style.transform = '';
          if (!gachaAnim.isLegendTier) gachaAnimStage.style.boxShadow = '';
        }

        if (t >= REVEAL_TIME && !gachaAnim.revealPlayed) {
          gachaAnim.revealPlayed = true;
          sfxGachaReveal(gachaAnim.rarityKey);
          const burstN = gachaAnim.isLegendTier ? 130 : gachaAnim.isSuperEpic ? 92 : gachaAnim.isHighRarity ? 64 : 36;
          spawnGachaSparks(W * 0.5, H * 0.48, burstN, gachaAnim.isLegendTier ? 520 : 410, gachaAnim.theme.sparks);
          // Расходящиеся ударные кольца при «ВАУ!»
          gachaAnim.shockRings.push({ r: 22, maxR: W * 0.68, life: 0.62, maxLife: 0.62, color: '#ffffff', lw: 9 });
          if (gachaAnim.isHighRarity) {
            gachaAnim.shockRings.push({ r: 14, maxR: W * 0.56, life: 0.72, maxLife: 0.72, color: gachaAnim.theme.glow, lw: 7 });
          }
          if (gachaAnim.isLegendTier) {
            gachaAnim.shockRings.push({ r: 8, maxR: W * 0.78, life: 0.85, maxLife: 0.85, color: '#22d3ee', lw: 6 });
            gachaAnimStage.style.boxShadow = '0 0 34px rgba(250, 204, 21, 0.95), inset 0 0 30px rgba(250, 204, 21, 0.4)';
          }
          // Фирменный голос выпавшей бабки при Эпик / Супер-Эпик / Легендарной!
          stopHeroDialogue();
          if (gachaAnim.isHighRarity && gachaAnim.featuredDrop.hero.voiceAudio && soundMode !== 'muted') {
            try {
              const v = gachaAnim.featuredDrop.hero.voiceAudio;
              v.currentTime = 0;
              v.volume = 0.72;
              v.play().catch(() => {});
            } catch {
              // ignore
            }
          }
          showGachaRevealOverlay(gachaAnim, false);
        }

        // Для 5x крутки автоматически раскрываем веер всех 5 карточек через 1.85с после главного ВАУ!
        if (gachaAnim.drops.length > 1 && gachaAnim.revealPlayed && !gachaAnim.multiGridShown && t >= REVEAL_TIME + 1.85) {
          gachaAnim.multiGridShown = true;
          showGachaRevealOverlay(gachaAnim, true);
        }

        // Окрашивание света в дверном проёме в цвет редкости выпавшей бабки (поверх MP4-кадра распахнутой двери!)
        if (t >= DOOR_TIME) {
          const glowP = Math.min(1, (t - DOOR_TIME) / 0.55);
          const doorCX = W * 0.51;
          const doorCY = t >= REVEAL_TIME ? H * 0.5 : H * 0.36;
          const rad = Math.max(W, H) * (t >= REVEAL_TIME ? 0.62 : 0.42 + silProgress * 0.16);
          const rg = gctx.createRadialGradient(doorCX, doorCY, 10, doorCX, doorCY, rad);
          rg.addColorStop(0, '#ffffff');
          rg.addColorStop(0.28, activeTheme.bright);
          rg.addColorStop(0.62, activeTheme.beam);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          gctx.save();
          gctx.globalAlpha = glowP * (t >= REVEAL_TIME ? 0.76 : 0.6 + silProgress * 0.25);
          gctx.fillStyle = rg;
          gctx.fillRect(0, 0, W, H);
          gctx.restore();
        }

        // Вихрь втягивающихся частиц суперновой (для Легендарной!)
        for (let i = gachaAnim.vortexParticles.length - 1; i >= 0; i--) {
          const vp = gachaAnim.vortexParticles[i];
          vp.dist -= vp.speed * dt;
          vp.ang += vp.spin * dt;
          if (vp.dist <= 18 || t >= REVEAL_TIME) {
            gachaAnim.vortexParticles.splice(i, 1);
            continue;
          }
          const vx = W * 0.5 + Math.cos(vp.ang) * vp.dist;
          const vy = H * 0.5 + Math.sin(vp.ang) * vp.dist * 0.72;
          drawStarShape(gctx, vx, vy, vp.size, vp.ang * 2, vp.color, 0.92);
        }

        // МОЛНИИ вокруг дверного проёма и силуэта (для Легендарной во время напряжения + в момент взрыва!)
        if (gachaAnim.isLegendTier && t >= SIL_START && t < REVEAL_TIME + 0.5) {
          const boltChance = t < REVEAL_TIME ? 0.45 + silProgress * 0.5 : 0.7;
          if (Math.random() < boltChance) {
            const count = silProgress > 0.65 || t >= REVEAL_TIME ? 3 : 2;
            for (let b = 0; b < count; b++) {
              const ang = Math.random() * Math.PI * 2;
              const dist = Math.max(W, H) * (0.34 + Math.random() * 0.26);
              const ex = W * 0.5 + Math.cos(ang) * dist;
              const ey = H * 0.5 + Math.sin(ang) * dist * 0.72;
              const boltCol = b % 2 === 0 ? '#fde047' : '#22d3ee';
              drawLightningBolt(gctx, W * 0.5, H * 0.5, ex, ey, boltCol, 2.2 + silProgress * 2.2);
            }
          }
        }

        // Драматический «Impact Frame» за 0.14с до взрыва Легендарной (контрастное золотое замирание!)
        if (gachaAnim.isLegendTier && t >= REVEAL_TIME - 0.14 && t < REVEAL_TIME) {
          gctx.save();
          gctx.fillStyle = 'rgba(20, 8, 2, 0.58)';
          gctx.fillRect(0, 0, W, H);
          gctx.restore();
        }

        // Универсальный СИЛУЭТ выпавшей бабки в дверном проёме (SIL_START .. REVEAL_TIME) -> Полноцветное «ВАУ!»!
        if (t >= SIL_START && gachaAnim.heroSprite && gachaAnim.heroSprite.complete && gachaAnim.heroSprite.naturalWidth) {
          const img = gachaAnim.heroSprite;
          const aspect = img.naturalWidth / img.naturalHeight;

          if (t < REVEAL_TIME) {
            const sp = silProgress;
            const smooth = sp * sp * (3 - 2 * sp);
            const zoomBoost = gachaAnim.isLegendTier ? 0.24 : gachaAnim.isSuperEpic ? 0.2 : 0.15;
            const silH = H * (0.36 + smooth * zoomBoost);
            const silW = silH * aspect;
            const silX = W * 0.51;
            const silFeetY = H * 0.54 + smooth * (H * 0.12) - Math.abs(Math.sin(sp * Math.PI * 2.2)) * 4;
            const silCanvas = getHeroSilhouetteCanvas(gachaAnim.featuredDrop.hero.id, img);

            if (silCanvas) {
              gctx.save();
              gctx.globalAlpha = Math.min(1, sp * 2.6);
              gctx.shadowColor = activeTheme.bright;
              gctx.shadowBlur = (gachaAnim.isLegendTier ? 34 : 22) + smooth * 32;
              gctx.drawImage(silCanvas, silX - silW * 0.5, silFeetY - silH, silW, silH);
              gctx.shadowColor = activeTheme.glow;
              gctx.shadowBlur = gachaAnim.isLegendTier ? 20 : 12;
              gctx.drawImage(silCanvas, silX - silW * 0.5, silFeetY - silH, silW, silH);
              gctx.restore();
            }

            // Нарастающие энергетические кольца вокруг силуэта (1 для Редкой, 2 для Эпика+, 3 для Леги!)
            const ringCount = gachaAnim.isLegendTier ? 3 : gachaAnim.isHighRarity ? 2 : 1;
            for (let rIdx = 0; rIdx < ringCount; rIdx++) {
              const phase = (sp * (1.2 + rIdx * 0.45) + rIdx * 0.32) % 1;
              gctx.save();
              gctx.strokeStyle = rIdx % 2 === 0 ? activeTheme.bright : activeTheme.glow;
              gctx.lineWidth = (gachaAnim.isLegendTier ? 5.5 : 3.8) * (1 - phase * 0.45);
              gctx.globalAlpha = (1 - phase) * 0.85;
              gctx.beginPath();
              gctx.arc(W * 0.5, H * 0.5, 26 + phase * H * 0.52, 0, Math.PI * 2);
              gctx.stroke();
              gctx.restore();
            }
          } else if (!gachaAnim.multiGridShown) {
            // ФАЗА «ВАУ!»: полноцветная героиня по центру на благородном сиянии редкости!
            const revT = t - REVEAL_TIME;
            const popScale = revT < 0.25 ? 0.68 + (revT / 0.25) * 0.38 : 1.0 + Math.sin(revT * 3.2) * 0.025;
            const heroH = H * 0.56 * Math.min(1.08, popScale);
            const heroW = heroH * aspect;
            const heroX = W * 0.5;
            const heroCY = H * 0.52;

            gctx.save();
            gctx.shadowColor = gachaAnim.theme.glow;
            gctx.shadowBlur = gachaAnim.isLegendTier ? 36 : gachaAnim.isHighRarity ? 24 : 14;
            gctx.drawImage(img, heroX - heroW * 0.5, heroCY - heroH * 0.52, heroW, heroH);
            gctx.restore();

            if (Math.random() < (gachaAnim.isLegendTier ? 0.55 : gachaAnim.isHighRarity ? 0.32 : 0.14)) {
              spawnGachaSparks(
                heroX + (Math.random() - 0.5) * heroW * 1.15,
                heroCY + (Math.random() - 0.5) * heroH * 0.85,
                1,
                75,
                gachaAnim.theme.sparks
              );
            }
          }
        }

        // Расходящиеся ударные кольца (апгрейд Супер-Эпика и взрыв ВАУ!)
        for (let i = gachaAnim.shockRings.length - 1; i >= 0; i--) {
          const sr = gachaAnim.shockRings[i];
          sr.life -= dt;
          if (sr.life <= 0) {
            gachaAnim.shockRings.splice(i, 1);
            continue;
          }
          const p = 1 - sr.life / sr.maxLife;
          const rad = sr.r + (sr.maxR - sr.r) * (1 - Math.pow(1 - p, 2.2));
          gctx.save();
          gctx.strokeStyle = sr.color;
          gctx.lineWidth = Math.max(1.5, sr.lw * (1 - p));
          gctx.globalAlpha = Math.max(0, (1 - p) * 0.92);
          gctx.beginPath();
          gctx.arc(W * 0.5, H * 0.5, rad, 0, Math.PI * 2);
          gctx.stroke();
          gctx.restore();
        }

        // Частицы-звёздочки поверх видео
        for (let i = gachaAnim.particles.length - 1; i >= 0; i--) {
          const pt = gachaAnim.particles[i];
          pt.life -= dt;
          if (pt.life <= 0) {
            gachaAnim.particles.splice(i, 1);
            continue;
          }
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += 120 * dt;
          pt.rot += pt.vrot * dt;
          const alpha = Math.min(1, pt.life / 0.35);
          if (pt.star) {
            drawStarShape(gctx, pt.x, pt.y, pt.size, pt.rot, pt.color, alpha);
          } else {
            gctx.save();
            gctx.globalAlpha = alpha;
            gctx.fillStyle = pt.color;
            gctx.beginPath();
            gctx.arc(pt.x, pt.y, pt.size * 0.55, 0, Math.PI * 2);
            gctx.fill();
            gctx.restore();
          }
        }

        // Вспышка апгрейда Супер-Эпика (на 42% силуэта!)
        if (gachaAnim.isSuperEpic && gachaAnim.upgradeFlashPlayed) {
          const upT = t - (SIL_START + tensionDur * 0.42);
          if (upT >= 0 && upT < 0.34) {
            gctx.fillStyle = '#fde68a';
            gctx.globalAlpha = Math.pow(1 - upT / 0.34, 1.8) * 0.72;
            gctx.fillRect(0, 0, W, H);
            gctx.globalAlpha = 1;
          }
        }

        // Ослепительная вспышка на «ВАУ!»
        if (t >= REVEAL_TIME && t < REVEAL_TIME + (gachaAnim.isLegendTier ? 0.75 : 0.55)) {
          const dur = gachaAnim.isLegendTier ? 0.75 : 0.55;
          const fa = Math.pow(1 - (t - REVEAL_TIME) / dur, 1.7);
          gctx.fillStyle = gachaAnim.isLegendTier ? '#fffbeb' : '#ffffff';
          gctx.globalAlpha = Math.max(0, fa);
          gctx.fillRect(0, 0, W, H);
          gctx.globalAlpha = 1;
        }
      } catch (err) {
        console.error('Gacha anim error:', err);
        if (gachaAnim && !gachaAnim.revealPlayed) {
          gachaAnim.revealPlayed = true;
          showGachaRevealOverlay(gachaAnim, gachaAnim.drops.length > 1);
        }
        return;
      }

      gachaAnimRafId = requestAnimationFrame(tick);
    };

    gachaAnimRafId = requestAnimationFrame(tick);
  }

  function skipGachaAnim() {
    if (!gachaAnim) return;
    gachaAnim.batPlayed = true;
    gachaAnim.doorPlayed = true;
    gachaAnim.videoPausedForSil = true;
    if (gachaAnimStage) gachaAnimStage.style.transform = '';
    if (gachaSummonVideo) {
      try {
        gachaSummonVideo.pause();
        if (isFinite(gachaSummonVideo.duration) && gachaSummonVideo.duration > 0.3) {
          gachaSummonVideo.currentTime = Math.max(0, gachaSummonVideo.duration - 0.15);
        }
      } catch {
        // ignore
      }
    }
    const targetRev = gachaAnim.revealTime || 3.78;
    if (gachaAnim.t < targetRev) {
      stopAllGachaAudio();
      gachaAnim.t = targetRev + 0.01;
    } else if (gachaAnim.drops.length > 1 && !gachaAnim.multiGridShown) {
      gachaAnim.multiGridShown = true;
      showGachaRevealOverlay(gachaAnim, true);
    }
  }

  function performGachaPull(count) {
    const cost = count === 5 ? GACHA_COST_5 : GACHA_COST_1;
    if (getCrystals() < cost) return;
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
    state.upgrades.crystals = Math.max(0, getCrystals() - cost);

    const drops = [];
    for (let i = 0; i < count; i++) {
      // В 5x крутке, если первые 4 были ниже Эпической — 5-я гарантированно Эпическая или выше!
      const needGuarantee =
        count === 5 && i === 4 && !drops.some((d) => getRarityRank(d.rarity) >= RARITY_ORDER.epic);
      drops.push(rollSingleGacha(needGuarantee));
    }
    lastGachaDrops = drops;

    updateHUD();
    if (!slotModal.classList.contains('hidden') && activeSlotIndex !== null) renderSlotModal(false);
    if (!shopModal.classList.contains('hidden')) renderShop();
    markDirty(true);

    // Запускаем красивую театральную анимацию: Кошка -> Клубок -> Дверь -> Силуэт -> ВАУ!
    startGachaSummonAnim(drops);
  }

  function renderGachaModal() {
    if (!gachaBody) return;
    const crystals = getCrystals();
    const pity = getGachaPity();
    const toLegend = Math.max(1, GACHA_PITY_MAX - pity);
    const pityPct = Math.min(100, (pity / GACHA_PITY_MAX) * 100);

    if (gachaBalanceVal) gachaBalanceVal.textContent = formatNum(crystals);
    gachaBody.innerHTML = '';

    // 1. Левая колонка вкладок-баннеров (прямо как в Cookie Run: Kingdom!)
    const tabsCol = document.createElement('div');
    tabsCol.className = 'crk-banner-tabs';

    const heroTab = document.createElement('button');
    heroTab.type = 'button';
    heroTab.className = 'crk-banner-tab' + (gachaActiveBanner === 'heroes' ? ' active' : '');
    heroTab.innerHTML = `
      <div class="crk-banner-tab-ico"><img src="/assets/furious-idle.png" alt="Отряд бабок" /></div>
      <div class="crk-banner-tab-info">
        <span class="crk-banner-tab-title">Отряд Бабок</span>
        <span class="crk-banner-tab-sub">Пазлы • Гарант</span>
      </div>
    `;
    heroTab.addEventListener('click', () => {
      gachaActiveBanner = 'heroes';
      gachaShowOdds = false;
      renderGachaModal();
    });
    tabsCol.appendChild(heroTab);

    const skinsTab = document.createElement('button');
    skinsTab.type = 'button';
    skinsTab.className = 'crk-banner-tab' + (gachaActiveBanner === 'skins' ? ' active' : '');
    skinsTab.innerHTML = `
      <div class="crk-banner-tab-ico">${ico('crystal')}</div>
      <div class="crk-banner-tab-info">
        <span class="crk-banner-tab-title">Скины бабок</span>
        <span class="crk-banner-tab-sub">Скоро в игре!</span>
      </div>
    `;
    skinsTab.addEventListener('click', () => {
      gachaActiveBanner = 'skins';
      gachaShowOdds = false;
      renderGachaModal();
    });
    tabsCol.appendChild(skinsTab);
    gachaBody.appendChild(tabsCol);

    // 2. Главная витрина выбранного баннера
    const stage = document.createElement('div');
    stage.className = 'crk-banner-stage';

    if (gachaActiveBanner === 'skins') {
      stage.innerHTML = `
        <div class="crk-banner-glow"></div>
        <div class="crk-skins-teaser">
          <span class="rarity-pill rarity-ancient">СКОРО</span>
          <h3>Модный бутик бабок</h3>
          <p style="margin:0;max-width:410px;font-size:13px;font-weight:800;line-height:1.45;">
            Копи <strong>Золотые клубки</strong>! Совсем скоро здесь откроется отдельный баннер эксклюзивных скинов и редких нарядов для всех твоих бабок.
          </p>
        </div>
      `;
    } else {
      stage.innerHTML = `
        <div class="crk-banner-glow"></div>
        <div class="crk-banner-head">
          <div class="crk-banner-headline">
            <div class="crk-banner-tag-row">
              <span class="rarity-pill rarity-legendary">Легендарная</span>
              <span class="rarity-pill rarity-super_epic">Супер-эпик</span>
              <span class="rarity-pill rarity-epic">Эпическая</span>
            </div>
            <h3 class="crk-banner-title">Призыв Отряда Бабок</h3>
            <div class="crk-banner-desc">Толкни Золотой клубок за дверь — получи пазлы для прокачки любимых бабок!</div>
          </div>
          <div class="crk-pity-widget">
            <div class="crk-pity-label">Гарант Легендарной: ${pity}/${GACHA_PITY_MAX} (ост. ${toLegend})</div>
            <div class="crk-pity-track"><div class="crk-pity-fill" style="width:${pityPct.toFixed(1)}%"></div></div>
          </div>
        </div>

        <div class="crk-banner-heroes-row">
          <div class="crk-showcase-hero hero-side">
            <img src="/assets/sova-idle.png" alt="Думала Сова" />
            <span class="rarity-pill rarity-super_epic" style="font-size:9px;padding:1px 6px;">Супер-эпик</span>
          </div>
          <div class="crk-showcase-hero hero-center">
            <img src="/assets/furious-idle.png" alt="Яростная бабка" />
            <span class="rarity-pill rarity-legendary" style="font-size:10px;padding:2px 9px;">Легендарная</span>
          </div>
          <div class="crk-showcase-hero hero-side">
            <img src="/assets/antibiden-idle.png" alt="АнтиБайден" />
            <span class="rarity-pill rarity-epic" style="font-size:9px;padding:1px 6px;">Эпическая</span>
          </div>
        </div>

        <div class="crk-banner-footer">
          <div class="crk-guarantee-note">В 5x крутке: гарант Эпик+ • Скидка 10%</div>
          <div class="gacha-actions" id="crk-gacha-actions"></div>
        </div>
      `;

      const actions = stage.querySelector('#crk-gacha-actions');
      const btn1 = document.createElement('button');
      btn1.type = 'button';
      btn1.className = 'btn-gacha-pull pull-1';
      btn1.disabled = crystals < GACHA_COST_1;
      btn1.innerHTML = `
        <span class="gacha-pull-main">Крутить x1</span>
        <span class="gacha-pull-cost">${ico('crystal')} ${GACHA_COST_1} клубков</span>
      `;
      btn1.addEventListener('click', () => performGachaPull(1));

      const btn5 = document.createElement('button');
      btn5.type = 'button';
      btn5.className = 'btn-gacha-pull pull-5';
      btn5.disabled = crystals < GACHA_COST_5;
      btn5.innerHTML = `
        <span class="gacha-pull-main">Крутить x5</span>
        <span class="gacha-pull-cost">${ico('crystal')} ${GACHA_COST_5} клубков</span>
      `;
      btn5.addEventListener('click', () => performGachaPull(5));

      actions.appendChild(btn1);
      actions.appendChild(btn5);
    }

    // Выдвижная панель «Шансы и пазлы» (поверх баннера)
    if (gachaShowOdds) {
      const drawer = document.createElement('div');
      drawer.className = 'crk-odds-drawer';
      const sortedHeroes = [...HERO_DEFS].sort((a, b) => getRarityRank(b.rarity) - getRarityRank(a.rarity));
      const rowsHtml = sortedHeroes
        .map((h) => {
          const rm = RARITY_META[h.rarity] || RARITY_META.rare;
          return `
            <div class="crk-odds-row">
              <img src="${h.previewImg}" alt="${h.name}" />
              <div class="crk-odds-meta">
                <span style="font-size:13px;font-weight:900;">${h.name}</span>
                <span class="rarity-pill ${rm.cls}" style="width:fit-content;">${rm.label}</span>
                <span>Шанс: <strong>${h.gachaWeight}%</strong> • Пазлов: <strong>${getHeroPuzzles(h.id)}</strong></span>
              </div>
            </div>
          `;
        })
        .join('');
      drawer.innerHTML = `
        <div class="crk-odds-head">
          <span>Шансы выпадения и твои пазлы</span>
          <button type="button" id="btn-close-odds" class="btn-gacha-odds">Скрыть</button>
        </div>
        <div class="crk-odds-grid">${rowsHtml}</div>
        <div style="font-size:12px;color:#fde68a;font-weight:800;">
          Каждая 15-я крутка гарантированно приносит +3 пазла Легендарной бабки. В крутке x5 как минимум одна награда — Эпическая или выше!
        </div>
      `;
      drawer.querySelector('#btn-close-odds').addEventListener('click', () => {
        gachaShowOdds = false;
        renderGachaModal();
      });
      stage.appendChild(drawer);
    }

    gachaBody.appendChild(stage);
  }

  function openGachaModal() {
    if (!gachaModal) return;
    stopGachaAnim();
    gachaShowOdds = false;
    renderGachaModal();
    gachaModal.classList.remove('hidden');
  }

  function closeGachaModal() {
    stopGachaAnim();
    if (!gachaModal) return;
    gachaModal.classList.add('hidden');
  }

  if (btnGacha) btnGacha.addEventListener('click', openGachaModal);
  if (btnCloseGacha) btnCloseGacha.addEventListener('click', closeGachaModal);
  if (gachaBackdrop) gachaBackdrop.addEventListener('click', closeGachaModal);
  if (btnGachaSkip) btnGachaSkip.addEventListener('click', skipGachaAnim);
  if (btnGachaOdds) {
    btnGachaOdds.addEventListener('click', () => {
      if (gachaAnim) return;
      gachaShowOdds = !gachaShowOdds;
      renderGachaModal();
    });
  }

  // ===== Система Квестов с наградами в Кристаллах =====
  const QUEST_DEFS = [
    {
      id: 'q_kills',
      iconKey: 'skull',
      title: 'Охотник на зомби',
      desc: (t) => `Победи ${formatNum(t)} зомби на дачной дорожке`,
      getValue: () => state.zombiesKilled || 0,
      getTarget: (tier) => Math.round(25 * Math.pow(1.85, tier) + tier * 20),
      getReward: (tier) => Math.min(25, 8 + tier * 2),
    },
    {
      id: 'q_clicks',
      iconKey: 'needles',
      title: 'Бешеные спицы',
      desc: (t) => `Сделай ${formatNum(t)} бросков спицами`,
      getValue: () => state.totalClicks || 0,
      getTarget: (tier) => Math.round(120 * Math.pow(1.9, tier) + tier * 80),
      getReward: (tier) => Math.min(20, 6 + tier * 2),
    },
    {
      id: 'q_wave',
      iconKey: 'flag',
      title: 'Покоритель волн',
      desc: (t) => `Дойди до ${t}-й волны обороны`,
      getValue: () => state.wave || 1,
      getTarget: (tier) => (tier + 1) * 5,
      getReward: (tier) => Math.min(35, 10 + tier * 3),
    },
    {
      id: 'q_bosses',
      iconKey: 'shield',
      title: 'Охота на Боссов',
      desc: (t) => `Победи ${formatNum(t)} боссов волн`,
      getValue: () => getUpgradeLevel('bosses_killed'),
      getTarget: (tier) => 1 + tier * 2 + Math.floor((tier * tier) / 3),
      getReward: (tier) => Math.min(35, 12 + tier * 3),
    },
    {
      id: 'q_dacha',
      iconKey: 'house',
      title: 'Прораб на даче',
      desc: (t) => `Улучши Дачу до уровня ${t}`,
      getValue: () => getDachaLevel() + 1,
      getTarget: (tier) => [3, 7, 15, 25, 39, 50, 60][tier] || 60 + (tier - 6) * 10,
      getReward: (tier) => Math.min(40, 10 + tier * 5),
      maxTier: 7,
    },
    {
      id: 'q_spins',
      iconKey: 'gacha',
      title: 'Удачливый крутильщик',
      desc: (t) => `Сделай ${formatNum(t)} круток в Дачной Гаче`,
      getValue: () => getTotalGachaSpins(),
      getTarget: (tier) => Math.round(3 * Math.pow(1.85, tier) + tier * 4),
      getReward: (tier) => Math.min(25, 10 + tier * 3),
    },
  ];

  function getQuestTier(qId) {
    return getUpgradeLevel(`qt_${qId}`);
  }

  function isQuestReady(q) {
    const tier = getQuestTier(q.id);
    if (q.maxTier && tier >= q.maxTier) return false;
    return q.getValue() >= q.getTarget(tier);
  }

  function countReadyQuests() {
    return QUEST_DEFS.filter((q) => isQuestReady(q)).length;
  }

  function updateQuestsBadge() {
    if (!questsBadge) return;
    const cnt = countReadyQuests();
    questsBadge.textContent = cnt > 1 ? String(cnt) : '!';
    questsBadge.classList.toggle('hidden', cnt <= 0);
  }

  function claimQuestReward(q) {
    if (!isQuestReady(q)) return;
    const tier = getQuestTier(q.id);
    const reward = q.getReward(tier);
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
    state.upgrades[`qt_${q.id}`] = tier + 1;
    addCrystals(reward);
    sfxCrystal();
    updateQuestsBadge();
    renderQuestsModal();
  }

  function renderQuestsModal() {
    if (!questsList || !questsSummary) return;
    const ready = countReadyQuests();
    questsSummary.innerHTML = `
      <span>Выполняй задания и забирай золотые клубки для Гачи!${ready > 0 ? ` • Готово: <strong style="color:#86efac;">${ready}</strong>` : ''}</span>
      <span class="almanac-summary-right">${ico('crystal')} ${formatNum(getCrystals())}</span>
    `;
    questsList.innerHTML = '';

    // Готовые квесты показываем первыми сверху!
    const sorted = [...QUEST_DEFS].sort((a, b) => (isQuestReady(b) ? 1 : 0) - (isQuestReady(a) ? 1 : 0));

    for (const q of sorted) {
      const tier = getQuestTier(q.id);
      const isDoneAll = !!(q.maxTier && tier >= q.maxTier);
      const target = isDoneAll ? q.getTarget(q.maxTier - 1) : q.getTarget(tier);
      const val = q.getValue();
      const pct = isDoneAll ? 100 : Math.max(0, Math.min(100, (val / Math.max(1, target)) * 100));
      const reward = q.getReward(tier);
      const canClaim = !isDoneAll && val >= target;

      const card = document.createElement('div');
      card.className = 'quest-card' + (canClaim ? ' is-ready' : '');
      card.innerHTML = `
        <div class="quest-left">
          <div class="quest-ico-box">${ico(q.iconKey)}</div>
          <div class="quest-info">
            <div class="quest-title">${q.title} <span style="font-size:11px;color:#8c5a2b;">(Этап ${tier + 1})</span></div>
            <div class="quest-desc">${isDoneAll ? 'Все этапы выполнены!' : q.desc(target)}</div>
            <div class="quest-bar-track">
              <div class="quest-bar-fill" style="width:${pct.toFixed(1)}%"></div>
              <span class="quest-bar-txt">${isDoneAll ? 'ВЫПОЛНЕНО' : `${formatNum(Math.min(val, target))} / ${formatNum(target)}`}</span>
            </div>
          </div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-quest-claim';
      if (isDoneAll) {
        btn.textContent = 'Готово';
        btn.disabled = true;
      } else {
        btn.innerHTML = canClaim
          ? `Забрать +${reward} ${ico('crystal')}`
          : `+${reward} ${ico('crystal')}`;
        btn.disabled = !canClaim;
        btn.addEventListener('click', () => claimQuestReward(q));
      }
      card.appendChild(btn);
      questsList.appendChild(card);
    }
  }

  function openQuestsModal() {
    if (!questsModal) return;
    renderQuestsModal();
    questsModal.classList.remove('hidden');
  }

  function closeQuestsModal() {
    if (!questsModal) return;
    questsModal.classList.add('hidden');
  }

  if (btnQuests) btnQuests.addEventListener('click', openQuestsModal);
  if (btnCloseQuests) btnCloseQuests.addEventListener('click', closeQuestsModal);
  if (questsBackdrop) questsBackdrop.addEventListener('click', closeQuestsModal);

  function openConfirmModal({
    iconKey = 'shield',
    title = 'Подтверждение',
    badgeHtml = '',
    badgeClass = '',
    message = '',
    confirmText = 'Да',
    cancelText = 'Отмена',
    danger = false,
    onConfirm = null,
  }) {
    if (!confirmModal) {
      if (onConfirm) onConfirm();
      return;
    }
    pendingConfirmAction = onConfirm;
    if (confirmDialog) confirmDialog.classList.toggle('is-danger', !!danger);
    if (confirmMedallion) confirmMedallion.innerHTML = ico(iconKey);
    confirmTitle.textContent = title;
    if (confirmBadge) {
      if (badgeHtml) {
        confirmBadge.innerHTML = badgeHtml;
        confirmBadge.className = 'confirm-badge' + (badgeClass ? ` ${badgeClass}` : '');
      } else {
        confirmBadge.className = 'confirm-badge hidden';
      }
    }
    confirmMessage.textContent = message;
    btnConfirmCancel.textContent = cancelText;
    btnConfirmOk.textContent = confirmText;
    btnConfirmOk.classList.toggle('danger', !!danger);
    confirmModal.classList.remove('hidden');
  }

  function closeConfirmModal() {
    pendingConfirmAction = null;
    if (confirmModal) confirmModal.classList.add('hidden');
  }

  if (btnCloseConfirm) btnCloseConfirm.addEventListener('click', closeConfirmModal);
  if (btnConfirmCancel) btnConfirmCancel.addEventListener('click', closeConfirmModal);
  if (confirmBackdrop) confirmBackdrop.addEventListener('click', closeConfirmModal);
  if (btnConfirmOk) {
    btnConfirmOk.addEventListener('click', () => {
      const action = pendingConfirmAction;
      closeConfirmModal();
      if (action) action();
    });
  }

  const gameoverModal = document.getElementById('gameover-modal');
  const goWave = document.getElementById('go-wave');
  const goCoins = document.getElementById('go-coins');
  const goKills = document.getElementById('go-kills');
  const btnRestart = document.getElementById('btn-restart');

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // ===== Звуки (3 режима + фоновый саундтрек дачи в стиле PvZ + голосовой канал по кругу + сочные Foley SFX!) =====
  let soundMode = 'all'; // 'all' (всё) | 'sfx' (музыка + эффекты без голосов) | 'mute' (выкл)
  let audioCtx = null;
  let sfxCompressor = null;

  function isSfxEnabled() {
    return soundMode !== 'mute';
  }
  function isVoicesEnabled() {
    return soundMode === 'all';
  }

  // Фоновая музыка (уютный советско-дачный PvZ-саундтрек с автоприглушением во время голосов!)
  const BGM_BASE_VOL = 0.28;
  const BGM_DUCK_VOL = 0.11;
  const bgmAudio = new Audio('/assets/bgm-dacha-pvz.mp3');
  bgmAudio.loop = true;
  bgmAudio.volume = BGM_BASE_VOL;
  bgmAudio.preload = 'auto';
  let bgmTargetVol = BGM_BASE_VOL;

  function ensureBgmPlaying() {
    if (!gameRunning || !isSfxEnabled()) return;
    if (bgmAudio.paused) {
      bgmAudio.volume = bgmTargetVol;
      bgmAudio.play().catch(() => {});
    }
  }

  function stopBgm() {
    try {
      bgmAudio.pause();
    } catch {
      // ignore
    }
  }

  function updateBgmVolume(dt) {
    if (!gameRunning || !isSfxEnabled()) {
      if (!bgmAudio.paused) stopBgm();
      return;
    }
    const dialogPlaying = [
      tatyanaDialogAudio,
      patriotkaDialogAudio,
      sovaDialogAudio,
      antibidenDialogAudio,
      furiousDialogAudio,
    ].some((a) => !a.paused && !a.ended);
    const anyVoice = isAnyBattleVoicePlaying() || dialogPlaying;
    bgmTargetVol = anyVoice ? BGM_DUCK_VOL : BGM_BASE_VOL;
    if (!bgmAudio.paused) {
      const diff = bgmTargetVol - bgmAudio.volume;
      bgmAudio.volume = Math.max(0, Math.min(1, bgmAudio.volume + diff * Math.min(1, dt * 6)));
    }
  }

  // Разные боевые озвучки главной бабки во время атаки
  const voiceClips = [
    new Audio('/assets/granny-line-1.mp3'),
    new Audio('/assets/granny-line-2.mp3'),
    new Audio('/assets/granny-line-3.mp3'),
  ];
  voiceClips.forEach((a) => {
    a.volume = 0.62;
    a.preload = 'auto';
  });

  // Озвучка Татьяны из кофе (диалог из мема + бафф-выкрик «Я Татьяна!»)
  const tatyanaDialogAudio = new Audio('/assets/tatyana-dialog.mp3');
  tatyanaDialogAudio.volume = 0.78;
  tatyanaDialogAudio.preload = 'auto';

  const tatyanaBuffAudio = new Audio('/assets/tatyana-yatatyana.mp3');
  tatyanaBuffAudio.volume = 0.62;
  tatyanaBuffAudio.preload = 'auto';

  // Озвучка Патриотки (полный диалог на карточке + крик при ракетном ударе)
  const patriotkaDialogAudio = new Audio('/assets/patriotka-dialog.mp3');
  patriotkaDialogAudio.volume = 0.74;
  patriotkaDialogAudio.preload = 'auto';

  const patriotkaUltAudio = new Audio('/assets/patriotka-ult.mp3');
  patriotkaUltAudio.volume = 0.56;
  patriotkaUltAudio.preload = 'auto';

  // Озвучка «Думала Сова» (полный диалог на карточке + «А я думала сова!» при выпуске совы)
  const sovaDialogAudio = new Audio('/assets/sova-dialog.mp3');
  sovaDialogAudio.volume = 0.8;
  sovaDialogAudio.preload = 'auto';

  const sovaUltAudio = new Audio('/assets/sova-ult.mp3');
  sovaUltAudio.volume = 0.64;
  sovaUltAudio.preload = 'auto';

  // Озвучка «АнтиБайден» (смятие доллара + «Конец тебе, Байден!» на карточке и в бою)
  const antibidenDialogAudio = new Audio('/assets/antibiden-dialog.mp3');
  antibidenDialogAudio.volume = 0.8;
  antibidenDialogAudio.preload = 'auto';

  const antibidenUltAudio = new Audio('/assets/antibiden-ult.mp3');
  antibidenUltAudio.volume = 0.64;
  antibidenUltAudio.preload = 'auto';

  // Озвучка «Яростная бабка» («Сколько?! 36?!» на карточке и при активации Ярости!)
  const furiousDialogAudio = new Audio('/assets/furious-dialog.mp3');
  furiousDialogAudio.volume = 0.82;
  furiousDialogAudio.preload = 'auto';

  const furiousUltAudio = new Audio('/assets/furious-ult.mp3');
  furiousUltAudio.volume = 0.66;
  furiousUltAudio.preload = 'auto';

  // ===== Единый голосовой канал (строго 1 голос за раз, пауза 4.5с и честная очередь по кругу!) =====
  const ALL_BATTLE_VOICE_AUDIOS = [
    ...voiceClips,
    tatyanaBuffAudio,
    patriotkaUltAudio,
    sovaUltAudio,
    antibidenUltAudio,
    furiousUltAudio,
  ];
  const GLOBAL_VOICE_GAP_MS = 4500; // 4.5 сек тишины после окончания ЛЮБОЙ реплики
  let lastBattleVoiceEndedAt = 0;
  let lastBattleVoiceStartedAt = 0;
  let lastBattleSpeaker = null;
  const spokenInCycle = new Set();
  const speakerLastSpokeAt = {};
  const speakerHeardFirst = new Set();
  let nextVoiceIdx = 0;

  ALL_BATTLE_VOICE_AUDIOS.forEach((a) => {
    a.addEventListener('ended', () => {
      lastBattleVoiceEndedAt = performance.now();
    });
  });

  function isAnyBattleVoicePlaying() {
    return ALL_BATTLE_VOICE_AUDIOS.some((a) => !a.paused && !a.ended);
  }

  function stopAllBattleVoices() {
    ALL_BATTLE_VOICE_AUDIOS.forEach((a) => {
      try {
        if (!a.paused) {
          a.pause();
          a.currentTime = 0;
        }
      } catch {
        // ignore
      }
    });
  }

  function getActiveBattleSpeakers() {
    const list = ['granny'];
    for (let i = 0; i < SLOT_COUNT; i++) {
      const def = getSlotHero(i);
      // Яростная бабка говорит НЕ по кругу, а гарантированно при входе в Ярость (<50% HP),
      // поэтому не задерживает очередь остальных бабок!
      if (def && def.id !== 'hero_furious' && !list.includes(def.id)) {
        list.push(def.id);
      }
    }
    return list;
  }

  // Приоритетная реплика вне очереди (для крика Ярости «СКОЛЬКО?!» при HP <= 50% — срабатывает ВСЕГДА!)
  function playPriorityBattleVoice(audioEl) {
    if (!isVoicesEnabled() || !audioEl) return false;
    stopAllBattleVoices();
    const now = performance.now();
    lastBattleVoiceStartedAt = now;
    try {
      audioEl.currentTime = 0;
      audioEl.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  function tryPlayBattleVoice(speakerKey, audioEl, opts = {}) {
    if (!isVoicesEnabled() || !audioEl) return false;
    const now = performance.now();

    // 1. Строго 1 голос в эфире одновременно!
    if (isAnyBattleVoicePlaying()) return false;

    // 2. Пауза тишины минимум 4.5 сек после окончания предыдущей реплики
    const refEnd = Math.max(lastBattleVoiceEndedAt, lastBattleVoiceStartedAt);
    if (lastBattleVoiceStartedAt > 0 && now - refEnd < GLOBAL_VOICE_GAP_MS) {
      return false;
    }

    const activeSpeakers = getActiveBattleSpeakers();
    const isFirstEver = !speakerHeardFirst.has(speakerKey);
    const hasBoss = zombies.some((z) => z.isBoss);
    const perHeroCd = opts.perHeroCd || 18000;

    // 3. Честная очередь ПО КРУГУ: пока есть другие персонажи, один и тот же не говорит дважды подряд!
    if (activeSpeakers.length >= 2) {
      // Если уже все активные персонажи успели высказаться в этом круге (или прошла долгая пауза > 36с) — начинаем новый круг!
      const allSpoke = activeSpeakers.every((k) => spokenInCycle.has(k));
      if (allSpoke || (lastBattleVoiceEndedAt > 0 && now - lastBattleVoiceEndedAt > 36000)) {
        spokenInCycle.clear();
      }

      // Никогда не даём говорить тому же персонажу два раза подряд (даже если его КД истёк!)
      if (speakerKey === lastBattleSpeaker) {
        return false;
      }

      // Если этот персонаж уже говорил в текущем круге, а кто-то из других активных ещё нет — ждём их очереди!
      if (spokenInCycle.has(speakerKey) && activeSpeakers.some((k) => !spokenInCycle.has(k))) {
        return false;
      }
    } else {
      // Когда на поле только главная бабка одна — соблюдаем её личный КД
      if (!isFirstEver && now - (speakerLastSpokeAt[speakerKey] || 0) < perHeroCd) {
        return false;
      }
    }

    // 4. Личный КД и шанс реплики (при самом первом запуске героя и на боссе — 100% шанс!)
    if (!isFirstEver && !hasBoss) {
      if (now - (speakerLastSpokeAt[speakerKey] || 0) < perHeroCd) {
        return false;
      }
      const chance = opts.chance !== undefined ? opts.chance : 0.6;
      if (Math.random() > chance) {
        return false;
      }
    }

    // Воспроизводим чистую реплику!
    lastBattleVoiceStartedAt = now;
    lastBattleSpeaker = speakerKey;
    speakerLastSpokeAt[speakerKey] = now;
    spokenInCycle.add(speakerKey);
    speakerHeardFirst.add(speakerKey);

    try {
      audioEl.currentTime = 0;
      audioEl.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  function maybePlayGrannyVoice(force = false) {
    if (!isVoicesEnabled()) return;
    let pickIdx = Math.floor(Math.random() * voiceClips.length);
    if (voiceClips.length > 1 && pickIdx === nextVoiceIdx) {
      pickIdx = (pickIdx + 1) % voiceClips.length;
    }
    const clip = voiceClips[pickIdx];
    const played = tryPlayBattleVoice('granny', clip, {
      perHeroCd: 15000,
      chance: force ? 1.0 : 0.45,
    });
    if (played) {
      nextVoiceIdx = pickIdx;
    }
  }

  // Анти-спам таймеры для частых звуков (клик, попадание, монеты, взрывы)
  const sfxLastTime = {};
  function allowSfx(key, minGapMs) {
    if (!isSfxEnabled()) return false;
    const now = performance.now();
    if (now - (sfxLastTime[key] || 0) < minGapMs) return false;
    sfxLastTime[key] = now;
    return true;
  }

  function ensureAudio() {
    if (!isSfxEnabled()) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        audioCtx = new AC();
        // Мастер-компрессор для всех SFX: звуки атак звучат громко, сочно и плотно без хрипа!
        sfxCompressor = audioCtx.createDynamicsCompressor();
        sfxCompressor.threshold.setValueAtTime(-14, audioCtx.currentTime);
        sfxCompressor.knee.setValueAtTime(18, audioCtx.currentTime);
        sfxCompressor.ratio.setValueAtTime(6, audioCtx.currentTime);
        sfxCompressor.attack.setValueAtTime(0.004, audioCtx.currentTime);
        sfxCompressor.release.setValueAtTime(0.14, audioCtx.currentTime);
        sfxCompressor.connect(audioCtx.destination);
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function getSfxOut(ac) {
    return sfxCompressor || ac.destination;
  }

  function playTone(freq, endFreq, duration, type = 'triangle', volume = 0.14, delay = 0) {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t0 = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(volume, t0 + Math.min(0.012, duration * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

      osc.connect(gain);
      gain.connect(getSfxOut(ac));
      osc.start(t0);
      osc.stop(t0 + duration + 0.01);
    } catch {
      // ignore audio errors
    }
  }

  function sfxShoot() {
    if (!allowSfx('shoot', 75)) return;
    // Чёткий звонкий свист-бросок спицы «фьють!»
    playTone(620, 290, 0.07, 'triangle', 0.12);
    playFilteredNoise(2400, 1100, 0.055, 'bandpass', 1.8, 0.16, 0);
  }
  function sfxHit() {
    if (!allowSfx('hit', 75)) return;
    // Сочный плотный «шлёп-тук» попадания
    playTone(210, 88, 0.06, 'triangle', 0.13);
    playFilteredNoise(1600, 700, 0.045, 'bandpass', 1.6, 0.14, 0);
  }
  function sfxZombieDie() {
    if (!allowSfx('die', 100)) return;
    playTone(260, 68, 0.17, 'sawtooth', 0.13);
    playFilteredNoise(900, 260, 0.14, 'lowpass', 1.0, 0.16, 0);
  }
  function sfxCoin() {
    if (!allowSfx('coin', 70)) return;
    playTone(940, 1420, 0.09, 'sine', 0.14);
    playTone(1420, 1880, 0.08, 'sine', 0.09, 0.04);
  }
  function sfxGrannyHurt() {
    if (!allowSfx('hurt', 150)) return;
    playTone(155, 52, 0.16, 'sawtooth', 0.18);
  }
  function sfxGameOver() {
    if (!isSfxEnabled()) return;
    playTone(260, 72, 0.6, 'sawtooth', 0.22);
  }
  function sfxBuy() {
    if (!isSfxEnabled()) return;
    playTone(620, 940, 0.09, 'triangle', 0.16);
    playTone(940, 1320, 0.12, 'sine', 0.15, 0.075);
  }
  function sfxSteal() {
    if (!allowSfx('steal', 170)) return;
    playTone(540, 210, 0.14, 'sawtooth', 0.15);
    playTone(380, 150, 0.13, 'square', 0.12, 0.08);
  }
  function sfxEnemyThrow() {
    if (!allowSfx('throw', 140)) return;
    playTone(460, 780, 0.12, 'sine', 0.13);
  }

  // ===== Сочные ГРОМКИЕ Foley-звуки атак всех бабок (шорох долларов, «фыыышшш» ветер, шипение/треск кофе, крылья совы!) =====
  function playFilteredNoise(freqStart, freqEnd, duration, filterType = 'bandpass', Q = 1.6, volume = 0.35, delay = 0) {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const t0 = ac.currentTime + delay;
      const src = ac.createBufferSource();
      src.buffer = getNoiseBuffer(ac);
      const flt = ac.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(Math.max(60, freqStart), t0);
      flt.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), t0 + duration);
      if (filterType === 'bandpass') flt.Q.value = Q;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(volume, t0 + Math.min(0.035, duration * 0.22));
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
      src.connect(flt);
      flt.connect(gain);
      gain.connect(getSfxOut(ac));
      src.start(t0);
      src.stop(t0 + duration + 0.02);
    } catch {
      // ignore
    }
  }

  function sfxOwlSwoop() {
    if (!allowSfx('owl', 150)) return;
    // Отчётливые воздушные взмахи крыльев совы «фвввух-фвввух!» + свист пикирования
    playFilteredNoise(540, 190, 0.20, 'lowpass', 1.0, 0.42, 0);
    playFilteredNoise(620, 210, 0.18, 'lowpass', 1.0, 0.38, 0.17);
    playTone(680, 340, 0.18, 'triangle', 0.14);
  }

  function sfxOwlGrab(isBoss = false) {
    if (!allowSfx('owlgrab', 110)) return;
    if (isBoss) {
      // Мощный удар когтей по боссу + треск
      playFilteredNoise(2600, 680, 0.20, 'bandpass', 1.6, 0.45, 0);
      playTone(240, 78, 0.18, 'sawtooth', 0.22);
    } else {
      // Хват когтями «швик!» + весёлый подъём врага в небо!
      playFilteredNoise(2100, 850, 0.13, 'bandpass', 1.8, 0.36, 0);
      playTone(340, 920, 0.26, 'sine', 0.18);
    }
  }

  function sfxDollarBurn() {
    if (!allowSfx('dburn', 160)) return;
    // Отчётливый хруст/шорох сминаемого доллара + вспышка пламени и треск бумаги!
    playFilteredNoise(2900, 1300, 0.14, 'bandpass', 1.6, 0.42, 0);
    playFilteredNoise(3400, 1100, 0.15, 'bandpass', 1.5, 0.40, 0.12);
    playFilteredNoise(1500, 380, 0.32, 'bandpass', 1.2, 0.46, 0.24);
    // Огненный треск угольков
    playFilteredNoise(4600, 2200, 0.04, 'highpass', 1.0, 0.28, 0.28);
    playFilteredNoise(5000, 2500, 0.04, 'highpass', 1.0, 0.26, 0.38);
    playTone(220, 440, 0.22, 'triangle', 0.14, 0.12);
  }

  function sfxDollarWhoosh() {
    if (!allowSfx('dwhoosh', 180)) return;
    // Мощный вихрь-ветер «фффыыыыышшшш!» + слышимый шорох разлетающейся пачки долларов!
    playFilteredNoise(320, 1750, 0.38, 'bandpass', 1.8, 0.52, 0);
    playFilteredNoise(1650, 420, 0.42, 'bandpass', 1.6, 0.48, 0.28);
    // Характерный бумажный шорох пачки купюр
    playFilteredNoise(3600, 1800, 0.13, 'bandpass', 1.4, 0.34, 0.06);
    playFilteredNoise(3200, 1600, 0.13, 'bandpass', 1.4, 0.34, 0.20);
    playFilteredNoise(3000, 1400, 0.14, 'bandpass', 1.4, 0.32, 0.34);
  }

  function sfxDollarHit() {
    if (!allowSfx('dhit', 90)) return;
    // Чёткий хлопок купюры + короткий огненный треск «шлёп-чшш!»
    playFilteredNoise(2700, 900, 0.11, 'bandpass', 1.6, 0.34, 0);
    playFilteredNoise(4500, 2200, 0.04, 'highpass', 1.0, 0.22, 0.03);
    playTone(310, 140, 0.06, 'triangle', 0.11);
  }

  function sfxCoffeeThrow() {
    if (!allowSfx('cthrow', 130)) return;
    // Сочный булькающий бросок горячего кофе
    playTone(300, 680, 0.11, 'sine', 0.16);
    playFilteredNoise(1400, 2400, 0.11, 'bandpass', 2.0, 0.22, 0.02);
  }

  function sfxCoffeeSplash() {
    if (!allowSfx('csplash', 100)) return;
    // Отчётливое шипение и треск кипящего кофе на зомби «пшшш-тррск!»
    playFilteredNoise(2900, 950, 0.22, 'bandpass', 1.3, 0.42, 0);
    playFilteredNoise(4800, 2400, 0.05, 'highpass', 1.0, 0.28, 0.02);
    playFilteredNoise(4200, 2000, 0.05, 'highpass', 1.0, 0.26, 0.08);
    playFilteredNoise(5200, 2600, 0.04, 'highpass', 1.0, 0.22, 0.14);
    playTone(250, 115, 0.09, 'triangle', 0.13);
  }

  function sfxCoffeeBuff() {
    if (!allowSfx('cbuff', 180)) return;
    // Звонкий «дзынь!» кружки + тёплый аккорд бодрости
    playTone(620, 980, 0.15, 'triangle', 0.18);
    playTone(940, 1400, 0.18, 'sine', 0.16, 0.07);
  }

  function sfxCaneHit(isRage = false) {
    if (!allowSfx('cane', isRage ? 85 : 130)) return;
    // Сочный свист трости + деревянный «БАМ-ХРЯСЬ!» по зомби!
    playFilteredNoise(isRage ? 2100 : 1500, 520, 0.11, 'bandpass', 1.6, isRage ? 0.42 : 0.32, 0);
    playTone(isRage ? 240 : 185, 62, 0.11, 'triangle', isRage ? 0.24 : 0.18, 0.02);
  }

  function sfxRageStun() {
    if (!allowSfx('ragestun', 200)) return;
    // Мощная ударная волна оглушения «СКОЛЬКО?!» — басовый толчок + звонкий шок!
    playTone(170, 38, 0.36, 'sawtooth', 0.26, 0);
    playTone(880, 440, 0.28, 'triangle', 0.18, 0.04);
    playFilteredNoise(1400, 260, 0.35, 'bandpass', 1.5, 0.46, 0);
  }
  let noiseBuffer = null;
  function getNoiseBuffer(ac) {
    if (noiseBuffer) return noiseBuffer;
    const len = ac.sampleRate * 0.6;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
    return buf;
  }

  function sfxRocketFall() {
    if (!allowSfx('rfall', 170)) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1060, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.55);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.07);
      gain.gain.exponentialRampToValueAtTime(0.015, now + 0.55);
      osc.connect(gain);
      gain.connect(getSfxOut(ac));
      osc.start(now);
      osc.stop(now + 0.57);

      playFilteredNoise(1500, 420, 0.52, 'bandpass', 2.0, 0.22, 0);
    } catch {
      // ignore
    }
  }

  function sfxExplosion() {
    if (!allowSfx('boom', 120)) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      // Сочный басовый взрыв через компрессор — мощный и чистый!
      const sub = ac.createOscillator();
      const subGain = ac.createGain();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(145, now);
      sub.frequency.exponentialRampToValueAtTime(30, now + 0.42);
      subGain.gain.setValueAtTime(0.32, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      sub.connect(subGain);
      subGain.connect(getSfxOut(ac));
      sub.start(now);
      sub.stop(now + 0.46);

      playFilteredNoise(1150, 95, 0.48, 'lowpass', 1.0, 0.36, 0);
    } catch {
      // ignore
    }
  }

  function sfxBuildUpgrade(isNewStage = false) {
    if (!allowSfx('build', 90)) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      // Два сочных удара деревянным молотком + звонкий аккорд стройки!
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.085;
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(210 + i * 45, t);
        osc.frequency.exponentialRampToValueAtTime(85, t + 0.07);
        g.gain.setValueAtTime(0.28, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        osc.connect(g);
        g.connect(getSfxOut(ac));
        osc.start(t);
        osc.stop(t + 0.09);
      }
      const notes = isNewStage ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];
      notes.forEach((freq, idx) => {
        const t = now + 0.14 + idx * 0.075;
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(isNewStage ? 0.24 : 0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + (isNewStage ? 0.36 : 0.22));
        osc.connect(g);
        g.connect(getSfxOut(ac));
        osc.start(t);
        osc.stop(t + (isNewStage ? 0.38 : 0.24));
      });
    } catch {
      // ignore
    }
  }

  function sfxDeputySummon() {
    if (!allowSfx('deputy', 260)) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      // Яркая двухтоновая депутатская мигалка-сирена «ВИУ-ВИУ!» + щелчок мегафона
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sawtooth';
      const filt = ac.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(1250, now);
      filt.Q.setValueAtTime(2.2, now);

      osc.frequency.setValueAtTime(640, now);
      osc.frequency.linearRampToValueAtTime(980, now + 0.14);
      osc.frequency.linearRampToValueAtTime(620, now + 0.28);
      osc.frequency.linearRampToValueAtTime(1020, now + 0.42);
      osc.frequency.linearRampToValueAtTime(660, now + 0.56);

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.03);
      g.gain.setValueAtTime(0.22, now + 0.46);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

      osc.connect(filt);
      filt.connect(g);
      g.connect(getSfxOut(ac));
      osc.start(now);
      osc.stop(now + 0.6);
    } catch {
      // ignore
    }
  }

  function sfxButtSlam() {
    if (!allowSfx('buttslam', 300)) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      // 1. Тяжеленный басовый ШЛЁП-ЗЕМЛЕТРЯСЕНИЕ по земле!
      const sub = ac.createOscillator();
      const subG = ac.createGain();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(165, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.45);
      subG.gain.setValueAtTime(0.45, now);
      subG.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      sub.connect(subG);
      subG.connect(getSfxOut(ac));
      sub.start(now);
      sub.stop(now + 0.5);

      // 2. Комичный пружинистый «БОИНГ-БУМ!» от посадки босса!
      const boing = ac.createOscillator();
      const boingG = ac.createGain();
      boing.type = 'sine';
      boing.frequency.setValueAtTime(220, now + 0.04);
      boing.frequency.exponentialRampToValueAtTime(95, now + 0.16);
      boing.frequency.exponentialRampToValueAtTime(175, now + 0.28);
      boing.frequency.exponentialRampToValueAtTime(75, now + 0.42);
      boingG.gain.setValueAtTime(0.24, now + 0.04);
      boingG.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      boing.connect(boingG);
      boingG.connect(getSfxOut(ac));
      boing.start(now + 0.04);
      boing.stop(now + 0.46);

      // 3. Грохот кирпичной крошки и ударной волны
      playFilteredNoise(680, 75, 0.5, 'lowpass', 1.2, 0.38, 0);
    } catch {
      // ignore
    }
  }

  function sfxCrystal() {
    if (!allowSfx('crystal', 120)) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const notes = [880, 1174.66, 1567.98, 2093];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.06;
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        osc.connect(g);
        g.connect(getSfxOut(ac));
        osc.start(t);
        osc.stop(t + 0.34);
      });
    } catch {
      // ignore
    }
  }

  let gachaSfxBus = null;

  function getGachaSfxOut(ac) {
    if (!gachaSfxBus) {
      gachaSfxBus = ac.createGain();
      gachaSfxBus.gain.setValueAtTime(1.0, ac.currentTime);
      gachaSfxBus.connect(getSfxOut(ac));
    }
    return gachaSfxBus;
  }

  function stopAllGachaAudio() {
    stopHeroDialogue();
    if (gachaSfxBus && audioCtx) {
      const oldBus = gachaSfxBus;
      gachaSfxBus = null;
      try {
        const now = audioCtx.currentTime;
        oldBus.gain.cancelScheduledValues(now);
        oldBus.gain.setValueAtTime(oldBus.gain.value, now);
        oldBus.gain.linearRampToValueAtTime(0.0001, now + 0.035);
        setTimeout(() => {
          try { oldBus.disconnect(); } catch { /* ignore */ }
        }, 60);
      } catch {
        try { oldBus.disconnect(); } catch { /* ignore */ }
      }
    }
  }

  function sfxGachaCatPlay(isHighRarity = false) {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const out = getGachaSfxOut(ac);
      // Милый игривый «мяу-перезвон» кошки, играющей с клубком
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.28);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.34);

      if (isHighRarity) {
        // Магический звоночек предвкушения (когда у кошки сверкают глазки!)
        [1046.5, 1318.5, 1567.98].forEach((freq, i) => {
          const t = now + 0.45 + i * 0.09;
          const o2 = ac.createOscillator();
          const g2 = ac.createGain();
          o2.type = 'sine';
          o2.frequency.setValueAtTime(freq, t);
          g2.gain.setValueAtTime(0.13, t);
          g2.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
          o2.connect(g2);
          g2.connect(out);
          o2.start(t);
          o2.stop(t + 0.32);
        });
      }
    } catch {
      // ignore
    }
  }

  function sfxGachaCatBat() {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const out = getGachaSfxOut(ac);
      // Мягкий «шлёп!» лапки + восходящий свист летящего клубка в дверной проём
      const pop = ac.createOscillator();
      const gp = ac.createGain();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(240, now);
      pop.frequency.exponentialRampToValueAtTime(620, now + 0.09);
      gp.gain.setValueAtTime(0.22, now);
      gp.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      pop.connect(gp);
      gp.connect(out);
      pop.start(now);
      pop.stop(now + 0.14);

      const whoosh = ac.createOscillator();
      const gw = ac.createGain();
      whoosh.type = 'triangle';
      whoosh.frequency.setValueAtTime(340, now + 0.05);
      whoosh.frequency.exponentialRampToValueAtTime(980, now + 0.52);
      gw.gain.setValueAtTime(0.001, now + 0.05);
      gw.gain.linearRampToValueAtTime(0.14, now + 0.18);
      gw.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      whoosh.connect(gw);
      gw.connect(out);
      whoosh.start(now + 0.05);
      whoosh.stop(now + 0.58);
    } catch {
      // ignore
    }
  }

  function sfxGachaDoorBoom(rarity = 'rare') {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const out = getGachaSfxOut(ac);
      const isLeg = rarity === 'legendary' || rarity === 'ancient';
      const isSuper = rarity === 'super_epic';
      const high = isLeg || isSuper || rarity === 'epic';
      const dur = isLeg ? 1.8 : isSuper ? 1.4 : high ? 1.1 : 0.85;

      // Драматический удар за дверью + нарастающий магический гул!
      const boom = ac.createOscillator();
      const gb = ac.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(isLeg ? 165 : high ? 140 : 115, now);
      boom.frequency.exponentialRampToValueAtTime(isLeg ? 34 : 44, now + 0.55);
      gb.gain.setValueAtTime(isLeg ? 0.38 : high ? 0.3 : 0.22, now);
      gb.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      boom.connect(gb);
      gb.connect(out);
      boom.start(now);
      boom.stop(now + 0.65);

      // Нарастающий свип-интрига перед ВАУ-вспышкой (своя длительность под каждую редкость!)
      const sweep = ac.createOscillator();
      const gs = ac.createGain();
      sweep.type = isLeg ? 'sawtooth' : high ? 'triangle' : 'sine';
      sweep.frequency.setValueAtTime(isLeg ? 180 : 230, now + 0.1);
      sweep.frequency.exponentialRampToValueAtTime(isLeg ? 1480 : isSuper ? 1160 : high ? 920 : 660, now + dur);
      gs.gain.setValueAtTime(0.001, now + 0.1);
      gs.gain.linearRampToValueAtTime(isLeg ? 0.14 : high ? 0.11 : 0.08, now + dur * 0.92);
      gs.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.05);
      sweep.connect(gs);
      gs.connect(out);
      sweep.start(now + 0.1);
      sweep.stop(now + dur + 0.08);
    } catch {
      // ignore
    }
  }

  function sfxGachaUpgradeFlash() {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const out = getGachaSfxOut(ac);
      // Яркий хрустально-розовый прорыв Супер-Эпика!
      [659.25, 987.77, 1318.51, 1975.53].forEach((freq, i) => {
        const t = now + i * 0.045;
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    } catch {
      // ignore
    }
  }

  function sfxGachaLegendThunder(intensity = 0.5) {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const out = getGachaSfxOut(ac);
      // Треск золотой молнии + низкий раскат грома во время легендарного землетрясения!
      const len = Math.floor(ac.sampleRate * 0.14);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600 + intensity * 1400, now);
      bp.Q.value = 1.4;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.14 + intensity * 0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      src.connect(bp);
      bp.connect(g);
      g.connect(out);
      src.start(now);

      const sub = ac.createOscillator();
      const gs = ac.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(110 + intensity * 40, now);
      sub.frequency.exponentialRampToValueAtTime(38, now + 0.18);
      gs.gain.setValueAtTime(0.16 + intensity * 0.12, now);
      gs.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      sub.connect(gs);
      gs.connect(out);
      sub.start(now);
      sub.stop(now + 0.22);
    } catch {
      // ignore
    }
  }

  function sfxGachaReveal(rarity = 'rare') {
    if (!allowSfx('gacha', 120)) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const out = getGachaSfxOut(ac);
      const isLeg = rarity === 'legendary' || rarity === 'ancient';
      if (isLeg) {
        // Грандиозный басовый удар суперновой!
        const sub = ac.createOscillator();
        const gs = ac.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(150, now);
        sub.frequency.exponentialRampToValueAtTime(32, now + 0.65);
        gs.gain.setValueAtTime(0.38, now);
        gs.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
        sub.connect(gs);
        gs.connect(out);
        sub.start(now);
        sub.stop(now + 0.75);
      }
      const notes =
        isLeg
          ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0]
          : rarity === 'super_epic'
            ? [493.88, 622.25, 739.99, 987.77, 1244.51, 1479.98]
            : rarity === 'epic'
              ? [440, 554.37, 659.25, 880, 1108.73]
              : [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.058;
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = isLeg || rarity === 'super_epic' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(isLeg ? 0.27 : 0.19, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + (isLeg ? 0.75 : 0.55));
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + (isLeg ? 0.78 : 0.58));
      });
    } catch {
      // ignore
    }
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
      // На телефоне сразу пытаемся автоматически перевернуть экран горизонтально!
      if (isMobilePortrait()) {
        tryLockLandscapeFullscreen();
      }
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
  let wavesStopped = false;
  let portraitDismissed = false;
  let hoveredZombieId = null;
  let rafId = null;
  let lastFrameTime = 0;

  // Автоповорот экрана в горизонтальный режим на телефонах + пауза пока телефон вертикально
  function isMobilePortrait() {
    const isTouchOrSmall =
      window.matchMedia('(pointer: coarse)').matches || Math.min(window.innerWidth, window.innerHeight) <= 600;
    return isTouchOrSmall && window.innerHeight > window.innerWidth;
  }

  function updateRotateOverlay() {
    if (!rotateOverlay) return;
    const shouldShow = gameRunning && !portraitDismissed && isMobilePortrait();
    rotateOverlay.classList.toggle('hidden', !shouldShow);
  }

  async function tryLockLandscapeFullscreen() {
    const el = document.documentElement;
    try {
      if (!document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (!document.webkitFullscreenElement && el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } catch {
      // ignore if browser blocks fullscreen
    }
    try {
      if (screen.orientation && typeof screen.orientation.lock === 'function') {
        await screen.orientation.lock('landscape');
      }
    } catch {
      // iOS Safari / desktop browsers don't allow JS orientation lock without rotating device
    }
    setTimeout(() => {
      resizeCanvas();
      updateRotateOverlay();
    }, 180);
  }

  if (btnAutoLandscape) {
    btnAutoLandscape.addEventListener('click', () => {
      tryLockLandscapeFullscreen();
    });
  }
  if (btnSkipRotate) {
    btnSkipRotate.addEventListener('click', () => {
      portraitDismissed = true;
      updateRotateOverlay();
      resizeCanvas();
    });
  }

  // Система комбо: чем чаще кликаешь — тем выше множитель урона!
  let comboEnergy = 0; // 0..100
  let clickTimestamps = [];
  let autoShootTimer = 0;

  // ===== Переработанный баланс улучшений в Лавке Бабки =====
  const UPGRADE_DEFS = [
    {
      id: 'sharp_needles',
      iconKey: 'needles',
      title: 'Заточенные спицы',
      baseCost: 35,
      growth: 1.36,
      linearCost: 25,
      maxLevel: 120,
      describe: (lvl) =>
        `Урон клика: ${formatNum(getClickDamageForLevel(lvl))} -> ${formatNum(getClickDamageForLevel(lvl + 1))}`,
    },
    {
      id: 'auto_yarn',
      iconKey: 'yarn',
      title: 'Клубок авто-стрельбы',
      baseCost: 80,
      growth: 1.38,
      linearCost: 45,
      maxLevel: 80,
      describe: (lvl) =>
        lvl === 0
          ? 'Бабка сама запускает спицы в ближайшего зомби каждую секунду'
          : `Авто-спицы: ${getAutoFireRate(lvl).toFixed(1)}/с по ${formatNum(getAutoNeedleDamage(lvl))} урона`,
    },
    {
      id: 'hot_tea',
      iconKey: 'tea',
      title: 'Горячий чай с малиной',
      baseCost: 90,
      growth: 1.48,
      linearCost: 0,
      maxLevel: 15,
      describe: (lvl) =>
        `Ярость растёт быстрее и держится дольше, макс. комбо: x${(3.2 + lvl * 0.4).toFixed(1)} -> x${(3.2 + (lvl + 1) * 0.4).toFixed(1)}`,
    },
    {
      id: 'heavy_needles',
      iconKey: 'slipper',
      title: 'Тяжёлые спицы',
      baseCost: 75,
      growth: 1.42,
      linearCost: 0,
      maxLevel: 15,
      describe: (lvl) =>
        `Отброс +${(lvl + 1) * 3} и шанс супер-крита x2.0: ${lvl * 3}% -> ${(lvl + 1) * 3}%`,
    },
    {
      id: 'piggy_bank',
      iconKey: 'piggy',
      title: 'Бабушкина копилка',
      baseCost: 120,
      growth: 1.55,
      linearCost: 0,
      maxLevel: 15,
      describe: (lvl) =>
        `+20% монет со всех зомби и боссов (сейчас бонус: +${lvl * 20}%)`,
    },
    {
      id: 'warm_shawl',
      iconKey: 'shawl',
      title: 'Тёплая шаль',
      baseCost: 55,
      growth: 1.36,
      linearCost: 30,
      maxLevel: 80,
      describe: (lvl) =>
        `Макс. HP: ${formatNum(getShawlMaxHp(lvl))} -> ${formatNum(getShawlMaxHp(lvl + 1))} (+30% лечение)`,
    },
  ];

  function getUpgradeLevel(id) {
    return Math.max(0, Math.floor(Number((state.upgrades && state.upgrades[id]) || 0)));
  }

  function getUpgradeCost(def, lvl) {
    return Math.round(def.baseCost * Math.pow(def.growth, lvl) + lvl * (def.linearCost || 0));
  }

  function getClickDamageForLevel(lvl = getUpgradeLevel('sharp_needles')) {
    return Math.max(3, Math.round((3 + lvl * 0.85) * Math.pow(1.236, lvl)));
  }

  function getShawlMaxHp(lvl = getUpgradeLevel('warm_shawl')) {
    return Math.round(115 * Math.pow(1.182, lvl) + lvl * 35) + getDachaHpBonus();
  }

  function getHealJamCost() {
    return Math.max(25, Math.round(calcZombieCoinReward() * 4.0));
  }

  function getAutoFireRate(lvl = getUpgradeLevel('auto_yarn')) {
    if (lvl <= 0) return 0;
    return Math.min(7.0, 0.95 + (lvl - 1) * 0.2);
  }

  function getAutoNeedleDamage(lvl = getUpgradeLevel('auto_yarn')) {
    if (lvl <= 0) return 0;
    return Math.max(
      2,
      Math.round((2 + lvl * 0.8) * Math.pow(1.21, Math.max(0, lvl - 1)) + state.clickDamage * 0.28)
    );
  }

  function getCoinBonusMultiplier() {
    const yb = getActiveYardBonuses();
    return (1 + getUpgradeLevel('piggy_bank') * 0.2) * yb.coinMult;
  }

  function getKnockbackBonus() {
    return getUpgradeLevel('heavy_needles') * 3;
  }

  function getSuperCritChance() {
    const yb = getActiveYardBonuses();
    return Math.min(0.62, getUpgradeLevel('heavy_needles') * 0.03 + yb.critAdd);
  }

  // ===== Система поэтапной эволюции Дачи (5 полноразмерных стадий в натуральном масштабе!) =====
  const DACHA_MAX_LEVEL = 60;
  const DACHA_TIERS = [
    { tier: 1, minLvl: 0,  name: 'Скромная дачка',     shortNext: 'Стены и окна', dmgBonusPct: 0,  spriteKey: null },
    { tier: 2, minLvl: 6,  name: 'Новые стены и окна', shortNext: 'Крыша и печь', dmgBonusPct: 8,  spriteKey: 'tier2' },
    { tier: 3, minLvl: 14, name: 'Кирпичная дача',     shortNext: '2-й этаж',     dmgBonusPct: 18, spriteKey: 'tier3' },
    { tier: 4, minLvl: 24, name: 'Двухэтажный терем',  shortNext: 'Усадьба',      dmgBonusPct: 30, spriteKey: 'tier4' },
    { tier: 5, minLvl: 38, name: 'Роскошная усадьба',  shortNext: null,           dmgBonusPct: 45, spriteKey: 'tier5' },
  ];

  function getDachaLevel() {
    return getUpgradeLevel('dacha_lvl');
  }

  function getDachaTierInfo(lvl = getDachaLevel()) {
    let cur = DACHA_TIERS[0];
    let next = DACHA_TIERS[1] || null;
    for (let i = 0; i < DACHA_TIERS.length; i++) {
      if (lvl >= DACHA_TIERS[i].minLvl) {
        cur = DACHA_TIERS[i];
        next = DACHA_TIERS[i + 1] || null;
      }
    }
    return { cur, next };
  }

  function getDachaUpgradeCost(lvl = getDachaLevel()) {
    // Честная долгосрочная кривая: ремонт стен на ~12 волне, крыша на ~25, 2-й этаж на ~42, роскошная усадьба на ~60+!
    return Math.round(240 * Math.pow(1.42, lvl) + lvl * 180);
  }

  function getDachaHpBonus(lvl = getDachaLevel()) {
    if (lvl <= 0) return 0;
    return Math.round(80 * Math.pow(1.19, lvl - 1) + lvl * 55);
  }

  function getDachaArmor(lvl = getDachaLevel()) {
    return Math.min(0.32, lvl * 0.0085);
  }

  function getDachaRegenPctPerSec(lvl = getDachaLevel()) {
    if (lvl <= 0) return 0;
    return Math.min(2.6, 0.35 + lvl * 0.065);
  }

  let dachaUpgradeFlash = 0;
  let dachaPrevStageImg = null;
  let dachaFadeTimer = 0;
  let dachaBtnHovered = false;
  let dachaBtnRect = { x: 12, y: 100, w: 112, h: 54 };

  function getDachaBgImageForTier(tierNum) {
    if (tierNum >= 2 && window.SPRITES.dachaTiers) {
      const img = window.SPRITES.dachaTiers[`tier${tierNum}`];
      if (img) return img;
    }
    return window.SPRITES.background;
  }

  function upgradeDacha() {
    const lvl = getDachaLevel();
    if (lvl >= DACHA_MAX_LEVEL) return;
    const cost = getDachaUpgradeCost(lvl);
    if (state.coins < cost) return;

    const prevTier = getDachaTierInfo(lvl).cur.tier;
    const prevImg = getDachaBgImageForTier(prevTier);
    state.coins -= cost;
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
    state.upgrades.dacha_lvl = lvl + 1;

    const newInfo = getDachaTierInfo(lvl + 1);
    const evolved = newInfo.cur.tier > prevTier;
    if (evolved) {
      dachaPrevStageImg = prevImg;
      dachaFadeTimer = 0.9;
    }

    applyUpgradeStats(true);
    dachaUpgradeFlash = evolved ? 1.5 : 0.75;
    screenShake = Math.min(14, screenShake + (evolved ? 9 : 3.5));
    sfxBuildUpgrade(evolved);

    // Строительные искры и щепки вокруг дачи!
    const bx = bgRect.x + bgRect.w * 0.14;
    const by = bgRect.y + bgRect.h * 0.44;
    const count = evolved ? 32 : 14;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * (evolved ? 230 : 140);
      particles.push({
        x: bx + (Math.random() - 0.5) * 90,
        y: by + (Math.random() - 0.5) * 90,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        size: evolved ? 6 + Math.random() * 5 : 4 + Math.random() * 3,
        color: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#fb923c' : '#fff5dc',
        life: evolved ? 0.95 : 0.55,
        maxLife: evolved ? 0.95 : 0.55,
      });
    }

    floatingTexts.push({
      x: Math.max(120, bx + 20),
      y: Math.max(92, by - 45),
      text: evolved
        ? `НОВАЯ ДАЧА: ${newInfo.cur.name.toUpperCase()}!`
        : `ДАЧА УР. ${lvl + 2}! +HP +Броня`,
      color: '#fde047',
      size: evolved ? 22 : 17,
      vy: -36,
      life: evolved ? 2.1 : 1.15,
      maxLife: evolved ? 2.1 : 1.15,
    });

    updateHUD();
    if (!shopModal.classList.contains('hidden')) renderShop();
    markDirty(true);
  }

  // ===== 3 слота под дачные постройки вдоль участка + 6 уникальных предметов =====
  const PROP_SLOT_COUNT = 3;
  const PROP_DEFS = [
    {
      id: 'prop_bench',
      code: 1,
      iconKey: 'bench',
      name: 'Бабкина лавочка',
      role: 'Ускорение КД и Ярости',
      baseCost: 170,
      growth: 1.38,
      maxLevel: 40,
      previewImg: '/assets/prop-bench.png',
      desc: 'Легендарная лавочка с семечками! Ускоряет перезарядку (КД) всех бабок-помощниц и замедляет спад Ярости вязания.',
      stats: (lvl) => {
        const safe = Math.max(1, lvl);
        return {
          cdBonusPct: Math.min(30, 10 + Math.floor((safe - 1) * 1.1)),
          comboSlowPct: Math.min(45, 18 + Math.floor((safe - 1) * 1.4)),
        };
      },
    },
    {
      id: 'prop_samovar',
      code: 2,
      iconKey: 'samovar',
      name: 'Пузатый самовар',
      role: 'Регулярное лечение отряда',
      baseCost: 200,
      growth: 1.38,
      maxLevel: 40,
      previewImg: '/assets/prop-samovar.png',
      desc: 'Кипит с баранками и горячим чаем! Регулярно подлечивает главную бабку и заметно ускоряет лечение Яростной бабки на слоте.',
      stats: (lvl) => {
        const safe = Math.max(1, lvl);
        return {
          healPct: Math.min(9, 3.2 + (safe - 1) * 0.28),
          interval: Math.max(4.2, 6.6 - (safe - 1) * 0.1),
          tankHealBonusPct: Math.min(45, 15 + Math.floor((safe - 1) * 1.5)),
        };
      },
    },
    {
      id: 'prop_scarecrow',
      code: 3,
      iconKey: 'scarecrow',
      name: 'Дачное пугало',
      role: 'Замедление и ослабление зомби',
      baseCost: 220,
      growth: 1.38,
      maxLevel: 40,
      previewImg: '/assets/prop-scarecrow.png',
      desc: 'Пугает зомби в ушанке и телогрейке! Все зомби на дорожке идут медленнее и бьют слабее.',
      stats: (lvl) => {
        const safe = Math.max(1, lvl);
        return {
          slowPct: Math.min(26, 10 + Math.floor((safe - 1) * 0.85)),
          weakenPct: Math.min(22, 8 + Math.floor((safe - 1) * 0.7)),
        };
      },
    },
    {
      id: 'prop_barrels',
      code: 4,
      iconKey: 'barrel',
      name: 'Бочка с солениями',
      role: 'Бонус монет + золотой доход',
      baseCost: 210,
      growth: 1.39,
      maxLevel: 40,
      previewImg: '/assets/prop-barrels.png',
      desc: 'Огурчики и помидорки на продажу! Увеличивает монеты со всех зомби и боссов, а из бочки сама выпрыгивает золотая монета.',
      stats: (lvl) => {
        const safe = Math.max(1, lvl);
        return {
          coinBonusPct: Math.min(60, 15 + Math.floor((safe - 1) * 2.2)),
          dropInterval: Math.max(4.8, 8.2 - (safe - 1) * 0.14),
        };
      },
    },
    {
      id: 'prop_mangal',
      code: 5,
      iconKey: 'mangal',
      name: 'Боевой мангал',
      role: 'Шанс крита + урон по боссам',
      baseCost: 250,
      growth: 1.39,
      maxLevel: 40,
      previewImg: '/assets/prop-mangal.png',
      desc: 'Аромат шашлыка заряжает отряд! Даёт бонус к шансу супер-крита спиц и усиливает весь урон по БОССАМ.',
      stats: (lvl) => {
        const safe = Math.max(1, lvl);
        return {
          critPct: Math.min(22, 6 + Math.floor((safe - 1) * 0.85)),
          bossDmgPct: Math.min(48, 15 + Math.floor((safe - 1) * 1.7)),
        };
      },
    },
    {
      id: 'prop_thorns',
      code: 6,
      iconKey: 'thorn',
      name: 'Колючий крыжовник',
      role: 'Урон команды + ответные шипы',
      baseCost: 240,
      growth: 1.39,
      maxLevel: 40,
      previewImg: '/assets/prop-thorns.png',
      desc: 'Колючие дачные заросли! Увеличивают урон спиц и всех бабок, а зомби при каждом ударе колются и получают урон обратно.',
      stats: (lvl) => {
        const safe = Math.max(1, lvl);
        return {
          dmgBonusPct: Math.min(36, 10 + Math.floor((safe - 1) * 1.3)),
          thornsPct: Math.min(45, 16 + Math.floor((safe - 1) * 1.4)),
        };
      },
    },
  ];

  const propSlotRuntime = Array.from({ length: PROP_SLOT_COUNT }, (_, idx) => ({
    slotIndex: idx,
    x: 380 + idx * 140,
    feetY: 290,
    width: 96,
    height: 96,
    hovered: false,
    timer: 2.5 + idx * 0.9,
    pulse: 0,
  }));

  let activePropSlotIndex = null;
  let selectedPropId = 'prop_bench';

  function getPropById(id) {
    return PROP_DEFS.find((p) => p.id === id) || null;
  }

  function getPropByCode(code) {
    return PROP_DEFS.find((p) => p.code === Number(code)) || null;
  }

  function getPropLevel(propId) {
    return getUpgradeLevel(propId);
  }

  function getPropCost(def, lvl) {
    return Math.round(def.baseCost * Math.pow(def.growth, lvl));
  }

  function getPropSlotDef(slotIdx) {
    const code = getUpgradeLevel(`prop_slot_${slotIdx}`);
    const def = getPropByCode(code);
    if (!def || getPropLevel(def.id) <= 0) return null;
    return def;
  }

  function findSlotOfProp(propId) {
    const def = getPropById(propId);
    if (!def) return -1;
    for (let i = 0; i < PROP_SLOT_COUNT; i++) {
      if (getUpgradeLevel(`prop_slot_${i}`) === def.code && getPropLevel(propId) > 0) {
        return i;
      }
    }
    return -1;
  }

  function getActiveYardBonuses() {
    let cdMult = 1.0;
    let comboDecayMult = 1.0;
    let zombieSlowMult = 1.0;
    let enemyDmgMult = 1.0;
    let coinMult = 1.0;
    let critAdd = 0;
    let bossDmgMult = 1.0;
    let dmgMult = 1.0;
    let thornsPct = 0;
    let tankHealMult = 1.0;

    for (let i = 0; i < PROP_SLOT_COUNT; i++) {
      const def = getPropSlotDef(i);
      if (!def) continue;
      const lvl = getPropLevel(def.id);
      const st = def.stats(lvl);
      if (def.id === 'prop_bench') {
        cdMult *= 1 + st.cdBonusPct / 100;
        comboDecayMult *= 1 - st.comboSlowPct / 100;
      } else if (def.id === 'prop_samovar') {
        tankHealMult *= 1 + st.tankHealBonusPct / 100;
      } else if (def.id === 'prop_scarecrow') {
        zombieSlowMult *= 1 - st.slowPct / 100;
        enemyDmgMult *= 1 - st.weakenPct / 100;
      } else if (def.id === 'prop_barrels') {
        coinMult *= 1 + st.coinBonusPct / 100;
      } else if (def.id === 'prop_mangal') {
        critAdd += st.critPct / 100;
        bossDmgMult *= 1 + st.bossDmgPct / 100;
      } else if (def.id === 'prop_thorns') {
        dmgMult *= 1 + st.dmgBonusPct / 100;
        thornsPct += st.thornsPct / 100;
      }
    }
    return {
      cdMult,
      comboDecayMult,
      zombieSlowMult,
      enemyDmgMult,
      coinMult,
      critAdd,
      bossDmgMult,
      dmgMult,
      thornsPct,
      tankHealMult,
    };
  }

  function assignPropToSlot(propId, slotIdx) {
    const def = getPropById(propId);
    if (!def || slotIdx < 0 || slotIdx >= PROP_SLOT_COUNT) return;
    if (!state.upgrades) state.upgrades = {};
    for (let i = 0; i < PROP_SLOT_COUNT; i++) {
      if (getUpgradeLevel(`prop_slot_${i}`) === def.code) {
        state.upgrades[`prop_slot_${i}`] = 0;
      }
    }
    state.upgrades[`prop_slot_${slotIdx}`] = def.code;
    propSlotRuntime[slotIdx].pulse = 0.7;
    sfxBuildUpgrade(false);
    updateHUD();
    markDirty(true);
  }

  function removePropFromSlot(slotIdx) {
    if (slotIdx < 0 || slotIdx >= PROP_SLOT_COUNT) return;
    if (!state.upgrades) state.upgrades = {};
    state.upgrades[`prop_slot_${slotIdx}`] = 0;
    updateHUD();
    if (!slotModal.classList.contains('hidden')) renderPropSlotModal();
    markDirty(true);
  }

  function buyOrUpgradeProp(propId, targetSlotIdx = null) {
    const def = getPropById(propId);
    if (!def) return;
    const lvl = getPropLevel(propId);
    if (lvl >= def.maxLevel) return;
    const cost = getPropCost(def, lvl);
    if (state.coins < cost) return;

    state.coins -= cost;
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
    state.upgrades[propId] = lvl + 1;

    let placedSlot = findSlotOfProp(propId);
    if (targetSlotIdx !== null && targetSlotIdx >= 0 && targetSlotIdx < PROP_SLOT_COUNT) {
      assignPropToSlot(propId, targetSlotIdx);
      placedSlot = targetSlotIdx;
    } else if (placedSlot === -1) {
      const free = propSlotRuntime.findIndex((_, i) => !getPropSlotDef(i));
      if (free !== -1) {
        assignPropToSlot(propId, free);
        placedSlot = free;
      }
    } else {
      sfxBuildUpgrade(false);
    }

    if (placedSlot !== -1) {
      const pr = propSlotRuntime[placedSlot];
      pr.pulse = 0.85;
      floatingTexts.push({
        x: pr.x,
        y: pr.feetY - pr.height - 10,
        text: lvl === 0 ? `${def.name.toUpperCase()}!` : `УР. ${lvl + 1}!`,
        color: '#fde047',
        size: 16,
        vy: -42,
        life: 1.0,
        maxLife: 1.0,
      });
    }

    updateHUD();
    if (!slotModal.classList.contains('hidden')) renderPropSlotModal();
    markDirty(true);
  }

  function openPropSlotModal(slotIdx) {
    stopHeroDialogue();
    activeSlotIndex = null;
    activePropSlotIndex = slotIdx;
    const cur = getPropSlotDef(slotIdx);
    selectedPropId = cur ? cur.id : 'prop_bench';
    slotModal.classList.remove('hidden');
    renderPropSlotModal();
  }

  function renderPropSlotModal() {
    if (activePropSlotIndex === null || !slotModalBody) return;
    const slotIdx = activePropSlotIndex;
    slotModalTitle.innerHTML = `<span>${ico('hammer')}</span> Участок #${slotIdx + 1} — Дачная постройка`;
    slotModalBody.innerHTML = '';

    const grid = document.createElement('div');
    grid.className = 'roster-cards-grid';

    for (const def of PROP_DEFS) {
      const lvl = getPropLevel(def.id);
      const placedIdx = findSlotOfProp(def.id);
      const isSelected = def.id === selectedPropId;
      const isHere = placedIdx === slotIdx;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'roster-card' + (isSelected ? ' selected' : '') + (isHere ? ' placed-here' : '');

      let tagHtml = `${formatNum(getPropCost(def, 0))} <i style="width:12px;height:12px;display:inline-flex">${ico('coin')}</i>`;
      let tagCls = '';
      if (isHere) {
        tagHtml = `Тут • Ур.${lvl}`;
        tagCls = ' tag-here';
      } else if (placedIdx !== -1) {
        tagHtml = `Участок #${placedIdx + 1}`;
      } else if (lvl > 0) {
        tagHtml = `Ур.${lvl}`;
      }

      card.innerHTML = `
        <div class="roster-card-thumb"><img src="${def.previewImg}" alt="${def.name}" /></div>
        <div class="roster-card-name">${def.name}</div>
        <span class="roster-card-tag${tagCls}">${tagHtml}</span>
      `;
      card.addEventListener('click', () => {
        selectedPropId = def.id;
        renderPropSlotModal();
      });
      grid.appendChild(card);
    }
    slotModalBody.appendChild(grid);

    const def = getPropById(selectedPropId) || PROP_DEFS[0];
    const lvl = getPropLevel(def.id);
    const isBought = lvl > 0;
    const isMax = lvl >= def.maxLevel;
    const cost = getPropCost(def, lvl);
    const placedIdx = findSlotOfProp(def.id);
    const isHere = placedIdx === slotIdx;
    const st = def.stats(Math.max(1, lvl));

    let chipsHtml = '';
    if (def.id === 'prop_bench') {
      chipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('clock')}</span> КД бабок +${st.cdBonusPct}%</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('flame')}</span> Спад Ярости -${st.comboSlowPct}%</span>
      `;
    } else if (def.id === 'prop_samovar') {
      chipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('heart')}</span> +${st.healPct.toFixed(1)}% HP раз в ${st.interval.toFixed(1)}с</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('cane')}</span> Хил танка +${st.tankHealBonusPct}%</span>
      `;
    } else if (def.id === 'prop_scarecrow') {
      chipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('scarecrow')}</span> Скорость зомби -${st.slowPct}%</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('shield')}</span> Урон зомби -${st.weakenPct}%</span>
      `;
    } else if (def.id === 'prop_barrels') {
      chipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('coin')}</span> Монеты +${st.coinBonusPct}%</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('clock')}</span> Монетка раз в ${st.dropInterval.toFixed(1)}с</span>
      `;
    } else if (def.id === 'prop_mangal') {
      chipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('bolt')}</span> Шанс крита +${st.critPct}%</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('skull')}</span> По БОССАМ +${st.bossDmgPct}%</span>
      `;
    } else if (def.id === 'prop_thorns') {
      chipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('needles')}</span> Урон отряда +${st.dmgBonusPct}%</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('thorn')}</span> Шипы ${st.thornsPct}%</span>
      `;
    }

    const showcase = document.createElement('div');
    showcase.className = 'hero-showcase';
    showcase.innerHTML = `
      <div class="hero-model-stage"><img src="${def.previewImg}" alt="${def.name}" class="hero-model-img" style="max-height:135px;object-fit:contain;" /></div>
      <div class="hero-details-col">
        <div class="hero-header-row">
          <h3><span class="inline-ico">${ico(def.iconKey)}</span> ${def.name}</h3>
          <span class="shop-item-lvl">${isBought ? `Ур. ${lvl}/${def.maxLevel}` : def.role}</span>
        </div>
        <div class="hero-ability-desc">${def.desc}</div>
        <div class="slot-summary-stats">
          ${chipsHtml}
          <span class="slot-stat-chip"><span class="inline-ico">${ico('coin')}</span> ${formatNum(state.coins)}</span>
        </div>
      </div>
    `;
    slotModalBody.appendChild(showcase);

    const actionsRow = document.createElement('div');
    actionsRow.className = 'slot-actions-row';

    if (!isBought) {
      const buyBtn = document.createElement('button');
      buyBtn.type = 'button';
      buyBtn.className = 'btn-buy slot-action-btn';
      buyBtn.innerHTML = `Построить на участок #${slotIdx + 1} (${formatNum(cost)} <span class="inline-ico">${ico('coin')}</span>)`;
      buyBtn.disabled = state.coins < cost;
      buyBtn.addEventListener('click', () => buyOrUpgradeProp(def.id, slotIdx));
      actionsRow.appendChild(buyBtn);
    } else {
      if (!isHere) {
        const placeBtn = document.createElement('button');
        placeBtn.type = 'button';
        placeBtn.className = 'btn-buy slot-action-btn';
        placeBtn.textContent = `Поставить сюда (участок #${slotIdx + 1})`;
        placeBtn.addEventListener('click', () => {
          assignPropToSlot(def.id, slotIdx);
          renderPropSlotModal();
        });
        actionsRow.appendChild(placeBtn);
      }

      const upgBtn = document.createElement('button');
      upgBtn.type = 'button';
      upgBtn.className = 'btn-buy slot-action-btn' + (isMax ? ' maxed' : '');
      if (isMax) {
        upgBtn.textContent = 'МАКС. УРОВЕНЬ';
        upgBtn.disabled = true;
      } else {
        upgBtn.innerHTML = `Улучшить до ур. ${lvl + 1} (${formatNum(cost)} <span class="inline-ico">${ico('coin')}</span>)`;
        upgBtn.disabled = state.coins < cost;
        upgBtn.addEventListener('click', () => buyOrUpgradeProp(def.id, isHere ? slotIdx : null));
      }
      actionsRow.appendChild(upgBtn);

      if (isHere) {
        const rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'btn-remove-slot';
        rmBtn.textContent = 'Убрать';
        rmBtn.addEventListener('click', () => removePropFromSlot(slotIdx));
        actionsRow.appendChild(rmBtn);
      }
    }

    slotModalBody.appendChild(actionsRow);
  }

  function applyUpgradeStats(healFromShawl = false) {
    state.clickDamage = getClickDamageForLevel();
    state.autoDamage = getAutoNeedleDamage();
    const newMaxHp = getShawlMaxHp();
    granny.maxHp = newMaxHp;
    if (healFromShawl) {
      granny.hp = Math.min(granny.maxHp, granny.hp + Math.round(granny.maxHp * 0.3));
    } else if (granny.hp > granny.maxHp) {
      granny.hp = granny.maxHp;
    }
  }

  let shopActiveTab = 'upgrades';
  let activeSlotIndex = null;       // 0..3 — какой слот во дворе сейчас открыт
  let selectedHeroId = 'hero_tatyana'; // какая карточка выбрана в окне выбора бабки
  let dialogTimers = [];

  // Бодрящий кофейный бафф команды от Татьяны из кофе + падающие ракеты Патриотки
  let coffeeBuffTimer = 0;
  let coffeeBuffSpeedMult = 1.0;
  let coffeeBuffDmgMult = 1.0;
  let coffeeWaves = [];
  let rockets = [];
  let explosions = [];
  let scorchMarks = [];
  let owls = [];
  let dollarBills = [];

  // ===== Каталог уникальных бабок-помощниц (сильные, масштабируются до поздних волн!) =====
  const HERO_DEFS = [
    {
      id: 'hero_tatyana',
      code: 1,
      kind: 'buffer',
      rarity: 'rare',
      gachaWeight: 34,
      iconKey: 'coffee',
      name: 'Татьяна из кофе',
      role: 'Бафф урона + кофе-атака',
      color: '#c2410c',
      baseCost: 160,
      growth: 1.38,
      maxLevel: 80,
      previewImg: '/assets/tatyana-idle.png',
      previewBuffImg: '/assets/tatyana-buff.png',
      voiceAudio: tatyanaDialogAudio,
      dialogue: [
        { time: 0, wavePose: false },
        { time: 7200, wavePose: true },
      ],
      desc: 'Машет кружкой, усиливая урон и скорость КД команды + слегка подлечивает главную бабку. Мини-Татьяна из кружки плюётся горячим кофе и замедляет зомби.',
    },
    {
      id: 'hero_patriotka',
      code: 6,
      kind: 'artillery',
      rarity: 'epic',
      gachaWeight: 25,
      iconKey: 'rocket',
      name: 'Патриотка',
      role: 'Ракетный AOE-залп + поджог',
      color: '#b91c1c',
      baseCost: 240,
      growth: 1.38,
      maxLevel: 80,
      previewImg: '/assets/patriotka-idle.png',
      previewBuffImg: '/assets/patriotka-ult.png',
      voiceAudio: patriotkaDialogAudio,
      dialogue: [
        { time: 0, wavePose: false },
        { time: 6500, wavePose: true },
      ],
      desc: 'Обрушивает с неба гигантские ракеты по толпе: наносит солидный AOE-урон + небольшой процент от HP и поджигает выживших зомби.',
    },
    {
      id: 'hero_sova',
      code: 7,
      kind: 'owl',
      rarity: 'super_epic',
      gachaWeight: 13,
      iconKey: 'owl',
      name: 'Думала Сова',
      role: 'Сова уносит врагов',
      color: '#9a3412',
      baseCost: 300,
      growth: 1.39,
      maxLevel: 80,
      previewImg: '/assets/sova-idle.png',
      previewBuffImg: '/assets/sova-ult.png',
      voiceAudio: sovaDialogAudio,
      dialogue: [
        { time: 0, wavePose: false },
        { time: 3950, wavePose: true },
      ],
      desc: 'С криком «А я думала сова!» выпускает с неба боевых сов: с шансом 60% сова уносит обычного зомби вверх (мгновенная победа + монеты!), а если враг вырвался — наносит ему КРИТ на 50% от его здоровья! БОССА клюёт на 4%–8% от макс. HP + бонус урона.',
    },
    {
      id: 'hero_antibiden',
      code: 8,
      kind: 'dollar',
      rarity: 'epic',
      gachaWeight: 20,
      iconKey: 'dollar',
      name: 'АнтиБайден',
      role: 'Огненный вихрь долларов',
      color: '#15803d',
      baseCost: 340,
      growth: 1.39,
      maxLevel: 80,
      previewImg: '/assets/antibiden-idle.png',
      previewBuffImg: '/assets/antibiden-crush.png',
      previewCastImg: '/assets/antibiden-cast.png',
      voiceAudio: antibidenDialogAudio,
      dialogue: [
        { time: 0, pose: 'idle' },
        { time: 1100, pose: 'crush' },
        { time: 3250, pose: 'cast' },
      ],
      desc: 'Сжимает и сжигает доллар в руке, затем магически поднимает рой слегка пылающих купюр из-под ног и швыряет вихрь во врагов — отталкивает толпу и вешает ожог, увеличивающий весь входящий урон по врагам и боссам!',
    },
    {
      id: 'hero_furious',
      code: 9,
      kind: 'tank',
      rarity: 'legendary',
      gachaWeight: 8,
      iconKey: 'cane',
      name: 'Яростная бабка',
      role: 'Танк с тростью + Ярость',
      color: '#b91c1c',
      baseCost: 280,
      growth: 1.38,
      maxLevel: 80,
      previewImg: '/assets/furious-idle.png',
      previewBuffImg: '/assets/furious-attack.png',
      previewCastImg: '/assets/furious-rage.png',
      voiceAudio: furiousDialogAudio,
      dialogue: [
        { time: 0, pose: 'idle' },
        { time: 6200, pose: 'cast' },
        { time: 8700, pose: 'crush' },
      ],
      desc: 'Выходит вперёд на дорожку, принимает ВСЕ удары зомби и дальников на себя и лупит их тростью с отбросом! Когда её HP падает ниже 50%, кричит «СКОЛЬКО?!», оглушает всех врагов и впадает в ЯРОСТЬ — носится по всему полю и яростно раскидывает зомби! После ярости возвращается на слот и лечится.',
    },
  ];

  const SLOT_COUNT = 4;
  // Runtime-позиции, таймеры и живая idle-анимация (дыхание, кивки, моргание) 4 мест во дворе
  const slotRuntime = Array.from({ length: SLOT_COUNT }, (_, idx) => ({
    slotIndex: idx,
    x: 90,
    y: 300,
    feetY: 360,
    width: 80,
    height: 120,
    padW: 72,
    padH: 26,
    cooldown: 0.6 + idx * 0.25,
    subCooldown: 1.2 + idx * 0.2,
    maxCooldown: 1.0,
    recoil: 0,
    buffAnimTimer: 0,
    hovered: false,
    idlePhase: idx * 1.7 + Math.random() * 2,
    blinkTimer: 1.4 + idx * 0.8 + Math.random() * 2.2,
    blinkDur: 0,
    tank: null,
  }));

  function getHeroById(id) {
    return HERO_DEFS.find((h) => h.id === id) || null;
  }

  function getHeroByCode(code) {
    return HERO_DEFS.find((h) => h.code === code) || null;
  }

  function getHeroLevel(heroId) {
    return getUpgradeLevel(heroId);
  }

  function getSlotHeroCode(slotIdx) {
    return getUpgradeLevel(`slot_${slotIdx}`);
  }

  function getSlotHero(slotIdx) {
    const code = getSlotHeroCode(slotIdx);
    if (!code) return null;
    const def = getHeroByCode(code);
    if (!def || getHeroLevel(def.id) <= 0) return null;
    return def;
  }

  function findSlotOfHero(heroId) {
    const def = getHeroById(heroId);
    if (!def) return -1;
    for (let i = 0; i < SLOT_COUNT; i++) {
      if (getSlotHeroCode(i) === def.code) return i;
    }
    return -1;
  }

  function findFirstFreeSlot() {
    for (let i = 0; i < SLOT_COUNT; i++) {
      if (!getSlotHero(i)) return i;
    }
    return -1;
  }

  function migrateLegacyAllies() {
    if (!state.upgrades || typeof state.upgrades !== 'object') return;
    const legacyMap = [
      ['ally_0', 'hero_skillet', 2, 0],
      ['ally_1', 'hero_pickles', 3, 1],
      ['ally_2', 'hero_yarn', 4, 2],
      ['ally_3', 'hero_sniper', 5, 3],
    ];
    let migrated = false;
    for (const [oldKey, newKey, code, slotIdx] of legacyMap) {
      const oldLvl = Number(state.upgrades[oldKey]) || 0;
      if (oldLvl > 0 && !(Number(state.upgrades[newKey]) > 0)) {
        state.upgrades[newKey] = oldLvl;
        if (!state.upgrades[`slot_${slotIdx}`]) {
          state.upgrades[`slot_${slotIdx}`] = code;
        }
        state.upgrades[oldKey] = 0;
        migrated = true;
      }
    }
    if (migrated) markDirty(false);
  }

  function getHeroCost(def, lvl) {
    return Math.round(def.baseCost * Math.pow(def.growth, lvl));
  }

  function getHeroDamage(def, lvl) {
    if (lvl <= 0 || def.kind === 'buffer') return 0;
    return Math.round(def.baseDmg + (lvl - 1) * def.dmgPerLvl + state.clickDamage * 0.2);
  }

  function getHeroRate(def, lvl) {
    if (lvl <= 0 || def.kind === 'buffer') return 0;
    return Math.min(5.0, def.baseRate + (lvl - 1) * def.ratePerLvl);
  }

  // Честный сбалансированный бафф Татьяны из кофе (полезная поддержка, не ломающая баланс!)
  function getTatyanaStats(lvl) {
    const safeLvl = Math.max(1, lvl);
    const cd = Math.max(7.0, 10.5 - (safeLvl - 1) * 0.14);
    const duration = Math.min(6.2, 4.0 + (safeLvl - 1) * 0.08);
    const speedBonusPct = Math.min(55, 20 + (safeLvl - 1) * 2);
    const dmgBonusPct = Math.min(55, 18 + (safeLvl - 1) * 2);
    const healPct = Math.min(9, 4 + Math.floor((safeLvl - 1) / 5));
    const boltCd = Math.max(1.35, 2.2 - (safeLvl - 1) * 0.035);
    const boltDmg = Math.round(
      (8 + safeLvl * 3.5) * Math.pow(1.215, Math.max(0, safeLvl - 1)) +
        state.clickDamage * (0.75 + safeLvl * 0.04)
    );
    return {
      cd,
      duration,
      speedBonusPct,
      speedMult: 1 + speedBonusPct / 100,
      dmgBonusPct,
      dmgMult: 1 + dmgBonusPct / 100,
      healPct,
      boltCd,
      boltDmg,
    };
  }

  // Честный сбалансированный залп Патриотки (пробивает толпу, но НЕ ваншотает боссов процентом!)
  function getPatriotkaStats(lvl) {
    const safeLvl = Math.max(1, lvl);
    const cd = Math.max(12.5, 17.5 - (safeLvl - 1) * 0.2);
    const count = Math.min(4, 2 + (safeLvl >= 12 ? 1 : 0) + (safeLvl >= 26 ? 1 : 0));
    const dmg = Math.round(
      (20 + safeLvl * 9) * Math.pow(1.23, Math.max(0, safeLvl - 1)) +
        state.clickDamage * (2.3 + safeLvl * 0.1)
    );
    const hpPct = Math.min(0.06, 0.02 + (safeLvl - 1) * 0.0018);        // 2% -> 6% обычным
    const bossHpPct = Math.min(0.028, 0.012 + (safeLvl - 1) * 0.0006);  // 1.2% -> 2.8% по боссу
    const radius = Math.min(245, 180 + (safeLvl - 1) * 2.5);
    return { cd, count, dmg, hpPct, bossHpPct, radius };
  }

  // Честная «Думала Сова» (1 -> 3 совы, шанс утащить 60%, при срыве крит 50% HP, боссу 4%..8% HP!)
  function getSovaStats(lvl) {
    const safeLvl = Math.max(1, lvl);
    const cd = Math.max(13.0, 18.5 - (safeLvl - 1) * 0.22);
    const count = Math.min(3, 1 + (safeLvl >= 15 ? 1 : 0) + (safeLvl >= 32 ? 1 : 0));
    const snatchChance = 0.60;   // 60% шанс утащить обычного зомби вверх
    const failCritHpPct = 0.50;  // если не утащила — КРИТ на 50% здоровья зомби!
    const bossHpPct = Math.min(0.08, 0.04 + (safeLvl - 1) * 0.0018);    // 4% -> 8% по боссу
    const bossFlatDmg = Math.round(
      (22 + safeLvl * 10) * Math.pow(1.228, Math.max(0, safeLvl - 1)) +
        state.clickDamage * (2.2 + safeLvl * 0.09)
    );
    return { cd, count, snatchChance, failCritHpPct, bossHpPct, bossFlatDmg };
  }

  // Честная «АнтиБайден» (откат 17.5с -> 12.5с, поднимает 12..18 слегка горящих долларов, отталкивает + вешает ожог +22%..+45% входящего урона!)
  function getAntiBidenStats(lvl) {
    const safeLvl = Math.max(1, lvl);
    const cd = Math.max(12.5, 17.5 - (safeLvl - 1) * 0.22);
    const billCount = Math.min(18, 12 + Math.floor((safeLvl - 1) / 5));
    const billDmg = Math.round(
      (5 + safeLvl * 2.4) * Math.pow(1.22, Math.max(0, safeLvl - 1)) +
        state.clickDamage * (0.45 + safeLvl * 0.02)
    );
    const vulnPct = Math.min(45, 22 + Math.floor((safeLvl - 1) * 1.1)); // +22% -> +45% входящего урона
    const burnDur = Math.min(7.5, 5.5 + (safeLvl - 1) * 0.08);
    const knockback = Math.min(34, 22 + Math.floor((safeLvl - 1) * 0.5));
    return { cd, billCount, billDmg, vulnPct, burnDur, knockback };
  }

  // Балансный танк-боец «Яростная бабка» (ходит впереди, танкует ВСЕХ включая дальников, на <=50% HP ВСЕГДА кричит «СКОЛЬКО?!» — стан + 5.5с Ярости с защитой -> хил на слоте!)
  function getFuriousStats(lvl) {
    const safeLvl = Math.max(1, lvl);
    const levelHp = Math.round(320 * Math.pow(1.22, safeLvl - 1) + (safeLvl - 1) * 120);
    // Сбалансированный запас прочности под текущую волну и шаль главной бабки, чтобы зомби никогда не выносили танка моментально!
    const waveFloorHp = Math.round(
      calcZombieAttackDamage(state.wave) * (12 + Math.min(20, (safeLvl - 1) * 0.85))
    );
    const grannyFloorHp = Math.round(
      getShawlMaxHp() * (1.5 + Math.min(1.8, (safeLvl - 1) * 0.08))
    );
    const maxHp = Math.max(levelHp, waveFloorHp, grannyFloorHp);
    const caneDmg = Math.round(
      (10 + safeLvl * 5) * Math.pow(1.225, Math.max(0, safeLvl - 1)) +
        state.clickDamage * (0.9 + safeLvl * 0.04)
    );
    const normalCd = Math.max(0.72, 0.96 - (safeLvl - 1) * 0.01);
    const rageCd = 0.34; // почти 3 яростных удара тростью в секунду!
    const rageDur = Math.min(6.8, 5.5 + (safeLvl - 1) * 0.05);
    const rageDmgReduction = 0.45; // -45% входящего урона в Ярости, чтобы успела разнести толпу!
    const stunDur = Math.min(2.3, 1.5 + (safeLvl - 1) * 0.035);
    const bossStunDur = Math.min(1.4, 0.95 + (safeLvl - 1) * 0.02);
    const healTime = Math.max(6.5, 9.5 - (safeLvl - 1) * 0.12);
    const normalKb = 28;
    const rageKb = 62;
    return { maxHp, caneDmg, normalCd, rageCd, rageDur, rageDmgReduction, stunDur, bossStunDur, healTime, normalKb, rageKb };
  }

  function getTotalPassiveDps() {
    const dmgMult = coffeeBuffTimer > 0 ? coffeeBuffDmgMult : 1;
    const spdMult = coffeeBuffTimer > 0 ? coffeeBuffSpeedMult : 1;
    let dps = getAutoFireRate() * getAutoNeedleDamage() * dmgMult * spdMult;
    for (let i = 0; i < SLOT_COUNT; i++) {
      const def = getSlotHero(i);
      if (!def) continue;
      const lvl = getHeroLevel(def.id);
      if (def.kind === 'buffer') {
        const st = getTatyanaStats(lvl);
        dps += (st.boltDmg * dmgMult) / st.boltCd;
      } else if (def.kind === 'artillery') {
        const ps = getPatriotkaStats(lvl);
        dps += ((ps.count * ps.dmg * dmgMult * 1.45) / ps.cd) * spdMult;
      } else if (def.kind === 'owl') {
        const ss = getSovaStats(lvl);
        dps += ((ss.count * Math.max(calcZombieMaxHp(), ss.bossFlatDmg) * dmgMult) / ss.cd) * spdMult;
      } else if (def.kind === 'dollar') {
        const ab = getAntiBidenStats(lvl);
        dps += ((ab.billCount * ab.billDmg * dmgMult) / ab.cd) * spdMult;
      } else if (def.kind === 'tank') {
        const fs = getFuriousStats(lvl);
        dps += (fs.caneDmg * dmgMult * 1.4) / fs.normalCd;
      } else if (def.kind === 'attacker') {
        dps += getHeroRate(def, lvl) * getHeroDamage(def, lvl) * dmgMult * spdMult;
      }
    }
    return dps;
  }

  // ===== Проигрывание голоса и синхронных реплик в окне карточки =====
  function stopHeroDialogue() {
    dialogTimers.forEach((t) => clearTimeout(t));
    dialogTimers = [];
    for (const audio of [
      tatyanaDialogAudio,
      patriotkaDialogAudio,
      sovaDialogAudio,
      antibidenDialogAudio,
      furiousDialogAudio,
    ]) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // ignore
      }
    }
  }

  function playHeroDialogue(def) {
    stopHeroDialogue();
    if (!def || !Array.isArray(def.dialogue)) return;

    const linesEls = slotModalBody ? slotModalBody.querySelectorAll('.dialogue-line') : [];
    const modelImg = slotModalBody ? slotModalBody.querySelector('#showcase-model-img') : null;

    if (def.voiceAudio && isSfxEnabled()) {
      stopAllBattleVoices();
      try {
        def.voiceAudio.currentTime = 0;
        def.voiceAudio.play().catch(() => {});
      } catch {
        // ignore
      }
    }

    def.dialogue.forEach((line, idx) => {
      const tid = setTimeout(() => {
        linesEls.forEach((el, i) => {
          el.classList.toggle('active', i === idx);
          if (i < idx) el.classList.add('spoken');
        });
        if (modelImg && def.previewImg) {
          if (line.pose === 'cast' && def.previewCastImg) {
            modelImg.src = def.previewCastImg;
          } else if ((line.pose === 'crush' || line.wavePose) && def.previewBuffImg) {
            modelImg.src = def.previewBuffImg;
          } else {
            modelImg.src = def.previewImg;
          }
        }
      }, line.time);
      dialogTimers.push(tid);
    });
  }

  // ===== Покупка, установка на слот и улучшение бабок =====
  function assignHeroToSlot(heroId, slotIdx) {
    const def = getHeroById(heroId);
    if (!def || slotIdx < 0 || slotIdx >= SLOT_COUNT) return;
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};

    // Если эта бабка уже стояла на другом слоте — переносим её сюда
    const oldSlot = findSlotOfHero(heroId);
    if (oldSlot !== -1 && oldSlot !== slotIdx) {
      state.upgrades[`slot_${oldSlot}`] = 0;
    }
    state.upgrades[`slot_${slotIdx}`] = def.code;

    const rt = slotRuntime[slotIdx];
    if (rt) {
      rt.tank = null;
      rt.cooldown = def.kind === 'buffer' ? 1.6 : (def.kind === 'artillery' || def.kind === 'owl' || def.kind === 'dollar') ? 1.6 : 0.4;
      floatingTexts.push({
        x: rt.x,
        y: rt.y - rt.height * 0.45,
        text: `${def.name.split(' ')[0].toUpperCase()} НА ПОСТУ!`,
        color: '#fde047',
        size: 16,
        vy: -55,
        life: 1.0,
        maxLife: 1.0,
      });
    }
    updateHUD();
    markDirty(true);
  }

  function removeHeroFromSlot(slotIdx) {
    if (slotIdx < 0 || slotIdx >= SLOT_COUNT) return;
    if (!state.upgrades) state.upgrades = {};
    state.upgrades[`slot_${slotIdx}`] = 0;
    if (slotRuntime[slotIdx]) slotRuntime[slotIdx].tank = null;
    updateHUD();
    if (!slotModal.classList.contains('hidden')) renderSlotModal(false);
    if (!shopModal.classList.contains('hidden')) renderShop();
    markDirty(true);
  }

  function buyOrUpgradeHero(heroId, targetSlotIdx = null) {
    const def = getHeroById(heroId);
    if (!def) return;
    const lvl = getHeroLevel(heroId);
    if (lvl >= def.maxLevel) return;

    const cost = getHeroCost(def, lvl);
    const pzReq = getHeroPuzzleReq(def, lvl);
    if (state.coins < cost || getHeroPuzzles(heroId) < pzReq) return;

    state.coins -= cost;
    if (!state.upgrades || typeof state.upgrades !== 'object') {
      state.upgrades = {};
    }
    if (pzReq > 0) {
      state.upgrades[`pz_${heroId}`] = Math.max(0, getHeroPuzzles(heroId) - pzReq);
    }
    state.upgrades[heroId] = lvl + 1;

    // При покупке сразу ставим в выбранный слот (или в первый свободный)
    let placedSlot = findSlotOfHero(heroId);
    if (targetSlotIdx !== null && targetSlotIdx >= 0 && targetSlotIdx < SLOT_COUNT) {
      assignHeroToSlot(heroId, targetSlotIdx);
      placedSlot = targetSlotIdx;
    } else if (placedSlot === -1) {
      const freeSlot = findFirstFreeSlot();
      if (freeSlot !== -1) {
        assignHeroToSlot(heroId, freeSlot);
        placedSlot = freeSlot;
      }
    }

    sfxBuy();
    if (lvl > 0 && placedSlot !== -1) {
      const rt = slotRuntime[placedSlot];
      floatingTexts.push({
        x: rt.x,
        y: rt.y - rt.height * 0.45,
        text: `УРОВЕНЬ ${lvl + 1}!`,
        color: '#fde047',
        size: 18,
        vy: -55,
        life: 1.0,
        maxLife: 1.0,
      });
    }

    updateHUD();
    if (!shopModal.classList.contains('hidden')) renderShop();
    if (!slotModal.classList.contains('hidden')) renderSlotModal(false);
    markDirty(true);
  }

  function openSlotModal(slotIdx, preselectHeroId = null) {
    activePropSlotIndex = null;
    activeSlotIndex = slotIdx;
    const currentInSlot = getSlotHero(slotIdx);
    selectedHeroId = preselectHeroId || (currentInSlot ? currentInSlot.id : 'hero_tatyana');
    slotModal.classList.remove('hidden');
    renderSlotModal(true);
  }

  function closeSlotModal() {
    stopHeroDialogue();
    activeSlotIndex = null;
    activePropSlotIndex = null;
    slotModal.classList.add('hidden');
  }

  function renderSlotModal(autoPlayDialogue = false) {
    if (activeSlotIndex === null || !slotModalBody) return;
    const slotIdx = activeSlotIndex;
    const currentInSlot = getSlotHero(slotIdx);
    slotModalTitle.innerHTML = `<span>${ico('squad')}</span> Место #${slotIdx + 1} — Выбор бабки`;
    slotModalBody.innerHTML = '';

    // 1. Сетка карточек всех бабок-помощниц
    const grid = document.createElement('div');
    grid.className = 'roster-cards-grid';

    for (const def of HERO_DEFS) {
      const lvl = getHeroLevel(def.id);
      const placedIdx = findSlotOfHero(def.id);
      const isSelected = def.id === selectedHeroId;
      const isHere = placedIdx === slotIdx;
      const rm = RARITY_META[def.rarity] || RARITY_META.rare;
      const havePz = getHeroPuzzles(def.id);
      const reqPz = getHeroPuzzleReq(def, lvl);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'roster-card ' + rm.borderCls + (isSelected ? ' selected' : '') + (isHere ? ' placed-here' : '');

      const thumbHtml = def.previewImg
        ? `<img src="${def.previewImg}" alt="${def.name}" />`
        : ico(def.iconKey || 'squad');

      let tagHtml = `${formatNum(getHeroCost(def, 0))} <i style="width:12px;height:12px;display:inline-flex">${ico('coin')}</i>`;
      let tagCls = '';
      if (isHere) {
        tagHtml = `Тут • Ур.${lvl}`;
        tagCls = ' tag-here';
      } else if (placedIdx !== -1) {
        tagHtml = `Место #${placedIdx + 1}`;
      } else if (lvl > 0) {
        tagHtml = `Ур.${lvl}`;
      }

      const pzMiniHtml = lvl > 0 && lvl < def.maxLevel
        ? `<span class="rarity-pill ${rm.cls}" style="font-size:9px;padding:1px 6px;margin-top:2px;">${rm.label} • ${havePz}/${reqPz}</span>`
        : `<span class="rarity-pill ${rm.cls}" style="font-size:9px;padding:1px 6px;margin-top:2px;">${rm.label}</span>`;

      card.innerHTML = `
        <div class="roster-card-thumb">${thumbHtml}</div>
        <div class="roster-card-name">${def.name}</div>
        ${pzMiniHtml}
        <span class="roster-card-tag${tagCls}">${tagHtml}</span>
      `;

      card.addEventListener('click', () => {
        selectedHeroId = def.id;
        renderSlotModal(true);
      });
      grid.appendChild(card);
    }
    slotModalBody.appendChild(grid);

    // 2. Витрина выбранной бабки: моделька + озвучка + статы + кнопки
    const def = getHeroById(selectedHeroId) || HERO_DEFS[0];
    const lvl = getHeroLevel(def.id);
    const isBought = lvl > 0;
    const isMax = lvl >= def.maxLevel;
    const cost = getHeroCost(def, lvl);
    const placedIdx = findSlotOfHero(def.id);
    const isHere = placedIdx === slotIdx;

    const showcase = document.createElement('div');
    showcase.className = 'hero-showcase';

    const modelHtml = def.previewImg
      ? `<img id="showcase-model-img" class="hero-model-img" src="${def.previewImg}" alt="${def.name}" />`
      : `<div class="hero-model-placeholder" style="background:${def.color}"><span>${ico(def.iconKey || 'squad')}</span></div>`;

    let statsChipsHtml = '';
    if (def.kind === 'buffer') {
      const st = getTatyanaStats(Math.max(1, lvl));
      statsChipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('flame')}</span> Урон +${st.dmgBonusPct}%</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('coffee')}</span> КД +${st.speedBonusPct}%</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('bolt')}</span> Кофе ${formatNum(st.boltDmg)}</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('heart')}</span> +${st.healPct}% HP</span>
      `;
    } else if (def.kind === 'artillery') {
      const ps = getPatriotkaStats(Math.max(1, lvl));
      statsChipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('rocket')}</span> ${ps.count} ракет</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('flame')}</span> ${formatNum(ps.dmg)} + ${Math.round(ps.hpPct * 100)}% HP</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('clock')}</span> Раз в ${ps.cd.toFixed(1)}с</span>
      `;
    } else if (def.kind === 'owl') {
      const ss = getSovaStats(Math.max(1, lvl));
      const nextOwlHint = lvl < 15 ? ' (2-я на 15 ур.)' : lvl < 32 ? ' (3-я на 32 ур.)' : ' (макс.)';
      statsChipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('owl')}</span> ${ss.count} сова${ss.count > 1 ? 'ы' : ''}${nextOwlHint}</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('skull')}</span> Утащить 60% • Срыв: крит 50% HP</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('flame')}</span> Боссу ${Math.round(ss.bossHpPct * 100)}% HP</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('clock')}</span> Раз в ${ss.cd.toFixed(1)}с</span>
      `;
    } else if (def.kind === 'dollar') {
      const ab = getAntiBidenStats(Math.max(1, lvl));
      statsChipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('dollar')}</span> ${ab.billCount} купюр</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('flame')}</span> Ожог +${ab.vulnPct}% урона (${ab.burnDur.toFixed(1)}с)</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('bolt')}</span> Отброс +${ab.knockback}</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('clock')}</span> Раз в ${ab.cd.toFixed(1)}с</span>
      `;
    } else if (def.kind === 'tank') {
      const fs = getFuriousStats(Math.max(1, lvl));
      statsChipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('heart')}</span> HP ${formatNum(fs.maxHp)}</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('cane')}</span> Трость ${formatNum(fs.caneDmg)}</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('flame')}</span> Ярость ${fs.rageDur.toFixed(1)}с (стан ${fs.stunDur.toFixed(1)}с)</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('clock')}</span> Хил ${fs.healTime.toFixed(1)}с</span>
      `;
    } else {
      const dmg = getHeroDamage(def, Math.max(1, lvl));
      const rate = getHeroRate(def, Math.max(1, lvl));
      statsChipsHtml = `
        <span class="slot-stat-chip"><span class="inline-ico">${ico('needles')}</span> Урон ${formatNum(dmg)}</span>
        <span class="slot-stat-chip"><span class="inline-ico">${ico('bolt')}</span> ${rate.toFixed(1)}/с</span>
      `;
    }

    const rm = RARITY_META[def.rarity] || RARITY_META.rare;
    const havePz = getHeroPuzzles(def.id);
    const reqPz = getHeroPuzzleReq(def, lvl);
    const pzChipCls = !isBought || isMax ? '' : havePz >= reqPz ? ' puzzle-chip-ok' : ' puzzle-chip-need';
    const pzChipText = isBought && !isMax ? `Пазлы: ${havePz}/${reqPz}` : `Пазлы: ${havePz}`;

    showcase.innerHTML = `
      <div class="hero-model-stage">${modelHtml}</div>
      <div class="hero-details-col">
        <div class="hero-header-row">
          <h3><span class="inline-ico">${ico(def.iconKey || 'squad')}</span> ${def.name}</h3>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="rarity-pill ${rm.cls}">${rm.label}</span>
            <span class="shop-item-lvl">${isBought ? `Ур. ${lvl}/${def.maxLevel}` : def.role}</span>
            ${def.voiceAudio ? `<button type="button" id="btn-replay-dialog" class="btn-replay-voice"><span class="inline-ico">${ico('soundOn')}</span> Голос</button>` : ''}
          </div>
        </div>

        <div class="hero-ability-desc">${def.desc}</div>
        <div class="slot-summary-stats">
          ${statsChipsHtml}
          <span class="slot-stat-chip${pzChipCls}"><span class="inline-ico">${ico('puzzle')}</span> ${pzChipText}</span>
          <span class="slot-stat-chip"><span class="inline-ico">${ico('coin')}</span> ${formatNum(state.coins)}</span>
        </div>
      </div>
    `;

    slotModalBody.appendChild(showcase);

    const replayBtn = showcase.querySelector('#btn-replay-dialog');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => playHeroDialogue(def));
    }

    // 3. Кнопки действий
    const actionsRow = document.createElement('div');
    actionsRow.className = 'slot-actions-row';

    if (!isBought) {
      const buyBtn = document.createElement('button');
      buyBtn.type = 'button';
      buyBtn.className = 'btn-buy slot-action-btn';
      buyBtn.innerHTML = `Нанять на место #${slotIdx + 1} (${formatNum(cost)} <span class="inline-ico">${ico('coin')}</span>)`;
      buyBtn.disabled = state.coins < cost;
      buyBtn.addEventListener('click', () => buyOrUpgradeHero(def.id, slotIdx));
      actionsRow.appendChild(buyBtn);
    } else {
      if (!isHere) {
        const placeBtn = document.createElement('button');
        placeBtn.type = 'button';
        placeBtn.className = 'btn-buy slot-action-btn';
        placeBtn.textContent = `Поставить сюда (место #${slotIdx + 1})`;
        placeBtn.addEventListener('click', () => {
          assignHeroToSlot(def.id, slotIdx);
          renderSlotModal(false);
        });
        actionsRow.appendChild(placeBtn);
      }

      const upgBtn = document.createElement('button');
      upgBtn.type = 'button';
      upgBtn.className = 'btn-buy slot-action-btn' + (isMax ? ' maxed' : '');
      if (isMax) {
        upgBtn.textContent = 'МАКС. УРОВЕНЬ';
        upgBtn.disabled = true;
      } else {
        upgBtn.innerHTML = `Улучшить до ур. ${lvl + 1} (${formatNum(cost)} <span class="inline-ico">${ico('coin')}</span> + ${reqPz} <span class="inline-ico">${ico('puzzle')}</span>)`;
        upgBtn.disabled = !canAffordHeroUpgrade(def, lvl);
        upgBtn.addEventListener('click', () => buyOrUpgradeHero(def.id, isHere ? slotIdx : null));
      }
      actionsRow.appendChild(upgBtn);

      if (!isMax && havePz < reqPz) {
        const goGachaBtn = document.createElement('button');
        goGachaBtn.type = 'button';
        goGachaBtn.className = 'btn-go-gacha';
        goGachaBtn.innerHTML = `<span class="inline-ico">${ico('gacha')}</span> В Гачу!`;
        goGachaBtn.addEventListener('click', () => {
          closeSlotModal();
          openGachaModal();
        });
        actionsRow.appendChild(goGachaBtn);
      }

      if (isHere) {
        const rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'btn-remove-slot';
        rmBtn.textContent = 'Убрать';
        rmBtn.addEventListener('click', () => removeHeroFromSlot(slotIdx));
        actionsRow.appendChild(rmBtn);
      }
    }

    slotModalBody.appendChild(actionsRow);

    if (autoPlayDialogue) {
      playHeroDialogue(def);
    }
  }

  function hasAffordableUpgrade() {
    for (const def of UPGRADE_DEFS) {
      const lvl = getUpgradeLevel(def.id);
      if (lvl < def.maxLevel && state.coins >= getUpgradeCost(def, lvl)) {
        return true;
      }
    }
    for (const def of HERO_DEFS) {
      const lvl = getHeroLevel(def.id);
      if (canAffordHeroUpgrade(def, lvl)) {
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
      text: 'ПОЛНОЕ HP!',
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

  let bakoInfiniteGold = false;
  let bakoSavedCoins = null;
  let bakoInfiniteCrystals = false;
  let bakoSavedCrystals = null;

  function isBakoTester() {
    return !!(currentUser && String(currentUser.username || '').trim().toLowerCase() === 'bako');
  }

  function resetDachaForBako() {
    if (!isBakoTester()) return;
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
    state.upgrades.dacha_lvl = 0;
    dachaFadeTimer = 0;
    dachaPrevStageImg = null;
    dachaUpgradeFlash = 0.6;
    applyUpgradeStats(false);
    sfxBuildUpgrade(false);
    floatingTexts.push({
      x: Math.max(130, bgRect.x + bgRect.w * 0.16),
      y: Math.max(100, bgRect.y + bgRect.h * 0.36),
      text: 'ДОМИК СБРОШЕН ДО УР. 1!',
      color: '#fde047',
      size: 18,
      vy: -36,
      life: 1.4,
      maxLife: 1.4,
    });
    updateHUD();
    renderShop();
    markDirty(true);
  }

  function toggleBakoInfiniteGold() {
    if (!isBakoTester()) return;
    if (!bakoInfiniteGold) {
      bakoSavedCoins = state.coins;
      bakoInfiniteGold = true;
      state.coins = 999999999999;
    } else {
      bakoInfiniteGold = false;
      if (bakoSavedCoins !== null) {
        state.coins = bakoSavedCoins;
        bakoSavedCoins = null;
      }
    }
    sfxCoin();
    updateHUD();
    renderShop();
    markDirty(true);
  }

  function toggleBakoInfiniteCrystals() {
    if (!isBakoTester()) return;
    if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
    if (!bakoInfiniteCrystals) {
      bakoSavedCrystals = getCrystals();
      bakoInfiniteCrystals = true;
      state.upgrades.crystals = 999999999;
    } else {
      bakoInfiniteCrystals = false;
      if (bakoSavedCrystals !== null) {
        state.upgrades.crystals = bakoSavedCrystals;
        bakoSavedCrystals = null;
      }
    }
    sfxCrystal();
    updateHUD();
    renderShop();
    markDirty(true);
  }

  function renderShop() {
    if (!shopItemsList) return;
    shopItemsList.innerHTML = '';

    // Закрытая тест-панель в Лавке СТРОГО только для аккаунта Bako
    if (isBakoTester()) {
      const curDachaLvl = getDachaLevel() + 1;
      const resetRow = document.createElement('div');
      resetRow.className = 'shop-item';
      resetRow.style.borderColor = '#d97706';
      resetRow.style.background = 'linear-gradient(180deg, #fff5d6, #f5dfa8)';
      resetRow.innerHTML = `
        <div class="shop-item-icon-box">${ico('house')}</div>
        <div class="shop-item-info">
          <div class="shop-item-head">
            <span class="shop-item-title">Тест: Сброс домика</span>
            <span class="shop-item-lvl">Сейчас Ур. ${curDachaLvl}</span>
          </div>
          <div class="shop-item-desc">Сбрасывает прогресс домика до Ур. 1 (Стадия 1), чтобы заново протестировать все этапы перестройки.</div>
        </div>
      `;
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'btn-buy';
      resetBtn.textContent = 'Сбросить домик';
      resetBtn.disabled = getDachaLevel() <= 0;
      resetBtn.addEventListener('click', resetDachaForBako);
      resetRow.appendChild(resetBtn);
      shopItemsList.appendChild(resetRow);

      const goldRow = document.createElement('div');
      goldRow.className = 'shop-item';
      goldRow.style.borderColor = '#d97706';
      goldRow.style.background = 'linear-gradient(180deg, #fff5d6, #f5dfa8)';
      goldRow.innerHTML = `
        <div class="shop-item-icon-box">${ico('coin')}</div>
        <div class="shop-item-info">
          <div class="shop-item-head">
            <span class="shop-item-title">Тест: Бесконечное золото</span>
            <span class="shop-item-lvl">${bakoInfiniteGold ? 'ВКЛЮЧЕНО' : 'ВЫКЛ'}</span>
          </div>
          <div class="shop-item-desc">Даёт бесконечные монеты для теста обнов (при выключении вернёт твой прежний баланс).</div>
        </div>
      `;
      const goldBtn = document.createElement('button');
      goldBtn.type = 'button';
      goldBtn.className = 'btn-buy';
      goldBtn.textContent = bakoInfiniteGold ? 'Выключить' : 'Включить';
      goldBtn.addEventListener('click', toggleBakoInfiniteGold);
      goldRow.appendChild(goldBtn);
      shopItemsList.appendChild(goldRow);

      const sinyakRow = document.createElement('div');
      sinyakRow.className = 'shop-item';
      sinyakRow.style.borderColor = '#db2777';
      sinyakRow.style.background = 'linear-gradient(180deg, #fff1f5, #fbcfe8)';
      sinyakRow.innerHTML = `
        <div class="shop-item-icon-box">${ico('skull')}</div>
        <div class="shop-item-info">
          <div class="shop-item-head">
            <span class="shop-item-title">Тест: Босс Игорь Синяк</span>
            <span class="shop-item-lvl">Волна 20</span>
          </div>
          <div class="shop-item-desc">Сразу призывает мега-босса «Игорь Синяк» на дорожку, чтобы проверить его шлёп и оглушение бабок!</div>
        </div>
      `;
      const sinyakBtn = document.createElement('button');
      sinyakBtn.type = 'button';
      sinyakBtn.className = 'btn-buy';
      sinyakBtn.textContent = 'Призвать';
      sinyakBtn.addEventListener('click', () => {
        if (wavesStopped) resumeWaves();
        spawnZombie(0, true, 'sinyak');
        closeShop();
      });
      sinyakRow.appendChild(sinyakBtn);
      shopItemsList.appendChild(sinyakRow);

      // Выбор любой волны для тестирования боссов и баланса (строго для Bako!)
      const jumpToWave = (targetW) => {
        const w = Math.max(1, Math.min(500, Math.floor(Number(targetW) || 1)));
        state.wave = w;
        waveKills = 0;
        bossSpawnedForWave = false;
        zombies = [];
        needles = [];
        enemyProjectiles = [];
        rockets = [];
        explosions = [];
        owls = [];
        dollarBills = [];
        stolenFx = [];
        granny.hp = granny.maxHp;
        granny.stunTimer = 0;
        slotRuntime.forEach((rt) => {
          rt.stunTimer = 0;
          rt.tank = null;
        });
        if (wavesStopped) {
          wavesStopped = false;
          updateWaveToggleUI();
        }
        ensureZombies();
        floatingTexts.push({
          x: viewW * 0.5,
          y: viewH * 0.25,
          text: `ПЕРЕХОД НА ВОЛНУ ${w}!`,
          color: '#fde047',
          size: 24,
          vy: -32,
          life: 1.5,
          maxLife: 1.5,
        });
        updateHUD();
        markDirty(true);
        closeShop();
      };

      const waveRow = document.createElement('div');
      waveRow.className = 'shop-item';
      waveRow.style.borderColor = '#2563eb';
      waveRow.style.background = 'linear-gradient(180deg, #eff6ff, #dbeafe)';
      waveRow.innerHTML = `
        <div class="shop-item-icon-box">${ico('flag')}</div>
        <div class="shop-item-info">
          <div class="shop-item-head">
            <span class="shop-item-title">Тест: Выбор волны</span>
            <span class="shop-item-lvl">Сейчас ${state.wave}</span>
          </div>
          <div class="shop-item-desc" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px;">
            <input id="bako-wave-input" type="number" min="1" max="500" value="${state.wave}"
              style="width:68px;padding:4px 8px;border:2px solid #241206;border-radius:8px;font-weight:900;font-size:13px;background:#fff;color:#241206;" />
            <button type="button" class="bako-wave-preset" data-w="1" style="padding:4px 8px;border:2px solid #241206;border-radius:7px;background:#fef3c7;color:#241206;font-weight:900;font-size:11.5px;cursor:pointer;">1</button>
            <button type="button" class="bako-wave-preset" data-w="20" style="padding:4px 8px;border:2px solid #241206;border-radius:7px;background:#fbcfe8;color:#241206;font-weight:900;font-size:11.5px;cursor:pointer;">20</button>
            <button type="button" class="bako-wave-preset" data-w="40" style="padding:4px 8px;border:2px solid #241206;border-radius:7px;background:#fbcfe8;color:#241206;font-weight:900;font-size:11.5px;cursor:pointer;">40</button>
            <button type="button" class="bako-wave-preset" data-w="60" style="padding:4px 8px;border:2px solid #241206;border-radius:7px;background:#fde68a;color:#241206;font-weight:900;font-size:11.5px;cursor:pointer;">60</button>
          </div>
        </div>
      `;
      const waveInput = waveRow.querySelector('#bako-wave-input');
      waveRow.querySelectorAll('.bako-wave-preset').forEach((pBtn) => {
        pBtn.addEventListener('click', () => {
          jumpToWave(Number(pBtn.dataset.w));
        });
      });
      const goWaveBtn = document.createElement('button');
      goWaveBtn.type = 'button';
      goWaveBtn.className = 'btn-buy';
      goWaveBtn.textContent = 'Перейти';
      goWaveBtn.addEventListener('click', () => {
        jumpToWave(waveInput ? waveInput.value : state.wave);
      });
      waveRow.appendChild(goWaveBtn);
      shopItemsList.appendChild(waveRow);

      // Бесконечные золотые клубки для теста Гачи, гаранта и всех анимаций редкостей (строго для Bako!)
      const cryRow = document.createElement('div');
      cryRow.className = 'shop-item';
      cryRow.style.borderColor = '#d97706';
      cryRow.style.background = 'linear-gradient(180deg, #fffbeb, #fde68a)';
      cryRow.innerHTML = `
        <div class="shop-item-icon-box">${ico('crystal')}</div>
        <div class="shop-item-info">
          <div class="shop-item-head">
            <span class="shop-item-title">Тест: Бесконечные клубки</span>
            <span class="shop-item-lvl">${bakoInfiniteCrystals ? 'ВКЛЮЧЕНО' : 'ВЫКЛ'}</span>
          </div>
          <div class="shop-item-desc">Даёт бесконечные золотые клубки для теста Гачи и всех редкостей (при выключении вернёт прежний баланс).</div>
        </div>
      `;
      const cryBtn = document.createElement('button');
      cryBtn.type = 'button';
      cryBtn.className = 'btn-buy';
      cryBtn.textContent = bakoInfiniteCrystals ? 'Выключить' : 'Включить';
      cryBtn.addEventListener('click', toggleBakoInfiniteCrystals);
      cryRow.appendChild(cryBtn);
      shopItemsList.appendChild(cryRow);
    }

    if (shopActiveTab === 'allies') {
      for (const def of HERO_DEFS) {
        const lvl = getHeroLevel(def.id);
        const placedIdx = findSlotOfHero(def.id);
        const cost = getHeroCost(def, lvl);
        const rm = RARITY_META[def.rarity] || RARITY_META.rare;
        const havePz = getHeroPuzzles(def.id);
        const reqPz = getHeroPuzzleReq(def, lvl);
        const pzTag = lvl > 0 && lvl < def.maxLevel
          ? ` • Пазлы ${havePz}/${reqPz}`
          : havePz > 0
            ? ` • Пазлы ${havePz}`
            : '';
        const extraDesc =
          def.kind === 'buffer'
            ? (() => {
                const st = getTatyanaStats(Math.max(1, lvl));
                return `Урон +${st.dmgBonusPct}%, КД +${st.speedBonusPct}%, кофе-выстрел ${formatNum(st.boltDmg)}`;
              })()
            : def.kind === 'artillery'
              ? (() => {
                  const ps = getPatriotkaStats(Math.max(1, lvl));
                  return `${ps.count} ракет по ${formatNum(ps.dmg)} + ${Math.round(ps.hpPct * 100)}% HP и поджог`;
                })()
              : def.kind === 'owl'
                ? (() => {
                    const ss = getSovaStats(Math.max(1, lvl));
                    return `${ss.count} ${ss.count === 1 ? 'сова' : 'совы'}: 60% утащить врага, при срыве КРИТ -50% HP (Боссу -${Math.round(ss.bossHpPct * 100)}% HP)`;
                  })()
                : def.kind === 'dollar'
                  ? (() => {
                      const ab = getAntiBidenStats(Math.max(1, lvl));
                      return `Вихрь из ${ab.billCount} долларов: отброс + ожог (+${ab.vulnPct}% урона по врагам)`;
                    })()
                  : def.kind === 'tank'
                    ? (() => {
                        const fs = getFuriousStats(Math.max(1, lvl));
                        return `Танк ${formatNum(fs.maxHp)} HP: лупит тростью (${formatNum(fs.caneDmg)}), на <50% HP — стан + Ярость ${fs.rageDur.toFixed(1)}с`;
                      })()
                    : `${formatNum(getHeroDamage(def, Math.max(1, lvl)))} ур., ${getHeroRate(def, Math.max(1, lvl)).toFixed(1)}/с`;

        const row = document.createElement('div');
        row.className = 'shop-item';
        const thumb = def.previewImg
          ? `<img src="${def.previewImg}" alt="${def.name}" />`
          : ico(def.iconKey || 'squad');
        row.innerHTML = `
          <div class="shop-item-icon-box">${thumb}</div>
          <div class="shop-item-info">
            <div class="shop-item-head">
              <span class="shop-item-title">${def.name} <span class="rarity-pill ${rm.cls}" style="font-size:9px;padding:1px 6px;vertical-align:middle;">${rm.label}</span></span>
              <span class="shop-item-lvl">${placedIdx !== -1 ? `Место #${placedIdx + 1} • Ур.${lvl}${pzTag}` : lvl > 0 ? `Ур. ${lvl}${pzTag}` : `${formatNum(cost)} монет${pzTag}`}</span>
            </div>
            <div class="shop-item-desc">${extraDesc}</div>
          </div>
        `;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-buy';
        btn.textContent = lvl === 0 ? 'Осмотреть' : 'Настроить';
        btn.addEventListener('click', () => {
          closeShop();
          const targetSlot = placedIdx !== -1 ? placedIdx : Math.max(0, findFirstFreeSlot());
          openSlotModal(targetSlot, def.id);
        });

        row.appendChild(btn);
        shopItemsList.appendChild(row);
      }
      return;
    }

    // Вкладка «Улучшения»
    // 1. Расходник: банка малинового варенья (лечение до 100% HP)
    const healCost = getHealJamCost();
    const isFullHp = granny.hp >= granny.maxHp;
    const healRow = document.createElement('div');
    healRow.className = 'shop-item consumable';
    healRow.innerHTML = `
      <div class="shop-item-icon-box">${ico('jam')}</div>
      <div class="shop-item-info">
        <div class="shop-item-head">
          <span class="shop-item-title">Малиновое варенье</span>
          <span class="shop-item-lvl">HP ${formatNum(Math.ceil(granny.hp))}/${formatNum(granny.maxHp)}</span>
        </div>
        <div class="shop-item-desc">Мгновенно восстанавливает здоровье бабки до 100%</div>
      </div>
    `;
    const healBtn = document.createElement('button');
    healBtn.type = 'button';
    healBtn.className = 'btn-buy';
    healBtn.innerHTML = isFullHp
      ? 'Полное HP'
      : `${formatNum(healCost)} <span class="inline-ico">${ico('coin')}</span>`;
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
        <div class="shop-item-icon-box">${ico(def.iconKey)}</div>
        <div class="shop-item-info">
          <div class="shop-item-head">
            <span class="shop-item-title">${def.title}</span>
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
        btn.innerHTML = `${formatNum(cost)} <span class="inline-ico">${ico('coin')}</span>`;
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
  let enemyProjectiles = [];
  let coins = [];
  let stolenFx = [];
  let floatingTexts = [];
  let particles = [];
  let nextZombieId = 1;
  let screenDamageFlash = 0;
  let screenShake = 0;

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
    idlePhase: 0,         // живая фаза покачивания кресла и дыхания
    blinkTimer: 2.4,      // таймер естественного моргания
    blinkDur: 0,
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
    // На узком телефоне чуть сильнее сдвигаем к крыльцу и началу дорожки, чтобы двор не обрезался
    const leftAnchor = viewW < 640 ? 0.14 : 0.22;
    const drawX = (viewW - drawW) * leftAnchor;
    const drawY = viewH - drawH;

    bgRect = { x: drawX, y: drawY, w: drawW, h: drawH };

    // На иллюстрации кирпично-земляная дорожка занимает примерно 65%..90% высоты
    // В нативном мобильном полноэкранном режиме оставляем верхнюю зону под плавающий HUD,
    // чтобы полоски HP верхних зомби никогда не перекрывались кнопками!
    const isShortLandscape = viewH <= 540 && viewW > viewH;
    const minPathRatio = isShortLandscape ? 0.54 : viewW < 640 ? 0.58 : 0.52;
    const topY = Math.max(viewH * minPathRatio, drawY + drawH * 0.66);
    const bottomY = Math.min(viewH - 16, drawY + drawH * 0.90);
    pathBounds = {
      topY,
      bottomY: Math.max(topY + 48, bottomY),
    };
  }

  function resizeCanvas() {
    const wrap = canvas.parentElement;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    viewW = Math.max(300, rect.width);
    viewH = Math.max(220, rect.height);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    computeDachaLayout();

    const isCompact = viewW < 640;
    const pathH = pathBounds.bottomY - pathBounds.topY;

    // Пропорциональный масштаб: на ноутбуке — уютно отдалённый, на телефоне — компактный с широкой дорожкой!
    const idealGrannyH = isCompact
      ? Math.min(viewH * 0.31, Math.max(88, viewW * 0.28))
      : Math.min(viewH * 0.43, Math.max(118, bgRect.h * 0.275));
    granny.height = Math.round(idealGrannyH);
    granny.width = Math.round(granny.height * 0.72);

    // Главная бабка сидит в центре обороны своего двора
    granny.x = isCompact
      ? Math.max(granny.width * 0.92, viewW * 0.22)
      : Math.max(granny.width * 1.18, Math.min(viewW * 0.275, bgRect.x + bgRect.w * 0.275));
    const grannyFeetY = pathBounds.topY + pathH * 0.56;
    granny.y = grannyFeetY - granny.height * 0.45;

    // 4 слота помощниц вокруг главной бабки (все 4 отлично видны и удобно нажимаются пальцем!)
    const allyH = Math.round(granny.height * (isCompact ? 0.80 : 0.78));
    const allyW = Math.round(allyH * 0.68);
    const backX = isCompact
      ? Math.max(28, granny.x - granny.width * 0.78)
      : Math.max(allyW * 0.62, granny.x - granny.width * 1.02);
    const frontUpperX = isCompact
      ? Math.min(viewW * 0.36, granny.x + granny.width * 0.56)
      : granny.x + granny.width * 0.64;
    const frontLowerX = isCompact
      ? Math.min(viewW * 0.38, granny.x + granny.width * 0.56)
      : granny.x + granny.width * 0.64;

    const isShortLandscape = viewH <= 540 && viewW > viewH;
    const slotCoords = [
      { x: backX - (isShortLandscape ? 16 : 0), feetY: pathBounds.topY + pathH * 0.16 },
      { x: backX + (isShortLandscape ? 26 : isCompact ? 8 : 16), feetY: pathBounds.topY + pathH * 0.94 },
      { x: frontUpperX, feetY: pathBounds.topY + pathH * 0.13 },
      { x: frontLowerX, feetY: pathBounds.topY + pathH * 1.02 },
    ];

    slotRuntime.forEach((rt, idx) => {
      const sc = slotCoords[idx];
      rt.x = sc.x;
      rt.feetY = Math.min(viewH - 16, Math.max(pathBounds.topY - 8, sc.feetY));
      rt.width = allyW;
      rt.height = allyH;
      rt.y = rt.feetY - allyH * 0.45;
      rt.padW = Math.max(isCompact ? 48 : 60, Math.round(allyW * 0.88));
      rt.padH = Math.max(isCompact ? 18 : 22, Math.round(allyW * 0.30));
    });

    // 3 строительных слота РОВНО в центрах 3 нарисованных грунтовых площадок вдоль зелёного забора!
    const propXs = [0.405, 0.583, 0.768];
    const propFeetY = Math.min(pathBounds.topY - 6, bgRect.y + bgRect.h * 0.592);
    const propH = Math.round(Math.max(isCompact ? 54 : 74, Math.min(118, bgRect.h * 0.155)));
    propSlotRuntime.forEach((pr, idx) => {
      const rawX = bgRect.x + bgRect.w * propXs[idx];
      pr.x = Math.max(slotRuntime[2].x + slotRuntime[2].width * 0.55, Math.min(viewW - 44, rawX));
      pr.feetY = Math.max(isShortLandscape ? 86 : 108, propFeetY);
      pr.height = propH;
      pr.width = Math.round(propH * 1.08);
    });

    // Кнопка улучшения Дачи аккуратно с воздушным отступом ниже левого HUD (не прилипает к монетам и волне!)
    const btnW = isCompact || isShortLandscape ? 98 : 118;
    const btnH = isCompact || isShortLandscape ? 48 : 56;
    const topSafeY = isShortLandscape ? 88 : isCompact ? 96 : 106;
    dachaBtnRect = {
      x: Math.max(10, Math.min(viewW * 0.14, bgRect.x + bgRect.w * 0.015 + 10)),
      y: topSafeY,
      w: btnW,
      h: btnH,
    };

    // Обновляем масштаб уже идущих зомби
    for (const z of zombies) {
      const zScale = z.scaleMult || 1.0;
      const zAspect = z.aspectRatio || 0.65;
      const baseZombieH = Math.round(granny.height * 0.92 * zScale);
      const depthRatio = Math.max(
        0,
        Math.min(1, ((z.y + (z.height || baseZombieH) * 0.44) - pathBounds.topY) / Math.max(1, pathH))
      );
      const persp = 0.86 + depthRatio * 0.18;
      z.height = Math.round(baseZombieH * persp);
      z.width = Math.round(z.height * zAspect);
      z.size = z.width;

      const minCenterY = pathBounds.topY + 10 - z.height * 0.44;
      const maxCenterY = pathBounds.bottomY - 6 - z.height * 0.44;
      z.y = Math.max(minCenterY, Math.min(maxCenterY, z.y));
    }
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
    updateRotateOverlay();
  });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      resizeCanvas();
      updateRotateOverlay();
    }, 150);
  });
  document.addEventListener('fullscreenchange', () => {
    setTimeout(() => {
      resizeCanvas();
      updateRotateOverlay();
    }, 100);
  });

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
      setSaveStatus('Сохранено');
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
    const maxBonus = 2.2 + getUpgradeLevel('hot_tea') * 0.4;
    return 1 + (comboEnergy / 100) * maxBonus;
  }

  function getTeamDamageMultiplier() {
    const coffee = coffeeBuffTimer > 0 ? coffeeBuffDmgMult : 1.0;
    const dachaTierMult = 1 + (getDachaTierInfo().cur.dmgBonusPct || 0) / 100;
    const yb = getActiveYardBonuses();
    return coffee * dachaTierMult * yb.dmgMult;
  }

  function getCurrentClickDamage() {
    return Math.max(1, Math.round(state.clickDamage * getComboMultiplier() * getTeamDamageMultiplier()));
  }

  function updateHUD() {
    if (isBakoTester() && bakoInfiniteGold && state.coins < 999999999999) {
      state.coins = 999999999999;
    }
    if (isBakoTester() && bakoInfiniteCrystals) {
      if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
      if ((Number(state.upgrades.crystals) || 0) < 999999999) {
        state.upgrades.crystals = 999999999;
      }
    }
    if (hudHp) {
      hudHp.textContent = `${formatNum(Math.max(0, Math.ceil(granny.hp)))} / ${formatNum(granny.maxHp)}`;
    }
    if (hpBarFill) {
      const pct = Math.max(0, Math.min(100, (granny.hp / Math.max(1, granny.maxHp)) * 100));
      hpBarFill.style.width = `${pct}%`;
    }
    if (statHpBox) {
      statHpBox.classList.toggle('low-hp', granny.hp <= granny.maxHp * 0.3);
    }

    hudCoins.textContent = formatNum(state.coins);
    if (hudCrystals) {
      hudCrystals.textContent = formatNum(getCrystals());
    }
    updateAlmanacBadge();
    updateGachaBadge();
    updateQuestsBadge();
    const waveGoal = getZombiesPerWave(state.wave);
    hudWave.textContent = `${state.wave} (${Math.min(waveKills, waveGoal)}/${waveGoal})`;
    hudKills.textContent = formatNum(state.zombiesKilled);
    hudDamage.textContent = formatNum(getCurrentClickDamage());

    const mult = getComboMultiplier();
    const buffTag = coffeeBuffTimer > 0 ? ` • Кофе +${Math.round((coffeeBuffDmgMult - 1) * 100)}%` : '';
    comboLabel.textContent = `Ярость x${mult.toFixed(1)}${buffTag}`;
    comboFill.style.width = `${Math.min(100, Math.round(comboEnergy))}%`;

    if (shopBadge) {
      shopBadge.classList.toggle('hidden', !hasAffordableUpgrade());
    }

    if (!shopModal.classList.contains('hidden')) {
      shopCoins.textContent = formatNum(state.coins);
      shopClickDmg.textContent = formatNum(state.clickDamage);
      if (shopAutoDps) {
        const totalDps = getTotalPassiveDps();
        shopAutoDps.textContent = totalDps > 0 ? `${formatNum(Math.round(totalDps))}/с` : '0';
      }
      shopClicks.textContent = formatNum(state.zombiesKilled);
    }
  }

  // ===== Остановка волн (мирный режим) и запуск следующей волны =====
  function updateWaveToggleUI() {
    if (btnWaveToggle) {
      btnWaveToggle.innerHTML = wavesStopped
        ? `<span class="btn-ico-slot">${ico('play')}</span><span class="btn-txt">В бой</span>`
        : `<span class="btn-ico-slot">${ico('pause')}</span><span class="btn-txt">Стоп</span>`;
      btnWaveToggle.classList.toggle('is-paused', wavesStopped);
    }
    if (peaceBanner) {
      peaceBanner.classList.toggle('hidden', !wavesStopped);
    }
  }

  function stopWaves() {
    if (isGameOver || wavesStopped) return;
    wavesStopped = true;

    // Собираем все лежащие на земле монетки и кристаллы, чтобы игрок ничего не потерял
    while (coins.length > 0) {
      const c = coins.pop();
      if (c.isCrystal) {
        addCrystals(c.value);
      } else {
        state.coins += c.value;
        state.totalCoinsEarned += c.value;
      }
    }

    zombies = [];
    needles = [];
    enemyProjectiles = [];
    rockets = [];
    explosions = [];
    scorchMarks = [];
    owls = [];
    dollarBills = [];
    stolenFx = [];
    coffeeWaves = [];
    coffeeBuffTimer = 0;
    coffeeBuffSpeedMult = 1.0;
    coffeeBuffDmgMult = 1.0;
    bossSpawnedForWave = false;
    granny.attackTimer = 0;
    granny.stunTimer = 0;
    slotRuntime.forEach((rt) => {
      rt.buffAnimTimer = 0;
      rt.recoil = 0;
      rt.stunTimer = 0;
      rt.tank = null;
    });
    hoveredZombieId = null;

    updateWaveToggleUI();
    updateHUD();
    markDirty(false);
  }

  function resumeWaves() {
    if (isGameOver || !wavesStopped) return;
    wavesStopped = false;
    updateWaveToggleUI();
    ensureZombies();
    updateHUD();
  }

  if (btnWaveToggle) {
    btnWaveToggle.addEventListener('click', () => {
      if (wavesStopped) {
        resumeWaves();
      } else {
        const waveGoal = getZombiesPerWave(state.wave);
        const hasBossAlive = zombies.some((z) => z.isBoss);
        openConfirmModal({
          iconKey: 'pause',
          title: 'Остановить волны?',
          badgeHtml: hasBossAlive
            ? `${ico('skull')} БОСС НА ПОЛЕ • Волна ${state.wave}`
            : `${ico('flag')} Волна ${state.wave} • ${Math.min(waveKills, waveGoal)} / ${waveGoal}`,
          badgeClass: hasBossAlive ? 'badge-boss' : '',
          message: hasBossAlive
            ? 'Сейчас идёт бой с Боссом! Если остановить волны, Босс уйдёт и при запуске придётся бить его заново, но счётчик убитых сохранится.'
            : 'Зомби уйдут со двора, чтобы отряд спокойно отдохнул. Прогресс убитых в текущей волне сохранится!',
          cancelText: 'Остаться в бою',
          confirmText: 'Остановить',
          danger: false,
          onConfirm: stopWaves,
        });
      }
    });
  }
  if (btnNextWave) {
    btnNextWave.addEventListener('click', resumeWaves);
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
    goCoins.textContent = formatNum(state.coins);
    goKills.textContent = formatNum(state.zombiesKilled);
    gameoverModal.classList.remove('hidden');
  }

  function restartAfterGameOver() {
    isGameOver = false;
    wavesStopped = false;
    updateWaveToggleUI();
    granny.hp = granny.maxHp;
    granny.hitFlash = 0;
    granny.hurtShake = 0;
    granny.attackTimer = 0;
    granny.stunTimer = 0;
    screenDamageFlash = 0;
    comboEnergy = 0;
    coffeeBuffTimer = 0;
    coffeeBuffSpeedMult = 1.0;
    coffeeBuffDmgMult = 1.0;
    waveKills = 0;
    bossSpawnedForWave = false;

    zombies = [];
    needles = [];
    enemyProjectiles = [];
    rockets = [];
    explosions = [];
    scorchMarks = [];
    owls = [];
    dollarBills = [];
    stolenFx = [];
    particles = [];
    floatingTexts = [];
    slotRuntime.forEach((rt) => { rt.tank = null; });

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

    // Броня Дачи + ослабление зомби от Дачного пугала
    const yb = getActiveYardBonuses();
    const dachaArmor = getDachaArmor();
    const finalAmt = Math.max(1, Math.round(amount * (1 - dachaArmor) * yb.enemyDmgMult));

    granny.hp = Math.max(0, granny.hp - finalAmt);
    granny.hitFlash = 0.22;
    granny.hurtShake = 11;
    screenDamageFlash = 0.35;

    floatingTexts.push({
      x: granny.x + (Math.random() - 0.5) * 30,
      y: granny.y - granny.height * 0.45,
      text: `-${formatNum(finalAmt)}`,
      color: '#f87171',
      size: 20,
      vy: -65,
      life: 0.85,
      maxLife: 0.85,
    });

    // Ответные шипы «Колючего крыжовника» ранят атакующего зомби!
    if (attackerZombie && yb.thornsPct > 0 && zombies.includes(attackerZombie)) {
      const thornDmg = Math.max(2, Math.round(finalAmt * yb.thornsPct + state.clickDamage * 0.35));
      damageZombie(attackerZombie, thornDmg, false, true, { silent: true, extraKnockback: 6 });
    }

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

    // Особая сила Зомби-Мошенника: при КАЖДОЙ атаке крадёт золото у игрока!
    if (attackerZombie && attackerZombie.type === 'scammer' && state.coins > 0) {
      const stealAmt = Math.min(
        state.coins,
        Math.max(4, Math.round(state.coins * 0.06 + calcZombieCoinReward() * 0.6))
      );
      if (stealAmt > 0) {
        state.coins -= stealAmt;
        attackerZombie.stolenCoins = (attackerZombie.stolenCoins || 0) + stealAmt;

        stolenFx.push({
          x: granny.x,
          y: granny.y - granny.height * 0.2,
          targetId: attackerZombie.id,
          progress: 0,
        });

        floatingTexts.push({
          x: attackerZombie.x,
          y: attackerZombie.y - attackerZombie.height * 0.56,
          text: `УКРАЛ -${formatNum(stealAmt)}!`,
          color: '#fbbf24',
          size: 18,
          vy: -72,
          life: 1.05,
          maxLife: 1.05,
        });

        sfxSteal();
        markDirty(false);
      }
    }

    updateHUD();

    if (granny.hp <= 0) {
      triggerGameOver();
    }
  }

  // ===== Спавн зомби (4 уникальных типа со способностями) =====
  const ZOMBIE_TYPES = [
    {
      type: 'doctor',
      name: 'Врач',
      hpMult: 1.05,
      speedMult: 1.0,
      rewardMult: 1.1,
      dmgMult: 1.0,
      scaleMult: 1.0,
      aspectRatio: 0.67,
      knockbackResist: 0,
      isRanged: false,
      weight: 30,
      badgeColor: '#6ee7b7',
    },
    {
      type: 'controller',
      name: 'Контролёрша',
      hpMult: 1.95,
      speedMult: 0.74,
      rewardMult: 1.65,
      dmgMult: 1.35,
      scaleMult: 1.24,
      aspectRatio: 0.92,
      knockbackResist: 0.55,
      isRanged: false,
      weight: 26,
      badgeColor: '#93c5fd',
    },
    {
      type: 'scammer',
      name: 'Мошенник',
      hpMult: 1.15,
      speedMult: 1.12,
      rewardMult: 1.6,
      dmgMult: 0.95,
      scaleMult: 1.0,
      aspectRatio: 0.64,
      knockbackResist: 0,
      isRanged: false,
      weight: 22,
      badgeColor: '#fcd34d',
    },
    {
      type: 'diva',
      name: 'НЕ шалава',
      hpMult: 0.72,
      speedMult: 1.08,
      rewardMult: 1.35,
      dmgMult: 0.85,
      scaleMult: 1.0,
      aspectRatio: 0.58,
      knockbackResist: 0,
      isRanged: true,
      weight: 22,
      badgeColor: '#f472b6',
    },
    {
      type: 'deputy',
      name: 'Депутат',
      hpMult: 1.48,
      speedMult: 0.86,
      rewardMult: 1.95,
      dmgMult: 1.05,
      scaleMult: 1.08,
      aspectRatio: 0.67,
      knockbackResist: 0.24,
      isRanged: false,
      minWave: 3,
      weight: 20,
      badgeColor: '#60a5fa',
    },
  ];

  function pickZombieType() {
    const eligible = ZOMBIE_TYPES.filter((t) => !t.minWave || state.wave >= t.minWave);
    const total = eligible.reduce((s, t) => s + t.weight, 0);
    let r = Math.random() * total;
    for (const zt of eligible) {
      r -= zt.weight;
      if (r <= 0) return zt;
    }
    return eligible[0] || ZOMBIE_TYPES[0];
  }

  let waveKills = 0;
  let bossSpawnedForWave = false;

  function getZombiesPerWave(w = state.wave) {
    return 8 + Math.min(22, Math.floor((Math.max(1, w) - 1) * 0.85));
  }

  function getMaxZombiesOnScreen() {
    if (state.wave >= 12) return 5;
    if (state.wave >= 5) return 4;
    if (state.wave >= 2) return 3;
    return 2;
  }

  function calcZombieMaxHp(w = state.wave) {
    const safeW = Math.max(1, w);
    const expW = Math.min(safeW - 1, 160);
    const tail = 1 + Math.max(0, safeW - 161) * 0.16;
    return Math.round(98 * (1 + (safeW - 1) * 0.3) * Math.pow(1.164, expW) * tail);
  }

  function calcZombieCoinReward(w = state.wave) {
    const safeW = Math.max(1, w);
    const expW = Math.min(safeW - 1, 160);
    const tail = 1 + Math.max(0, safeW - 161) * 0.14;
    return Math.max(5, Math.round(6 * (1 + (safeW - 1) * 0.16) * Math.pow(1.145, expW) * tail));
  }

  function calcZombieAttackDamage(w = state.wave) {
    const safeW = Math.max(1, w);
    const expW = Math.min(safeW - 1, 140);
    return Math.round(10 * (1 + (safeW - 1) * 0.14) * Math.pow(1.084, expW));
  }

  // Уникальный мега-босс 20-й волны (и каждые 20 волн: 20, 40, 60...) — «Игорь Синяк»!
  const SINYAK_BOSS_DEF = {
    type: 'sinyak',
    name: 'Игорь Синяк',
    hpMult: 1.42,
    speedMult: 0.65,
    rewardMult: 2.6,
    dmgMult: 1.25,
    scaleMult: 1.18,
    aspectRatio: 0.84,
    knockbackResist: 0.90,
    isRanged: false,
    badgeColor: '#f472b6',
  };

  function spawnZombie(extraOffset = 0, isBoss = false, forcedType = null) {
    const isSinyakBoss = forcedType === 'sinyak' || (isBoss && state.wave % 20 === 0);
    const zt = isSinyakBoss
      ? SINYAK_BOSS_DEF
      : isBoss
        ? ZOMBIE_TYPES[(Math.floor(state.wave / 5) - 1) % ZOMBIE_TYPES.length] || ZOMBIE_TYPES[1]
        : pickZombieType();

    // Зомби идут строго ногами по кирпично-земляной дачной дорожке!
    const minFeetY = pathBounds.topY + 12;
    const maxFeetY = Math.max(minFeetY + 14, pathBounds.bottomY - 6);
    let bestFeetY = isBoss
      ? minFeetY + (maxFeetY - minFeetY) * 0.55
      : minFeetY + Math.random() * (maxFeetY - minFeetY);
    if (!isBoss) {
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
    }

    // Рост зомби пропорционален бабке + масштаб типа (Контролёрша и Боссы крупнее!) + перспектива по дорожке
    const depthRatio = Math.max(
      0,
      Math.min(1, (bestFeetY - pathBounds.topY) / Math.max(1, pathBounds.bottomY - pathBounds.topY))
    );
    const persp = 0.86 + depthRatio * 0.18;
    const bossScale = isBoss ? 1.24 : 1.0;
    const height = Math.round(granny.height * 0.92 * (zt.scaleMult || 1.0) * bossScale * persp);
    const width = Math.round(height * (zt.aspectRatio || 0.65));
    const bestY = bestFeetY - height * 0.44;

    const maxHp = Math.max(
      18,
      Math.round(calcZombieMaxHp() * zt.hpMult * (isBoss ? 7.0 : 1.0))
    );
    const baseSpeed = (45 + Math.min(32, (state.wave - 1) * 1.6) + Math.random() * 13) * (isBoss ? 0.74 : 1.0);

    zombies.push({
      id: nextZombieId++,
      type: zt.type,
      isBoss,
      name: isBoss ? `БОСС ${zt.name}` : zt.name,
      badgeColor: isBoss ? '#fde047' : zt.badgeColor,
      scaleMult: (zt.scaleMult || 1.0) * bossScale,
      aspectRatio: zt.aspectRatio || 0.65,
      knockbackResist: isBoss ? 0.85 : (zt.knockbackResist || 0),
      isRanged: !!zt.isRanged,
      rangedStopRatio: 0.50 + Math.random() * 0.11, // останавливается у центра поля боя!
      x: viewW + width + extraOffset + Math.random() * 90,
      y: bestY,
      width,
      height,
      size: width,
      hp: maxHp,
      maxHp,
      reward: Math.max(5, Math.round(calcZombieCoinReward() * zt.rewardMult * (isBoss ? 5.5 : 1.0))),
      damage: Math.max(6, Math.round(calcZombieAttackDamage() * zt.dmgMult * (isBoss ? 1.55 : 1.0))),
      speed: baseSpeed * zt.speedMult,
      attackCooldown: 0.45,
      healCooldown: 1.5,    // для Зомби-Врача (пассивное самолечение)
      healFlash: 0,
      stolenCoins: 0,       // для Зомби-Мошенника (украденное золото)
      slowTimer: 0,         // замедление от кофе Татьяны
      burnTimer: 0,         // поджог от ракет Патриотки
      burnTickTimer: 0,
      burnDps: 0,
      lunge: 0,
      isAttacking: false,
      hitFlash: 0,
      shake: 0,
      bobOffset: Math.random() * Math.PI * 2,
      walkPhase: Math.random() * Math.PI * 2,
      prevSinWalk: 0,
      walkBlend: 1.0,
      guardsSummoned: false, // для Депутата: призыв 3 охранников при <= 45% HP!
      summonPoseTimer: 0,
      spawnPop: 0,           // анимация выпрыгивания из-под земли (как у танцоров Диско-Зомби в PvZ!)
      isSummoned: false,
      ownerDeputyId: null,
      slamCooldown: isSinyakBoss ? 4.2 : 0, // для босса Игоря Синяка: шлёп попой по земле!
      slamState: 'idle',     // 'idle' | 'jump' | 'sit'
      slamTimer: 0,
      slamJumpY: 0,
    });

    if (isBoss) {
      floatingTexts.push({
        x: viewW * 0.52,
        y: viewH * 0.28,
        text: isSinyakBoss ? `МЕГА-БОСС: ИГОРЬ СИНЯК!` : `БОСС ВОЛНЫ ${state.wave}!`,
        color: isSinyakBoss ? '#f472b6' : '#fde047',
        size: isSinyakBoss ? 29 : 28,
        vy: -24,
        life: 2.1,
        maxLife: 2.1,
      });
    }
  }

  // Сила мега-босса 20-й волны «Игорь Синяк»: смешно шлёпается попой на землю и ОГЛУШАЕТ ВСЕХ БАБОК!
  function triggerSinyakButtSlam(z) {
    sfxButtSlam();
    screenShake = Math.min(24, screenShake + 22);

    const feetY = z.y + (z.height || z.size) * 0.44;
    // Огромная розово-золотая ударная волна по всему дачному двору!
    coffeeWaves.push({
      x: z.x,
      y: feetY - 8,
      radius: 26,
      maxRadius: Math.max(460, viewW * 0.92),
      life: 0.78,
      maxLife: 0.78,
      isSinyak: true,
    });

    // Оглушаем ГЛАВНУЮ бабку, ВСЕХ 4 помощниц на слотах и Яростную бабку на дорожке!
    granny.stunTimer = Math.max(granny.stunTimer || 0, 2.35);
    granny.hurtShake = Math.max(granny.hurtShake || 0, 10);
    for (let i = 0; i < SLOT_COUNT; i++) {
      const rt = slotRuntime[i];
      if (getSlotHero(i)) {
        rt.stunTimer = Math.max(rt.stunTimer || 0, 2.35);
      }
      if (rt.tank && rt.tank.mode !== 'heal') {
        rt.tank.stunTimer = Math.max(rt.tank.stunTimer || 0, rt.tank.mode === 'rage' ? 1.15 : 2.1);
        rt.tank.hurtShake = Math.max(rt.tank.hurtShake || 0, 10);
      }
    }

    floatingTexts.push({
      x: z.x,
      y: z.y - (z.height || 130) * 0.65,
      text: 'БУМ! ВСЕ БАБКИ ОГЛУШЕНЫ!',
      color: '#f472b6',
      size: 22,
      vy: -38,
      life: 1.75,
      maxLife: 1.75,
    });

    // Брызги кирпичной пыли и гламурные розово-золотые звёздочки от шлёпа!
    for (let k = 0; k < 24; k++) {
      const ang = -Math.PI * Math.random();
      const spd = 80 + Math.random() * 210;
      particles.push({
        x: z.x + (Math.random() - 0.5) * (z.width || 90) * 0.85,
        y: feetY - 4,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 6 + Math.random() * 6,
        color: k % 3 === 0 ? '#f472b6' : k % 3 === 1 ? '#fde047' : '#c4a47c',
        life: 0.62,
        maxLife: 0.62,
        isPuff: true,
      });
    }
  }

  // Особая сила Депутата (аналог Диско-Зомби из Plants vs. Zombies!):
  // когда HP <= 45%, врубает мигалку и призывает 3 Зомби-Охранников рядом с собой!
  function summonDeputyGuards(deputy) {
    if (!deputy || deputy.guardsSummoned) return;
    deputy.guardsSummoned = true;
    deputy.summonPoseTimer = 0.75;
    // Депутат хитро отступает чуть назад, прячась за спинами своей охраны!
    deputy.x = Math.min(viewW - 42, deputy.x + 28);

    sfxDeputySummon();
    screenShake = Math.min(10, screenShake + 4.5);

    floatingTexts.push({
      x: deputy.x,
      y: deputy.y - (deputy.height || 100) * 0.62,
      text: 'ОХРАНА! КО МНЕ!',
      color: '#60a5fa',
      size: 20,
      vy: -42,
      life: 1.45,
      maxLife: 1.45,
    });

    const minFeetY = pathBounds.topY + 12;
    const maxFeetY = Math.max(minFeetY + 14, pathBounds.bottomY - 6);
    const depFeetY = deputy.y + (deputy.height || 100) * 0.44;
    const minGuardX = granny.x + granny.width * 0.72;

    // 3 охранника вокруг Депутата: один прямо спереди (закрывает грудью!) и двое по флангам!
    const offsets = [
      { dx: -64, dy: 0 },
      { dx: -26, dy: -46 },
      { dx: -26, dy: 46 },
    ];

    const guardHp = Math.max(12, Math.round(calcZombieMaxHp() * (deputy.isBoss ? 0.72 : 0.52)));
    const guardDmg = Math.max(5, Math.round(calcZombieAttackDamage() * 0.78));
    const guardReward = Math.max(4, Math.round(calcZombieCoinReward() * 0.48));
    const baseSpeed = 48 + Math.min(32, (state.wave - 1) * 1.6);

    offsets.forEach((off, idx) => {
      const gFeetY = Math.max(minFeetY, Math.min(maxFeetY, depFeetY + off.dy));
      const depthRatio = Math.max(
        0,
        Math.min(1, (gFeetY - pathBounds.topY) / Math.max(1, pathBounds.bottomY - pathBounds.topY))
      );
      const persp = 0.86 + depthRatio * 0.18;
      const height = Math.round(granny.height * 0.90 * persp);
      const width = Math.round(height * 0.64);
      const gx = Math.max(minGuardX, Math.min(viewW - 32, deputy.x + off.dx));
      const gy = gFeetY - height * 0.44;

      zombies.push({
        id: nextZombieId++,
        type: 'guard',
        isBoss: false,
        isSummoned: true,
        ownerDeputyId: deputy.id,
        name: 'Охранник',
        badgeColor: '#94a3b8',
        scaleMult: 0.96,
        aspectRatio: 0.64,
        knockbackResist: 0.12,
        isRanged: false,
        rangedStopRatio: 0.55,
        x: gx,
        y: gy,
        width,
        height,
        size: width,
        hp: guardHp,
        maxHp: guardHp,
        reward: guardReward,
        damage: guardDmg,
        speed: baseSpeed * (1.04 + idx * 0.02),
        attackCooldown: 0.55,
        healCooldown: 99,
        healFlash: 0,
        stolenCoins: 0,
        slowTimer: 0,
        burnTimer: 0,
        burnTickTimer: 0,
        burnDps: 0,
        lunge: 0,
        isAttacking: false,
        hitFlash: 0,
        shake: 0,
        bobOffset: Math.random() * Math.PI * 2,
        walkPhase: Math.random() * Math.PI * 2,
        prevSinWalk: 0,
        walkBlend: 1.0,
        guardsSummoned: true,
        summonPoseTimer: 0,
        spawnPop: 0.48, // эффектно выпрыгивает из-под земли в облаке пыли!
      });

      // Облако земли и сине-красные вспышки мигалки при появлении каждого охранника!
      for (let p = 0; p < 10; p++) {
        const ang = -Math.PI * Math.random();
        const spd = 55 + Math.random() * 130;
        particles.push({
          x: gx + (Math.random() - 0.5) * 34,
          y: gFeetY - 4,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          size: 5 + Math.random() * 5,
          color: p % 3 === 0 ? '#3b82f6' : p % 3 === 1 ? '#ef4444' : '#b08968',
          life: 0.48,
          maxLife: 0.48,
          isPuff: true,
        });
      }
    });
  }

  function ensureZombies() {
    if (wavesStopped) return;
    const waveGoal = getZombiesPerWave(state.wave);
    const isBossWave = state.wave % 5 === 0;
    // Призванные Охранники Депутата не считаются в лимит спавна основной волны!
    const mainZombiesAlive = zombies.filter((z) => !z.isSummoned).length;
    const remainingToSpawn = Math.max(0, waveGoal - waveKills - mainZombiesAlive);
    const neededMain = Math.min(getMaxZombiesOnScreen(), mainZombiesAlive + remainingToSpawn);

    let offset = 0;
    let curMain = mainZombiesAlive;
    while (curMain < neededMain) {
      const willBeLastOfWave = waveKills + curMain + 1 >= waveGoal;
      const shouldSpawnBoss = isBossWave && !bossSpawnedForWave && willBeLastOfWave;
      if (shouldSpawnBoss) {
        bossSpawnedForWave = true;
      }
      spawnZombie(offset, shouldSpawnBoss);
      curMain += 1;
      offset += 110;
    }
  }

  // ===== Точечный поиск зомби под курсором мыши (в порядке отрисовки спереди назад!) =====
  function findZombieUnderCursor(clickX, clickY, isTouch = false) {
    if (zombies.length === 0) return null;
    const padX = isTouch ? 22 : 10;
    const padY = isTouch ? 18 : 8;
    const frontFirst = [...zombies].sort((a, b) => b.y - a.y);
    for (const z of frontFirst) {
      const halfW = (z.width || z.size) * 0.5 + padX;
      const halfH = (z.height || z.size) * 0.5 + padY;
      if (
        clickX >= z.x - halfW &&
        clickX <= z.x + halfW &&
        clickY >= z.y - halfH &&
        clickY <= z.y + halfH
      ) {
        return z;
      }
    }
    return null;
  }

  function findClosestZombie() {
    if (zombies.length === 0) return null;
    let closest = zombies[0];
    for (const z of zombies) {
      if (z.x < closest.x) closest = z;
    }
    return closest;
  }

  function shootNeedle(clickX, clickY, isTouch = false) {
    if (!gameRunning || isGameOver || wavesStopped) return;
    if (granny.stunTimer > 0) {
      floatingTexts.push({
        x: granny.x,
        y: granny.y - granny.height * 0.55,
        text: 'ОГЛУШЕНА!',
        color: '#fde047',
        size: 16,
        vy: -36,
        life: 0.6,
        maxLife: 0.6,
      });
      return;
    }

    // Сбор монет при клике (на телефоне радиус побольше для удобства пальца)
    const coinTapRadius = isTouch ? 52 : 38;
    let collectedAny = false;
    for (const c of coins) {
      if (!c.magnet && Math.hypot(c.x - clickX, c.y - clickY) < coinTapRadius) {
        c.magnet = true;
        collectedAny = true;
      }
    }
    if (collectedAny) sfxCoin();

    const now = performance.now();
    clickTimestamps.push(now);
    clickTimestamps = clickTimestamps.filter((t) => now - t <= 2000);

    const teaLvl = getUpgradeLevel('hot_tea');
    const coffeeComboBoost = coffeeBuffTimer > 0 ? 1.25 : 1.0;
    const comboGain = 11 * (1 + teaLvl * 0.16) * coffeeComboBoost;
    comboEnergy = Math.min(100, comboEnergy + comboGain);
    state.totalClicks += 1;

    // Запускаем злую анимацию атаки бабки на каждый клик!
    granny.attackTimer = 0.42;
    granny.attackFrameTimer = 0;
    const attackFramesCount = Math.max(1, window.SPRITES.grannyAttackFrames.length);
    granny.attackFrameIdx = (granny.attackFrameIdx + 1) % attackFramesCount;
    granny.recoil = 8;
    granny.attackTilt = 0.06;
    granny.shootFlash = 0.09;

    // Во время атак бабка периодически выдаёт свои разные боевые реплики!
    if (state.totalClicks === 1 || comboEnergy >= 25) {
      maybePlayGrannyVoice(state.totalClicks === 1);
    }

    // Точечно бьём в зомби под курсором мышки; если там никого нет — бьём в ближайшего!
    const exactTarget = findZombieUnderCursor(clickX, clickY, isTouch);
    const target = exactTarget || findClosestZombie();
    if (!target) {
      ensureZombies();
      return;
    }

    const isSuperCrit = Math.random() < getSuperCritChance();
    const damage = Math.round(getCurrentClickDamage() * (isSuperCrit ? 2.0 : 1.0));
    const startX = granny.x + granny.width * 0.28;
    const startY = granny.y - granny.height * 0.08 + (Math.random() - 0.5) * 14;

    // Если кликнули прямо в конкретного зомби — летим точно в точку клика на нём и не задеваем чужих по пути!
    const aimX = exactTarget ? clickX : target.x;
    const aimY = exactTarget ? clickY : target.y;
    const dx = aimX - startX;
    const dy = aimY - startY;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = 1180;

    const tipColors = ['#ef4444', '#f59e0b', '#3b82f6', '#ec4899', '#10b981'];
    const tipColor = tipColors[state.totalClicks % tipColors.length];

    needles.push({
      x: startX,
      y: startY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      angle: Math.atan2(dy, dx),
      targetId: target.id,
      lockedTargetId: exactTarget ? exactTarget.id : null,
      damage,
      tipColor,
      crit: isSuperCrit || getComboMultiplier() >= 2.2,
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
      damage: Math.round(getAutoNeedleDamage() * getTeamDamageMultiplier()),
      tipColor: '#facc15',
      crit: coffeeBuffTimer > 0,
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

  // Пассивная атака мини-Татьяны из кружки: плескает кипящим кофе в ближайшего зомби и замедляет его!
  function fireTatyanaCoffeeBolt(rt, lvl) {
    if (zombies.length === 0) return;
    let target = zombies[0];
    for (const z of zombies) {
      if (z.x < target.x) target = z;
    }
    const st = getTatyanaStats(lvl);
    const startX = rt.x + rt.width * 0.26;
    const startY = rt.y - rt.height * 0.16;
    const dx = target.x - startX;
    const dy = target.y - startY;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = 880;

    needles.push({
      x: startX,
      y: startY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      angle: Math.atan2(dy, dx),
      spin: 0,
      targetId: target.id,
      damage: Math.round(st.boltDmg * getTeamDamageMultiplier()),
      tipColor: '#b45309',
      crit: true,
      isAuto: true,
      projectile: 'coffee',
      extraKnockback: 6,
      slowSec: 1.6,
    });
    sfxCoffeeThrow();
    rt.recoil = 5;
  }

  function pickAllyTarget(priority) {
    if (zombies.length === 0) return null;
    if (priority === 'priority_threat') {
      // Снайпер в первую очередь охотится на Мошенников (чтобы не крали золото!), затем на Врачей!
      const scammer = zombies
        .filter((z) => z.type === 'scammer')
        .sort((a, b) => a.x - b.x)[0];
      if (scammer) return scammer;
      const doctor = zombies
        .filter((z) => z.type === 'doctor')
        .sort((a, b) => a.x - b.x)[0];
      if (doctor) return doctor;
    } else if (priority === 'fastest') {
      // Огородница сначала замедляет тех, кто ещё не замедлен и ближе к бабке
      const unslowed = zombies
        .filter((z) => (z.slowTimer || 0) <= 0.2)
        .sort((a, b) => a.x - b.x)[0];
      if (unslowed) return unslowed;
    }

    let closest = zombies[0];
    for (const z of zombies) {
      if (z.x < closest.x) closest = z;
    }
    return closest;
  }

  function fireAllyProjectile(def, rt, lvl) {
    const target = pickAllyTarget(def.priority);
    if (!target) return;

    const startX = rt.x + rt.width * 0.25;
    const startY = rt.y - rt.height * 0.08;
    const dx = target.x - startX;
    const dy = target.y - startY;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = def.projectile === 'slipper' ? 1200 : def.projectile === 'skillet' ? 860 : 980;

    needles.push({
      x: startX,
      y: startY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      angle: Math.atan2(dy, dx),
      spin: 0,
      targetId: target.id,
      damage: getHeroDamage(def, lvl),
      tipColor: def.color,
      crit: def.projectile === 'slipper',
      isAuto: true,
      projectile: def.projectile,
      extraKnockback: def.knockback || 0,
      slowSec: def.slowSec || 0,
    });

    rt.recoil = 8;
  }

  // ===== Попадание по зомби и выпадение монет =====
  function damageZombie(zombie, damage, isCrit, isAuto = false, projOpts = null) {
    // Если на зомби висит «Долларовый ожог» от АнтиБайден — он получает повышенный урон от ВСЕХ атак!
    let finalDamage = damage;
    if (zombie.dollarBurnTimer > 0 && !(projOpts && projOpts.isBurn)) {
      finalDamage = Math.round(finalDamage * (1 + (zombie.dollarVulnPct || 0.25)));
    }
    // Бонус «Боевого мангала» к урону по БОССАМ!
    if (zombie.isBoss) {
      const yb = getActiveYardBonuses();
      if (yb.bossDmgMult > 1) {
        finalDamage = Math.round(finalDamage * yb.bossDmgMult);
      }
    }
    // Пока рядом с Депутатом живы его Охранники — он «Под охраной» и получает -25% урона!
    if (zombie.type === 'deputy' && zombies.some((g) => g.ownerDeputyId === zombie.id && g.hp > 0)) {
      finalDamage = Math.max(1, Math.round(finalDamage * 0.75));
    }
    zombie.hp -= finalDamage;
    zombie.hitFlash = 0.14;
    zombie.shake = isAuto ? 4 : 7;

    // Если у Депутата осталось <= 45% HP — призывает 3 Охранников вокруг себя (как Диско-Зомби в PvZ)!
    if (
      zombie.type === 'deputy' &&
      !zombie.guardsSummoned &&
      zombie.hp > 0 &&
      zombie.hp <= zombie.maxHp * 0.45
    ) {
      summonDeputyGuards(zombie);
    }

    // Отбрасывание зомби назад (крупная Контролёрша сопротивляется отбросу на 55%!)
    const baseKb = projOpts && projOpts.extraKnockback !== undefined
      ? projOpts.extraKnockback
      : (isAuto ? 4 : isCrit ? 15 : 8);
    const rawKb = baseKb + (isAuto ? getKnockbackBonus() * 0.45 : getKnockbackBonus());
    const effectiveKb = rawKb * (1 - (zombie.knockbackResist || 0));
    zombie.x = Math.min(viewW - zombie.size * 0.35, zombie.x + effectiveKb);

    // Замедление от кофе Татьяны
    if (projOpts && projOpts.slowSec > 0) {
      zombie.slowTimer = Math.max(zombie.slowTimer || 0, projOpts.slowSec);
    }

    floatingTexts.push({
      x: zombie.x + (Math.random() - 0.5) * 28,
      y: zombie.y - zombie.size / 2 - 8,
      text: isCrit ? `-${formatNum(finalDamage)}!` : `-${formatNum(finalDamage)}`,
      color: projOpts && projOpts.isBurn ? '#fb923c' : zombie.dollarBurnTimer > 0 ? '#fde047' : isCrit ? '#fbbf24' : '#ffffff',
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
    } else if (projOpts && projOpts.projectile === 'coffee') {
      sfxCoffeeSplash();
    } else if (!projOpts || !projOpts.silent) {
      sfxHit();
    }
  }

  function killZombie(zombie, opts = null) {
    const idx = zombies.indexOf(zombie);
    if (idx !== -1) zombies.splice(idx, 1);

    state.zombiesKilled += 1;
    recordZombieAlmanacKill(zombie);
    if (zombie.isBoss) {
      if (!state.upgrades || typeof state.upgrades !== 'object') state.upgrades = {};
      state.upgrades.bosses_killed = getUpgradeLevel('bosses_killed') + 1;
    }
    if (!zombie.isSummoned) {
      waveKills += 1;
    }
    const waveGoal = getZombiesPerWave(state.wave);
    if (waveKills >= waveGoal && zombies.length === 0) {
      const clearBonus = Math.round(calcZombieCoinReward(state.wave) * 3 * getCoinBonusMultiplier());
      state.coins += clearBonus;
      state.totalCoinsEarned += clearBonus;
      state.wave += 1;
      waveKills = 0;
      bossSpawnedForWave = false;
      const healWave = Math.max(12, Math.round(granny.maxHp * 0.12));
      granny.hp = Math.min(granny.maxHp, granny.hp + healWave);
      floatingTexts.push({
        x: viewW / 2,
        y: viewH * 0.26,
        text: `ВОЛНА ${state.wave}! +${formatNum(clearBonus)} монет`,
        color: '#fde047',
        size: 25,
        vy: -32,
        life: 1.65,
        maxLife: 1.65,
      });
    }

    // Зелёные брызги / перья совы при победе над зомби
    const isOwlSnatch = !!(opts && opts.snatchedByOwl);
    const deathColors = isOwlSnatch
      ? ['#a46936', '#d9a066', '#fef3c7']
      : zombie.isBoss
        ? ['#fde047', '#f97316', '#ef4444']
        : zombie.type === 'scammer'
          ? ['#fbbf24', '#4ade80', '#3f6212']
          : ['#84cc16', '#4d7c0f', '#a3e635'];
    const burstCount = zombie.isBoss ? 28 : isOwlSnatch ? 12 : 14;
    for (let i = 0; i < burstCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * (zombie.isBoss ? 270 : 210);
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

    const baseReward = Math.max(5, Math.round(zombie.reward * getCoinBonusMultiplier()));
    // Мошенник при смерти возвращает ТОЛЬКО ПОЛОВИНУ (50%) украденного золота!
    const returnedStolen = zombie.stolenCoins > 0 ? Math.floor(zombie.stolenCoins / 2) : 0;
    if (zombie.stolenCoins > 0) {
      floatingTexts.push({
        x: zombie.x,
        y: zombie.y - (zombie.height || zombie.size) * 0.58,
        text: `Возврат 50%: +${formatNum(returnedStolen)}`,
        color: '#fde047',
        size: 17,
        vy: -55,
        life: 1.35,
        maxLife: 1.35,
      });
    }

    const totalReward = baseReward + returnedStolen;
    const coinCount = zombie.isBoss ? 10 : Math.min(6, Math.max(2, Math.ceil(totalReward / 4)));
    const basePerCoin = Math.floor(totalReward / coinCount);
    let remainder = totalReward - basePerCoin * coinCount;

    for (let i = 0; i < coinCount; i++) {
      const value = basePerCoin + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder--;

      coins.push({
        x: zombie.x + (Math.random() - 0.5) * 24,
        y: zombie.y,
        vx: (Math.random() - 0.5) * (zombie.isBoss ? 250 : 180),
        vy: -170 - Math.random() * (zombie.isBoss ? 160 : 120),
        groundY: zombie.y + (zombie.height || zombie.size) * 0.42 + (Math.random() - 0.5) * 16,
        value,
        age: 0,
        magnet: false,
        radius: zombie.isBoss ? 15 : 13,
      });
    }

    // Редкое выпадение Кристаллов из зомби (100% с мега-босса Синяка, 65% с обычного босса, 4.5% с обычных зомби!)
    let crystalDrop = 0;
    if (zombie.type === 'sinyak') {
      crystalDrop = 5;
    } else if (zombie.isBoss) {
      if (Math.random() < 0.65) crystalDrop = 2 + Math.floor(Math.random() * 2);
    } else if (!zombie.isSummoned) {
      if (Math.random() < 0.045) crystalDrop = 1;
    }
    if (crystalDrop > 0) {
      coins.push({
        x: zombie.x,
        y: zombie.y - 12,
        vx: (Math.random() - 0.5) * 140,
        vy: -240 - Math.random() * 90,
        groundY: zombie.y + (zombie.height || zombie.size) * 0.42,
        value: crystalDrop,
        age: 0,
        magnet: false,
        radius: 15,
        isCrystal: true,
      });
    }

    sfxZombieDie();
    ensureZombies();
    updateHUD();
    markDirty(true);
  }

  function collectCoin(coin) {
    if (coin.isCrystal) {
      addCrystals(coin.value);
      const yarnWord = coin.value === 1 ? 'ЗОЛОТОЙ КЛУБОК' : coin.value < 5 ? 'ЗОЛОТЫХ КЛУБКА' : 'ЗОЛОТЫХ КЛУБКОВ';
      floatingTexts.push({
        x: coin.x,
        y: coin.y - 12,
        text: `+${formatNum(coin.value)} ${yarnWord}!`,
        color: '#fde047',
        size: 18,
        vy: -65,
        life: 1.2,
        maxLife: 1.2,
      });
      sfxCrystal();
      updateHUD();
      markDirty(false);
      return;
    }

    state.coins += coin.value;
    state.totalCoinsEarned += coin.value;

    floatingTexts.push({
      x: coin.x,
      y: coin.y - 10,
      text: `+${formatNum(coin.value)}`,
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

  function triggerTatyanaCoffeeBuff(rt, lvl) {
    const st = getTatyanaStats(lvl);
    coffeeBuffTimer = Math.max(coffeeBuffTimer, st.duration);
    coffeeBuffSpeedMult = Math.max(coffeeBuffSpeedMult, st.speedMult);
    coffeeBuffDmgMult = Math.max(coffeeBuffDmgMult, st.dmgMult);
    rt.buffAnimTimer = 1.45;

    // Бодрящий кофе сразу подлечивает главную бабку и заряжает Ярость!
    const healAmt = Math.max(5, Math.round(granny.maxHp * (st.healPct / 100)));
    granny.hp = Math.min(granny.maxHp, granny.hp + healAmt);
    comboEnergy = Math.min(100, comboEnergy + 24);

    // Расходящаяся волна бодрящего аромата кофе по всему двору!
    coffeeWaves.push({
      x: rt.x + rt.width * 0.25,
      y: rt.y - rt.height * 0.18,
      radius: 16,
      maxRadius: Math.max(240, granny.width * 2.2),
      life: 0.75,
      maxLife: 0.75,
    });

    floatingTexts.push({
      x: rt.x,
      y: rt.y - rt.height * 0.58,
      text: `Я ТАТЬЯНА! УРОН +${st.dmgBonusPct}%`,
      color: '#fde047',
      size: 17,
      vy: -52,
      life: 1.4,
      maxLife: 1.4,
    });

    floatingTexts.push({
      x: granny.x,
      y: granny.y - granny.height * 0.56,
      text: `+${formatNum(healAmt)} HP`,
      color: '#4ade80',
      size: 15,
      vy: -44,
      life: 1.0,
      maxLife: 1.0,
    });

    // Золотые искорки кофе вокруг Татьяны
    for (let k = 0; k < 10; k++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 90;
      particles.push({
        x: rt.x + rt.width * 0.2,
        y: rt.y - rt.height * 0.18,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 4 + Math.random() * 3,
        color: k % 2 === 0 ? '#fde047' : '#d97706',
        life: 0.65,
        maxLife: 0.65,
      });
    }

    // Бодрый звон кружки + реплика «Я Татьяна!» через единый канал по кругу (без перебивания!)
    sfxCoffeeBuff();
    tryPlayBattleVoice('hero_tatyana', tatyanaBuffAudio, {
      perHeroCd: 20000,
      chance: 0.55,
    });
  }

  // ===== Ракетный удар Патриотки с неба (AOE урон!) =====
  let nextBarrageId = 1;
  const announcedBarrages = new Set();

  function triggerPatriotkaBarrage(rt, lvl) {
    if (zombies.length === 0) return;
    const ps = getPatriotkaStats(lvl);
    rt.buffAnimTimer = 2.6;
    const barrageId = nextBarrageId++;

    // Выбираем цели среди зомби на дорожке (большие ракеты падают с неба прямо в толпу!)
    const sortedZombies = [...zombies].sort((a, b) => a.x - b.x);
    for (let k = 0; k < ps.count; k++) {
      const z = sortedZombies[k % sortedZombies.length];
      const jitterX = k >= sortedZombies.length ? (Math.random() - 0.5) * 80 : (Math.random() - 0.5) * 26;
      const targetX = Math.max(granny.x + 130, Math.min(viewW - 45, z.x + jitterX));
      const targetY = Math.max(pathBounds.topY - 10, Math.min(pathBounds.bottomY, z.y + (z.height || 80) * 0.2));

      const startY = -Math.max(180, granny.height * 0.95);
      const startX = targetX - 180 - Math.random() * 60;
      const buffedDmg = Math.round(ps.dmg * getTeamDamageMultiplier());
      rockets.push({
        barrageId,
        startX,
        startY,
        x: startX,
        y: startY,
        targetX,
        targetY,
        speed: 720 + Math.random() * 75,
        damage: buffedDmg,
        hpPct: ps.hpPct,
        bossHpPct: ps.bossHpPct,
        radius: ps.radius,
        delay: k * 0.42,
        whistlePlayed: false,
      });
    }

    // Голос Патриотки через единый канал по кругу (строго 1 голос за раз, 4.5с паузы тишины!)
    tryPlayBattleVoice('hero_patriotka', patriotkaUltAudio, {
      perHeroCd: 22000,
      chance: 0.65,
    });
  }

  function detonateRocket(r) {
    sfxExplosion();
    screenShake = Math.min(20, screenShake + 13);
    explosions.push({
      x: r.targetX,
      y: r.targetY,
      radius: 32,
      maxRadius: r.radius,
      life: 0.68,
      maxLife: 0.68,
      seed: Math.random() * 10,
    });
    // Оставляем подпаленный след-воронку на кирпичной дорожке, которая плавно исчезает
    scorchMarks.push({
      x: r.targetX,
      y: r.targetY,
      rx: r.radius * 0.46,
      ry: r.radius * 0.19,
      life: 5.5,
      maxLife: 5.5,
    });
    if (scorchMarks.length > 8) scorchMarks.shift();

    // Рисованные клубы дыма и искры взрыва (круглые облачка с обводкой вместо квадратиков!)
    for (let i = 0; i < 26; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 260;
      const isSmoke = i % 3 === 0;
      particles.push({
        x: r.targetX + (Math.random() - 0.5) * 26,
        y: r.targetY + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd * (isSmoke ? 0.55 : 1),
        vy: Math.sin(ang) * spd * (isSmoke ? 0.45 : 1) - (isSmoke ? 90 : 120),
        size: isSmoke ? 12 + Math.random() * 14 : 6 + Math.random() * 6,
        color: isSmoke ? '#4a3c31' : i % 3 === 1 ? '#ffe066' : '#f76707',
        life: isSmoke ? 0.85 : 0.52,
        maxLife: isSmoke ? 0.85 : 0.52,
        isPuff: true,
        outlined: true,
      });
    }

    // AOE урон ВСЕМ зомби в радиусе взрыва!
    const victims = zombies.filter((z) => {
      const zx = z.x;
      const zy = z.y + (z.height || 80) * 0.15;
      return Math.hypot(zx - r.targetX, zy - r.targetY) <= r.radius + (z.width || 60) * 0.35;
    });

    let dealtAny = false;
    for (const v of victims) {
      if (zombies.includes(v)) {
        dealtAny = true;
        // Основной AOE-урон + небольшой процент от макс. HP (по боссам строго ограничен, чтобы боссы реально чувствовались!)
        const pctFactor = v.isBoss ? (r.bossHpPct || 0.015) : (r.hpPct || 0.03);
        const totalHit = Math.round(r.damage + v.maxHp * pctFactor);
        // Выжившие после взрыва зомби получают умеренный поджог на 3 сек
        v.burnTimer = Math.max(v.burnTimer || 0, 3.0);
        v.burnTickTimer = Math.min(v.burnTickTimer || 0.5, 0.5);
        v.burnDps = Math.max(v.burnDps || 0, Math.round(r.damage * 0.08));
        damageZombie(v, totalHit, true, true, { extraKnockback: 14 });
      }
    }

    // Коронный текст «РоСССИИИИИИИИИЯЯЯЯЯЯЯЯЯЯЯ МАТУШКААААААААА!» появляется ТОЛЬКО при нанесении урона ракетой!
    if (dealtAny && !announcedBarrages.has(r.barrageId)) {
      announcedBarrages.add(r.barrageId);
      if (announcedBarrages.size > 40) announcedBarrages.clear();
      const shoutText = viewW < 480 ? 'РОССИЯ МАТУШКА!!!' : 'РоСССИИИИИИИИИЯЯЯЯЯЯЯЯЯЯЯ МАТУШКААААААААА!';
      const shoutSize = viewW < 480 ? 15 : viewW < 920 ? 16 : 22;
      ctx.save();
      ctx.font = `800 ${shoutSize}px "Segoe UI", sans-serif`;
      const halfTextW = ctx.measureText(shoutText).width / 2 + 16;
      ctx.restore();
      const safeX =
        halfTextW * 2 >= viewW
          ? viewW / 2
          : Math.max(halfTextW, Math.min(viewW - halfTextW, r.targetX));

      floatingTexts.push({
        x: safeX,
        y: Math.max(58, r.targetY - 68),
        text: shoutText,
        color: '#fef08a',
        size: shoutSize,
        vy: -28,
        life: 1.65,
        maxLife: 1.65,
      });
    }
  }

  // ===== Атака «Думала Сова»: выпускает сов — обычных врагов крадут наверх, боссу наносят %HP урон! =====
  function pickOwlTarget(excludeIds) {
    const pool = zombies.filter((z) => !excludeIds.has(z.id));
    if (pool.length === 0) return null;
    // Сначала выбираем самых опасных обычных врагов (Мошенник -> Контролёрша -> ближайший), и только потом Босса
    const nonBosses = pool.filter((z) => !z.isBoss);
    if (nonBosses.length > 0) {
      nonBosses.sort((a, b) => {
        const prioA = a.type === 'scammer' ? 0 : a.type === 'controller' ? 1 : 2;
        const prioB = b.type === 'scammer' ? 0 : b.type === 'controller' ? 1 : 2;
        if (prioA !== prioB) return prioA - prioB;
        return a.x - b.x;
      });
      return nonBosses[0];
    }
    return pool.sort((a, b) => a.x - b.x)[0];
  }

  function triggerSovaOwls(rt, lvl) {
    if (zombies.length === 0) return;
    const ss = getSovaStats(lvl);
    rt.buffAnimTimer = 2.1;

    const alreadyTargeted = new Set(
      owls.filter((o) => o.phase === 'dive' && o.targetId).map((o) => o.targetId)
    );

    const bossFlat = Math.round(ss.bossFlatDmg * getTeamDamageMultiplier());
    for (let k = 0; k < ss.count; k++) {
      const target = pickOwlTarget(alreadyTargeted) || zombies[0];
      if (!target) break;
      if (!target.isBoss) alreadyTargeted.add(target.id);

      const startX = rt.x + rt.width * 0.25 - k * 36;
      const startY = Math.max(40, rt.y - rt.height * 0.42 - k * 24);
      owls.push({
        x: startX,
        y: startY,
        vx: 0,
        vy: 0,
        targetId: target.id,
        phase: 'dive', // 'dive' -> 'carry' (обычный враг) | 'ascend' (после удара по боссу)
        delay: k * 0.34,
        flapPhase: Math.random() * Math.PI * 2,
        speed: 780 + k * 45,
        bossHpPct: ss.bossHpPct,
        bossFlatDmg: bossFlat,
        carried: null,
        swoopSoundPlayed: false,
      });
    }

    floatingTexts.push({
      x: rt.x,
      y: rt.y - rt.height * 0.58,
      text: 'А Я ДУМАЛА СОВА!',
      color: '#fde047',
      size: 18,
      vy: -46,
      life: 1.5,
      maxLife: 1.5,
    });

    // Фраза «А я думала сова!» через единый канал по кругу (без шума-гама!)
    tryPlayBattleVoice('hero_sova', sovaUltAudio, {
      perHeroCd: 20000,
      chance: 0.65,
    });
  }

  // ===== 3-фазный магический каст «АнтиБайден»: сжимает и сжигает доллар -> поднимает руки и кружит вихрь купюр -> швыряет во врагов! =====
  function triggerAntiBidenCast(rt, lvl) {
    if (zombies.length === 0) return;
    const ab = getAntiBidenStats(lvl);
    // 2.6с анимация: первые 0.85с сжимает горящий доллар (crush), затем 1.75с поднимает обе руки в касте (cast)!
    rt.buffAnimTimer = 2.6;
    rt.castTotalDur = 2.6;

    // Фаза 1: искры и пламя сгорающего в кулаке доллара прямо рядом с её рукой!
    const fistX = rt.x + rt.width * 0.34;
    const fistY = rt.y - rt.height * 0.08;
    for (let k = 0; k < 12; k++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 35 + Math.random() * 85;
      particles.push({
        x: fistX + (Math.random() - 0.5) * 12,
        y: fistY + (Math.random() - 0.5) * 12,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 55,
        size: 4 + Math.random() * 4,
        color: k % 3 === 0 ? '#84cc16' : k % 3 === 1 ? '#fb923c' : '#fde047',
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
        isPuff: true,
      });
    }

    // Фаза 2 -> 3: поднимаем МНОГО долларов из-под её ног, слегка огненно кружим вокруг неё и запускаем во врагов!
    const buffedBillDmg = Math.round(ab.billDmg * getTeamDamageMultiplier());
    const sortedTargets = [...zombies].sort((a, b) => a.x - b.x);
    for (let k = 0; k < ab.billCount; k++) {
      const target = sortedTargets[k % sortedTargets.length];
      const angle0 = (k / ab.billCount) * Math.PI * 2;
      const orbitRx = Math.max(46, rt.width * 0.72) + (k % 3) * 12;
      const orbitRy = Math.max(18, rt.height * 0.22) + (k % 2) * 8;
      dollarBills.push({
        originX: rt.x,
        originY: rt.y - rt.height * 0.06,
        feetY: rt.feetY,
        x: rt.x + Math.cos(angle0) * orbitRx * 0.55,
        y: rt.feetY - 6,
        vx: 0,
        vy: 0,
        angle: angle0,
        orbitSpeed: 4.8 + (k % 3) * 0.55,
        orbitRx,
        orbitRy,
        heightOffset: (k / ab.billCount) * rt.height * 0.72 - rt.height * 0.34,
        spin: Math.random() * Math.PI * 2,
        phase: 'wait',     // 'wait' (пока сжимает доллар) -> 'orbit' (кружат вокруг неё) -> 'fly' (летят к врагам!)
        waitTimer: 0.65 + (k % 4) * 0.06,
        orbitTimer: 1.05 + k * 0.045,
        targetId: target ? target.id : null,
        speed: 820 + (k % 4) * 45,
        damage: buffedBillDmg,
        knockback: ab.knockback,
        vulnPct: ab.vulnPct / 100,
        burnDur: ab.burnDur,
      });
    }

    floatingTexts.push({
      x: rt.x,
      y: rt.y - rt.height * 0.58,
      text: `КОНЕЦ ДОЛЛАРУ! (+${ab.vulnPct}% УРОНА)`,
      color: '#a3e635',
      size: 16,
      vy: -44,
      life: 1.5,
      maxLife: 1.5,
    });

    // Фаза 1: шорох смятия + треск огня сгорающего доллара; через 0.72с — «фыыышшш» ветер-вихрь купюр!
    sfxDollarBurn();
    setTimeout(() => {
      if (gameRunning && !isGameOver && !wavesStopped) {
        sfxDollarWhoosh();
      }
    }, 720);
    tryPlayBattleVoice('hero_antibiden', antibidenUltAudio, {
      perHeroCd: 22000,
      chance: 0.65,
    });
  }

  // ===== Танк-боец «Яростная бабка»: выходит на дорожку, агрит ВСЕХ зомби и дальников, на <50% HP кричит «СКОЛЬКО?!» — стан + Ярость -> хил на слоте! =====
  function ensureFuriousTank(rt, lvl) {
    const fs = getFuriousStats(lvl);
    if (!rt.tank) {
      rt.tank = {
        mode: 'advance', // 'advance' | 'fight' | 'rage' | 'retreat' | 'heal'
        x: rt.x,
        feetY: rt.feetY,
        hp: fs.maxHp,
        maxHp: fs.maxHp,
        rageTimer: 0,
        rageUsed: false,
        attackCd: 0.35,
        swingAnim: 0,
        hitFlash: 0,
        hurtShake: 0,
        walkPhase: 0,
        healTimer: 0,
        healStartHp: 0,
        facing: 1,
      };
    } else if (rt.tank.maxHp !== fs.maxHp) {
      const ratio = rt.tank.maxHp > 0 ? rt.tank.hp / rt.tank.maxHp : 1;
      rt.tank.maxHp = fs.maxHp;
      rt.tank.hp = Math.min(fs.maxHp, Math.max(1, Math.round(fs.maxHp * ratio)));
    }
    return rt.tank;
  }

  function getActiveTankSlot() {
    for (let i = 0; i < SLOT_COUNT; i++) {
      const def = getSlotHero(i);
      const rt = slotRuntime[i];
      if (
        def &&
        def.kind === 'tank' &&
        rt &&
        rt.tank &&
        (rt.tank.mode === 'advance' || rt.tank.mode === 'fight' || rt.tank.mode === 'rage') &&
        rt.tank.hp > 0
      ) {
        return { rt, tk: rt.tank, lvl: getHeroLevel(def.id) };
      }
    }
    return null;
  }

  function triggerFuriousRage(rt, lvl) {
    const tk = rt.tank;
    if (!tk || tk.rageUsed) return;
    const fs = getFuriousStats(lvl);
    tk.rageUsed = true;
    tk.mode = 'rage';
    tk.rageTimer = fs.rageDur;
    tk.attackCd = 0.08;
    tk.swingAnim = 0.25;
    screenShake = Math.min(18, screenShake + 11);

    // Мощная ударная волна по всему полю!
    coffeeWaves.push({
      x: tk.x,
      y: tk.feetY - rt.height * 0.45,
      radius: 22,
      maxRadius: Math.max(360, viewW * 0.65),
      life: 0.65,
      maxLife: 0.65,
      isRage: true,
    });

    // ОГЛУШАЕТ ВСЕХ ЗОМБИ НА ПОЛЕ на 1.5..2.3с (Боссов на 0.95..1.4с)!
    for (const z of zombies) {
      const stunSec = z.isBoss ? fs.bossStunDur : fs.stunDur;
      z.stunTimer = Math.max(z.stunTimer || 0, stunSec);
      z.lunge = 0;
    }

    floatingTexts.push({
      x: tk.x,
      y: tk.feetY - rt.height - 26,
      text: 'СКОЛЬКО?! ЯРОСТЬ!',
      color: '#fde047',
      size: 23,
      vy: -42,
      life: 1.6,
      maxLife: 1.6,
    });

    for (let k = 0; k < 18; k++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 190;
      particles.push({
        x: tk.x,
        y: tk.feetY - rt.height * 0.45,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 5 + Math.random() * 5,
        color: k % 2 === 0 ? '#ef4444' : '#fde047',
        life: 0.55,
        maxLife: 0.55,
        isPuff: true,
      });
    }

    sfxRageStun();
    // При падении HP <= 50% ВСЕГДА кричит «СКОЛЬКО?!» вне очереди по кругу!
    playPriorityBattleVoice(furiousUltAudio);
  }

  function damageFuriousTank(rt, amount, attackerZombie) {
    const tk = rt && rt.tank;
    if (!tk || tk.mode === 'retreat' || tk.mode === 'heal') return;
    const lvl = getHeroLevel('hero_furious');
    const fs = getFuriousStats(lvl);

    // Броня Дачи + ослабление Пугала + -45% урона в ЯРОСТИ!
    const yb = getActiveYardBonuses();
    const baseMit = (1 - getDachaArmor()) * yb.enemyDmgMult;
    const rageMit = tk.mode === 'rage' ? 1 - (fs.rageDmgReduction || 0.45) : 1;
    const effectiveAmt = Math.max(1, Math.round(amount * baseMit * rageMit));

    tk.hp = Math.max(0, tk.hp - effectiveAmt);
    tk.hitFlash = 0.2;
    tk.hurtShake = 9;

    // Ответные шипы «Колючего крыжовника» работают и на Яростной бабке!
    if (attackerZombie && yb.thornsPct > 0 && zombies.includes(attackerZombie)) {
      const thornDmg = Math.max(2, Math.round(effectiveAmt * yb.thornsPct + state.clickDamage * 0.35));
      damageZombie(attackerZombie, thornDmg, false, true, { silent: true, extraKnockback: 6 });
    }

    floatingTexts.push({
      x: tk.x + (Math.random() - 0.5) * 20,
      y: tk.feetY - rt.height * 0.95,
      text: `-${formatNum(effectiveAmt)}`,
      color: '#fca5a5',
      size: 16,
      vy: -55,
      life: 0.7,
      maxLife: 0.7,
    });

    for (let i = 0; i < 5; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 110;
      particles.push({
        x: tk.x + 12,
        y: tk.feetY - rt.height * 0.45,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 4,
        color: '#ef4444',
        life: 0.3,
        maxLife: 0.3,
      });
    }
    sfxGrannyHurt();

    // Анти-ваншот порог Ярости: если Ярость ещё не срабатывала и HP упало <= 50% —
    // даже мощнейший удар босса НЕ может перепрыгнуть Ярость и сразу убить её!
    if (!tk.rageUsed && tk.hp <= tk.maxHp * 0.5) {
      tk.hp = Math.max(tk.hp, Math.max(1, Math.round(tk.maxHp * 0.36)));
      triggerFuriousRage(rt, lvl);
      return;
    }

    // Если HP <= 0 -> немедленно уходит на свой слот лечиться!
    if (tk.hp <= 0) {
      tk.mode = 'retreat';
      tk.rageTimer = 0;
      floatingTexts.push({
        x: tk.x,
        y: tk.feetY - rt.height - 10,
        text: 'НА ЛЕЧЕНИЕ!',
        color: '#86efac',
        size: 16,
        vy: -45,
        life: 1.1,
        maxLife: 1.1,
      });
      return;
    }
  }

  function updateFuriousTank(rt, lvl, dt, teamCdMult) {
    const fs = getFuriousStats(lvl);
    const tk = ensureFuriousTank(rt, lvl);

    if (tk.hitFlash > 0) tk.hitFlash = Math.max(0, tk.hitFlash - dt);
    if (tk.hurtShake > 0) tk.hurtShake = Math.max(0, tk.hurtShake - 48 * dt);
    if (tk.swingAnim > 0) tk.swingAnim = Math.max(0, tk.swingAnim - dt);
    if (tk.stunTimer > 0) {
      tk.stunTimer = Math.max(0, tk.stunTimer - dt);
      return;
    }

    // 1. Режим отхода на свой слот
    if (tk.mode === 'retreat') {
      const dx = rt.x - tk.x;
      const dy = rt.feetY - tk.feetY;
      const dist = Math.hypot(dx, dy);
      const speed = 235;
      tk.facing = dx >= 0 ? 1 : -1;
      if (dist <= speed * dt + 4) {
        tk.x = rt.x;
        tk.feetY = rt.feetY;
        tk.facing = 1;
        tk.mode = 'heal';
        tk.healTimer = 0;
        tk.healStartHp = tk.hp;
      } else {
        tk.x += (dx / dist) * speed * dt;
        tk.feetY += (dy / dist) * speed * dt;
        tk.walkPhase += dt * 13;
      }
      return;
    }

    // 2. Режим отдыха и лечения на своём слоте (ускоряется кофе Татьяны и Пузатым самоваром!)
    if (tk.mode === 'heal') {
      tk.x = rt.x;
      tk.feetY = rt.feetY;
      tk.facing = 1;
      const ybHeal = getActiveYardBonuses();
      tk.healTimer += dt * teamCdMult * ybHeal.tankHealMult;
      const p = Math.min(1, tk.healTimer / fs.healTime);
      tk.hp = Math.round(tk.healStartHp + (tk.maxHp - tk.healStartHp) * p);
      if (Math.random() < dt * 3.5) {
        particles.push({
          x: rt.x + (Math.random() - 0.5) * 34,
          y: rt.feetY - rt.height * 0.5 + (Math.random() - 0.5) * 28,
          vx: (Math.random() - 0.5) * 20,
          vy: -45 - Math.random() * 35,
          size: 5,
          color: '#4ade80',
          life: 0.55,
          maxLife: 0.55,
          isCross: true,
        });
      }
      if (p >= 1) {
        tk.hp = tk.maxHp;
        tk.rageUsed = false;
        tk.mode = 'advance';
        floatingTexts.push({
          x: rt.x,
          y: rt.feetY - rt.height - 8,
          text: 'СНОВА В БОЙ!',
          color: '#fde047',
          size: 16,
          vy: -45,
          life: 1.0,
          maxLife: 1.0,
        });
      }
      return;
    }

    // 3. Таймер Ярости: по истечении 5.5..6.8с уходит на свой слот отдохнуть и похилиться!
    const isRage = tk.mode === 'rage';
    if (isRage) {
      tk.rageTimer -= dt;
      if (Math.random() < dt * 10) {
        particles.push({
          x: tk.x + (Math.random() - 0.5) * 36,
          y: tk.feetY - rt.height * 0.45 + (Math.random() - 0.5) * 36,
          vx: (Math.random() - 0.5) * 30,
          vy: -55 - Math.random() * 50,
          size: 4.5 + Math.random() * 4,
          color: Math.random() < 0.5 ? '#ef4444' : '#fde047',
          life: 0.35,
          maxLife: 0.35,
          isPuff: true,
        });
      }
      if (tk.rageTimer <= 0) {
        tk.mode = 'retreat';
        floatingTexts.push({
          x: tk.x,
          y: tk.feetY - rt.height - 10,
          text: 'ПЕРЕДЫШКА!',
          color: '#86efac',
          size: 16,
          vy: -45,
          life: 1.1,
          maxLife: 1.1,
        });
        return;
      }
    }

    // 4. Патруль / сближение с врагами!
    // В обычном режиме держит линию до середины поля (как раз достаёт дальников «НЕ шалава»!),
    // а во время ЯРОСТИ может бегать по ВСЕМУ полю до самого забора!
    const pathMidY = (pathBounds.topY + pathBounds.bottomY) * 0.54;
    const minPatrolX = granny.x + granny.width * 0.85;
    const maxPatrolX = isRage ? viewW - 55 : Math.max(minPatrolX + 70, viewW * 0.58);
    const defaultGuardX = Math.min(maxPatrolX, Math.max(minPatrolX + 55, viewW * 0.46));

    // Выбираем ближайшего врага (в Ярости гонится за любым по всему полю, в обычном — вплоть до середины поля и дальников!)
    let targetZ = null;
    let bestScore = Infinity;
    for (const z of zombies) {
      if (!isRage && z.x > maxPatrolX + 110) continue;
      // Приоритет ближайшим к бабке/танку, включая «НЕ шалава» в центре!
      const d = Math.hypot(z.x - tk.x, (z.y + (z.height || 80) * 0.44) - tk.feetY);
      const score = z.x < tk.x ? d * 0.7 : d;
      if (score < bestScore) {
        bestScore = score;
        targetZ = z;
      }
    }

    const meleeReach = isRage ? 88 : 74;
    let goalX = defaultGuardX;
    let goalFeetY = pathMidY;
    if (targetZ) {
      goalX = Math.max(minPatrolX, Math.min(maxPatrolX, targetZ.x - 52));
      goalFeetY = Math.max(pathBounds.topY + 14, Math.min(pathBounds.bottomY - 6, targetZ.y + (targetZ.height || 80) * 0.44));
    }

    const dx = goalX - tk.x;
    const dy = goalFeetY - tk.feetY;
    const distToGoal = Math.hypot(dx, dy);
    const moveSpeed = isRage ? 235 : 118;

    if (distToGoal > 12) {
      tk.x += (dx / distToGoal) * Math.min(distToGoal, moveSpeed * dt);
      tk.feetY += (dy / distToGoal) * Math.min(distToGoal, moveSpeed * 0.75 * dt);
      tk.walkPhase += dt * (isRage ? 16 : 9.5);
      tk.facing = dx >= -6 ? 1 : -1;
      if (!isRage) tk.mode = 'advance';
    } else if (!isRage) {
      tk.mode = 'fight';
      tk.facing = 1;
    }

    // 5. Удар тростью по врагам в ближнем бою (бьёт сразу по толпе рядом и сильно отталкивает!)
    tk.attackCd -= dt * teamCdMult;
    const inReach = zombies.filter((z) => {
      const zFeetY = z.y + (z.height || 80) * 0.44;
      return Math.abs(z.x - tk.x) <= meleeReach + (z.width || 60) * 0.35 && Math.abs(zFeetY - tk.feetY) <= 78;
    });

    if (inReach.length > 0 && tk.attackCd <= 0) {
      tk.attackCd = isRage ? fs.rageCd : fs.normalCd;
      tk.swingAnim = isRage ? 0.24 : 0.34;
      tk.facing = inReach[0].x >= tk.x - 10 ? 1 : -1;

      const dmgMult = getTeamDamageMultiplier() * (isRage ? 1.35 : 1.0);
      const hitDmg = Math.max(2, Math.round(fs.caneDmg * dmgMult));
      const kb = isRage ? fs.rageKb : fs.normalKb;

      // Размашистый удар тростью задевает до 3 врагов сразу (в Ярости — до 5!)
      const maxTargets = isRage ? 5 : 3;
      const targets = inReach.sort((a, b) => a.x - b.x).slice(0, maxTargets);
      for (const z of targets) {
        if (zombies.includes(z)) {
          damageZombie(z, hitDmg, isRage, true, { extraKnockback: kb, silent: true });
        }
      }
      sfxCaneHit(isRage);
    }
  }

  // ===== Игровой цикл (Update & Render) =====
  function update(dt) {
    const isModalOpen =
      !shopModal.classList.contains('hidden') ||
      (slotModal && !slotModal.classList.contains('hidden')) ||
      (mailModal && !mailModal.classList.contains('hidden')) ||
      (almanacModal && !almanacModal.classList.contains('hidden')) ||
      (gachaModal && !gachaModal.classList.contains('hidden')) ||
      (questsModal && !questsModal.classList.contains('hidden')) ||
      (confirmModal && !confirmModal.classList.contains('hidden')) ||
      (rotateOverlay && !rotateOverlay.classList.contains('hidden'));
    if (isGameOver || isModalOpen) return;

    // Таймер бодрящего кофейного баффа от Татьяны
    if (coffeeBuffTimer > 0) {
      coffeeBuffTimer = Math.max(0, coffeeBuffTimer - dt);
      if (coffeeBuffTimer <= 0) {
        coffeeBuffSpeedMult = 1.0;
        coffeeBuffDmgMult = 1.0;
      }
    }
    const yb = getActiveYardBonuses();
    const teamCdMult = (coffeeBuffTimer > 0 ? coffeeBuffSpeedMult : 1.0) * yb.cdMult;

    // Живая атмосфера дачи (облака, бабочки, дымок из трубы, пар самовара, искры мангала)
    updateAmbientDacha(dt);

    // Регенерация HP главной бабки от прокачанной Дачи
    const dachaRegenPct = getDachaRegenPctPerSec();
    if (!wavesStopped && dachaRegenPct > 0 && granny.hp > 0 && granny.hp < granny.maxHp) {
      granny.hp = Math.min(granny.maxHp, granny.hp + granny.maxHp * (dachaRegenPct / 100) * dt);
    }

    // Периодические эффекты дачных построек на 3 слотах (лечение Самовара + золотые монетки из Бочки солений!)
    for (let pi = 0; pi < PROP_SLOT_COUNT; pi++) {
      const pr = propSlotRuntime[pi];
      if (pr.pulse > 0) pr.pulse = Math.max(0, pr.pulse - dt);
      const pDef = getPropSlotDef(pi);
      if (!pDef) continue;
      const pLvl = getPropLevel(pDef.id);
      const pst = pDef.stats(pLvl);

      if (pDef.id === 'prop_samovar' && !wavesStopped) {
        pr.timer -= dt;
        if (pr.timer <= 0) {
          pr.timer = pst.interval;
          pr.pulse = 0.55;
          if (granny.hp < granny.maxHp) {
            const healAmt = Math.max(4, Math.round(granny.maxHp * (pst.healPct / 100)));
            granny.hp = Math.min(granny.maxHp, granny.hp + healAmt);
            floatingTexts.push({
              x: granny.x,
              y: granny.y - granny.height * 0.56,
              text: `+${formatNum(healAmt)} HP`,
              color: '#4ade80',
              size: 15,
              vy: -42,
              life: 0.95,
              maxLife: 0.95,
            });
            updateHUD();
          }
        }
      } else if (pDef.id === 'prop_barrels' && !wavesStopped && zombies.length > 0) {
        pr.timer -= dt;
        if (pr.timer <= 0) {
          pr.timer = pst.dropInterval;
          pr.pulse = 0.6;
          const bonusCoinVal = Math.max(5, Math.round(calcZombieCoinReward() * 1.15 * getCoinBonusMultiplier()));
          coins.push({
            x: pr.x,
            y: pr.feetY - pr.height * 0.65,
            vx: (Math.random() - 0.5) * 90,
            vy: -165 - Math.random() * 55,
            groundY: pr.feetY + 4,
            value: bonusCoinVal,
            age: 0.25,
            magnet: false,
            radius: 13,
          });
        }
      }
    }

    // Волны аромата кофе
    for (let i = coffeeWaves.length - 1; i >= 0; i--) {
      const w = coffeeWaves[i];
      w.life -= dt;
      if (w.life <= 0) {
        coffeeWaves.splice(i, 1);
        continue;
      }
      const p = 1 - w.life / w.maxLife;
      w.radius = 16 + (w.maxRadius - 16) * p;
    }

    if (comboEnergy > 0) {
      const teaLvl = getUpgradeLevel('hot_tea');
      const coffeeDecayShield = coffeeBuffTimer > 0 ? 0.55 : 1.0;
      const decayMult = Math.max(0.32, 1 - teaLvl * 0.08) * coffeeDecayShield * yb.comboDecayMult;
      const decayRate = (24 + comboEnergy * 0.22) * decayMult;
      comboEnergy = Math.max(0, comboEnergy - decayRate * dt);
      updateHUD();
    }

    // Таймер оглушения главной бабки (от шлёпа босса Игоря Синяка!)
    if (granny.stunTimer > 0) {
      granny.stunTimer = Math.max(0, granny.stunTimer - dt);
    }

    // Авто-стрельба главной бабки (не работает во время остановки волн или оглушения!)
    const autoRate = getAutoFireRate() * teamCdMult;
    if (!wavesStopped && !(granny.stunTimer > 0) && autoRate > 0 && zombies.length > 0) {
      autoShootTimer += dt;
      const interval = 1 / autoRate;
      if (autoShootTimer >= interval) {
        autoShootTimer -= interval;
        fireAutoNeedle();
      }
    }

    // Живое дыхание, покачивание и естественное моргание главной бабки (работает даже в мирном режиме!)
    granny.idlePhase += dt;
    if (granny.blinkDur > 0) {
      granny.blinkDur = Math.max(0, granny.blinkDur - dt);
    } else {
      granny.blinkTimer -= dt;
      if (granny.blinkTimer <= 0) {
        granny.blinkDur = 0.14;
        granny.blinkTimer = Math.random() < 0.22 ? 0.28 : 2.3 + Math.random() * 2.8;
      }
    }

    // Пассивные атаки и баффы бабок-помощниц на 4 слотах (живая idle-анимация работает всегда!)
    for (let i = 0; i < SLOT_COUNT; i++) {
      const rt = slotRuntime[i];
      rt.idlePhase += dt;
      if (rt.blinkDur > 0) {
        rt.blinkDur = Math.max(0, rt.blinkDur - dt);
      } else {
        rt.blinkTimer -= dt;
        if (rt.blinkTimer <= 0) {
          rt.blinkDur = 0.14;
          rt.blinkTimer = Math.random() < 0.2 ? 0.26 : 2.1 + Math.random() * 3.1;
        }
      }
      if (rt.recoil > 0) rt.recoil = Math.max(0, rt.recoil - 55 * dt);
      if (rt.buffAnimTimer > 0) rt.buffAnimTimer = Math.max(0, rt.buffAnimTimer - dt);
      if (rt.stunTimer > 0) {
        rt.stunTimer = Math.max(0, rt.stunTimer - dt);
        continue;
      }

      if (wavesStopped) continue;

      const def = getSlotHero(i);
      if (!def) continue;
      const lvl = getHeroLevel(def.id);

      if (def.kind === 'buffer') {
        const st = getTatyanaStats(lvl);
        rt.maxCooldown = st.cd;
        rt.cooldown -= dt;
        if (rt.cooldown <= 0 && zombies.length > 0) {
          rt.cooldown = st.cd;
          triggerTatyanaCoffeeBuff(rt, lvl);
        }
        // Пассивный горячий кофе-выстрел от мини-Татьяны в кружке!
        rt.subCooldown = (rt.subCooldown || 0) - dt * teamCdMult;
        if (rt.subCooldown <= 0 && zombies.length > 0) {
          rt.subCooldown = st.boltCd;
          fireTatyanaCoffeeBolt(rt, lvl);
        }
      } else if (def.kind === 'artillery') {
        const ps = getPatriotkaStats(lvl);
        rt.maxCooldown = ps.cd;
        rt.cooldown -= dt * teamCdMult;
        if (rt.cooldown <= 0 && zombies.length > 0) {
          rt.cooldown = ps.cd;
          triggerPatriotkaBarrage(rt, lvl);
        }
      } else if (def.kind === 'owl') {
        const ss = getSovaStats(lvl);
        rt.maxCooldown = ss.cd;
        rt.cooldown -= dt * teamCdMult;
        if (rt.cooldown <= 0 && zombies.length > 0) {
          rt.cooldown = ss.cd;
          triggerSovaOwls(rt, lvl);
        }
      } else if (def.kind === 'dollar') {
        const ab = getAntiBidenStats(lvl);
        rt.maxCooldown = ab.cd;
        rt.cooldown -= dt * teamCdMult;
        if (rt.cooldown <= 0 && zombies.length > 0) {
          rt.cooldown = ab.cd;
          triggerAntiBidenCast(rt, lvl);
        }
      } else if (def.kind === 'tank') {
        updateFuriousTank(rt, lvl, dt, teamCdMult);
      } else if (zombies.length > 0) {
        const rate = getHeroRate(def, lvl) * teamCdMult;
        rt.maxCooldown = 1 / Math.max(0.1, rate);
        rt.cooldown -= dt * teamCdMult;
        if (rt.cooldown <= 0) {
          rt.cooldown = 1 / Math.max(0.1, getHeroRate(def, lvl));
          fireAllyProjectile(def, rt, lvl);
        }
      }
    }

    // Таймеры анимации бабки
    if (granny.recoil > 0) granny.recoil = Math.max(0, granny.recoil - 65 * dt);
    if (granny.shootFlash > 0) granny.shootFlash = Math.max(0, granny.shootFlash - dt);
    if (granny.hitFlash > 0) granny.hitFlash = Math.max(0, granny.hitFlash - dt);
    if (granny.hurtShake > 0) granny.hurtShake = Math.max(0, granny.hurtShake - 55 * dt);
    if (granny.attackTilt > 0) granny.attackTilt = Math.max(0, granny.attackTilt - 0.35 * dt);
    if (screenDamageFlash > 0) screenDamageFlash = Math.max(0, screenDamageFlash - dt * 1.4);
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 32);

    if (granny.attackTimer > 0) {
      granny.attackTimer = Math.max(0, granny.attackTimer - dt);
      granny.attackFrameTimer += dt;
      if (granny.attackFrameTimer >= 0.095) {
        granny.attackFrameTimer = 0;
        const cnt = Math.max(1, window.SPRITES.grannyAttackFrames.length);
        granny.attackFrameIdx = (granny.attackFrameIdx + 1) % cnt;
      }
    }

    // Движение зомби прямо к бабке (или к Яростной бабке-танку!), способности, оглушение, поджог, анимация шага и атака!
    const grannyEdgeX = granny.x + granny.width * 0.38;
    const activeTank = getActiveTankSlot();
    const yardSlow = yb.zombieSlowMult || 1.0;
    for (let zi = zombies.length - 1; zi >= 0; zi--) {
      const z = zombies[zi];
      const slowMult = (z.slowTimer > 0 ? 0.65 : 1.0) * yardSlow;
      if (z.slowTimer > 0) z.slowTimer = Math.max(0, z.slowTimer - dt);
      if (z.healFlash > 0) z.healFlash = Math.max(0, z.healFlash - dt);
      if (z.summonPoseTimer > 0) z.summonPoseTimer = Math.max(0, z.summonPoseTimer - dt);

      // Анимация вылезания призванного Охранника из-под земли (как танцоры Диско-Зомби в PvZ!)
      if (z.spawnPop > 0) {
        z.spawnPop = Math.max(0, z.spawnPop - dt);
        z.walkBlend = 0;
        continue;
      }

      // Особая механика мега-босса 20-й волны «Игорь Синяк»: подпрыгивает и шлёпается попой на землю -> ОГЛУШАЕТ ВСЕХ БАБОК!
      if (z.type === 'sinyak' && !(z.stunTimer > 0)) {
        if (z.slamState === 'jump') {
          z.slamTimer -= dt;
          const p = 1 - Math.max(0, z.slamTimer) / 0.44;
          z.slamJumpY = -Math.sin(p * Math.PI) * 82;
          z.walkBlend = 0;
          if (z.slamTimer <= 0) {
            z.slamJumpY = 0;
            z.slamState = 'sit';
            z.slamTimer = 0.85;
            triggerSinyakButtSlam(z);
          }
          if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
          if (z.shake > 0) z.shake = Math.max(0, z.shake - 45 * dt);
          continue;
        } else if (z.slamState === 'sit') {
          z.slamTimer -= dt;
          z.slamJumpY = 0;
          z.walkBlend = 0;
          if (z.slamTimer <= 0) {
            z.slamState = 'idle';
            z.slamCooldown = 6.8;
          }
          if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
          if (z.shake > 0) z.shake = Math.max(0, z.shake - 45 * dt);
          continue;
        } else if (z.x < viewW - 55) {
          z.slamCooldown -= dt;
          if (z.slamCooldown <= 0) {
            z.slamState = 'jump';
            z.slamTimer = 0.44;
            z.isAttacking = false;
            floatingTexts.push({
              x: z.x,
              y: z.y - (z.height || 130) * 0.62,
              text: 'ОППА!',
              color: '#fde047',
              size: 20,
              vy: -55,
              life: 0.7,
              maxLife: 0.7,
            });
            continue;
          }
        }
      }

      // Оглушение от крика «СКОЛЬКО?!» Яростной бабки: зомби стоит в звёздочках и не может идти/бить/лечиться!
      if (z.stunTimer > 0) {
        z.stunTimer = Math.max(0, z.stunTimer - dt);
        z.walkBlend = Math.max(0, (z.walkBlend || 0) - dt * 7);
        if (z.lunge > 0) z.lunge = Math.max(0, z.lunge - 90 * dt);
        if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
        if (z.shake > 0) z.shake = Math.max(0, z.shake - 45 * dt);
        continue;
      }

      // Долларовый ожог от «АнтиБайден» (+входящий урон и лёгкие угольки!)
      if (z.dollarBurnTimer > 0) {
        z.dollarBurnTimer = Math.max(0, z.dollarBurnTimer - dt);
        z.dollarBurnTick = (z.dollarBurnTick || 0) - dt;
        if (Math.random() < dt * 5) {
          particles.push({
            x: z.x + (Math.random() - 0.5) * (z.width || 60) * 0.5,
            y: z.y + (Math.random() - 0.5) * (z.height || 90) * 0.45,
            vx: (Math.random() - 0.5) * 20,
            vy: -36 - Math.random() * 32,
            size: 3.5 + Math.random() * 3,
            color: Math.random() < 0.55 ? '#fb923c' : '#a3e635',
            life: 0.34,
            maxLife: 0.34,
            isPuff: true,
          });
        }
        if (z.dollarBurnTick <= 0) {
          z.dollarBurnTick = 0.7;
          const dBurnHit = Math.max(1, Math.round(z.dollarBurnDps || 3));
          damageZombie(z, dBurnHit, false, true, { isBurn: true, silent: true, extraKnockback: 0 });
          if (!zombies.includes(z)) continue;
        }
      }

      // Поджог от ракет Патриотки: наносит урон каждые 0.5с с искрами огня!
      if (z.burnTimer > 0) {
        z.burnTimer = Math.max(0, z.burnTimer - dt);
        z.burnTickTimer = (z.burnTickTimer || 0) - dt;
        if (Math.random() < dt * 8) {
          particles.push({
            x: z.x + (Math.random() - 0.5) * (z.width || 60) * 0.5,
            y: z.y + (Math.random() - 0.5) * (z.height || 90) * 0.4,
            vx: (Math.random() - 0.5) * 28,
            vy: -55 - Math.random() * 55,
            size: 5 + Math.random() * 5,
            color: Math.random() < 0.5 ? '#f97316' : '#fde047',
            life: 0.35,
            maxLife: 0.35,
            isPuff: true,
          });
        }
        if (z.burnTickTimer <= 0) {
          z.burnTickTimer = 0.5;
          const burnHit = Math.max(2, Math.round(z.burnDps || 5));
          damageZombie(z, burnHit, false, true, { isBurn: true, silent: true, extraKnockback: 0 });
          if (!zombies.includes(z)) continue;
        }
      }

      // Особая сила Зомби-Врача: пассивно лечит сам себя!
      if (z.type === 'doctor' && z.hp > 0 && z.hp < z.maxHp) {
        z.healCooldown -= dt;
        if (z.healCooldown <= 0) {
          z.healCooldown = 1.5;
          const healAmt = Math.max(1, Math.round(z.maxHp * (z.isBoss ? 0.03 : 0.055)));
          z.hp = Math.min(z.maxHp, z.hp + healAmt);
          z.healFlash = 0.28;

          floatingTexts.push({
            x: z.x + (Math.random() - 0.5) * 18,
            y: z.y - (z.height || z.size) * 0.48,
            text: `+${formatNum(healAmt)} HP`,
            color: '#4ade80',
            size: 15,
            vy: -48,
            life: 0.8,
            maxLife: 0.8,
          });
          for (let k = 0; k < 4; k++) {
            particles.push({
              x: z.x + (Math.random() - 0.5) * 34,
              y: z.y + (Math.random() - 0.5) * 30,
              vx: (Math.random() - 0.5) * 30,
              vy: -55 - Math.random() * 40,
              size: 5,
              color: '#4ade80',
              life: 0.5,
              maxLife: 0.5,
              isCross: true,
            });
          }
        }
      }

      const meleeStopX = grannyEdgeX + (z.width || z.size) * 0.45;
      const minRangedGap = viewW < 640 ? 64 : 110;
      const rangedRatio = viewW < 640 ? Math.max(0.62, z.rangedStopRatio || 0.64) : (z.rangedStopRatio || 0.55);
      const defaultStopX = z.isRanged
        ? Math.max(meleeStopX + minRangedGap, viewW * rangedRatio)
        : meleeStopX;

      // Агро на Яростную бабку-танка: если танк впереди зомби (или рядом с дальником!), зомби останавливается и БЬЁТ ЕЁ!
      const targetingTank =
        !!activeTank &&
        (z.isRanged
          ? z.x >= activeTank.tk.x - 45
          : z.x >= activeTank.tk.x - 18);
      const tankStopX = activeTank
        ? activeTank.tk.x + (z.width || z.size) * 0.46 + (z.isRanged ? 28 : 0)
        : defaultStopX;
      const stopX = targetingTank
        ? (z.isRanged ? Math.max(tankStopX, Math.min(defaultStopX, tankStopX + 35)) : tankStopX)
        : defaultStopX;

      const rigMeta = (window.ZOMBIE_RIG_META && window.ZOMBIE_RIG_META[z.type]) || { stepRate: 0.115 };
      if (z.x > stopX) {
        z.isAttacking = false;
        const stepDist = z.speed * slowMult * dt;
        z.x = Math.max(stopX, z.x - stepDist);
        if (targetingTank && activeTank && Math.abs(z.x - activeTank.tk.x) < 170) {
          const targetCenterY = activeTank.tk.feetY - (z.height || z.size) * 0.44;
          const dy = targetCenterY - z.y;
          z.y += Math.sign(dy) * Math.min(Math.abs(dy), 36 * slowMult * dt);
        } else if (!z.isRanged && z.x < grannyEdgeX + 160) {
          const targetCenterY = (granny.y + granny.height * 0.44) - (z.height || z.size) * 0.44;
          const dy = targetCenterY - z.y;
          z.y += Math.sign(dy) * Math.min(Math.abs(dy), 26 * slowMult * dt);
        }
        // Плавная фаза шага прямо пропорционально пройденному пути + пыль из-под ног при каждом шаге!
        z.walkBlend = Math.min(1, (z.walkBlend !== undefined ? z.walkBlend : 1) + dt * 5.5);
        z.walkPhase = (z.walkPhase || 0) + stepDist * rigMeta.stepRate;
        const curSin = Math.sin(z.walkPhase);
        const prevSin = z.prevSinWalk || 0;
        if ((prevSin <= 0 && curSin > 0) || (prevSin >= 0 && curSin < 0)) {
          // Нога коснулась дорожки — вылетает маленькое облачко дачной пыли!
          const dustCount = z.type === 'controller' || z.isBoss ? 3 : 2;
          const footY = z.y + (z.height || z.size) * 0.45;
          for (let d = 0; d < dustCount; d++) {
            particles.push({
              x: z.x + (curSin > 0 ? -8 : 10) + (Math.random() - 0.5) * 10,
              y: footY,
              vx: 16 + Math.random() * 26,
              vy: -16 - Math.random() * 22,
              size: z.type === 'controller' || z.isBoss ? 6 + Math.random() * 4 : 4 + Math.random() * 3,
              color: '#c4a47c',
              life: 0.36,
              maxLife: 0.36,
              isPuff: true,
            });
          }
        }
        z.prevSinWalk = curSin;
      } else {
        z.isAttacking = true;
        // Когда зомби остановился для атаки — ноги плавно встают в боевую стойку!
        z.walkBlend = Math.max(0, (z.walkBlend !== undefined ? z.walkBlend : 0) - dt * 6.5);
        z.attackCooldown -= dt * slowMult;
        if (z.attackCooldown <= 0) {
          if (z.isRanged) {
            // Дальняя атака «НЕ шалава» — кидает бюстгальтер по дуге в Яростную бабку (если та на поле) или в главную бабку!
            const hitTank = targetingTank && activeTank && activeTank.tk.hp > 0;
            z.attackCooldown = 1.95;
            z.lunge = 14;
            sfxEnemyThrow();
            const tgtX = hitTank ? activeTank.tk.x : granny.x;
            const tgtY = hitTank
              ? activeTank.tk.feetY - activeTank.rt.height * 0.52
              : granny.y - granny.height * 0.08;
            enemyProjectiles.push({
              kind: 'bra',
              startX: z.x - (z.width || 60) * 0.3,
              startY: z.y - (z.height || 100) * 0.12,
              x: z.x - (z.width || 60) * 0.3,
              y: z.y - (z.height || 100) * 0.12,
              targetX: tgtX,
              targetY: tgtY,
              targetTank: hitTank,
              progress: 0,
              duration: hitTank ? 0.62 : 0.92,
              spin: 0,
              damage: z.damage,
            });
          } else if (targetingTank && activeTank && activeTank.tk.hp > 0) {
            // Все ближние зомби бьют Яростную бабку вместо главной бабки!
            z.attackCooldown = 1.05;
            z.lunge = 16;
            damageFuriousTank(activeTank.rt, z.damage, z);
          } else {
            z.attackCooldown = 1.05;
            z.lunge = 18;
            damageGranny(z.damage, z);
            if (isGameOver) return;
          }
        }
      }

      if (z.lunge > 0) z.lunge = Math.max(0, z.lunge - 90 * dt);
      if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
      if (z.shake > 0) z.shake = Math.max(0, z.shake - 45 * dt);
      z.bobOffset += dt * (z.isAttacking ? 7.5 : 4.2) * slowMult;
    }

    // Полёт дальних снарядов зомби (летящий бюстгальтер «НЕ шалавы» в бабку!)
    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = enemyProjectiles[i];
      ep.progress += dt / ep.duration;
      ep.spin += dt * 11;
      const t = Math.min(1, ep.progress);
      ep.x = ep.startX + (ep.targetX - ep.startX) * t;
      ep.y = ep.startY + (ep.targetY - ep.startY) * t - Math.sin(t * Math.PI) * 95;

      if (Math.random() < 0.45) {
        particles.push({
          x: ep.x,
          y: ep.y,
          vx: (Math.random() - 0.5) * 28,
          vy: (Math.random() - 0.5) * 28,
          size: 4,
          color: '#f472b6',
          life: 0.25,
          maxLife: 0.25,
        });
      }

      if (ep.progress >= 1) {
        enemyProjectiles.splice(i, 1);
        const liveTank = getActiveTankSlot();
        if (liveTank && liveTank.tk.hp > 0 && (ep.targetTank || liveTank.tk.x >= granny.x)) {
          damageFuriousTank(liveTank.rt, ep.damage, null);
        } else {
          damageGranny(ep.damage, null);
          if (isGameOver) return;
        }
      }
    }

    // Анимация украденных монет, летящих в чемодан Мошенника
    for (let i = stolenFx.length - 1; i >= 0; i--) {
      const fx = stolenFx[i];
      fx.progress += dt * 3.2;
      if (fx.progress >= 1) {
        stolenFx.splice(i, 1);
      }
    }

    // Полёт больших падающих с неба ракет Патриотки (со звуком свиста!) и взрывы
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      if (r.delay > 0) {
        r.delay -= dt;
        continue;
      }
      if (!r.whistlePlayed) {
        r.whistlePlayed = true;
        sfxRocketFall();
      }
      const dx = r.targetX - r.x;
      const dy = r.targetY - r.y;
      const dist = Math.hypot(dx, dy);
      const step = r.speed * dt;
      if (dist <= step + 10) {
        rockets.splice(i, 1);
        detonateRocket(r);
        continue;
      }
      r.x += (dx / dist) * step;
      r.y += (dy / dist) * step;

      // Клубящиеся мультяшные облачка дыма и пламени за гигантской ракетой
      for (let t = 0; t < 2; t++) {
        particles.push({
          x: r.x + (Math.random() - 0.5) * 16,
          y: r.y - 12 + (Math.random() - 0.5) * 16,
          vx: (Math.random() - 0.5) * 45,
          vy: -38 - Math.random() * 35,
          size: t === 0 ? 11 + Math.random() * 8 : 14 + Math.random() * 10,
          color: t === 0 ? '#ff922b' : '#d6cfc2',
          life: 0.48,
          maxLife: 0.48,
          isPuff: true,
          outlined: t === 1,
        });
      }
    }

    for (let i = scorchMarks.length - 1; i >= 0; i--) {
      scorchMarks[i].life -= dt;
      if (scorchMarks[i].life <= 0) scorchMarks.splice(i, 1);
    }

    for (let i = explosions.length - 1; i >= 0; i--) {
      const ex = explosions[i];
      ex.life -= dt;
      if (ex.life <= 0) {
        explosions.splice(i, 1);
        continue;
      }
      const p = 1 - ex.life / ex.maxLife;
      ex.radius = 16 + (ex.maxRadius - 16) * p;
    }

    // Полёт боевых сов («Думала Сова»): пикируют, хватают обычных зомби наверх или клюют БОССА!
    for (let i = owls.length - 1; i >= 0; i--) {
      const o = owls[i];
      if (o.delay > 0) {
        o.delay -= dt;
        continue;
      }
      if (!o.swoopSoundPlayed) {
        o.swoopSoundPlayed = true;
        sfxOwlSwoop();
      }
      o.flapPhase += dt * (o.phase === 'carry' ? 20 : 15);

      if (o.phase === 'dive') {
        let target = zombies.find((z) => z.id === o.targetId);
        if (!target) {
          // Если цель уже успели добить — перенацеливаемся на ближайшего живого врага!
          const taken = new Set(owls.filter((x) => x !== o && x.phase === 'dive' && x.targetId).map((x) => x.targetId));
          target = pickOwlTarget(taken);
          if (target) {
            o.targetId = target.id;
          } else {
            o.phase = 'ascend';
            o.vx = 180;
            o.vy = -520;
            continue;
          }
        }

        const goalX = target.x;
        const goalY = target.y - (target.height || 80) * 0.25;
        const dx = goalX - o.x;
        const dy = goalY - o.y;
        const dist = Math.hypot(dx, dy) || 1;
        const step = o.speed * dt;

        if (dist <= step + 18) {
          o.x = goalX;
          o.y = goalY;
          if (target.isBoss) {
            // Против БОССА: не может унести, но наносит сокрушительный удар % от макс. HP + бонус!
            sfxOwlGrab(true);
            const bossDmg = Math.round(target.maxHp * (o.bossHpPct || 0.2) + (o.bossFlatDmg || 80));
            damageZombie(target, bossDmg, true, true, { extraKnockback: 16 });
            screenShake = Math.min(14, screenShake + 7);
            floatingTexts.push({
              x: target.x,
              y: target.y - (target.height || 100) * 0.62,
              text: `СОВА -${formatNum(bossDmg)}!`,
              color: '#fde047',
              size: 21,
              vy: -58,
              life: 1.25,
              maxLife: 1.25,
            });
            for (let f = 0; f < 10; f++) {
              const ang = Math.random() * Math.PI * 2;
              const spd = 70 + Math.random() * 140;
              particles.push({
                x: o.x,
                y: o.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 40,
                size: 5 + Math.random() * 4,
                color: f % 2 === 0 ? '#a46936' : '#fef08a',
                life: 0.55,
                maxLife: 0.55,
                isPuff: true,
              });
            }
            o.phase = 'ascend';
            o.vx = 240;
            o.vy = -580;
          } else if (Math.random() < 0.60) {
            // С шансом 60% обычного зомби сова ХВАТАЕТ КОГТЯМИ И УНОСИТ ВВЕРХ!
            sfxOwlGrab(false);
            o.carried = {
              type: target.type,
              width: target.width || target.size,
              height: target.height || target.size,
              wobble: 0,
            };
            floatingTexts.push({
              x: target.x,
              y: target.y - (target.height || 80) * 0.55,
              text: 'УНЕСЛА СОВА!',
              color: '#fde047',
              size: 19,
              vy: -50,
              life: 1.2,
              maxLife: 1.2,
            });
            killZombie(target, { snatchedByOwl: true });
            o.phase = 'carry';
            o.vx = 65 + (Math.random() - 0.5) * 60;
            o.vy = -440;
          } else {
            // Новый навык при срыве (40%): зомби вырывается, но сова полосует когтями на КРИТ 50% от его здоровья!
            sfxOwlGrab(true);
            const critDmg = Math.max(1, Math.round(target.maxHp * 0.50));
            damageZombie(target, critDmg, true, true, { extraKnockback: 18, silent: true });
            floatingTexts.push({
              x: target.x,
              y: target.y - (target.height || 80) * 0.62,
              text: 'КРИТ СОВЫ -50%!',
              color: '#fbbf24',
              size: 19,
              vy: -56,
              life: 1.2,
              maxLife: 1.2,
            });
            for (let f = 0; f < 9; f++) {
              const ang = Math.random() * Math.PI * 2;
              const spd = 65 + Math.random() * 130;
              particles.push({
                x: o.x,
                y: o.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 35,
                size: 4.5 + Math.random() * 3.5,
                color: f % 2 === 0 ? '#a46936' : '#fde047',
                life: 0.5,
                maxLife: 0.5,
                isPuff: true,
              });
            }
            o.phase = 'ascend';
            o.vx = 210 + (Math.random() - 0.5) * 60;
            o.vy = -540;
          }
        } else {
          o.vx = (dx / dist) * o.speed;
          o.vy = (dy / dist) * o.speed;
          o.x += o.vx * dt;
          o.y += o.vy * dt;
        }
      } else {
        // Улетает вверх с пойманным зомби в когтях (или после атаки босса)
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.vy -= 220 * dt; // набирает высоту!
        if (o.carried) {
          o.carried.wobble += dt * 16;
        }
        if (Math.random() < dt * 10) {
          particles.push({
            x: o.x + (Math.random() - 0.5) * 32,
            y: o.y + 8,
            vx: (Math.random() - 0.5) * 40,
            vy: 20 + Math.random() * 45,
            size: 4 + Math.random() * 3,
            color: Math.random() < 0.5 ? '#a46936' : '#e6ccb2',
            life: 0.5,
            maxLife: 0.5,
            isPuff: true,
          });
        }
        if (o.y < -220 || o.x > viewW + 220) {
          owls.splice(i, 1);
        }
      }
    }

    // Полёт магического вихря слегка горящих долларов от «АнтиБайден»!
    for (let i = dollarBills.length - 1; i >= 0; i--) {
      const b = dollarBills[i];
      b.spin += dt * (b.phase === 'fly' ? 13 : 6.5);

      if (b.phase === 'wait') {
        b.waitTimer -= dt;
        if (b.waitTimer <= 0) {
          b.phase = 'orbit';
          b.riseProg = 0;
        }
        continue;
      }

      if (b.phase === 'orbit') {
        b.orbitTimer -= dt;
        b.riseProg = Math.min(1, (b.riseProg || 0) + dt * 2.6);
        b.angle += b.orbitSpeed * dt;
        const targetY = b.originY + b.heightOffset;
        const curY = b.feetY - 6 + (targetY - (b.feetY - 6)) * b.riseProg;
        b.x = b.originX + Math.cos(b.angle) * b.orbitRx;
        b.y = curY + Math.sin(b.angle) * b.orbitRy;

        // Лёгкие редкие угольки от слегка огненных купюр (не перегружено!)
        if (Math.random() < dt * 4.5) {
          particles.push({
            x: b.x,
            y: b.y,
            vx: (Math.random() - 0.5) * 24,
            vy: -22 - Math.random() * 24,
            size: 2.8 + Math.random() * 2.2,
            color: Math.random() < 0.65 ? '#fb923c' : '#fde047',
            life: 0.28,
            maxLife: 0.28,
            isPuff: true,
          });
        }

        if (b.orbitTimer <= 0) {
          b.phase = 'fly';
          let t = zombies.find((z) => z.id === b.targetId);
          if (!t && zombies.length > 0) {
            t = zombies[Math.floor(Math.random() * zombies.length)];
            b.targetId = t.id;
          }
          if (t) {
            const dx = t.x - b.x;
            const dy = t.y - b.y;
            const dist = Math.hypot(dx, dy) || 1;
            b.vx = (dx / dist) * b.speed;
            b.vy = (dy / dist) * b.speed;
          } else {
            b.vx = b.speed;
            b.vy = (Math.random() - 0.5) * 140;
          }
        }
        continue;
      }

      // Фаза полёта во врагов (плавно доворачивает к цели, если жива!)
      let target = zombies.find((z) => z.id === b.targetId);
      if (!target && zombies.length > 0) {
        target = zombies[0];
        for (const z of zombies) {
          if (Math.hypot(z.x - b.x, z.y - b.y) < Math.hypot(target.x - b.x, target.y - b.y)) {
            target = z;
          }
        }
        b.targetId = target ? target.id : null;
      }
      if (target) {
        const dx = target.x - b.x;
        const dy = target.y - b.y;
        const dist = Math.hypot(dx, dy) || 1;
        b.vx = (dx / dist) * b.speed;
        b.vy = (dy / dist) * b.speed;
        if (dist <= b.speed * dt + 22) {
          dollarBills.splice(i, 1);
          // Вешаем «Долларовый ожог» (+урон по цели!), отталкиваем и наносим умеренный урон!
          const wasBurned = target.dollarBurnTimer > 0;
          target.dollarBurnTimer = Math.max(target.dollarBurnTimer || 0, b.burnDur);
          target.dollarVulnPct = Math.max(target.dollarVulnPct || 0, b.vulnPct);
          target.dollarBurnTick = Math.min(target.dollarBurnTick || 0.7, 0.7);
          target.dollarBurnDps = Math.max(target.dollarBurnDps || 0, Math.round(b.damage * 0.25));
          sfxDollarHit();
          damageZombie(target, b.damage, false, true, { extraKnockback: b.knockback, silent: true });
          if (!wasBurned && zombies.includes(target)) {
            floatingTexts.push({
              x: target.x,
              y: target.y - (target.height || 80) * 0.54,
              text: `ОЖОГ +${Math.round(b.vulnPct * 100)}%`,
              color: '#fb923c',
              size: 15,
              vy: -42,
              life: 1.0,
              maxLife: 1.0,
            });
          }
          for (let p = 0; p < 4; p++) {
            particles.push({
              x: b.x,
              y: b.y,
              vx: (Math.random() - 0.5) * 90,
              vy: (Math.random() - 0.5) * 80 - 25,
              size: 3.5 + Math.random() * 2.5,
              color: p % 2 === 0 ? '#fb923c' : '#84cc16',
              life: 0.32,
              maxLife: 0.32,
              isPuff: true,
            });
          }
          continue;
        }
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (Math.random() < dt * 7) {
        particles.push({
          x: b.x,
          y: b.y,
          vx: -b.vx * 0.08 + (Math.random() - 0.5) * 20,
          vy: -20 - Math.random() * 20,
          size: 3,
          color: '#fb923c',
          life: 0.24,
          maxLife: 0.24,
          isPuff: true,
        });
      }
      if (b.x > viewW + 100 || b.x < -100 || b.y > viewH + 100 || b.y < -100) {
        dollarBills.splice(i, 1);
      }
    }

    // Полёт спиц (с точечным попаданием в выбранного мышкой зомби!)
    for (let i = needles.length - 1; i >= 0; i--) {
      const n = needles[i];
      n.x += n.vx * dt;
      n.y += n.vy * dt;

      // Если клик был точечно по конкретному зомби — летим прямо в него, пролетая мимо чужих!
      let hit = null;
      if (n.lockedTargetId) {
        const locked = zombies.find((z) => z.id === n.lockedTargetId);
        if (locked) {
          const halfW = (locked.width || locked.size) * 0.5 + 10;
          const halfH = (locked.height || locked.size) * 0.5 + 10;
          if (
            n.x >= locked.x - halfW &&
            n.x <= locked.x + halfW &&
            n.y >= locked.y - halfH &&
            n.y <= locked.y + halfH
          ) {
            hit = locked;
          }
        } else {
          // Если цель уже умерла в полёте — сбрасываем лок, чтобы попасть в любого на пути
          n.lockedTargetId = null;
        }
      }

      if (!hit && !n.lockedTargetId) {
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
      }

      if (n.spin !== undefined) n.spin += dt * 14;
      if (hit) {
        needles.splice(i, 1);
        damageZombie(hit, n.damage, n.crit, !!n.isAuto, n);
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

  // ===== Живая атмосфера дачи (облака, бабочки, дымок из трубы, пар самовара, искры мангала) =====
  const skyClouds = [
    { xFrac: 0.18, yFrac: 0.08, scale: 1.0, speed: 0.0045 },
    { xFrac: 0.56, yFrac: 0.13, scale: 0.82, speed: 0.0034 },
    { xFrac: 0.86, yFrac: 0.07, scale: 1.15, speed: 0.0052 },
  ];
  const butterflies = [
    { baseX: 0.36, baseY: 0.54, phase: 0.3, speed: 1.35, color: '#fde047', wingColor: '#fb923c' },
    { baseX: 0.68, baseY: 0.52, phase: 2.4, speed: 1.15, color: '#f472b6', wingColor: '#fef08a' },
    { baseX: 0.84, baseY: 0.88, phase: 4.5, speed: 1.5,  color: '#60a5fa', wingColor: '#e0f2fe' },
  ];
  const ambientSmoke = [];

  function updateAmbientDacha(dt) {
    if (dachaUpgradeFlash > 0) {
      dachaUpgradeFlash = Math.max(0, dachaUpgradeFlash - dt);
    }
    if (dachaFadeTimer > 0) {
      dachaFadeTimer = Math.max(0, dachaFadeTimer - dt);
      if (dachaFadeTimer <= 0) dachaPrevStageImg = null;
    }

    for (const cl of skyClouds) {
      cl.xFrac += cl.speed * dt;
      if (cl.xFrac > 1.16) cl.xFrac = -0.16;
    }

    for (const bf of butterflies) {
      bf.phase += bf.speed * dt;
    }

    // Дымок из кирпичной трубы на Этапе 3 (Кирпичная дача)!
    const tier = getDachaTierInfo().cur.tier;
    if (tier === 3 && Math.random() < dt * 2.5) {
      const chimX = bgRect.x + bgRect.w * 0.18;
      const chimY = bgRect.y + bgRect.h * 0.03;
      ambientSmoke.push({
        x: chimX + (Math.random() - 0.5) * 8,
        y: chimY,
        vx: 14 + Math.random() * 14,
        vy: -16 - Math.random() * 12,
        size: 7 + Math.random() * 4,
        grow: 11,
        color: 'rgba(248, 244, 236, 0.52)',
        life: 2.0,
        maxLife: 2.0,
      });
    }

    // Живой пар из Самовара и дымок/искры над Мангалом!
    for (let i = 0; i < PROP_SLOT_COUNT; i++) {
      const def = getPropSlotDef(i);
      if (!def) continue;
      const pr = propSlotRuntime[i];
      if (def.id === 'prop_samovar' && Math.random() < dt * 3.8) {
        ambientSmoke.push({
          x: pr.x + (Math.random() - 0.5) * 8,
          y: pr.feetY - pr.height * 0.92,
          vx: (Math.random() - 0.5) * 10 + 4,
          vy: -28 - Math.random() * 16,
          size: 4 + Math.random() * 3,
          grow: 7,
          color: 'rgba(255, 252, 245, 0.62)',
          life: 1.35,
          maxLife: 1.35,
        });
      } else if (def.id === 'prop_mangal') {
        if (Math.random() < dt * 3.2) {
          ambientSmoke.push({
            x: pr.x + (Math.random() - 0.5) * 24,
            y: pr.feetY - pr.height * 0.65,
            vx: 6 + (Math.random() - 0.5) * 12,
            vy: -26 - Math.random() * 14,
            size: 5 + Math.random() * 4,
            grow: 8,
            color: 'rgba(226, 222, 214, 0.42)',
            life: 1.5,
            maxLife: 1.5,
          });
        }
        if (Math.random() < dt * 4.5) {
          ambientSmoke.push({
            x: pr.x + (Math.random() - 0.5) * 26,
            y: pr.feetY - pr.height * 0.58,
            vx: (Math.random() - 0.5) * 22,
            vy: -42 - Math.random() * 28,
            size: 2.2 + Math.random() * 1.6,
            grow: -1,
            color: Math.random() < 0.5 ? '#fde047' : '#fb923c',
            life: 0.7,
            maxLife: 0.7,
          });
        }
      }
    }

    for (let i = ambientSmoke.length - 1; i >= 0; i--) {
      const s = ambientSmoke[i];
      s.life -= dt;
      if (s.life <= 0) {
        ambientSmoke.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.size = Math.max(1, s.size + s.grow * dt);
    }
  }

  function drawYardProps() {
    const t = performance.now() * 0.001;
    for (let i = 0; i < PROP_SLOT_COUNT; i++) {
      const pr = propSlotRuntime[i];
      const def = getPropSlotDef(i);
      const lvl = def ? getPropLevel(def.id) : 0;
      const canUpgrade = def && lvl < def.maxLevel && state.coins >= getPropCost(def, lvl);
      const canBuyAny = !def && PROP_DEFS.some((p) => getPropLevel(p.id) > 0 || state.coins >= getPropCost(p, 0));

      if (!def) {
        // Аккуратная строительная табличка на газоне (как пустой слот в Grow Castle!)
        ctx.save();
        const cx = pr.x;
        const cy = pr.feetY - 12;
        ctx.fillStyle = 'rgba(42, 22, 9, 0.52)';
        ctx.strokeStyle = pr.hovered ? '#fde047' : canBuyAny ? '#86efac' : 'rgba(255, 226, 155, 0.55)';
        ctx.lineWidth = pr.hovered ? 2.8 : 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.ellipse(cx, pr.feetY, 30, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = pr.hovered ? '#5c940d' : canBuyAny ? '#3d811c' : '#6c431f';
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy - 4, 13.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fff9e6';
        ctx.font = '900 18px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', cx, cy - 3);

        const tag = `Участок #${i + 1}`;
        ctx.font = '800 10px "Nunito", "Segoe UI", sans-serif';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(20, 10, 4, 0.88)';
        ctx.strokeText(tag, cx, pr.feetY + 7);
        ctx.fillStyle = pr.hovered || canBuyAny ? '#fde047' : '#e8d4b4';
        ctx.fillText(tag, cx, pr.feetY + 7);
        ctx.restore();
        continue;
      }

      // Установленная дачная постройка с мягкой тенью и живой анимацией!
      const spr = window.SPRITES.props && window.SPRITES.props[def.id];
      const sway = def.id === 'prop_scarecrow' ? Math.sin(t * 2.1 + i) * 0.055 : 0;
      const bounceScale = pr.pulse > 0 ? 1 + Math.sin(pr.pulse * Math.PI) * 0.12 : 1;

      ctx.save();
      ctx.fillStyle = 'rgba(18, 12, 6, 0.34)';
      ctx.beginPath();
      ctx.ellipse(pr.x, pr.feetY + 2, pr.width * 0.44, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Лёгкое мерцание углей под Боевым мангалом
      if (def.id === 'prop_mangal') {
        const glow = 0.22 + Math.sin(t * 9) * 0.08;
        ctx.fillStyle = `rgba(251, 146, 60, ${glow})`;
        ctx.beginPath();
        ctx.ellipse(pr.x, pr.feetY - pr.height * 0.48, pr.width * 0.48, pr.height * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.translate(pr.x, pr.feetY + 2);
      ctx.rotate(sway);
      ctx.scale(bounceScale, bounceScale);

      if (pr.hovered) {
        ctx.filter = 'brightness(1.14) drop-shadow(0 0 6px rgba(253, 224, 71, 0.8))';
      }

      if (spr) {
        const aspect = spr.naturalWidth / Math.max(1, spr.naturalHeight);
        const hMult =
          def.id === 'prop_scarecrow'
            ? 1.08
            : def.id === 'prop_bench'
              ? 0.86
              : def.id === 'prop_samovar'
                ? 0.92
                : 0.88;
        const dh = pr.height * hMult;
        const dw = dh * aspect;
        ctx.drawImage(spr, -dw / 2, -dh, dw, dh);
      }
      ctx.filter = 'none';
      ctx.restore();

      // Пучки рисованной травы поверх самого основания ножек/столба — полностью убирают эффект «наклейки»!
      ctx.save();
      const baseW = pr.width * 0.36;
      const tufts = [-baseW, -baseW * 0.35, baseW * 0.35, baseW];
      for (let ti = 0; ti < tufts.length; ti++) {
        const gx = pr.x + tufts[ti];
        const gy = pr.feetY + 3;
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - 3.5, gy - 7.5);
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + 1.5, gy - 9);
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + 4.5, gy - 6.5);
        ctx.stroke();

        ctx.strokeStyle = ti % 2 === 0 ? '#659436' : '#7ba842';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();

      // Мини-табличка уровня постройки
      ctx.save();
      const lvlTag = `Ур.${lvl}` + (canUpgrade ? ' +' : '');
      ctx.font = '800 10px "Nunito", "Segoe UI", sans-serif';
      const pw = Math.max(40, ctx.measureText(lvlTag).width + 12);
      const ph = 15;
      ctx.fillStyle = canUpgrade ? '#3d811c' : '#4b2910';
      ctx.strokeStyle = pr.hovered ? '#fde047' : '#241206';
      ctx.lineWidth = 1.8;
      roundRect(ctx, pr.x - pw / 2, pr.feetY - 2, pw, ph, 5);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = canUpgrade ? '#fff5d6' : '#ffe89e';
      ctx.fillText(lvlTag, pr.x, pr.feetY + ph / 2 - 1.5);
      ctx.restore();
    }
  }

  function drawDachaUpgradeButton() {
    const lvl = getDachaLevel();
    const isMax = lvl >= DACHA_MAX_LEVEL;
    const cost = getDachaUpgradeCost(lvl);
    const canAfford = !isMax && state.coins >= cost;
    const { cur, next } = getDachaTierInfo(lvl);
    const { x, y, w, h } = dachaBtnRect;
    const pulse = canAfford ? 1 + Math.sin(performance.now() * 0.006) * 0.025 : 1;

    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(pulse, pulse);
    ctx.translate(-(x + w / 2), -(y + h / 2));

    // Мягкая тень под кнопкой
    ctx.fillStyle = 'rgba(18, 10, 4, 0.45)';
    roundRect(ctx, x, y + 3, w, h, 10);
    ctx.fill();

    // Глянцевая дачно-деревянная / зелёная кнопка
    const bgGrad = ctx.createLinearGradient(x, y, x, y + h);
    if (isMax) {
      bgGrad.addColorStop(0, '#f59e0b');
      bgGrad.addColorStop(1, '#b45309');
    } else if (canAfford) {
      bgGrad.addColorStop(0, dachaBtnHovered ? '#65a30d' : '#529b1c');
      bgGrad.addColorStop(1, '#2b6b12');
    } else {
      bgGrad.addColorStop(0, dachaBtnHovered ? '#7a4b25' : '#61391a');
      bgGrad.addColorStop(1, '#3b210d');
    }
    ctx.fillStyle = bgGrad;
    ctx.strokeStyle = dachaBtnHovered || canAfford ? '#fde047' : '#241206';
    ctx.lineWidth = dachaBtnHovered ? 2.8 : 2.2;
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();

    // Верхний блик
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    roundRect(ctx, x + 3, y + 2.5, w - 6, h * 0.36, 7);
    ctx.fill();

    // Верхняя строка: «▲ Дача Ур.X»
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${w < 100 ? 11 : 12}px "Nunito", "Segoe UI", sans-serif`;
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = 'rgba(20, 10, 4, 0.9)';
    const topLabel = isMax ? `ДАЧА МАКС` : `▲ Дача Ур.${lvl + 1}`;
    ctx.strokeText(topLabel, x + w / 2, y + h * 0.27);
    ctx.fillStyle = '#fff9e6';
    ctx.fillText(topLabel, x + w / 2, y + h * 0.27);

    // Средняя мини-строка: до следующей стадии эволюции (если есть!)
    if (!isMax && next) {
      const leftLvls = Math.max(1, next.minLvl - lvl);
      ctx.font = `800 ${w < 100 ? 8.5 : 9}px "Nunito", "Segoe UI", sans-serif`;
      const hint = leftLvls === 1 ? `→ ${next.shortNext}!` : `${cur.shortNext || next.shortNext} (-${leftLvls})`;
      ctx.fillStyle = canAfford ? '#fef08a' : '#e6ccb2';
      ctx.fillText(hint, x + w / 2, y + h * 0.52);
    }

    // Нижняя тёмная плашка с ЦЕНОЙ прямо под кнопкой!
    const priceY = y + h * 0.78;
    ctx.fillStyle = 'rgba(24, 12, 4, 0.58)';
    roundRect(ctx, x + 5, y + h * 0.62, w - 10, h * 0.32, 6);
    ctx.fill();

    if (isMax) {
      ctx.font = '900 10.5px "Nunito", "Segoe UI", sans-serif';
      ctx.fillStyle = '#fde047';
      ctx.fillText('УСАДЬБА!', x + w / 2, priceY);
    } else {
      const priceText = formatNum(cost);
      ctx.font = `900 ${w < 100 ? 11 : 12}px "Nunito", "Segoe UI", sans-serif`;
      const tw = ctx.measureText(priceText).width;
      const coinR = 5.2;
      const totalW = coinR * 2 + 5 + tw;
      const startX = x + w / 2 - totalW / 2;

      // Рисованная золотая монетка
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(startX + coinR, priceY, coinR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = canAfford ? '#fde047' : '#d6b99c';
      ctx.fillText(priceText, startX + coinR * 2 + 5, priceY + 0.5);
    }
    ctx.restore();
  }

  function drawBackground() {
    if (window.SPRITES.background) {
      computeDachaLayout();
      const tierInfo = getDachaTierInfo().cur;
      const curBgImg = getDachaBgImageForTier(tierInfo.tier) || window.SPRITES.background;

      // 1. Полноразмерный бесшовный фон дачи текущей стадии (Этапы 1..5 в натуральном масштабе!)
      if (dachaFadeTimer > 0 && dachaPrevStageImg) {
        ctx.drawImage(dachaPrevStageImg, bgRect.x, bgRect.y, bgRect.w, bgRect.h);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, 1 - dachaFadeTimer / 0.9));
        ctx.drawImage(curBgImg, bgRect.x, bgRect.y, bgRect.w, bgRect.h);
        ctx.restore();
      } else {
        ctx.drawImage(curBgImg, bgRect.x, bgRect.y, bgRect.w, bgRect.h);
      }

      // Золотая вспышка при перестройке дома!
      if (dachaUpgradeFlash > 0) {
        ctx.save();
        const gA = Math.min(0.42, dachaUpgradeFlash * 0.3);
        const fg = ctx.createRadialGradient(
          bgRect.x + bgRect.w * 0.14,
          bgRect.y + bgRect.h * 0.42,
          18,
          bgRect.x + bgRect.w * 0.14,
          bgRect.y + bgRect.h * 0.42,
          bgRect.h * 0.48
        );
        fg.addColorStop(0, `rgba(254, 240, 138, ${gA})`);
        fg.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = fg;
        ctx.fillRect(bgRect.x, bgRect.y, bgRect.w * 0.38, bgRect.h * 0.85);
        ctx.restore();
      }

      // Тёплое мерцание фонаря у крыльца (Этапы 3..5) и блеск золотого петушка (Этап 5)!
      if (tierInfo.tier >= 3) {
        ctx.save();
        const tGlow = 0.24 + Math.sin(performance.now() * 0.0045) * 0.07;
        const lx = bgRect.x + bgRect.w * (tierInfo.tier === 5 ? 0.105 : 0.064);
        const ly = bgRect.y + bgRect.h * (tierInfo.tier === 5 ? 0.445 : 0.305);
        const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, bgRect.h * 0.07);
        lg.addColorStop(0, `rgba(255, 232, 140, ${tGlow * 1.4})`);
        lg.addColorStop(1, 'rgba(255, 196, 80, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, bgRect.h * 0.07, 0, Math.PI * 2);
        ctx.fill();

        if (tierInfo.tier >= 5) {
          const glint = 0.38 + Math.sin(performance.now() * 0.007) * 0.28;
          const rx = bgRect.x + bgRect.w * 0.247;
          const ry = bgRect.y + bgRect.h * 0.052;
          ctx.strokeStyle = `rgba(254, 240, 138, ${glint})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(rx - 10, ry); ctx.lineTo(rx + 10, ry);
          ctx.moveTo(rx, ry - 10); ctx.lineTo(rx, ry + 10);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Плывущие мягкие облачка в верхнем небе
      ctx.save();
      for (const cl of skyClouds) {
        const cx = bgRect.x + bgRect.w * cl.xFrac;
        const cy = bgRect.y + bgRect.h * cl.yFrac;
        const r = bgRect.h * 0.032 * cl.scale;
        ctx.fillStyle = 'rgba(255, 248, 228, 0.45)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.9, cy - r * 0.25, r * 0.85, 0, Math.PI * 2);
        ctx.arc(cx + r * 1.85, cy + r * 0.05, r * 0.72, 0, Math.PI * 2);
        ctx.arc(cx - r * 0.85, cy + r * 0.1, r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. 3 дачные постройки вдоль участка (Лавочка, Самовар, Пугало, Бочка, Мангал, Крыжовник)
      drawYardProps();

      // 5. Живой дымок из трубы, пар самовара и искры мангала
      ctx.save();
      for (const s of ambientSmoke) {
        const a = Math.max(0, s.life / s.maxLife);
        ctx.globalAlpha = a;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 6. Порхающие маленькие дачные бабочки над цветами
      ctx.save();
      for (const bf of butterflies) {
        const bx = bgRect.x + bgRect.w * bf.baseX + Math.sin(bf.phase) * 34;
        const by = bgRect.y + bgRect.h * bf.baseY + Math.sin(bf.phase * 2.1) * 14;
        const flap = Math.abs(Math.sin(bf.phase * 11));
        ctx.save();
        ctx.translate(bx, by);
        ctx.fillStyle = bf.color;
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(-3.2 * flap, -1, 4 * flap + 1, 2.8, -0.4, 0, Math.PI * 2);
        ctx.ellipse(3.2 * flap, -1, 4 * flap + 1, 2.8, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // Воронки от взрывов ракет на кирпичной дорожке (плавно исчезают)
      for (const sm of scorchMarks) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.62, (sm.life / sm.maxLife) * 0.75);
        const sg = ctx.createRadialGradient(sm.x, sm.y, 4, sm.x, sm.y, sm.rx);
        sg.addColorStop(0, 'rgba(22, 13, 8, 0.9)');
        sg.addColorStop(0.55, 'rgba(42, 24, 14, 0.55)');
        sg.addColorStop(1, 'rgba(42, 24, 14, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(sm.x, sm.y, sm.rx, sm.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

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

  function drawSingleAllySlot(i) {
      const rt = slotRuntime[i];
      const def = getSlotHero(i);
      const lvl = def ? getHeroLevel(def.id) : 0;
      const canUpgrade = def && canAffordHeroUpgrade(def, lvl);
      const canBuyAny = !def && HERO_DEFS.some((h) => getHeroLevel(h.id) > 0 || state.coins >= getHeroCost(h, 0));

      // 1. Деревянная/золотая площадка-слот на земле
      ctx.save();
      ctx.fillStyle = def ? 'rgba(62, 34, 14, 0.55)' : 'rgba(42, 22, 9, 0.58)';
      ctx.strokeStyle = rt.hovered
        ? '#fde047'
        : coffeeBuffTimer > 0 && def
          ? '#fbbf24'
          : canUpgrade || canBuyAny
            ? '#86efac'
            : 'rgba(255, 226, 155, 0.65)';
      ctx.lineWidth = rt.hovered ? 3.2 : coffeeBuffTimer > 0 && def ? 3 : 2;
      if (!def) ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.ellipse(rt.x, rt.feetY, rt.padW * 0.54, rt.padH * 0.54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (!def) {
        const cx = rt.x;
        const cy = rt.feetY - 18;
        ctx.save();
        ctx.fillStyle = canBuyAny ? '#4d9e1a' : '#6c431f';
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fff9e6';
        ctx.font = '900 20px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', cx, cy + 1);

        const tag = `Место #${i + 1}`;
        ctx.font = '800 11px "Segoe UI", sans-serif';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(20, 10, 4, 0.85)';
        ctx.strokeText(tag, cx, rt.feetY + 5);
        ctx.fillStyle = canBuyAny ? '#fde047' : '#e8d4b4';
        ctx.fillText(tag, cx, rt.feetY + 5);
        ctx.restore();
        return;
      }

      // 2. Если это Яростная бабка и она сейчас вышла на дорожку — на слоте остаётся табличка «В бою!»
      const tankOutOnLane =
        def.kind === 'tank' &&
        rt.tank &&
        rt.tank.mode !== 'heal' &&
        !wavesStopped;
      if (tankOutOnLane) {
        ctx.save();
        const tag = rt.tank.mode === 'rage' ? 'ЯРОСТЬ!' : 'В бою!';
        ctx.font = '800 11px "Nunito", "Segoe UI", sans-serif';
        const pillW = Math.max(54, ctx.measureText(tag).width + 14);
        const pillH = 17;
        ctx.fillStyle = rt.tank.mode === 'rage' ? '#b91c1c' : '#4b2910';
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 2;
        roundRect(ctx, rt.x - pillW / 2, rt.feetY - 9, pillW, pillH, 6);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fde047';
        ctx.fillText(tag, rt.x, rt.feetY - 0.5);
        ctx.restore();
        return;
      }

      // 2. Поставленная бабка (спрайт из sprites.js ИЛИ аккуратная заглушка)
      const waveBob = rt.buffAnimTimer > 0 ? Math.sin(rt.buffAnimTimer * 18) * 5 : 0;
      const ax = rt.x - rt.recoil;
      const ay = rt.y + waveBob;

      let sprite = null;
      if (def.id === 'hero_tatyana' && rt.buffAnimTimer > 0 && window.SPRITES.heroes.hero_tatyana_buff) {
        sprite = window.SPRITES.heroes.hero_tatyana_buff;
      } else if (def.id === 'hero_patriotka' && rt.buffAnimTimer > 0 && window.SPRITES.heroes.hero_patriotka_ult) {
        sprite = window.SPRITES.heroes.hero_patriotka_ult;
      } else if (def.id === 'hero_sova' && rt.buffAnimTimer > 0 && window.SPRITES.heroes.hero_sova_ult) {
        sprite = window.SPRITES.heroes.hero_sova_ult;
      } else if (def.id === 'hero_antibiden' && rt.buffAnimTimer > 0) {
        // Первые 0.85с сжимает горящий доллар (crush), затем 1.75с поднимает руки в магическом касте (cast)!
        const elapsed = (rt.castTotalDur || 2.6) - rt.buffAnimTimer;
        if (elapsed < 0.85 && window.SPRITES.heroes.hero_antibiden_crush) {
          sprite = window.SPRITES.heroes.hero_antibiden_crush;
        } else if (window.SPRITES.heroes.hero_antibiden_cast) {
          sprite = window.SPRITES.heroes.hero_antibiden_cast;
        } else {
          sprite = window.SPRITES.heroes.hero_antibiden;
        }
      } else if (window.SPRITES.heroes && window.SPRITES.heroes[def.id]) {
        sprite = window.SPRITES.heroes[def.id];
      }

      // Лёгкий тёпло-зелёный магический круг под ногами АнтиБайден во время каста вихря!
      if (def.id === 'hero_antibiden' && rt.buffAnimTimer > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.72)';
        ctx.fillStyle = 'rgba(132, 204, 22, 0.16)';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.ellipse(ax, rt.feetY, rt.padW * 0.78, rt.padH * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Золотая аура бодрости, когда действует кофе от Татьяны
      if (coffeeBuffTimer > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
        ctx.beginPath();
        ctx.arc(ax, ay, rt.width * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (sprite) {
        const aspect = sprite.naturalWidth / Math.max(1, sprite.naturalHeight);
        const drawH =
          def.id === 'hero_tatyana' ||
          def.id === 'hero_patriotka' ||
          def.id === 'hero_sova' ||
          def.id === 'hero_antibiden' ||
          def.id === 'hero_furious'
            ? rt.height * 1.12
            : rt.height;
        const drawW = drawH * aspect;
        const rig = window.SPRITES.heroRigs && window.SPRITES.heroRigs[def.id];
        const meta = window.HERO_RIG_META && window.HERO_RIG_META[def.id];
        const useLiveRig = rt.buffAnimTimer <= 0 && rig && rig.body && rig.head;

        const t = rt.idlePhase || 0;
        const breath = Math.sin(t * 2.35) * ((meta && meta.breathAmp) || 0.015);
        const bodySway = rt.buffAnimTimer > 0
          ? Math.sin(t * 14) * 0.032
          : Math.sin(t * 1.15) * ((meta && meta.swayAmp) || 0.02);

        ctx.save();
        // Привязываем дыхание и лёгкое покачивание к ногам на земле (feetY), чтобы бабка не «плавала»!
        const anchorX = ax;
        const anchorY = rt.feetY + 8 + waveBob;
        ctx.translate(anchorX, anchorY);
        ctx.rotate(bodySway);
        ctx.scale(1 - breath * 0.6, 1 + breath);

        if (useLiveRig) {
          // 1. Тело помощницы
          ctx.drawImage(rig.body, -drawW / 2, -drawH, drawW, drawH);

          // 2. Анимированная голова (плавно поворачивается, кивает и естественно моргает!)
          const piv = (meta && meta.headPiv) || [0.5, 0.26];
          const headAngle =
            Math.sin(t * ((meta && meta.headFreq) || 1.4)) * ((meta && meta.headAmp) || 0.085) +
            Math.sin(t * 0.63) * 0.028;
          const headNodY = Math.sin(t * 2.35 - 0.5) * 2.2;
          const headImg = rt.blinkDur > 0 && rig.headBlink ? rig.headBlink : rig.head;

          const pivLocalX = (piv[0] - 0.5) * drawW;
          const pivLocalY = (piv[1] - 1.0) * drawH + headNodY;
          ctx.save();
          ctx.translate(pivLocalX, pivLocalY);
          ctx.rotate(headAngle);
          ctx.drawImage(headImg, -piv[0] * drawW, -piv[1] * drawH, drawW, drawH);
          ctx.restore();

          // 3. Мелкие живые детали: пар от кофе Татьяны, моргание совы на плече, блик доллара АнтиБайден!
          if (def.id === 'hero_tatyana') {
            ctx.save();
            const mugX = drawW * 0.34;
            const mugY = -drawH * 0.65;
            for (let s = 0; s < 2; s++) {
              const p = ((t * 0.55 + s * 0.5) % 1);
              ctx.globalAlpha = Math.sin(p * Math.PI) * 0.45;
              ctx.strokeStyle = '#fff9e6';
              ctx.lineWidth = 1.8;
              ctx.lineCap = 'round';
              ctx.beginPath();
              const sx = mugX + (s === 0 ? -4 : 5) + Math.sin(p * 5 + s) * 3;
              const sy = mugY - p * 18;
              ctx.moveTo(sx, sy + 6);
              ctx.quadraticCurveTo(sx + 3, sy + 2, sx - 1, sy - 3);
              ctx.stroke();
            }
            ctx.restore();
          } else if (def.id === 'hero_sova' && Math.sin(t * 1.1) > 0.96) {
            // Сова на плече периодически смешно моргает!
            ctx.save();
            ctx.strokeStyle = '#241206';
            ctx.lineWidth = 1.8;
            const ox1 = -drawW * 0.34;
            const ox2 = -drawW * 0.25;
            const oy = -drawH * 0.815;
            ctx.beginPath();
            ctx.moveTo(ox1 - 2.5, oy);
            ctx.lineTo(ox1 + 2.5, oy);
            ctx.moveTo(ox2 - 2.5, oy);
            ctx.lineTo(ox2 + 2.5, oy);
            ctx.stroke();
            ctx.restore();
          } else if (def.id === 'hero_antibiden') {
            const glint = Math.max(0, Math.sin(t * 2.1));
            if (glint > 0.78) {
              ctx.save();
              ctx.globalAlpha = (glint - 0.78) * 3.8;
              ctx.fillStyle = '#fef08a';
              const gx = drawW * 0.32;
              const gy = -drawH * 0.59;
              ctx.beginPath();
              ctx.moveTo(gx, gy - 6);
              ctx.lineTo(gx + 1.8, gy - 1.8);
              ctx.lineTo(gx + 6, gy);
              ctx.lineTo(gx + 1.8, gy + 1.8);
              ctx.lineTo(gx, gy + 6);
              ctx.lineTo(gx - 1.8, gy + 1.8);
              ctx.lineTo(gx - 6, gy);
              ctx.lineTo(gx - 1.8, gy - 1.8);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
          }
        } else {
          // Боевая поза во время каста с живым пружинящим эффектом
          const castPop = rt.buffAnimTimer > 0 ? 1 + Math.sin(t * 12) * 0.025 : 1;
          ctx.scale(castPop, 2 - castPop);
          ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
        }
        ctx.restore();
      } else {
        const bw = rt.width * 0.72;
        const bh = rt.height * 0.72;
        ctx.save();
        ctx.fillStyle = def.color;
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 3;
        roundRect(ctx, ax - bw / 2, ay - bh / 2 + 8, bw, bh, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 246, 223, 0.92)';
        roundRect(ctx, ax - bw / 2 + 5, ay - bh / 2 + 13, bw - 10, bh - 10, 10);
        ctx.fill();

        ctx.fillStyle = '#3b2008';
        ctx.font = '800 10px "Segoe UI", sans-serif';
        ctx.fillText(def.name.split(' ')[0], ax, ay + bh * 0.28);
        ctx.restore();
      }

      // Полоска лечения Яростной бабки на слоте (когда она отдыхает после Ярости/боя)
      if (def.kind === 'tank' && rt.tank && rt.tank.mode === 'heal') {
        const hpRatio = Math.max(0, Math.min(1, rt.tank.hp / Math.max(1, rt.tank.maxHp)));
        const bw = 58;
        const bh = 7;
        const bx = ax - bw / 2;
        const by = rt.feetY + 11;
        ctx.fillStyle = 'rgba(20, 10, 4, 0.82)';
        roundRect(ctx, bx, by, bw, bh, 3.5);
        ctx.fill();
        ctx.fillStyle = '#4ade80';
        roundRect(ctx, bx + 1, by + 1, (bw - 2) * hpRatio, bh - 2, 2.5);
        ctx.fill();
      }

      // Полоска зарядки способности под помощницами
      if ((def.kind === 'buffer' || def.kind === 'artillery' || def.kind === 'owl' || def.kind === 'dollar') && rt.maxCooldown > 0) {
        const charge = Math.max(0, Math.min(1, 1 - rt.cooldown / rt.maxCooldown));
        const bw = 54;
        const bh = 6;
        const bx = ax - bw / 2;
        const by = rt.feetY + 11;
        ctx.fillStyle = 'rgba(20, 10, 4, 0.78)';
        roundRect(ctx, bx, by, bw, bh, 3);
        ctx.fill();
        ctx.fillStyle =
          def.kind === 'artillery'
            ? (rt.buffAnimTimer > 0 ? '#fde047' : '#ef4444')
            : def.kind === 'owl'
              ? (rt.buffAnimTimer > 0 ? '#fde047' : '#c2410c')
              : def.kind === 'dollar'
                ? (rt.buffAnimTimer > 0 ? '#fb923c' : '#65a30d')
                : (rt.buffAnimTimer > 0 ? '#fde047' : '#f59e0b');
        roundRect(ctx, bx + 1, by + 1, (bw - 2) * charge, bh - 2, 2);
        ctx.fill();
      }

      // Значок уровня под помощницей (чистая деревянная табличка без эмодзи)
      ctx.save();
      const lvlTag = `Ур.${lvl}` + (canUpgrade ? ' +' : '');
      ctx.font = '800 11px "Nunito", "Segoe UI", sans-serif';
      const pillW = Math.max(46, ctx.measureText(lvlTag).width + 14);
      const pillH = 16;
      const px = ax - pillW / 2;
      const py = rt.feetY - 6;
      ctx.fillStyle = canUpgrade ? '#3d811c' : '#4b2910';
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 2;
      roundRect(ctx, px, py, pillW, pillH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = canUpgrade ? '#fff5d6' : '#ffe89e';
      ctx.fillText(lvlTag, ax, py + pillH / 2 + 0.5);
      ctx.restore();

      // Крутящиеся звёздочки оглушения над помощницей (от шлёпа босса Игоря Синяка!)
      if (rt.stunTimer > 0) {
        drawDizzyStars(ax, rt.feetY - rt.height * 1.06, 22);
      }
  }

  function drawDizzyStars(cx, cy, radius = 24) {
    const t = performance.now() * 0.008;
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const a = t + (s * Math.PI * 2) / 3;
      const sx = cx + Math.cos(a) * radius;
      const sy = cy + Math.sin(a) * 6.5;
      ctx.fillStyle = s % 2 === 0 ? '#fde047' : '#f472b6';
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDefenseSquad() {
    // Расходящиеся волны: кофе Татьяны, оглушение Яростной бабки и гламурный шлёп Игоря Синяка!
    for (const w of coffeeWaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, (w.life / w.maxLife) * 0.85);
      ctx.strokeStyle = w.isSinyak ? '#ec4899' : w.isRage ? '#ef4444' : '#fde047';
      ctx.lineWidth = w.isSinyak ? 9 : w.isRage ? 7 : 5;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = w.isSinyak ? '#fde047' : w.isRage ? '#fde047' : '#d97706';
      ctx.lineWidth = w.isSinyak ? 4 : w.isRage ? 3 : 2;
      ctx.beginPath();
      ctx.arc(w.x, w.y, Math.max(2, w.radius - 11), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const grannyFeetY = granny.y + granny.height * 0.45;
    const drawList = [{ kind: 'granny', feetY: grannyFeetY }];
    slotRuntime.forEach((rt, i) => {
      drawList.push({ kind: 'ally', idx: i, feetY: rt.feetY });
    });
    drawList.sort((a, b) => a.feetY - b.feetY);

    for (const item of drawList) {
      if (item.kind === 'granny') {
        drawGranny();
      } else {
        drawSingleAllySlot(item.idx);
      }
    }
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
    const gRig = window.SPRITES.heroRigs && window.SPRITES.heroRigs.granny;
    const gMeta = window.HERO_RIG_META && window.HERO_RIG_META.granny;
    const useLiveGranny = granny.attackTimer <= 0 && gRig && gRig.body && gRig.head;

    ctx.save();
    ctx.translate(gx, gy);

    if (useLiveGranny) {
      const aspect = gRig.body.naturalWidth / Math.max(1, gRig.body.naturalHeight);
      const drawH = h;
      const drawW = drawH * aspect;
      const t = granny.idlePhase || 0;

      // 1. Уютное покачивание кресла-качалки от нижней дуги полозьев + лёгкое дыхание!
      const rockPiv = (gMeta && gMeta.rockPiv) || [0.35, 0.9];
      const rockAngle = Math.sin(t * 1.65) * ((gMeta && gMeta.rockAmp) || 0.042);
      const breath = Math.sin(t * 2.2) * ((gMeta && gMeta.breathAmp) || 0.011);

      const rpX = (rockPiv[0] - 0.5) * drawW;
      const rpY = (rockPiv[1] - 0.5) * drawH;
      ctx.translate(rpX, rpY);
      ctx.rotate(rockAngle);
      ctx.scale(1 - breath * 0.5, 1 + breath);
      ctx.translate(-rpX, -rpY);

      if (granny.hitFlash > 0) {
        ctx.filter = 'brightness(1.25) sepia(0.45) hue-rotate(-35deg) saturate(2.2)';
      }

      // Тело бабки + кресло-качалка + вязание
      ctx.drawImage(gRig.body, -drawW / 2, -drawH / 2, drawW, drawH);

      // 2. Живая голова главной бабки (плавно кивает в такт вязанию, поглядывает на зомби и моргает!)
      const hp = (gMeta && gMeta.headPiv) || [0.38, 0.27];
      const headAngle =
        Math.sin(t * ((gMeta && gMeta.headFreq) || 1.35)) * ((gMeta && gMeta.headAmp) || 0.075) +
        Math.sin(t * 0.58) * 0.03;
      const headNodY = Math.sin(t * 3.3) * 1.8; // лёгкий кивок в такт спицам!
      const headImg = granny.blinkDur > 0 && gRig.headBlink ? gRig.headBlink : gRig.head;

      const hpX = (hp[0] - 0.5) * drawW;
      const hpY = (hp[1] - 0.5) * drawH + headNodY;
      ctx.save();
      ctx.translate(hpX, hpY);
      ctx.rotate(headAngle);
      ctx.drawImage(headImg, -hp[0] * drawW, -hp[1] * drawH, drawW, drawH);
      ctx.restore();

      ctx.filter = 'none';
    } else {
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

    ctx.font = '800 11.5px "Nunito", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(20, 10, 4, 0.88)';
    const hpText = `${formatNum(Math.max(0, Math.ceil(granny.hp)))} / ${formatNum(granny.maxHp)}`;
    ctx.strokeText(hpText, gx, barY - 4);
    ctx.fillStyle = '#fff5dc';
    ctx.fillText(hpText, gx, barY - 4);

    if (granny.stunTimer > 0) {
      drawDizzyStars(gx, barY - 22, 28);
    }
  }

  function drawFuriousTankOnLane(rt, tk) {
    const isRage = tk.mode === 'rage';
    const isMoving = tk.mode === 'advance' || tk.mode === 'retreat' || isRage;
    const shakeX = tk.hurtShake > 0 ? (Math.random() - 0.5) * tk.hurtShake : 0;
    const stepBob = isMoving ? -Math.abs(Math.sin(tk.walkPhase || 0)) * 7 : 0;
    const stepTilt = isMoving ? Math.sin(tk.walkPhase || 0) * (isRage ? 0.08 : 0.045) : 0;
    const swingTilt = tk.swingAnim > 0 ? 0.14 * (tk.facing || 1) : 0;

    const tx = tk.x + shakeX;
    const feetY = tk.feetY;
    const drawH = rt.height * 1.14;

    // 1. Тень и огненно-красная аура ЯРОСТИ под ногами
    ctx.save();
    if (isRage) {
      const pulse = 1 + Math.sin(performance.now() * 0.02) * 0.08;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(tx, feetY, rt.width * 0.66 * pulse, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(tx, feetY, rt.width * 0.45, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Выбор спрайта (Ярость / Удар тростью / Обычный ход)
    let sprite = window.SPRITES.heroes && window.SPRITES.heroes.hero_furious;
    let usingRageSprite = false;
    if (tk.swingAnim > 0 && window.SPRITES.heroes.hero_furious_attack) {
      sprite = window.SPRITES.heroes.hero_furious_attack;
    } else if (isRage && window.SPRITES.heroes.hero_furious_rage) {
      sprite = window.SPRITES.heroes.hero_furious_rage;
      usingRageSprite = true;
    }

    ctx.save();
    ctx.translate(tx, feetY + stepBob);
    ctx.rotate(stepTilt + swingTilt);
    if ((tk.facing || 1) < 0) ctx.scale(-1, 1);

    if (tk.hitFlash > 0) {
      ctx.filter = 'brightness(1.3) sepia(0.4) hue-rotate(-35deg) saturate(2.2)';
    } else if (isRage) {
      ctx.filter = 'brightness(1.12) saturate(1.35) drop-shadow(0 0 8px rgba(239, 68, 68, 0.7))';
    }

    if (sprite) {
      const spriteDrawH = usingRageSprite ? drawH * 1.18 : drawH;
      const aspect = sprite.naturalWidth / Math.max(1, sprite.naturalHeight);
      const drawW = spriteDrawH * aspect;
      ctx.drawImage(sprite, -drawW / 2, -spriteDrawH + 6, drawW, spriteDrawH);
    }
    ctx.filter = 'none';

    // Рисованная дуга взмаха трости при ударе!
    if (tk.swingAnim > 0) {
      ctx.strokeStyle = isRage ? '#fde047' : 'rgba(255, 245, 220, 0.85)';
      ctx.lineWidth = isRage ? 5 : 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(28, -drawH * 0.48, isRage ? 42 : 30, -0.9, 0.85);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Полоска HP танка с риской 50% (порог Ярости!) или таймером Ярости
    const barW = 78;
    const barH = 10;
    const bx = tx - barW / 2;
    const by = feetY - drawH - 12;
    const hpRatio = Math.max(0, Math.min(1, tk.hp / Math.max(1, tk.maxHp)));

    ctx.fillStyle = 'rgba(20, 10, 4, 0.8)';
    roundRect(ctx, bx, by, barW, barH, 4);
    ctx.fill();
    ctx.fillStyle = isRage ? '#ef4444' : hpRatio > 0.5 ? '#38bdf8' : '#f59e0b';
    if (hpRatio > 0) {
      roundRect(ctx, bx + 1.5, by + 1.5, (barW - 3) * hpRatio, barH - 3, 3);
      ctx.fill();
    }
    // Риска порога Ярости 50%
    if (!tk.rageUsed) {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(bx + barW * 0.5 - 1, by, 2, barH);
    }

    ctx.font = '800 10.5px "Nunito", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(20, 10, 4, 0.9)';
    const lbl = isRage
      ? `ЯРОСТЬ ${tk.rageTimer.toFixed(1)}с`
      : `${formatNum(Math.ceil(tk.hp))}/${formatNum(tk.maxHp)}`;
    ctx.strokeText(lbl, tx, by - 4);
    ctx.fillStyle = isRage ? '#fde047' : '#e0f2fe';
    ctx.fillText(lbl, tx, by - 4);

    if (tk.stunTimer > 0) {
      drawDizzyStars(tx, by - 20, 22);
    }
  }

  function drawZombies() {
    // Собираем зомби и вышедшую на дорожку Яростную бабку и сортируем по feetY для правильного перекрытия!
    const drawItems = zombies.map((z) => ({
      kind: 'zombie',
      z,
      feetY: z.y + (z.height || z.size) * 0.44,
    }));
    for (let i = 0; i < SLOT_COUNT; i++) {
      const def = getSlotHero(i);
      const rt = slotRuntime[i];
      if (def && def.kind === 'tank' && rt && rt.tank && rt.tank.mode !== 'heal' && !wavesStopped) {
        drawItems.push({ kind: 'tank', rt, tk: rt.tank, feetY: rt.tank.feetY });
      }
    }
    drawItems.sort((a, b) => a.feetY - b.feetY);

    for (const item of drawItems) {
      if (item.kind === 'tank') {
        drawFuriousTankOnLane(item.rt, item.tk);
        continue;
      }
      const z = item.z;
      const shakeX = z.shake > 0 ? (Math.random() - 0.5) * z.shake : 0;
      const walkBlend = z.walkBlend !== undefined ? z.walkBlend : 1;
      const walkSin = Math.sin(z.walkPhase || 0) * walkBlend;
      const walkCos = Math.cos(z.walkPhase || 0) * walkBlend;
      const rigMeta = (window.ZOMBIE_RIG_META && window.ZOMBIE_RIG_META[z.type]) || {
        pivL: [0.5, 0.66],
        pivR: [0.62, 0.68],
        strideAmp: 0.35,
        liftPx: 0.024,
        torsoTilt: 0.05,
      };

      const stepBounce = -Math.abs(walkCos) * (z.height || z.size) * 0.032 * walkBlend;
      const attackTilt = z.lunge > 0 ? -0.15 : 0;
      const hitTilt = z.hitFlash > 0 ? 0.1 : 0;

      // Выпад влево в сторону бабки во время удара + подпрыгивание Игоря Синяка перед шлёпом!
      const zx = z.x + shakeX - z.lunge;
      const zy = z.y + stepBounce + (z.slamJumpY || 0);
      const zh = z.height || z.size;
      const zw = z.width || z.size;

      // Золото-красная аура босса на дорожке!
      if (z.isBoss) {
        ctx.save();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
        ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(zx, z.y + zh * 0.45, zw * 0.58, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Подсветка цели под курсором мышки для точечного клика!
      if (z.id === hoveredZombieId) {
        ctx.save();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.ellipse(zx, z.y + zh * 0.44, zw * 0.56, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Тень под ногами зомби (дышит в такт шагу!)
      const shadowScale = 1 - Math.abs(walkCos) * 0.08 * walkBlend;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(zx, z.y + zh * 0.46, zw * 0.43 * shadowScale, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      const rig = window.SPRITES.zombieRigs && window.SPRITES.zombieRigs[z.type];
      const hasRig = rig && rig.torso && rig.legL && rig.legR;
      const fallbackSprite = window.SPRITES.zombies && window.SPRITES.zombies[z.type];

      // Синий защитный контур под Депутатом, пока его прикрывают Охранники!
      const deputyProtected =
        z.type === 'deputy' && zombies.some((g) => g.ownerDeputyId === z.id && g.hp > 0);
      if (deputyProtected) {
        ctx.save();
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.9)';
        ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(zx, z.y + zh * 0.45, zw * 0.56, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      // Плавное вылезание Охранника снизу из-под плитки с обрезкой по уровню земли!
      const popFrac = z.spawnPop > 0 ? Math.min(1, z.spawnPop / 0.48) : 0;
      if (popFrac > 0) {
        const groundLine = z.y + zh * 0.47;
        ctx.beginPath();
        ctx.rect(zx - zw * 1.4, groundLine - zh * 1.6, zw * 2.8, zh * 1.6);
        ctx.clip();
      }
      ctx.translate(zx, zy + popFrac * zh * 0.92);

      // Фильтр состояния (удар, лечение врача, поджог Патриотки, кофейное замедление)
      if (z.hitFlash > 0) {
        ctx.filter = 'brightness(1.35) sepia(0.4) hue-rotate(-35deg) saturate(2.1)';
      } else if (z.healFlash > 0) {
        ctx.filter = 'brightness(1.22) saturate(1.4) drop-shadow(0 0 8px #4ade80)';
      } else if (z.burnTimer > 0 || z.dollarBurnTimer > 0) {
        ctx.filter = 'brightness(1.12) sepia(0.32) saturate(1.75) hue-rotate(-14deg)';
      } else if (z.slowTimer > 0) {
        ctx.filter = 'hue-rotate(155deg) saturate(1.25) brightness(1.06)';
      }

      const useSinyakSlam =
        z.type === 'sinyak' &&
        z.slamState === 'sit' &&
        window.SPRITES.zombies &&
        window.SPRITES.zombies.sinyakSlam;

      if (useSinyakSlam) {
        // Смешная поза шлёпа попой на кирпичную дорожку с упругим приплющиванием!
        const slamImg = window.SPRITES.zombies.sinyakSlam;
        const aspect = slamImg.naturalWidth / Math.max(1, slamImg.naturalHeight);
        const drawH = zh * 0.92;
        const drawW = drawH * aspect;
        const squish = z.slamTimer > 0.6 ? Math.sin(((z.slamTimer - 0.6) / 0.25) * Math.PI) * 0.14 : 0;
        ctx.scale(1 + squish, 1 - squish * 0.85);
        ctx.drawImage(slamImg, -drawW / 2, -drawH / 2 + zh * 0.08, drawW, drawH);
      } else if (hasRig) {
        const aspect = rig.torso.naturalWidth / Math.max(1, rig.torso.naturalHeight);
        const drawH = zh;
        const drawW = drawH * aspect;
        const swingAngle = walkSin * rigMeta.strideAmp;
        const liftL = Math.max(0, walkSin) * drawH * rigMeta.liftPx;
        const liftR = Math.max(0, -walkSin) * drawH * rigMeta.liftPx;
        const torsoAngle = walkSin * rigMeta.torsoTilt + attackTilt + hitTilt;

        // 1. Задняя нога (legR) — качается в противофазе от правого бедра
        const pivRX = (rigMeta.pivR[0] - 0.5) * drawW;
        const pivRY = (rigMeta.pivR[1] - 0.5) * drawH;
        ctx.save();
        ctx.translate(pivRX, pivRY - liftR);
        ctx.rotate(-swingAngle + hitTilt * 0.35);
        ctx.drawImage(rig.legR, -rigMeta.pivR[0] * drawW, -rigMeta.pivR[1] * drawH, drawW, drawH);
        ctx.restore();

        // 2. Передняя нога (legL) — шагает вперёд-назад от левого бедра
        const pivLX = (rigMeta.pivL[0] - 0.5) * drawW;
        const pivLY = (rigMeta.pivL[1] - 0.5) * drawH;
        ctx.save();
        ctx.translate(pivLX, pivLY - liftL);
        ctx.rotate(swingAngle + hitTilt * 0.35);
        ctx.drawImage(rig.legL, -rigMeta.pivL[0] * drawW, -rigMeta.pivL[1] * drawH, drawW, drawH);
        ctx.restore();

        // 3. Корпус + голова + руки (сверху над бёдрами, с живым покачиванием и выпадом!)
        ctx.save();
        ctx.translate(0, drawH * 0.12);
        ctx.rotate(torsoAngle);
        ctx.drawImage(rig.torso, -drawW / 2, -drawH * 0.62, drawW, drawH);
        ctx.restore();
      } else if (fallbackSprite) {
        const aspect = fallbackSprite.naturalWidth / Math.max(1, fallbackSprite.naturalHeight);
        const drawH = zh;
        const drawW = drawH * aspect;
        ctx.rotate(walkSin * 0.05 + attackTilt + hitTilt);
        ctx.drawImage(fallbackSprite, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        ctx.fillStyle = z.hitFlash > 0 ? '#3f1515' : '#08080a';
        ctx.strokeStyle = z.isAttacking ? '#f87171' : 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 2;
        ctx.fillRect(-zw / 2, -zh / 2, zw, zh);
        ctx.strokeRect(-zw / 2, -zh / 2, zw, zh);
      }
      ctx.filter = 'none';

      // Мигающий сине-красный маячок-мигалка на голове Депутата!
      if (z.type === 'deputy') {
        const strobeSpeed = z.guardsSummoned ? 0.022 : 0.009;
        const phase = Math.sin(performance.now() * strobeSpeed + z.id);
        const isRed = z.guardsSummoned && phase < 0;
        const bx = -zw * 0.08;
        const by = -zh * 0.42;
        const glowR = z.guardsSummoned ? 26 : 16;
        const gCol = isRed ? 'rgba(239, 68, 68, 0.75)' : 'rgba(59, 130, 246, 0.78)';
        const gradB = ctx.createRadialGradient(bx, by, 2, bx, by, glowR);
        gradB.addColorStop(0, '#ffffff');
        gradB.addColorStop(0.35, gCol);
        gradB.addColorStop(1, 'rgba(59, 130, 246, 0)');
        ctx.fillStyle = gradB;
        ctx.beginPath();
        ctx.arc(bx, by, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Полоска HP и подпись типа над зомби
      const barW = Math.max(z.isBoss ? 104 : 76, zw * 0.85);
      const barH = z.isBoss ? 11 : 9;
      const barX = zx - barW / 2;
      const barY = zy - zh / 2 - 14;
      const hpRatio = Math.max(0, z.hp / z.maxHp);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      roundRect(ctx, barX, barY, barW, barH, 4);
      ctx.fill();

      ctx.fillStyle = z.isBoss
        ? '#f59e0b'
        : hpRatio > 0.45
          ? '#22c55e'
          : hpRatio > 0.2
            ? '#f59e0b'
            : '#ef4444';
      if (hpRatio > 0) {
        roundRect(ctx, barX + 1, barY + 1, (barW - 2) * hpRatio, barH - 2, 3);
        ctx.fill();
      }

      // Рисованная золотая корона над Боссом волны!
      if (z.isBoss) {
        const cx = zx;
        const cy = barY - 22;
        ctx.save();
        ctx.fillStyle = '#ffd43b';
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy + 4);
        ctx.lineTo(cx - 14, cy - 8);
        ctx.lineTo(cx - 5, cy - 2);
        ctx.lineTo(cx, cy - 11);
        ctx.lineTo(cx + 5, cy - 2);
        ctx.lineTo(cx + 14, cy - 8);
        ctx.lineTo(cx + 12, cy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      ctx.font = `800 ${z.isBoss ? 12 : 11}px "Nunito", "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(20, 10, 4, 0.88)';
      const stolenPart = z.stolenCoins > 0 ? ` [-${formatNum(z.stolenCoins)}]` : '';
      const vulnPart = z.dollarBurnTimer > 0 ? ` [+${Math.round((z.dollarVulnPct || 0.25) * 100)}%]` : '';
      const fullLabel = `${z.name}${stolenPart}${vulnPart} • ${formatNum(Math.max(0, Math.ceil(z.hp)))}/${formatNum(z.maxHp)}`;
      ctx.strokeText(fullLabel, zx, barY - 4);
      ctx.fillStyle = z.stolenCoins > 0 ? '#fca5a5' : (z.badgeColor || '#fff5dc');
      ctx.fillText(fullLabel, zx, barY - 4);

      // Кружащиеся золотые звёздочки оглушения над головой зомби (от крика «СКОЛЬКО?!»)!
      if (z.stunTimer > 0) {
        const spinT = performance.now() * 0.008;
        ctx.save();
        for (let s = 0; s < 3; s++) {
          const ang = spinT + (s * Math.PI * 2) / 3;
          const sx = zx + Math.cos(ang) * 22;
          const sy = zy - zh * 0.48 + Math.sin(ang) * 7;
          ctx.fillStyle = '#fde047';
          ctx.strokeStyle = '#241206';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let p = 0; p < 10; p++) {
            const rr = p % 2 === 0 ? 5.2 : 2.3;
            const pa = (p * Math.PI) / 5 - Math.PI / 2;
            const px = sx + Math.cos(pa) * rr;
            const py = sy + Math.sin(pa) * rr;
            if (p === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function drawNeedles() {
    for (const n of needles) {
      ctx.save();
      ctx.translate(n.x, n.y);

      if (n.projectile === 'coffee') {
        // Рисованный всплеск кипящего кофе от мини-Татьяны с пенкой и обводкой!
        ctx.rotate(n.angle);
        ctx.fillStyle = '#7c2d12';
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.quadraticCurveTo(4, -10, -10, -7);
        ctx.quadraticCurveTo(-18, 0, -10, 7);
        ctx.quadraticCurveTo(4, 10, 14, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Кремовая кофейная пенка и блик
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.ellipse(2, -2, 6, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(-15, -4, 3, 0, Math.PI * 2);
        ctx.arc(-18, 3, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (n.projectile === 'skillet') {
        ctx.rotate(n.spin || 0);
        ctx.fillStyle = '#1f2937';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.fillRect(6, -3, 14, 6);
        ctx.beginPath();
        ctx.arc(-2, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4b5563';
        ctx.beginPath();
        ctx.arc(-2, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (n.projectile === 'pickle') {
        ctx.rotate(n.spin || 0);
        ctx.fillStyle = '#4ade80';
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 2;
        roundRect(ctx, -8, -10, 16, 20, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-6, -12, 12, 4);
        ctx.restore();
        continue;
      }

      if (n.projectile === 'slipper') {
        ctx.rotate(n.spin || n.angle);
        ctx.fillStyle = '#b91c1c';
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(-4, -5, 7, 10);
        ctx.restore();
        continue;
      }

      ctx.rotate(n.angle);

      if (window.SPRITES.needle) {
        ctx.drawImage(window.SPRITES.needle, -24, -7, 48, 14);
      } else {
        // Рисованная вязальная спица в стиле нашей игры (тушевая обводка + стальной блеск + волнистая нитка пряжи!)
        const wavePhase = (n.x + n.y) * 0.08;

        // Волнистый хвостик шерстяной нити, тянущийся за спицей
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 4.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-24, 0);
        ctx.quadraticCurveTo(-36, Math.sin(wavePhase) * 7, -48, Math.cos(wavePhase) * 5);
        ctx.stroke();

        ctx.strokeStyle = n.crit ? '#ffd43b' : (n.tipColor || '#b55ad6');
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-24, 0);
        ctx.quadraticCurveTo(-36, Math.sin(wavePhase) * 7, -48, Math.cos(wavePhase) * 5);
        ctx.stroke();

        // Тёмная комикс-обводка металлической спицы
        ctx.fillStyle = '#241206';
        ctx.beginPath();
        ctx.moveTo(28, 0);
        ctx.lineTo(15, -4.6);
        ctx.lineTo(-23, -3.6);
        ctx.lineTo(-23, 3.6);
        ctx.lineTo(15, 4.6);
        ctx.closePath();
        ctx.fill();

        // Металлический градиент стержня спицы (сверху светлая сталь, снизу тень)
        const steelGrad = ctx.createLinearGradient(0, -3, 0, 3);
        steelGrad.addColorStop(0, n.crit ? '#fff3bf' : '#f1f5f9');
        steelGrad.addColorStop(0.55, n.crit ? '#ffd43b' : '#cbd5e1');
        steelGrad.addColorStop(1, n.crit ? '#d97706' : '#64748b');
        ctx.fillStyle = steelGrad;
        ctx.beginPath();
        ctx.moveTo(24.5, 0);
        ctx.lineTo(14.5, -2.5);
        ctx.lineTo(-21, -1.8);
        ctx.lineTo(-21, 1.8);
        ctx.lineTo(14.5, 2.5);
        ctx.closePath();
        ctx.fill();

        // Костяной / деревянный шарик-ограничитель с бликом и обводкой
        ctx.fillStyle = n.crit ? '#f59f00' : (n.tipColor || '#d93829');
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-23, 0, 5.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.arc(-24.5, -1.8, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawCoins() {
    for (const c of coins) {
      if (c.isCrystal) {
        const pulse = 1 + Math.sin(c.age * 8.5) * 0.08;
        const r = (c.radius || 15) * pulse;
        const rollAngle = c.age * 3.8;
        ctx.save();
        ctx.translate(c.x, c.y);

        // Тёплое золотисто-пурпурное сияние вокруг Золотого клубка
        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.0);
        glow.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
        glow.addColorStop(0.55, 'rgba(245, 158, 11, 0.35)');
        glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.0, 0, Math.PI * 2);
        ctx.fill();

        if (!c.magnet) {
          ctx.fillStyle = 'rgba(36, 18, 6, 0.34)';
          ctx.beginPath();
          ctx.ellipse(0, r + 3, r * 0.85, 4, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Развевающийся золотой хвостик нити
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(r * 0.65, r * 0.5);
        ctx.quadraticCurveTo(r * 1.18, r * 0.72 + Math.sin(c.age * 11) * 3, r * 1.38, r * 0.18);
        ctx.stroke();

        // Сам вращающийся Золотой клубок пряжи
        ctx.rotate(rollAngle);
        const yg = ctx.createRadialGradient(-r * 0.35, -r * 0.35, 2, 0, 0, r);
        yg.addColorStop(0, '#fffbeb');
        yg.addColorStop(0.45, '#ffd43b');
        yg.addColorStop(1, '#d97706');
        ctx.fillStyle = yg;
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Рисованные витки нитей на клубке
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(0, r * 0.55, r * 0.88, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -r * 0.55, r * 0.88, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-r * 0.52, 0, r * 0.82, -Math.PI * 0.38, Math.PI * 0.38);
        ctx.stroke();

        // Блик-искорка
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-r * 0.32, -r * 0.32, 2.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
        continue;
      }

      if (window.SPRITES.coin) {
        ctx.drawImage(window.SPRITES.coin, c.x - 14, c.y - 14, 28, 28);
        continue;
      }

      // 3D-вращающаяся рисованная золотая монета с тушевой обводкой (вместо плоского кружка с $)
      const spinScale = Math.max(0.28, Math.abs(Math.cos(c.age * 7.5)));
      ctx.save();
      ctx.translate(c.x, c.y);

      // Тень под монетой на дорожке
      if (!c.magnet) {
        ctx.fillStyle = 'rgba(24, 12, 4, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, c.radius + 2, c.radius * 0.85, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.scale(spinScale, 1);
      const coinGrad = ctx.createLinearGradient(-c.radius, -c.radius, c.radius, c.radius);
      coinGrad.addColorStop(0, '#fff3bf');
      coinGrad.addColorStop(0.45, '#ffd43b');
      coinGrad.addColorStop(1, '#d97706');

      ctx.fillStyle = coinGrad;
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Внутренний чеканный ободок
      ctx.strokeStyle = '#9c5a06';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, c.radius - 3.6, 0, Math.PI * 2);
      ctx.stroke();

      // Блик-звёздочка на монете
      ctx.fillStyle = '#fff9db';
      ctx.beginPath();
      ctx.arc(-3.5, -3.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      if (p.isCross) {
        const s = p.size;
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.6;
        ctx.fillRect(p.x - s * 0.28, p.y - s, s * 0.56, s * 2);
        ctx.fillRect(p.x - s, p.y - s * 0.28, s * 2, s * 0.56);
      } else if (p.isPuff) {
        const rad = Math.max(2, p.size * (0.55 + 0.45 * (p.life / p.maxLife)));
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
        if (p.outlined) {
          ctx.strokeStyle = '#241206';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else {
        // Рисованные круглые брызги/искры с тёмным контуром вместо резких квадратов
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(2, p.size * 0.55), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(36, 18, 6, 0.7)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Летящие украденные монеты в чемодан Мошенника
    for (const fx of stolenFx) {
      const target = zombies.find((z) => z.id === fx.targetId);
      const tx = target ? target.x : fx.x + 80;
      const ty = target ? target.y : fx.y;
      const t = fx.progress;
      const cx = fx.x + (tx - fx.x) * t;
      const cy = fx.y + (ty - fx.y) * t - Math.sin(t * Math.PI) * 55;

      ctx.save();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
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

  function drawRocketsAndExplosions() {
    // Красные прицелы на земле и КРУПНЫЕ падающие с неба ракеты Патриотки
    for (const r of rockets) {
      if (r.delay > 0) continue;

      const totalDist = Math.hypot(r.targetX - r.startX, r.targetY - r.startY) || 1;
      const remDist = Math.hypot(r.targetX - r.x, r.targetY - r.y);
      const prog = Math.max(0, Math.min(1, 1 - remDist / totalDist));

      // Пульсирующий прицел и растущая тень на дорожке в точке падения
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
      ctx.fillStyle = `rgba(239, 68, 68, ${0.14 + prog * 0.2})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(r.targetX, r.targetY, r.radius * 0.48, r.radius * 0.21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Тень гигантской падающей ракеты на земле
      ctx.fillStyle = `rgba(0, 0, 0, ${0.16 + prog * 0.45})`;
      ctx.beginPath();
      ctx.ellipse(r.targetX, r.targetY, 18 + prog * 54, 8 + prog * 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ГИГАНТСКАЯ рисованная комикс-ракета (в том же художественном стиле с объёмной покраской, заклёпками и тушью!)
      const ang = Math.atan2(r.targetY - r.y, r.targetX - r.x);
      const rocketScale = Math.max(1.72, (granny.height * 0.96) / 86);
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(ang);
      ctx.scale(rocketScale, rocketScale);

      // Живое многослойное комикс-пламя с тёмным контуром
      const fl = Math.sin(performance.now() * 0.045) * 9;
      ctx.fillStyle = '#e8590c';
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-39, -9);
      ctx.quadraticCurveTo(-60, -14, -76 - fl, 0);
      ctx.quadraticCurveTo(-60, 14, -39, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.moveTo(-39, -5.5);
      ctx.quadraticCurveTo(-52, -7, -60 - fl * 0.5, 0);
      ctx.quadraticCurveTo(-52, 7, -39, 5.5);
      ctx.closePath();
      ctx.fill();

      // Сопло двигателя
      ctx.fillStyle = '#495057';
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-35, -9);
      ctx.lineTo(-42, -11);
      ctx.lineTo(-42, 11);
      ctx.lineTo(-35, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Изогнутые металлические стабилизаторы с покраской и штриховкой
      const finGrad = ctx.createLinearGradient(0, -24, 0, 24);
      finGrad.addColorStop(0, '#c92a2a');
      finGrad.addColorStop(1, '#7a1616');
      ctx.fillStyle = finGrad;
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-34, -11);
      ctx.quadraticCurveTo(-44, -18, -48, -25);
      ctx.lineTo(-27, -21);
      ctx.lineTo(-16, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-34, 11);
      ctx.quadraticCurveTo(-44, 18, -48, 25);
      ctx.lineTo(-27, 21);
      ctx.lineTo(-16, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Объёмный металлический корпус (тёплый хаки-серебристый градиент как в иллюстрации!)
      const bodyGrad = ctx.createLinearGradient(0, -14, 0, 14);
      bodyGrad.addColorStop(0, '#eef0e6');
      bodyGrad.addColorStop(0.32, '#c8cfc2');
      bodyGrad.addColorStop(0.72, '#8b9687');
      bodyGrad.addColorStop(1, '#586257');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-36, -11);
      ctx.quadraticCurveTo(-8, -14.5, 16, -12.5);
      ctx.lineTo(16, 12.5);
      ctx.quadraticCurveTo(-8, 14.5, -36, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Обтекаемая красная боеголовка с объёмным бликом
      const noseGrad = ctx.createLinearGradient(0, -13, 0, 13);
      noseGrad.addColorStop(0, '#ff6b6b');
      noseGrad.addColorStop(0.4, '#d93829');
      noseGrad.addColorStop(1, '#7c1712');
      ctx.fillStyle = noseGrad;
      ctx.beginPath();
      ctx.moveTo(16, -12.5);
      ctx.quadraticCurveTo(35, -9, 46, 0);
      ctx.quadraticCurveTo(35, 9, 16, 12.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Рисованные металлические швы, потёртость и заклёпки на корпусе
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-16, -12.8);
      ctx.lineTo(-16, 12.8);
      ctx.moveTo(2, -13);
      ctx.lineTo(2, 13);
      ctx.stroke();

      ctx.fillStyle = '#3b2410';
      for (const rx of [-26, -7, 10]) {
        ctx.beginPath();
        ctx.arc(rx, -8.5, 1.3, 0, Math.PI * 2);
        ctx.arc(rx, 8.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Жёлтая звёздочка-эмблема на борту
      ctx.fillStyle = '#ffd43b';
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let s = 0; s < 10; s++) {
        const rr = s % 2 === 0 ? 5.2 : 2.3;
        const sa = (s * Math.PI) / 5 - Math.PI / 2;
        const sx = -7 + Math.cos(sa) * rr;
        const sy = Math.sin(sa) * rr;
        if (s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Верхний солнечный блик
      ctx.strokeStyle = 'rgba(255, 252, 235, 0.65)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-30, -8);
      ctx.quadraticCurveTo(-5, -10.5, 28, -5.5);
      ctx.stroke();
      ctx.restore();
    }

    // Комиксные мультяшные облака-взрывы (многолопастные с тушевым контуром, как в комиксе!)
    for (const ex of explosions) {
      const ratio = ex.life / ex.maxLife;
      const p = 1 - ratio;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ratio * 1.25));
      ctx.translate(ex.x, ex.y);

      // Внешнее облако взрыва (оранжево-красное с тёмной обводкой)
      const lobes = 10;
      ctx.fillStyle = p < 0.45 ? '#f76707' : '#d9480f';
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < lobes; i++) {
        const a1 = (i / lobes) * Math.PI * 2 + (ex.seed || 0);
        const a2 = ((i + 0.5) / lobes) * Math.PI * 2 + (ex.seed || 0);
        const rOuter = ex.radius * (0.82 + 0.16 * Math.sin(i * 2.3));
        const rInner = ex.radius * 0.56;
        if (i === 0) ctx.moveTo(Math.cos(a1) * rInner, Math.sin(a1) * rInner * 0.72);
        ctx.quadraticCurveTo(
          Math.cos(a2) * rOuter,
          Math.sin(a2) * rOuter * 0.74,
          Math.cos(((i + 1) / lobes) * Math.PI * 2 + (ex.seed || 0)) * rInner,
          Math.sin(((i + 1) / lobes) * Math.PI * 2 + (ex.seed || 0)) * rInner * 0.72
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Яркое кремово-жёлтое ядро взрыва
      ctx.fillStyle = '#fff3bf';
      ctx.beginPath();
      ctx.ellipse(0, 0, ex.radius * 0.48 * ratio, ex.radius * 0.34 * ratio, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawEnemyProjectiles() {
    for (const ep of enemyProjectiles) {
      ctx.save();
      ctx.translate(ep.x, ep.y);
      ctx.rotate(ep.spin);

      // Стилизованный мультяшный розовый бюстгальтер с кружевными бретельками
      // Бретельки
      ctx.strokeStyle = '#be185d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-11, -3);
      ctx.quadraticCurveTo(-18, -14, -6, -15);
      ctx.moveTo(11, -3);
      ctx.quadraticCurveTo(18, -14, 6, -15);
      // Лямки по бокам
      ctx.moveTo(-16, 4);
      ctx.lineTo(-24, 2);
      ctx.moveTo(16, 4);
      ctx.lineTo(24, 2);
      ctx.stroke();

      // Две чашечки
      ctx.fillStyle = '#f472b6';
      ctx.strokeStyle = '#500724';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-8, 2, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(8, 2, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Леопардовые пятнышки + бантик по центру
      ctx.fillStyle = '#9d174d';
      ctx.beginPath();
      ctx.arc(-10, 1, 2, 0, Math.PI * 2);
      ctx.arc(-6, 4, 1.8, 0, Math.PI * 2);
      ctx.arc(7, 0, 2, 0, Math.PI * 2);
      ctx.arc(10, 4, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 2, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawOwls() {
    for (const o of owls) {
      if (o.delay > 0) continue;

      const owlH = Math.max(76, granny.height * 0.62);
      const owlImg = window.SPRITES.owl;
      const flapScaleY = 1 + Math.sin(o.flapPhase) * 0.14;
      const flapTilt = o.phase === 'dive' ? 0.16 : Math.sin(o.flapPhase * 0.5) * 0.08;

      // 1. Если сова несёт схваченного зомби — рисуем его болтающимся и дёргающимся прямо в когтях!
      if (o.carried) {
        const c = o.carried;
        const zImg = window.SPRITES.zombies && window.SPRITES.zombies[c.type];
        const wiggle = Math.sin(c.wobble) * 0.22;
        ctx.save();
        ctx.translate(o.x, o.y + owlH * 0.42);
        ctx.rotate(wiggle);
        if (zImg) {
          const aspect = zImg.naturalWidth / Math.max(1, zImg.naturalHeight);
          const drawH = c.height * 0.92;
          const drawW = drawH * aspect;
          ctx.drawImage(zImg, -drawW / 2, -drawH * 0.12, drawW, drawH);
        }
        ctx.restore();
      }

      // 2. Сама боевая сова с живыми взмахами крыльев!
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(flapTilt);
      ctx.scale(1, flapScaleY);
      if (owlImg) {
        const aspect = owlImg.naturalWidth / Math.max(1, owlImg.naturalHeight);
        const drawH = owlH;
        const drawW = drawH * aspect;
        ctx.drawImage(owlImg, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        ctx.fillStyle = '#9a5b2c';
        ctx.strokeStyle = '#241206';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawDollarBills() {
    for (const b of dollarBills) {
      if (b.phase === 'wait') continue;
      const flutter = Math.sin(b.spin * 1.4) * 0.25;
      const flipY = 0.72 + Math.abs(Math.cos(b.spin)) * 0.28;

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.phase === 'fly' ? Math.atan2(b.vy, b.vx) + flutter : b.angle + flutter);
      ctx.scale(1, flipY);

      // Лёгкое тёплое огненное свечение по тлеющему краю купюры (стильно, не перегружено!)
      ctx.fillStyle = 'rgba(251, 146, 60, 0.34)';
      ctx.beginPath();
      ctx.ellipse(-6, 0, 17, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Рисованная зелёная долларовая купюра с тушевой обводкой (#241206)
      ctx.fillStyle = '#99d98c';
      ctx.strokeStyle = '#241206';
      ctx.lineWidth = 2.1;
      roundRect(ctx, -15, -8, 30, 16, 2.5);
      ctx.fill();
      ctx.stroke();

      // Внутренняя рамка и овальный портрет купюры
      ctx.strokeStyle = '#2d6a4f';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-11.5, -5, 23, 10);
      ctx.fillStyle = '#d8f3dc';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.2, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Подпалённый оранжево-золотой уголок (эффект слегка горящего доллара!)
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-15, -8);
      ctx.lineTo(-7, -8);
      ctx.quadraticCurveTo(-11, -3, -15, -1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-12.5, -5.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function render() {
    ctx.save();
    if (screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
    }
    drawBackground();
    drawDefenseSquad();
    drawZombies();
    drawDollarBills();
    drawOwls();
    drawCoins();
    drawNeedles();
    drawEnemyProjectiles();
    drawRocketsAndExplosions();
    drawParticles();
    drawDachaUpgradeButton();
    drawFloatingTexts();
    ctx.restore();
    drawDamageVignette();
  }

  function loop(timestamp) {
    if (!gameRunning) return;
    const dt = Math.min(0.05, (timestamp - lastFrameTime) / 1000 || 0.016);
    lastFrameTime = timestamp;

    updateBgmVolume(dt);
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  // ===== Проверка клика/наведения на слоты помощниц (удобно и мышкой, и пальцем!) =====
  function findClickedAllySlot(x, y, isTouch = false) {
    const touchPad = isTouch ? 12 : 0;
    for (let i = slotRuntime.length - 1; i >= 0; i--) {
      const rt = slotRuntime[i];
      const def = getSlotHero(i);
      if (!def) {
        if (
          Math.abs(x - rt.x) <= rt.padW * 0.62 + touchPad &&
          y >= rt.feetY - 42 - touchPad &&
          y <= rt.feetY + 18 + touchPad
        ) {
          return rt;
        }
      } else {
        if (
          Math.abs(x - rt.x) <= rt.width * 0.48 + touchPad &&
          y >= rt.y - rt.height * 0.55 - touchPad &&
          y <= rt.feetY + 16 + touchPad
        ) {
          return rt;
        }
      }
    }
    return null;
  }

  function isPointInDachaBtn(x, y, isTouch = false) {
    const pad = isTouch ? 10 : 3;
    return (
      x >= dachaBtnRect.x - pad &&
      x <= dachaBtnRect.x + dachaBtnRect.w + pad &&
      y >= dachaBtnRect.y - pad &&
      y <= dachaBtnRect.y + dachaBtnRect.h + pad
    );
  }

  function findClickedPropSlot(x, y, isTouch = false) {
    const touchPad = isTouch ? 14 : 4;
    for (let i = propSlotRuntime.length - 1; i >= 0; i--) {
      const pr = propSlotRuntime[i];
      const def = getPropSlotDef(i);
      if (!def) {
        if (
          Math.abs(x - pr.x) <= 34 + touchPad &&
          y >= pr.feetY - 36 - touchPad &&
          y <= pr.feetY + 18 + touchPad
        ) {
          return pr;
        }
      } else {
        if (
          Math.abs(x - pr.x) <= pr.width * 0.52 + touchPad &&
          y >= pr.feetY - pr.height - 6 - touchPad &&
          y <= pr.feetY + 18 + touchPad
        ) {
          return pr;
        }
      }
    }
    return null;
  }

  // Блокируем контекстное меню ПКМ на игровом экране, чтобы правая кнопка мыши не мешала кликать!
  document.addEventListener('contextmenu', (e) => {
    if (!gameScreen.classList.contains('hidden')) {
      e.preventDefault();
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!gameRunning || isGameOver) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    dachaBtnHovered = isPointInDachaBtn(x, y, false);
    const hitSlot = dachaBtnHovered ? null : findClickedAllySlot(x, y);
    const hitProp = dachaBtnHovered || hitSlot ? null : findClickedPropSlot(x, y);

    slotRuntime.forEach((rt) => {
      rt.hovered = hitSlot && rt.slotIndex === hitSlot.slotIndex;
    });
    propSlotRuntime.forEach((pr) => {
      pr.hovered = hitProp && pr.slotIndex === hitProp.slotIndex;
    });

    const anyInteractive = dachaBtnHovered || hitSlot || hitProp;
    const hoveredZ = anyInteractive ? null : findZombieUnderCursor(x, y);
    hoveredZombieId = hoveredZ ? hoveredZ.id : null;
    canvas.style.cursor = anyInteractive ? 'pointer' : 'crosshair';
  });

  canvas.addEventListener('pointerleave', () => {
    hoveredZombieId = null;
    dachaBtnHovered = false;
    slotRuntime.forEach((rt) => {
      rt.hovered = false;
    });
    propSlotRuntime.forEach((pr) => {
      pr.hovered = false;
    });
  });

  // ===== Обработка кликов / касаний по арене (ПКМ игнорируется и не мешает!) =====
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) {
      e.preventDefault();
      return;
    }
    ensureBgmPlaying();

    const isTouch = e.pointerType === 'touch';
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 1. Кнопка улучшения Дачи прямо возле дома (1 клик -> сразу улучшается!)
    if (isPointInDachaBtn(x, y, isTouch)) {
      upgradeDacha();
      return;
    }

    // 2. Слоты бабок-помощниц
    const clickedSlot = findClickedAllySlot(x, y, isTouch);
    if (clickedSlot) {
      openSlotModal(clickedSlot.slotIndex);
      return;
    }

    // 3. 3 строительных слота дачных построек вдоль участка
    const clickedProp = findClickedPropSlot(x, y, isTouch);
    if (clickedProp) {
      openPropSlotModal(clickedProp.slotIndex);
      return;
    }

    shootNeedle(x, y, isTouch);
  });

  // ===== Кнопки HUD и вкладок магазина =====
  shopTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      shopTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      shopActiveTab = tab.dataset.shopTab || 'upgrades';
      renderShop();
    });
  });

  if (btnCloseSlot) btnCloseSlot.addEventListener('click', closeSlotModal);
  if (slotBackdrop) slotBackdrop.addEventListener('click', closeSlotModal);
  function updateSoundButtonUI() {
    if (!btnSound) return;
    btnSound.classList.remove('sound-sfx', 'sound-muted');
    if (soundMode === 'all') {
      btnSound.innerHTML = `<span class="btn-ico-slot">${ico('soundOn')}</span>`;
      btnSound.title = 'Звук: голоса + эффекты (нажми, чтобы оставить только эффекты)';
    } else if (soundMode === 'sfx') {
      btnSound.innerHTML = `<span class="btn-ico-slot">${ico('soundSfx')}</span>`;
      btnSound.classList.add('sound-sfx');
      btnSound.title = 'Звук: только эффекты без голосов (нажми, чтобы выключить)';
    } else {
      btnSound.innerHTML = `<span class="btn-ico-slot">${ico('soundOff')}</span>`;
      btnSound.classList.add('sound-muted');
      btnSound.title = 'Звук выключен (нажми, чтобы включить всё)';
    }
  }

  btnSound.addEventListener('click', () => {
    soundMode = soundMode === 'all' ? 'sfx' : soundMode === 'sfx' ? 'mute' : 'all';
    if (soundMode !== 'all') {
      stopAllBattleVoices();
    }
    if (soundMode === 'mute') {
      stopHeroDialogue();
      stopBgm();
    } else {
      ensureBgmPlaying();
    }
    updateSoundButtonUI();
    const label =
      soundMode === 'all'
        ? 'Звук: музыка + голоса + эффекты'
        : soundMode === 'sfx'
          ? 'Звук: музыка + эффекты (без голосов)'
          : 'Звук: выключен';
    floatingTexts.push({
      x: viewW * 0.5,
      y: Math.max(82, viewH * 0.22),
      text: label,
      color: soundMode === 'mute' ? '#fca5a5' : '#fde047',
      size: 17,
      vy: -26,
      life: 1.25,
      maxLife: 1.25,
    });
  });

  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        tryLockLandscapeFullscreen();
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    });
  }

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

  async function performLogout() {
    await flushSave(false);
    stopBgm();
    stopAllBattleVoices();
    stopHeroDialogue();
    closeConfirmModal();
    closeMailModal();
    closeAlmanacModal();
    closeGachaModal();
    closeQuestsModal();
    gameRunning = false;
    isGameOver = false;
    if (rafId) cancelAnimationFrame(rafId);
    window.GameAPI.logout();
    currentUser = null;
    bakoInfiniteGold = false;
    bakoSavedCoins = null;
    bakoInfiniteCrystals = false;
    bakoSavedCrystals = null;
    slotRuntime.forEach((rt) => { rt.tank = null; });
    zombies = [];
    needles = [];
    enemyProjectiles = [];
    owls = [];
    dollarBills = [];
    coins = [];
    floatingTexts = [];
    particles = [];
    comboEnergy = 0;

    gameoverModal.classList.add('hidden');
    if (rotateOverlay) rotateOverlay.classList.add('hidden');
    gameScreen.classList.add('hidden');
    authScreen.classList.remove('hidden');
    authPassword.value = '';
    showAuthError('');
  }

  btnLogout.addEventListener('click', () => {
    openConfirmModal({
      iconKey: 'exit',
      title: 'Выйти из аккаунта?',
      badgeHtml: `${ico('shield')} Прогресс сохранён в облаке`,
      badgeClass: 'badge-safe',
      message: 'Монеты, волна и весь отряд бабок надёжно сохранены. Чтобы вернуться в игру, нужно будет снова ввести логин и пароль.',
      cancelText: 'Остаться',
      confirmText: 'Выйти',
      danger: true,
      onConfirm: performLogout,
    });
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

    migrateLegacyAllies();

    // Одноразовая мягкая адаптация волны под новый баланс v2 для старых аккаунтов (чтобы не застрять на завышенной волне!)
    if (!state.upgrades._v2bal) {
      const nLvl = getUpgradeLevel('sharp_needles');
      const aLvl = getUpgradeLevel('auto_yarn');
      const tLvl = getHeroLevel('hero_tatyana');
      const pLvl = getHeroLevel('hero_patriotka');
      const comfortableWave = Math.max(1, Math.round(1 + nLvl * 1.15 + aLvl * 0.35 + tLvl * 0.4 + pLvl * 0.55));
      if (state.wave > Math.max(15, comfortableWave + 4)) {
        state.wave = comfortableWave;
      }
      state.upgrades._v2bal = 1;
      markDirty(false);
    }

    // Одноразовая переиндексация уровня Дачи под новую честную 5-этапную шкалу (чтобы не проскочить все этапы за секунду!)
    if (!state.upgrades._v2dacha) {
      const oldDachaLvl = getUpgradeLevel('dacha_lvl');
      if (oldDachaLvl > 12) {
        state.upgrades.dacha_lvl = Math.min(18, Math.max(8, Math.round(oldDachaLvl * 0.45)));
      }
      state.upgrades._v2dacha = 1;
      markDirty(false);
    }

    // Одноразовый приветственный подарок к выходу Дачной Гачи (+30 кристаллов на первые 3 крутки!)
    if (!state.upgrades._v1gacha) {
      state.upgrades.crystals = getCrystals() + 30;
      state.upgrades._v1gacha = 1;
      markDirty(false);
    }

    applyUpgradeStats(false);
    granny.hp = granny.maxHp;
    waveKills = 0;
    bossSpawnedForWave = false;
    autoShootTimer = 0;
    coffeeBuffTimer = 0;
    coffeeBuffSpeedMult = 1.0;
    coffeeBuffDmgMult = 1.0;
    coffeeWaves = [];
    rockets = [];
    explosions = [];
    scorchMarks = [];
    owls = [];
    dollarBills = [];
    slotRuntime.forEach((rt) => { rt.tank = null; });
    granny.hitFlash = 0;
    granny.hurtShake = 0;
    granny.attackTimer = 0;
    isGameOver = false;
    wavesStopped = false;
    hoveredZombieId = null;
    updateWaveToggleUI();
    screenDamageFlash = 0;

    hudUsername.textContent = user.username;
    setSaveStatus('Сохранено');

    gameoverModal.classList.add('hidden');
    authScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');

    zombies = [];
    needles = [];
    enemyProjectiles = [];
    owls = [];
    dollarBills = [];
    coins = [];
    floatingTexts = [];
    particles = [];
    comboEnergy = 0;

    resizeCanvas();
    ensureZombies();
    updateHUD();

    gameRunning = true;
    ensureBgmPlaying();
    portraitDismissed = false;
    updateRotateOverlay();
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
