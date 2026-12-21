/**
 * Конфигурация спрайтов игры "Бабки против Зомби".
 *
 * Сейчас используются заглушки (null):
 * - бабка рисуется как блок слева с подписью "БАБКА"
 * - зомби рисуются как чёрные квадраты
 * - спицы и монеты рисуются на Canvas
 *
 * Когда появятся готовые PNG-спрайты:
 * 1) Положи файлы в папку public/assets/ (например: granny.png, zombie.png, needle.png, coin.png, bg.png)
 * 2) Пропиши пути ниже вместо null (например: granny: '/assets/granny.png')
 */
window.SPRITE_PATHS = {
  granny: null,      // '/assets/granny.png'
  zombie: null,      // '/assets/zombie.png'
  needle: null,      // '/assets/needle.png'
  coin: null,        // '/assets/coin.png'
  background: null,  // '/assets/bg.png'
};

window.SPRITES = {};

(function loadSprites() {
  for (const [key, src] of Object.entries(window.SPRITE_PATHS)) {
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
