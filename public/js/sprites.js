/**
 * Конфигурация спрайтов игры "Бабки против Зомби".
 *
 * Бабка (главная):
 * - granny: спокойная стойка (вяжет в кресле)
 * - grannyAttack: кадры злой атаки
 *
 * Бабки-помощницы (слоты в стиле Grow Castle — сейчас заглушки null):
 * Когда скинешь свои спрайты помощниц, положи их в public/assets/ и укажи пути ниже!
 *
 * Зомби (3 вида):
 * - doctor: Зомби-Врач (пассивно лечит себя)
 * - scammer: Зомби-Мошенник (крадёт золото при ударе, при смерти возвращает только 50% украденного)
 * - controller: Зомби-Контролёрша (крупный женский танк с валидатором и билетами)
 */
window.SPRITE_PATHS = {
  granny: '/assets/granny-idle.png',
  grannyAttack: [
    '/assets/granny-attack-1.png',
    '/assets/granny-attack-2.png',
    '/assets/granny-attack-3.png',
    '/assets/granny-attack-4.png',
  ],
  allies: {
    ally_0: null, // '/assets/ally-0.png' — слот 1 (тяжёлый урон)
    ally_1: null, // '/assets/ally-1.png' — слот 2 (замедление)
    ally_2: null, // '/assets/ally-2.png' — слот 3 (скорострелка)
    ally_3: null, // '/assets/ally-3.png' — слот 4 (снайпер по мошенникам/врачам)
  },
  zombies: {
    doctor: '/assets/zombie-doctor.png',
    scammer: '/assets/zombie-scammer.png',
    controller: '/assets/zombie-controller.png',
  },
  needle: null,      // '/assets/needle.png'
  coin: null,        // '/assets/coin.png'
  background: '/assets/bg-dacha.jpg',
};

window.SPRITES = {
  granny: null,
  grannyAttackFrames: [],
  allies: {
    ally_0: null,
    ally_1: null,
    ally_2: null,
    ally_3: null,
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

    if ((key === 'zombies' || key === 'allies') && src && typeof src === 'object') {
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
