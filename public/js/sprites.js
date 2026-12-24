/**
 * Конфигурация спрайтов игры "Бабки против Зомби".
 *
 * Главная бабка и все 4 помощницы:
 * - Боевые позы + Live2D-разбивка (body + head + headBlink) для плавной 60fps живой анимации
 *   (дыхание, покачивание кресла, повороты/кивки головы, естественное моргание!).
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
    hero_furious: '/assets/furious-idle.png',
    hero_furious_attack: '/assets/furious-attack.png',
    hero_furious_rage: '/assets/furious-rage.png',
  },
  heroRigs: {
    granny: {
      body: '/assets/granny-body.png',
      head: '/assets/granny-head.png',
      headBlink: '/assets/granny-head-blink.png',
    },
    hero_tatyana: {
      body: '/assets/tatyana-body.png',
      head: '/assets/tatyana-head.png',
      headBlink: '/assets/tatyana-head-blink.png',
    },
    hero_patriotka: {
      body: '/assets/patriotka-body.png',
      head: '/assets/patriotka-head.png',
      headBlink: '/assets/patriotka-head-blink.png',
    },
    hero_sova: {
      body: '/assets/sova-body.png',
      head: '/assets/sova-head.png',
      headBlink: '/assets/sova-head-blink.png',
    },
    hero_antibiden: {
      body: '/assets/antibiden-body.png',
      head: '/assets/antibiden-head.png',
      headBlink: '/assets/antibiden-head-blink.png',
    },
    hero_furious: {
      body: '/assets/furious-body.png',
      head: '/assets/furious-head.png',
      headBlink: '/assets/furious-head-blink.png',
    },
  },
  owl: '/assets/owl-fly.png',
  zombies: {
    doctor: '/assets/zombie-doctor.png',
    scammer: '/assets/zombie-scammer.png',
    controller: '/assets/zombie-controller.png',
    diva: '/assets/zombie-diva.png',
    deputy: '/assets/zombie-deputy.png',
    guard: '/assets/zombie-guard.png',
    sinyak: '/assets/zombie-sinyak.png',
    sinyakSlam: '/assets/zombie-sinyak-slam.png',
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
    deputy: {
      torso: '/assets/zombie-deputy-torso.png',
      legL: '/assets/zombie-deputy-leg-l.png',
      legR: '/assets/zombie-deputy-leg-r.png',
    },
    guard: {
      torso: '/assets/zombie-guard-torso.png',
      legL: '/assets/zombie-guard-leg-l.png',
      legR: '/assets/zombie-guard-leg-r.png',
    },
    sinyak: {
      torso: '/assets/zombie-sinyak-torso.png',
      legL: '/assets/zombie-sinyak-leg-l.png',
      legR: '/assets/zombie-sinyak-leg-r.png',
    },
  },
  needle: null,
  coin: null,
  background: '/assets/bg-dacha.jpg',
  dachaTiers: {
    tier2: '/assets/bg-dacha-stage2.jpg',
    tier3: '/assets/bg-dacha-stage3.jpg',
    tier4: '/assets/bg-dacha-stage4.jpg',
    tier5: '/assets/bg-dacha-stage5.jpg',
  },
  props: {
    prop_bench: '/assets/prop-bench.png',
    prop_samovar: '/assets/prop-samovar.png',
    prop_scarecrow: '/assets/prop-scarecrow.png',
    prop_barrels: '/assets/prop-barrels.png',
    prop_mangal: '/assets/prop-mangal.png',
    prop_thorns: '/assets/prop-thorns.png',
  },
  gachaBg: '/assets/gacha-scene-bg.jpg',
  gachaCatPlay: '/assets/gacha-cat-play.png',
  gachaCatBat: '/assets/gacha-cat-bat.png',
};

// Нормированные точки крепления шеи и характер живой анимации каждой бабки
window.HERO_RIG_META = {
  granny:         { headPiv: [0.38, 0.27], rockPiv: [0.35, 0.90], rockAmp: 0.042, headAmp: 0.075, headFreq: 1.35, breathAmp: 0.011 },
  hero_tatyana:   { headPiv: [0.37, 0.27], swayAmp: 0.022, headAmp: 0.088, headFreq: 1.55, breathAmp: 0.015 },
  hero_patriotka: { headPiv: [0.45, 0.24], swayAmp: 0.018, headAmp: 0.078, headFreq: 1.25, breathAmp: 0.014 },
  hero_sova:      { headPiv: [0.62, 0.25], swayAmp: 0.020, headAmp: 0.092, headFreq: 1.45, breathAmp: 0.015 },
  hero_antibiden: { headPiv: [0.55, 0.27], swayAmp: 0.022, headAmp: 0.085, headFreq: 1.38, breathAmp: 0.015 },
  hero_furious:   { headPiv: [0.48, 0.25], swayAmp: 0.020, headAmp: 0.082, headFreq: 1.42, breathAmp: 0.015 },
};

// Нормированные точки крепления бёдер (0..1) и характер походки каждого зомби
window.ZOMBIE_RIG_META = {
  doctor:     { pivL: [0.50, 0.66], pivR: [0.62, 0.68], strideAmp: 0.36, stepRate: 0.115, liftPx: 0.026, torsoTilt: 0.055 },
  controller: { pivL: [0.43, 0.67], pivR: [0.58, 0.68], strideAmp: 0.32, stepRate: 0.095, liftPx: 0.022, torsoTilt: 0.048 },
  scammer:    { pivL: [0.53, 0.65], pivR: [0.65, 0.66], strideAmp: 0.39, stepRate: 0.130, liftPx: 0.028, torsoTilt: 0.060 },
  diva:       { pivL: [0.51, 0.70], pivR: [0.65, 0.70], strideAmp: 0.35, stepRate: 0.122, liftPx: 0.026, torsoTilt: 0.052 },
  deputy:     { pivL: [0.50, 0.66], pivR: [0.62, 0.68], strideAmp: 0.34, stepRate: 0.108, liftPx: 0.024, torsoTilt: 0.050 },
  guard:      { pivL: [0.53, 0.65], pivR: [0.65, 0.66], strideAmp: 0.40, stepRate: 0.132, liftPx: 0.028, torsoTilt: 0.058 },
  sinyak:     { pivL: [0.46, 0.72], pivR: [0.57, 0.72], strideAmp: 0.28, stepRate: 0.088, liftPx: 0.022, torsoTilt: 0.045 },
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
    hero_furious: null,
    hero_furious_attack: null,
    hero_furious_rage: null,
  },
  heroRigs: {
    granny: { body: null, head: null, headBlink: null },
    hero_tatyana: { body: null, head: null, headBlink: null },
    hero_patriotka: { body: null, head: null, headBlink: null },
    hero_sova: { body: null, head: null, headBlink: null },
    hero_antibiden: { body: null, head: null, headBlink: null },
    hero_furious: { body: null, head: null, headBlink: null },
  },
  owl: null,
  zombies: {
    doctor: null,
    scammer: null,
    controller: null,
    diva: null,
    deputy: null,
    guard: null,
    sinyak: null,
    sinyakSlam: null,
  },
  zombieRigs: {
    doctor: { torso: null, legL: null, legR: null },
    scammer: { torso: null, legL: null, legR: null },
    controller: { torso: null, legL: null, legR: null },
    diva: { torso: null, legL: null, legR: null },
    deputy: { torso: null, legL: null, legR: null },
    guard: { torso: null, legL: null, legR: null },
    sinyak: { torso: null, legL: null, legR: null },
  },
  needle: null,
  coin: null,
  background: null,
  dachaTiers: {
    tier2: null,
    tier3: null,
    tier4: null,
    tier5: null,
  },
  props: {
    prop_bench: null,
    prop_samovar: null,
    prop_scarecrow: null,
    prop_barrels: null,
    prop_mangal: null,
    prop_thorns: null,
  },
  gachaBg: null,
  gachaCatPlay: null,
  gachaCatBat: null,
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

    if ((key === 'zombieRigs' || key === 'heroRigs') && src && typeof src === 'object') {
      for (const [entityKey, parts] of Object.entries(src)) {
        if (!window.SPRITES[key][entityKey]) {
          window.SPRITES[key][entityKey] = {};
        }
        for (const [partName, partSrc] of Object.entries(parts)) {
          if (!partSrc) continue;
          const img = new Image();
          img.src = partSrc;
          img.onload = () => {
            window.SPRITES[key][entityKey][partName] = img;
          };
        }
      }
      continue;
    }

    if ((key === 'zombies' || key === 'heroes' || key === 'dachaTiers' || key === 'props') && src && typeof src === 'object') {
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
