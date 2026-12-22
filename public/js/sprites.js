/**
 * Конфигурация спрайтов игры "Бабки против Зомби".
 *
 * Главная бабка: granny-idle.png + 4 кадра злой атаки.
 * Бабки-помощницы:
 * - hero_tatyana: Татьяна из кофе (idle + buff взмах кружкой с мини-Татьяной!)
 * - остальные помощницы (hero_skillet, hero_pickles, hero_yarn, hero_sniper): заглушки null под будущие спрайты.
 * Зомби: Врач, Мошенник, Крупная Контролёрша.
 */
window.SPRITE_PATHS = {
  granny: '/assets/granny-idle.png',
  grannyAttack: [
    '/assets/granny-attack-1.png',
    '/assets/granny-attack-2.png',
    '/assets/granny-attack-3.png',
    '/assets/granny-attack-4.png',
  ],
  heroes: {
    hero_tatyana: '/assets/tatyana-idle.png',
    hero_tatyana_buff: '/assets/tatyana-buff.png',
    hero_patriotka: '/assets/patriotka-idle.png',
    hero_patriotka_ult: '/assets/patriotka-ult.png',
    hero_skillet: null,
    hero_pickles: null,
    hero_yarn: null,
    hero_sniper: null,
  },
  zombies: {
    doctor: '/assets/zombie-doctor.png',
    scammer: '/assets/zombie-scammer.png',
    controller: '/assets/zombie-controller.png',
  },
  needle: null,
  coin: null,
  background: '/assets/bg-dacha.jpg',
};

window.SPRITES = {
  granny: null,
  grannyAttackFrames: [],
  heroes: {
    hero_tatyana: null,
    hero_tatyana_buff: null,
    hero_patriotka: null,
    hero_patriotka_ult: null,
    hero_skillet: null,
    hero_pickles: null,
    hero_yarn: null,
    hero_sniper: null,
  },
  zombies: {
    doctor: null,
    scammer: null,
    controller: null,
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
