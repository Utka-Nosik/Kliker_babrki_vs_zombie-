/**
 * Пользовательские рисованные SVG-иконки в стиле игры (тёплая палитра + тёмная тушевая обводка #241206).
 * Никаких системных эмодзи — всё в едином мультяшном стиле дачной обороны!
 */
window.GAME_ICONS = {
  heart: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M16 28.5S4 20.6 4 11.8C4 7.4 7.4 4.2 11.4 4.2c2.3 0 4.1 1.2 4.6 2.8.5-1.6 2.3-2.8 4.6-2.8 4 0 7.4 3.2 7.4 7.6 0 8.8-12 16.7-12 16.7Z" fill="#e03131" stroke="#241206" stroke-width="2.6" stroke-linejoin="round"/><path d="M9.5 9.2c-1.4.8-2.2 2.2-2.2 3.8" stroke="#ffa8a8" stroke-width="2.2" stroke-linecap="round"/></svg>`,

  coin: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="12.5" fill="#f59f00" stroke="#241206" stroke-width="2.6"/><circle cx="16" cy="16" r="9" fill="#ffd43b" stroke="#9c5a06" stroke-width="1.6"/><path d="M16 10v12M13 13.5c0-1.4 1.3-2.2 3-2.2s3 .8 3 2.2c0 1.3-1.2 1.9-3 2.3-1.8.4-3 1-3 2.4 0 1.4 1.3 2.3 3 2.3s3-.9 3-2.3" stroke="#7c4104" stroke-width="2.1" stroke-linecap="round"/><path d="M10 9.5A8 8 0 0 1 16 7" stroke="#fff3bf" stroke-width="2" stroke-linecap="round"/></svg>`,

  flag: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M8 5v23" stroke="#241206" stroke-width="3.2" stroke-linecap="round"/><path d="M9 6.5h17l-4 5.5 4 5.5H9V6.5Z" fill="#d93829" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><path d="M12.5 9.5h7" stroke="#ff9b8a" stroke-width="1.8" stroke-linecap="round"/></svg>`,

  skull: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M16 4.5c-6.2 0-10.5 4.2-10.5 9.8 0 3.3 1.6 6 4 7.5v3.7h13v-3.7c2.4-1.5 4-4.2 4-7.5 0-5.6-4.3-9.8-10.5-9.8Z" fill="#a9c97b" stroke="#241206" stroke-width="2.5" stroke-linejoin="round"/><circle cx="12" cy="14.5" r="2.6" fill="#241206"/><circle cx="20" cy="14.5" r="2.6" fill="#241206"/><path d="M14.5 19.5h3M13 25.5v-3M16 25.5v-3M19 25.5v-3" stroke="#241206" stroke-width="2" stroke-linecap="round"/></svg>`,

  needles: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M7 25 26 6M25 25 6 6" stroke="#241206" stroke-width="4.4" stroke-linecap="round"/><path d="M7 25 26 6M25 25 6 6" stroke="#dee2e6" stroke-width="2" stroke-linecap="round"/><circle cx="6.5" cy="25.5" r="3.2" fill="#e03131" stroke="#241206" stroke-width="2"/><circle cx="25.5" cy="25.5" r="3.2" fill="#f59f00" stroke="#241206" stroke-width="2"/></svg>`,

  shop: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M5 13h22l-2.5 13.5h-17L5 13Z" fill="#d99b43" stroke="#241206" stroke-width="2.5" stroke-linejoin="round"/><path d="M10.5 13c0-4.2 2.4-7.2 5.5-7.2s5.5 3 5.5 7.2" stroke="#241206" stroke-width="2.8" stroke-linecap="round"/><path d="M9 18h14M10 22.5h12M13 13v13M19 13v13" stroke="#7c4a15" stroke-width="1.8" stroke-linecap="round"/></svg>`,

  pause: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><rect x="7" y="6" width="6.5" height="20" rx="2" fill="#fff5dc" stroke="#241206" stroke-width="2.4"/><rect x="18.5" y="6" width="6.5" height="20" rx="2" fill="#fff5dc" stroke="#241206" stroke-width="2.4"/></svg>`,

  play: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M9 6.5 25.5 16 9 25.5V6.5Z" fill="#fff5dc" stroke="#241206" stroke-width="2.5" stroke-linejoin="round"/></svg>`,

  soundOn: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M5 12h6l7.5-6v20L11 20H5v-8Z" fill="#fff5dc" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><path d="M22.5 11.5c1.8 1.5 1.8 7.5 0 9M26 8.5c3 3 3 12 0 15" stroke="#fff5dc" stroke-width="2.4" stroke-linecap="round"/></svg>`,

  soundSfx: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M5 12h6l7.5-6v20L11 20H5v-8Z" fill="#ffe066" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><path d="M23 12.2c1.6 1.5 1.6 6.1 0 7.6" stroke="#ffe066" stroke-width="2.6" stroke-linecap="round"/><circle cx="26.5" cy="23.5" r="2.6" fill="#74c0fc" stroke="#241206" stroke-width="1.6"/></svg>`,

  soundOff: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M5 12h6l7.5-6v20L11 20H5v-8Z" fill="#d9c2a3" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 12l7 8M29 12l-7 8" stroke="#ff6b6b" stroke-width="2.8" stroke-linecap="round"/></svg>`,

  fullscreen: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M6 12V6h6M26 12V6h-6M6 20v6h6M26 20v6h-6" stroke="#fff5dc" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  exit: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M14 6H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h7" stroke="#fff5dc" stroke-width="2.8" stroke-linecap="round"/><path d="M19 10.5 26 16l-7 5.5M25 16H12" stroke="#fff5dc" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  flame: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M16.5 4c2.5 4.2 8 7.6 8 14.2 0 5.4-4 9.3-8.8 9.3-4.9 0-8.7-3.8-8.7-8.8 0-3.5 2-6.6 4.4-8.7.2 2 1.2 3.2 2.4 3.6C13.2 9.4 14.5 6.3 16.5 4Z" fill="#ff922b" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 14.5c2 2.2 3.5 4.3 3.5 6.6a3.8 3.8 0 1 1-7.6 0c0-2.5 1.8-4.5 4.1-6.6Z" fill="#ffe066"/></svg>`,

  jam: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><rect x="7" y="10" width="18" height="17" rx="5" fill="#e03131" stroke="#241206" stroke-width="2.5"/><path d="M9 10V7.5h14V10" fill="#ffd43b" stroke="#241206" stroke-width="2.4"/><rect x="10.5" y="15" width="11" height="6.5" rx="2" fill="#fff5dc" stroke="#241206" stroke-width="1.6"/><circle cx="16" cy="18.2" r="1.8" fill="#c92a2a"/></svg>`,

  yarn: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="11.5" fill="#9c36b5" stroke="#241206" stroke-width="2.5"/><path d="M7.5 11.5c5.5-2.5 11.5-2.5 17 0M6 17.5c6.5-2.5 13.5-2.5 20 0M10.5 25c3.5-5.5 7.5-9.5 13-13" stroke="#e599f7" stroke-width="2" stroke-linecap="round"/></svg>`,

  tea: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M6 13h16v7.5a6.5 6.5 0 0 1-6.5 6.5h-3A6.5 6.5 0 0 1 6 20.5V13Z" fill="#fff5dc" stroke="#241206" stroke-width="2.4"/><path d="M22 15h3a3 3 0 0 1 0 6h-3" stroke="#241206" stroke-width="2.4"/><path d="M10 9.5c0-2 1.5-2 1.5-4M15.5 9.5c0-2 1.5-2 1.5-4" stroke="#ffd43b" stroke-width="2.2" stroke-linecap="round"/></svg>`,

  slipper: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><ellipse cx="16" cy="17" rx="12" ry="7.5" fill="#c92a2a" stroke="#241206" stroke-width="2.5"/><path d="M12 10.5c5-1.2 10 .5 13 4.5-3.5 2-9 2.5-13 1.5V10.5Z" fill="#ffd43b" stroke="#241206" stroke-width="2"/></svg>`,

  piggy: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><ellipse cx="16.5" cy="17.5" rx="10.5" ry="8" fill="#f783ac" stroke="#241206" stroke-width="2.5"/><circle cx="24" cy="16.5" r="3" fill="#faa2c1" stroke="#241206" stroke-width="2"/><path d="M13 11.5h7" stroke="#241206" stroke-width="2.4" stroke-linecap="round"/><circle cx="19.5" cy="15" r="1.4" fill="#241206"/><path d="M11 24.5v2.5M21 24.5v2.5" stroke="#241206" stroke-width="2.8" stroke-linecap="round"/></svg>`,

  shawl: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M5 10.5 16 6l11 4.5-4 15.5-7-4-7 4-4-15.5Z" fill="#2b8a3e" stroke="#241206" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 12.5 16 10l6 2.5M12 17.5 16 15.5l4 2" stroke="#ffe066" stroke-width="2" stroke-linecap="round"/></svg>`,

  coffee: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M6.5 12.5h15v8a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6v-8Z" fill="#f8f9fa" stroke="#241206" stroke-width="2.4"/><path d="M21.5 14.5h3a2.8 2.8 0 0 1 0 5.6h-3" stroke="#241206" stroke-width="2.4"/><ellipse cx="14" cy="12.5" rx="7.5" ry="2.6" fill="#6f4e37" stroke="#241206" stroke-width="2"/><path d="M11 7.5c0-1.6 1.2-1.8 1.2-3.2M16 7.5c0-1.6 1.2-1.8 1.2-3.2" stroke="#ffd43b" stroke-width="2" stroke-linecap="round"/></svg>`,

  rocket: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M25.5 6.5c-5.5.5-10.5 3.5-14 7.5l-4.5 1 3 3-2 4.5 4.5-2 3 3 1-4.5c4-3.5 7-8.5 7.5-14Z" fill="#e9ecef" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><path d="M25.5 6.5c-2.5.4-4.8 1.4-6.7 2.8l3.9 3.9c1.4-1.9 2.4-4.2 2.8-6.7Z" fill="#e03131" stroke="#241206" stroke-width="2"/><circle cx="17" cy="15" r="2.2" fill="#339af0" stroke="#241206" stroke-width="1.8"/></svg>`,

  clock: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="11.5" fill="#fff5dc" stroke="#241206" stroke-width="2.5"/><path d="M16 9.5V16l4.5 3" stroke="#241206" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  bolt: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M18 4 7.5 17.5h7.5L13.5 28 24.5 14h-7.5L18 4Z" fill="#ffd43b" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/></svg>`,

  rotate: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M25 14A9.5 9.5 0 1 0 22.8 22" stroke="#fff5dc" stroke-width="3" stroke-linecap="round"/><path d="M25 7.5V14h-6.5" stroke="#fff5dc" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  close: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M9 9l14 14M23 9 9 23" stroke="#fff5dc" stroke-width="3.6" stroke-linecap="round"/></svg>`,

  squad: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="11" r="5" fill="#ffd8a8" stroke="#241206" stroke-width="2.4"/><path d="M7.5 26c0-4.8 3.8-8 8.5-8s8.5 3.2 8.5 8" fill="#5c940d" stroke="#241206" stroke-width="2.4" stroke-linecap="round"/></svg>`,

  shield: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M16 4.5 6.5 8.5v7.2c0 6.2 4.2 10.6 9.5 12.3 5.3-1.7 9.5-6.1 9.5-12.3V8.5L16 4.5Z" fill="#d93829" stroke="#241206" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 9.5v11M11.5 14.5h9" stroke="#ffe066" stroke-width="2.6" stroke-linecap="round"/></svg>`,

  owl: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M7.5 8.5 11.5 11h9l4-2.5-1 6c1.5 2 2 4.5 1.5 7.5-.7 4-4 6-9 6s-8.3-2-9-6c-.5-3 0-5.5 1.5-7.5l-1-6Z" fill="#a46936" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><circle cx="12" cy="15.5" r="3.4" fill="#ffe066" stroke="#241206" stroke-width="2"/><circle cx="20" cy="15.5" r="3.4" fill="#ffe066" stroke="#241206" stroke-width="2"/><circle cx="12.2" cy="15.5" r="1.4" fill="#241206"/><circle cx="19.8" cy="15.5" r="1.4" fill="#241206"/><path d="M14.2 18.2 16 21l1.8-2.8h-3.6Z" fill="#f59f00" stroke="#241206" stroke-width="1.6" stroke-linejoin="round"/></svg>`,

  dollar: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><rect x="3.5" y="9" width="25" height="15" rx="3" fill="#74b816" stroke="#241206" stroke-width="2.4"/><rect x="6.5" y="12" width="19" height="9" rx="1.5" fill="#a9e34b" stroke="#2b580c" stroke-width="1.4"/><path d="M16 12.5v8M14 14.4c0-1 .9-1.4 2-1.4s2 .4 2 1.4c0 .9-.8 1.2-2 1.5-1.2.3-2 .7-2 1.6 0 1 .9 1.5 2 1.5s2-.5 2-1.5" stroke="#241206" stroke-width="1.8" stroke-linecap="round"/><path d="M23.5 5.5c1.8 2.2 4 4.2 4 7.2 0 2.5-1.6 4.2-3.6 4.2-2 0-3.4-1.6-3.4-3.8 0-1.6.9-3 1.9-4.1.2 1 .7 1.6 1.3 1.8-.4-1.7.1-3.6-.2-5.3Z" fill="#ff922b" stroke="#241206" stroke-width="1.8" stroke-linejoin="round"/></svg>`,

  cane: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M12.5 11.5c0-3.6 2.8-6 6-6 3.2 0 5.5 2.4 5.5 5.5v1.5" stroke="#241206" stroke-width="6.5" stroke-linecap="round"/><path d="M12.5 11.5v15.5" stroke="#241206" stroke-width="6.5" stroke-linecap="round"/><path d="M12.5 11.5c0-3.6 2.8-6 6-6 3.2 0 5.5 2.4 5.5 5.5v1.5" stroke="#a46936" stroke-width="3.2" stroke-linecap="round"/><path d="M12.5 11.5v15.5" stroke="#a46936" stroke-width="3.2" stroke-linecap="round"/><path d="M21 18l5-2-2.5 4.5 4 2-5.5.8L20 27l-1.2-4.5" fill="#ffd43b" stroke="#241206" stroke-width="1.6" stroke-linejoin="round"/></svg>`,

  house: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M4.5 15.5 16 5.5l11.5 10v11.5h-23V15.5Z" fill="#d99b43" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><path d="M3 16 16 4.5 29 16" stroke="#c92a2a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="13" y="18" width="6" height="9" rx="1" fill="#7c4a15" stroke="#241206" stroke-width="2"/><rect x="8.5" y="14.5" width="4.5" height="4.5" fill="#ffe066" stroke="#241206" stroke-width="1.6"/><rect x="19" y="14.5" width="4.5" height="4.5" fill="#ffe066" stroke="#241206" stroke-width="1.6"/></svg>`,

  hammer: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M8 25.5 19.5 14" stroke="#241206" stroke-width="5.6" stroke-linecap="round"/><path d="M8 25.5 19.5 14" stroke="#d99b43" stroke-width="2.8" stroke-linecap="round"/><path d="M15 8.5 20 5l7 7-3.5 4.5-8.5-8Z" fill="#ced4da" stroke="#241206" stroke-width="2.3" stroke-linejoin="round"/></svg>`,

  bench: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><rect x="5" y="10" width="22" height="5.5" rx="1.5" fill="#38a3a5" stroke="#241206" stroke-width="2.2"/><rect x="4" y="17.5" width="24" height="4.5" rx="1.5" fill="#57cc99" stroke="#241206" stroke-width="2.2"/><path d="M8 22v5.5M24 22v5.5M9 15.5v2M23 15.5v2" stroke="#241206" stroke-width="2.6" stroke-linecap="round"/></svg>`,

  samovar: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M11 9h10l2.5 7.5c0 4-3.3 7-7.5 7s-7.5-3-7.5-7L11 9Z" fill="#f59f00" stroke="#241206" stroke-width="2.3" stroke-linejoin="round"/><path d="M13 6h6v3h-6V6Z" fill="#ffd43b" stroke="#241206" stroke-width="2"/><path d="M11 23.5h10v3.5H11v-3.5Z" fill="#d97706" stroke="#241206" stroke-width="2"/><path d="M8.5 13c-2.5 0-3 3.5-.5 4.5M23.5 13c2.5 0 3 3.5.5 4.5" stroke="#241206" stroke-width="2.2" stroke-linecap="round"/></svg>`,

  scarecrow: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M16 14v14M6 16h20" stroke="#241206" stroke-width="3.2" stroke-linecap="round"/><rect x="11" y="14" width="10" height="9.5" rx="2" fill="#3b82f6" stroke="#241206" stroke-width="2.2"/><circle cx="16" cy="9.5" r="4.5" fill="#f4d08a" stroke="#241206" stroke-width="2.2"/><path d="M10.5 7.5h11l-1.5-3.5h-8l-1.5 3.5Z" fill="#7c4a15" stroke="#241206" stroke-width="2" stroke-linejoin="round"/></svg>`,

  barrel: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M9 6.5h14c2.8 4 2.8 15 0 19H9c-2.8-4-2.8-15 0-19Z" fill="#b46b2c" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><path d="M7.2 12h17.6M7.2 20h17.6" stroke="#495057" stroke-width="2.6"/><path d="M12 6.5c1-2.5 3-2.5 4 0M16 6.5c1-2.5 3-2.5 4 0" stroke="#5c940d" stroke-width="2.4" stroke-linecap="round"/></svg>`,

  mangal: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M6 13h20l-2 8H8l-2-8Z" fill="#495057" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><path d="M9.5 21v6M22.5 21v6" stroke="#241206" stroke-width="2.6" stroke-linecap="round"/><path d="M10.5 13c0-3 2-4.5 2-6.5M16 13c0-3 2-4.5 2-6.5M21.5 13c0-3 2-4.5 2-6.5" stroke="#ff922b" stroke-width="2.4" stroke-linecap="round"/></svg>`,

  thorn: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="15" r="9.5" fill="#2f9e44" stroke="#241206" stroke-width="2.4"/><circle cx="12" cy="13.5" r="2.4" fill="#c0eb75" stroke="#241206" stroke-width="1.6"/><circle cx="19.5" cy="12.5" r="2.4" fill="#c0eb75" stroke="#241206" stroke-width="1.6"/><circle cx="16" cy="18.5" r="2.4" fill="#c0eb75" stroke="#241206" stroke-width="1.6"/><path d="M10 24.5h12v3H10v-3Z" fill="#8b5a2b" stroke="#241206" stroke-width="2"/></svg>`,

  mail: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><rect x="3.5" y="7" width="25" height="18" rx="3" fill="#fff3d1" stroke="#241206" stroke-width="2.5"/><path d="M4.5 9 16 17.5 27.5 9" stroke="#241206" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 23.5 12 16.5M27.5 23.5 20 16.5" stroke="#c89d66" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="17.5" r="3.4" fill="#d93829" stroke="#241206" stroke-width="1.9"/></svg>`,

  crystal: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><defs><radialGradient id="gyGrad" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#fff9db"/><stop offset="45%" stop-color="#ffd43b"/><stop offset="100%" stop-color="#d97706"/></radialGradient></defs><path d="M23 23.5c3 1 5.5 0 6.5-2" stroke="#f59f00" stroke-width="3.6" stroke-linecap="round"/><path d="M23 23.5c3 1 5.5 0 6.5-2" stroke="#241206" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/><circle cx="15" cy="16" r="11" fill="url(#gyGrad)" stroke="#241206" stroke-width="2.5"/><path d="M6.5 12.5c5.5-2.8 11.5-2.2 17.5 1.8M5.8 17.5c6-2.5 12-1.5 17.5 2.5M9.5 6.8c-1.5 6 0.2 12.5 5 18.5M16.5 5.4c-2.2 5.8-1 12.5 3.5 18.8" stroke="#92400e" stroke-width="1.9" stroke-linecap="round"/><path d="M10.5 9.5c2.2-1.5 4.8-1.8 7-1" stroke="#fff9db" stroke-width="2.1" stroke-linecap="round"/><circle cx="25.5" cy="6.5" r="2" fill="#fff9db" stroke="#241206" stroke-width="1.1"/></svg>`,

  almanac: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M6.5 5.5h17.5a2.5 2.5 0 0 1 2.5 2.5v18.5H9a2.5 2.5 0 0 1-2.5-2.5V5.5Z" fill="#8d5524" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><path d="M6.5 23.5h19.5v3H9a2.5 2.5 0 0 1-2.5-2.5v-.5Z" fill="#fff3d1" stroke="#241206" stroke-width="2"/><path d="M10 5.5v18" stroke="#241206" stroke-width="2"/><circle cx="18" cy="14" r="5" fill="#94c954" stroke="#241206" stroke-width="2"/><circle cx="16.2" cy="13.5" r="1.2" fill="#241206"/><circle cx="19.8" cy="13.5" r="1.2" fill="#241206"/><path d="M16.5 16.5h3" stroke="#241206" stroke-width="1.6" stroke-linecap="round"/></svg>`,

  puzzle: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M7 9.5h5.5a2.8 2.8 0 1 1 5 0H23v5.5a2.8 2.8 0 1 1 0 5V25.5H17.5a2.8 2.8 0 1 0-5 0H7V19.5a2.8 2.8 0 1 0 0-5V9.5Z" fill="#fbbf24" stroke="#241206" stroke-width="2.3" stroke-linejoin="round"/><path d="M10.5 13h5" stroke="#fff9db" stroke-width="2" stroke-linecap="round"/></svg>`,

  gacha: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="11.5" fill="#a855f7" stroke="#241206" stroke-width="2.5"/><path d="M16 7.5 18.4 13l5.8.6-4.4 3.8 1.3 5.7-5.1-3-5.1 3 1.3-5.7-4.4-3.8 5.8-.6L16 7.5Z" fill="#fde047" stroke="#241206" stroke-width="1.9" stroke-linejoin="round"/></svg>`,

  quest: `<svg class="g-ico" viewBox="0 0 32 32" fill="none"><path d="M8 5.5h16a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2Z" fill="#fff3d1" stroke="#241206" stroke-width="2.4" stroke-linejoin="round"/><path d="M10.5 11.5h11M10.5 16h11M10.5 20.5h7" stroke="#5b3416" stroke-width="2.3" stroke-linecap="round"/><circle cx="23.5" cy="23.5" r="4.5" fill="#4f9e1d" stroke="#241206" stroke-width="2"/><path d="M21.5 23.5 23 25l2.8-3" stroke="#fff9e6" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
