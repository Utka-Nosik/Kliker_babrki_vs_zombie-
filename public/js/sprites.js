/**
 * Конфигурация спрайтов игры "Бабки против Зомби".
 *
 * Главная бабка: granny-idle.png + кадр злой атаки.
 * Бабки-помощницы: Татьяна из кофе, Патриотка.
 * Зомби: Врач, Мошенник, Крупная Контролёрша, НЕ шалава —
 * каждый со скелетной разбивкой (torso + legL + legR) для плавной 60fps анимации шага!
 */
window.SPRITE_PATHS = {
  granny: '/assets/granny-idle.png',
  grannyAttack: [
    '/assets/granny-attack-1.png',
  ],
  heroes: {
    hero_tatyana: '/assets/tatyana-idle.png',
    hero_tatyana_buff: '/assets/tatyana-buff.png',
    hero_patriotka: '/assets/patriotka-idle.png',
    hero_patriotka_ult: '/assets/patriotka-ult.png',
    hero_sova: '/assets/sova-idle.png',
    hero_sova_ult: '/assets/sova-ult.png',
    hero_antibiden: '/assets/antibiden-idle.png',
    hero_antibiden_crush: '/assets/antibiden-crush.png',
    hero_antibiden_cast: '/assets/antibiden-cast.png',
  },
  owl: '/assets/owl-fly.png',
  zombies: {
    doctor: '/assets/zombie-doctor.png',
    scammer: '/assets/zombie-scammer.png',
    controller: '/assets/zombie-controller.png',
    diva: '/assets/zombie-diva.png',
  },
  zombieRigs: {
    doctor: {
      torso: '/assets/zombie-doctor-torso.png',
      legL: '/assets/zombie-doctor-leg-l.png',
      legR: '/assets/zombie-doctor-leg-r.png',
    },
    scammer: {
      torso: '/assets/zombie-scammer-torso.png',
      legL: '/assets/zombie-scammer-leg-l.png',
      legR: '/assets/zombie-scammer-leg-r.png',
    },
    controller: {
      torso: '/assets/zombie-controller-torso.png',
      legL: '/assets/zombie-controller-leg-l.png',
      legR: '/assets/zombie-controller-leg-r.png',
    },
    diva: {
      torso: '/assets/zombie-diva-torso.png',
      legL: '/assets/zombie-diva-leg-l.png',
      legR: '/assets/zombie-diva-leg-r.png',
    },
  },
  needle: null,
  coin: null,
  background: '/assets/bg-dacha.jpg',
};

// Нормированные точки крепления бёдер (0..1) и характер походки каждого зомби
window.ZOMBIE_RIG_META = {
  doctor:     { pivL: [0.50, 0.66], pivR: [0.62, 0.68], strideAmp: 0.36, stepRate: 0.115, liftPx: 0.026, torsoTilt: 0.055 },
  controller: { pivL: [0.43, 0.67], pivR: [0.58, 0.68], strideAmp: 0.32, stepRate: 0.095, liftPx: 0.022, torsoTilt: 0.048 },
  scammer:    { pivL: [0.53, 0.65], pivR: [0.65, 0.66], strideAmp: 0.39, stepRate: 0.130, liftPx: 0.028, torsoTilt: 0.060 },
  diva:       { pivL: [0.51, 0.70], pivR: [0.65, 0.70], strideAmp: 0.35, stepRate: 0.122, liftPx: 0.026, torsoTilt: 0.052 },
};

window.SPRITES = {
  granny: null,
  grannyAttackFrames: [],
  heroes: {
    hero_tatyana: null,
    hero_tatyana_buff: null,
    hero_patriotka: null,
    hero_patriotka_ult: null,
    hero_sova: null,
    hero_sova_ult: null,
    hero_antibiden: null,
    hero_antibiden_crush: null,
    hero_antibiden_cast: null,
  },
  owl: null,
  zombies: {
    doctor: null,
    scammer: null,
    controller: null,
    diva: null,
  },
  zombieRigs: {
    doctor: { torso: null, legL: null, legR: null },
    scammer: { torso: null, legL: null, legR: null },
    controller: { torso: null, legL: null, legR: null },
    diva: { torso: null, legL: null, legR: null },
  },
  needle: null,
  coin: null,
  background: null,
};

(function loadSprites() {
  for (const [key, src] of Object.entries(window.SPRITE_PATHS)) {
    if (key === 'grannyAttack') {
      if (Array.isArray(src)) {
        window.SPRITES.grannyAttackFrames = new Array(src.length).fill(null);
        src.forEach((frameSrc, idx) => {
          const img = new Image();
          img.src = frameSrc;
          img.onload = () => {
            window.SPRITES.grannyAttackFrames[idx] = img;
          };
        });
      }
      continue;
    }

    if (key === 'zombieRigs' && src && typeof src === 'object') {
      for (const [zType, parts] of Object.entries(src)) {
        if (!window.SPRITES.zombieRigs[zType]) {
          window.SPRITES.zombieRigs[zType] = { torso: null, legL: null, legR: null };
        }
        for (const [partName, partSrc] of Object.entries(parts)) {
          if (!partSrc) continue;
          const img = new Image();
          img.src = partSrc;
          img.onload = () => {
            window.SPRITES.zombieRigs[zType][partName] = img;
          };
        }
      }
      continue;
    }

    if ((key === 'zombies' || key === 'heroes') && src && typeof src === 'object') {
      for (const [subKey, subSrc] of Object.entries(src)) {
        if (!subSrc) continue;
        const img = new Image();
        img.src = subSrc;
        img.onload = () => {
          window.SPRITES[key][subKey] = img;
        };
      }
      continue;
    }

    if (!src) {
      window.SPRITES[key] = null;
      continue;
    }

    const img = new Image();
    img.src = src;
    img.onload = () => {
      window.SPRITES[key] = img;
    };
    img.onerror = () => {
      window.SPRITES[key] = null;
    };
  }
})();
