/**
 * Конфигурация спрайтов игры "Бабки против Зомби".
 *
 * Бабка:
 * - granny: спокойная стойка (вяжет в кресле)
 * - grannyAttack: кадры злой атаки (вырезаны с прозрачным фоном из видео)
 *
 * Зомби (3 вида):
 * - doctor: Зомби-Врач
 * - scammer: Зомби-Мошенник (даёт x2 монет!)
 * - controller: Зомби-Контролёр (быстрый!)
 */
window.SPRITE_PATHS = {
  granny: '/assets/granny-idle.png',
  grannyAttack: [
    '/assets/granny-attack-1.png',
    '/assets/granny-attack-2.png',
    '/assets/granny-attack-3.png',
    '/assets/granny-attack-4.png',
  ],
  zombies: {
    doctor: '/assets/zombie-doctor.png',
    scammer: '/assets/zombie-scammer.png',
    controller: '/assets/zombie-controller.png',
  },
  needle: null,      // '/assets/needle.png'
  coin: null,        // '/assets/coin.png'
  background: null,  // '/assets/bg.png'
};

window.SPRITES = {
  granny: null,
  grannyAttackFrames: [],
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

    if (key === 'zombies' && src && typeof src === 'object') {
      for (const [zType, zSrc] of Object.entries(src)) {
        if (!zSrc) continue;
        const img = new Image();
        img.src = zSrc;
        img.onload = () => {
          window.SPRITES.zombies[zType] = img;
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
