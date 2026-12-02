(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const canvas = $('gameCanvas');
  const ctx = canvas.getContext('2d');
  const WIDTH = 1000;
  const HEIGHT = 640;
  const GLASS = { x: 510, top: 198, bottom: 507, left: 413, right: 607, stirX: 510, stirY: 344 };
  const TAU = Math.PI * 2;
  const SAVE_KEY = 'es-teh-simulator-save-v1';

  const orders = [
    {
      name: 'Mbak Rani',
      avatar: '☻',
      quote: 'Kak, es teh manis, gula dikit aja tapi jangan hambar ya.',
      profile: { melati: 0.58, sepet: 0.14, pekat: 0.42 },
      sugar: 0.34,
      ice: 4,
      topping: 'none',
      tags: ['manis kalem', 'es cukup'],
      color: '#f0c9b2'
    },
    {
      name: 'Mas Dimas',
      avatar: '☻',
      quote: 'Es batunya banyakin kak, buat dikunyah sambil kerja.',
      profile: { melati: 0.44, sepet: 0.23, pekat: 0.52 },
      sugar: 0.53,
      ice: 7,
      topping: 'none',
      tags: ['es banyak', 'pekat dikit'],
      color: '#d9c4b2'
    },
    {
      name: 'Kak Naya',
      avatar: '☻',
      quote: 'Es teh leci dong, lagi butuh yang seger habis revisi.',
      profile: { melati: 0.63, sepet: 0.08, pekat: 0.35 },
      sugar: 0.42,
      ice: 5,
      topping: 'leci',
      tags: ['leci', 'seger habis revisi'],
      color: '#dfc7df'
    },
    {
      name: 'Bu Tika',
      avatar: '☻',
      quote: 'Tehnya yang sepet wangi melati ya, jangan kayak air gula doang.',
      profile: { melati: 0.79, sepet: 0.67, pekat: 0.60 },
      sugar: 0.16,
      ice: 3,
      topping: 'lemon',
      tags: ['sepet wangi', 'gula tipis'],
      color: '#d2dec3'
    },
    {
      name: 'Adit, anak kos',
      avatar: '☻',
      quote: 'Yang warnanya pekat ya kak, biar kelihatan hidupnya punya arah.',
      profile: { melati: 0.35, sepet: 0.48, pekat: 0.86 },
      sugar: 0.48,
      ice: 6,
      topping: 'cincau',
      tags: ['teh kenthel', 'butuh arah'],
      color: '#c9d8d7'
    },
    {
      name: 'Mbak Sari',
      avatar: '☻',
      quote: 'Yakult boleh, tapi tehnya tetap kerasa ya kak. Kita kompromi.',
      profile: { melati: 0.57, sepet: 0.16, pekat: 0.49 },
      sugar: 0.39,
      ice: 5,
      topping: 'yakult',
      tags: ['yakult', 'tetap teh'],
      color: '#f2d8ad'
    }
  ];

  const shopItems = [
    { id: 'lemon', kind: 'topping', name: 'Irisan lemon', icon: '◔', price: 0, description: 'Asam kecil untuk sore yang panjang.' },
    { id: 'leci', kind: 'topping', name: 'Leci manja', icon: '✧', price: 38, description: 'Bulat bening, segarnya nggak banyak drama.' },
    { id: 'yakult', kind: 'topping', name: 'Yakult swirl', icon: '◉', price: 52, description: 'Probiotik bertemu teh, mereka baik-baik saja.' },
    { id: 'cincau', kind: 'topping', name: 'Cincau kenyal', icon: '▦', price: 60, description: 'Tekstur nostalgia di dasar gelas.' },
    { id: 'milk-foam', kind: 'topping', name: 'Milk foam', icon: '☁', price: 75, description: 'Awan kecil buat mood yang besar.' },
    { id: 'pastel-straw', kind: 'decor', name: 'Sedotan pastel', icon: '↗', price: 30, description: 'Satu garis warna di setiap tegukan.' },
    { id: 'sticker', kind: 'decor', name: 'Stiker cup lucu', icon: '♡', price: 44, description: 'Biar orang tahu ini dibuat pakai hati.' },
    { id: 'mini-plant', kind: 'decor', name: 'Tanaman mini', icon: '♧', price: 70, description: 'Teman hijau yang nggak pernah minta revisi.' },
    { id: 'string-lights', kind: 'decor', name: 'Lampu tumblr', icon: '✦', price: 85, description: 'Golden hour sampai malam ikut hangat.' },
    { id: 'sleepy-cat', kind: 'decor', name: 'Kucing kasir', icon: '⌁', price: 110, description: 'Tidur di meja. Tetap bagian dari tim.' }
  ];

  const saved = loadSave();
  const state = {
    day: saved.day || 1,
    orderInDay: saved.orderInDay || 0,
    orderIndex: typeof saved.orderIndex === 'number' ? saved.orderIndex : 0,
    totalServed: saved.totalServed || 0,
    coins: typeof saved.coins === 'number' ? saved.coins : 96,
    unlocked: Array.isArray(saved.unlocked) ? saved.unlocked : ['lemon'],
    decor: Array.isArray(saved.decor) ? saved.decor : [],
    history: Array.isArray(saved.history) ? saved.history.slice(-5) : [],
    sound: saved.sound !== false,
    order: null,
    stage: 0,
    brewed: false,
    profile: { melati: 0.55, sepet: 0.18, pekat: 0.44 },
    syrup: 0,
    stirTurns: 0,
    ice: 0,
    iceVisuals: [],
    topping: 'none',
    finishMode: 'sealer',
    finished: false,
    finishScore: 0,
    pouring: false,
    stirring: false,
    rubbering: false,
    lastAngle: null,
    rubberTurns: 0,
    sealPressing: false,
    sealStartedAt: 0,
    sealProgress: 0,
    particles: [],
    ripple: 0,
    served: false,
    now: 0,
    lastFrame: 0,
    toastTimer: null
  };

  let audioContext = null;
  let canvasScale = 1;

  function loadSave() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    } catch (error) {
      return {};
    }
  }

  function saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        day: state.day,
        orderInDay: state.orderInDay,
        orderIndex: state.orderIndex,
        totalServed: state.totalServed,
        coins: state.coins,
        unlocked: state.unlocked,
        decor: state.decor,
        history: state.history.slice(-5),
        sound: state.sound
      }));
    } catch (error) {
      // The game still works when storage is unavailable.
    }
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, amount) {
    return a + (b - a) * amount;
  }

  function easeOut(value) {
    return 1 - Math.pow(1 - clamp(value, 0, 1), 3);
  }

  function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    const number = parseInt(clean, 16);
    const r = (number >> 16) & 255;
    const g = (number >> 8) & 255;
    const b = number & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function roundRect(context, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  function polygon(points, fill, stroke = null, lineWidth = 1) {
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point[0], point[1]);
      else ctx.lineTo(point[0], point[1]);
    });
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  function isoShadow(x, y, width, depth, alpha = .2) {
    ctx.save();
    ctx.fillStyle = `rgba(80, 53, 65, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y, width, depth, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function isoBlock(x, baseY, width, depth, height, colors, stroke = 'rgba(96, 64, 66, .28)') {
    const topY = baseY - height;
    const back = [x, topY - depth];
    const right = [x + width / 2, topY - depth / 2];
    const front = [x, topY];
    const left = [x - width / 2, topY - depth / 2];
    const backBottom = [x, baseY - depth];
    const rightBottom = [x + width / 2, baseY - depth / 2];
    const frontBottom = [x, baseY];
    const leftBottom = [x - width / 2, baseY - depth / 2];
    polygon([left, front, frontBottom, leftBottom], colors.left, stroke, 2);
    polygon([front, right, rightBottom, frontBottom], colors.right, stroke, 2);
    polygon([back, right, front, left], colors.top, stroke, 2);
    return { back, right, front, left, backBottom, rightBottom, frontBottom, leftBottom };
  }

  function isoCube(x, y, size, height, colors = { top: '#ecfbfa', left: '#bcdedb', right: '#a8cecc' }) {
    const top = [x, y - size * .58];
    const right = [x + size, y];
    const front = [x, y + size * .58];
    const left = [x - size, y];
    const bottomRight = [x + size, y + height];
    const bottomFront = [x, y + size * .58 + height];
    const bottomLeft = [x - size, y + height];
    polygon([left, front, bottomFront, bottomLeft], colors.left, 'rgba(255,255,255,.72)', 1.5);
    polygon([front, right, bottomRight, bottomFront], colors.right, 'rgba(255,255,255,.72)', 1.5);
    polygon([top, right, front, left], colors.top, 'rgba(255,255,255,.9)', 1.5);
    ctx.fillStyle = 'rgba(255,255,255,.48)';
    polygon([[x - size * .42, y - size * .16], [x - size * .05, y - size * .36], [x + size * .1, y - size * .2], [x - size * .25, y - size * .02]], 'rgba(255,255,255,.42)');
  }

  function kawaiiFace(x, y, scale = 1, tint = '#5f4a54') {
    ctx.save();
    ctx.fillStyle = tint;
    ctx.beginPath(); ctx.ellipse(x - 8 * scale, y, 2.4 * scale, 3.8 * scale, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 8 * scale, y, 2.4 * scale, 3.8 * scale, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = tint; ctx.lineWidth = 1.8 * scale; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y + 2 * scale, 6 * scale, .15, Math.PI - .15); ctx.stroke();
    ctx.fillStyle = 'rgba(236, 126, 129, .48)';
    ctx.beginPath(); ctx.ellipse(x - 15 * scale, y + 7 * scale, 5 * scale, 2.6 * scale, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 15 * scale, y + 7 * scale, 5 * scale, 2.6 * scale, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function formatNumber(number) {
    return new Intl.NumberFormat('id-ID').format(number);
  }

  function hasUnlocked(id) {
    return state.unlocked.includes(id);
  }

  function hasDecor(id) {
    return state.decor.includes(id);
  }

  function showToast(message, tone = 'dark') {
    const toast = $('toast');
    toast.textContent = message;
    toast.dataset.tone = tone;
    toast.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toast.classList.remove('show'), 2100);
  }

  function initAudio() {
    if (!state.sound) return;
    if (!audioContext) {
      const AudioClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioClass) return;
      audioContext = new AudioClass();
    }
    if (audioContext.state === 'suspended') audioContext.resume();
  }

  function tone(frequency, duration = 0.08, type = 'sine', volume = 0.035, delay = 0) {
    if (!state.sound) return;
    initAudio();
    if (!audioContext) return;
    const start = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.025);
  }

  function clink() {
    tone(880, .07, 'triangle', .045);
    tone(1318, .12, 'sine', .025, .035);
  }

  function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
  }

  function loadOrder(index) {
    state.orderIndex = (index + orders.length) % orders.length;
    state.order = orders[state.orderIndex];
    state.stage = 0;
    state.brewed = false;
    state.profile = { melati: 0.55, sepet: 0.18, pekat: 0.44 };
    state.syrup = 0;
    state.stirTurns = 0;
    state.ice = 0;
    state.iceVisuals = [];
    state.topping = 'none';
    state.finishMode = 'sealer';
    state.finished = false;
    state.finishScore = 0;
    state.pouring = false;
    state.stirring = false;
    state.rubbering = false;
    state.lastAngle = null;
    state.rubberTurns = 0;
    state.sealPressing = false;
    state.sealProgress = 0;
    state.served = false;
    state.particles = [];
    state.ripple = 0;
    $('melatiRange').value = 55;
    $('sepetRange').value = 18;
    $('pekatRange').value = 44;
    renderOrder();
    renderToppings();
    updateMeters();
    updateStageUI();
    saveGame();
  }

  function renderOrder() {
    const order = state.order;
    setText('dayLabel', `Hari ${String(state.day).padStart(2, '0')}`);
    setText('orderCountLabel', `${state.orderInDay}/5`);
    setText('coinLabel', formatNumber(state.coins));
    setText('shopCoinLabel', formatNumber(state.coins));
    setText('customerName', order.name);
    setText('customerNumber', `#${String((state.orderIndex % orders.length) + 1).padStart(2, '0')}`);
    setText('customerAvatar', order.avatar);
    setText('orderQuote', order.quote);
    $('customerAvatar').style.background = order.color;
    const tags = $('orderTags');
    tags.innerHTML = '';
    const orderTags = [...order.tags];
    orderTags.push(`${order.ice} es batu`);
    if (order.topping !== 'none') orderTags.push(toppingName(order.topping));
    orderTags.forEach((tag, index) => {
      const element = document.createElement('span');
      element.className = 'order-tag';
      element.innerHTML = index === orderTags.length - 1 && order.topping !== 'none' ? `<strong>✦</strong> ${tag}` : tag;
      tags.appendChild(element);
    });
    setText('orderReward', `+ 8–${14 + Math.floor(state.orderIndex / 2)} koin`);
    renderHistory();
  }

  function renderHistory() {
    const list = $('historyList');
    list.innerHTML = '';
    if (!state.history.length) {
      const empty = document.createElement('span');
      empty.className = 'empty-history';
      empty.textContent = 'Belum ada yang disajikan. Meja masih hangat.';
      list.appendChild(empty);
      return;
    }
    state.history.slice(-3).reverse().forEach((item) => {
      const entry = document.createElement('span');
      entry.className = 'history-item';
      entry.innerHTML = `<span>${item.name}</span><b>${item.score}</b>`;
      list.appendChild(entry);
    });
  }

  function toppingName(id) {
    const item = shopItems.find((entry) => entry.id === id);
    return item ? item.name : 'tanpa topping';
  }

  function updateMeters() {
    const fields = [
      ['melati', 'melatiRange', 'melatiValue'],
      ['sepet', 'sepetRange', 'sepetValue'],
      ['pekat', 'pekatRange', 'pekatValue']
    ];
    fields.forEach(([key, rangeId, valueId]) => {
      const value = Math.round(state.profile[key] * 100);
      $(rangeId).value = value;
      setText(valueId, value);
    });
    const vibe = state.profile.pekat > .72
      ? 'Aftertaste-nya punya pendapat sendiri.'
      : state.profile.sepet > .54
        ? 'Nah, ini baru sepet yang berwibawa.'
        : state.profile.melati > .7
          ? 'Wangi melatinya sampai ke meja sebelah.'
          : 'Sentuhanmu menentukan aftertaste.';
    setText('tasteNote', vibe);
    const blendStatus = $('blendStatus');
    blendStatus.textContent = state.brewed ? 'sudah diseduh' : 'belum diseduh';
    blendStatus.style.color = state.brewed ? '#6b9b96' : '';
    blendStatus.style.background = state.brewed ? '#e0efec' : '';
  }

  function renderToppings() {
    const area = $('toppingArea');
    const toppingOptions = ['none', 'lemon', 'leci', 'yakult', 'cincau', 'milk-foam'];
    area.innerHTML = `
      <div class="topping-heading"><span>TOPPING</span><em id="toppingHint">pilih kalau mood-mu bilang iya</em></div>
      <div class="topping-options">
        ${toppingOptions.map((id) => {
          const item = id === 'none' ? { name: 'polos', icon: '—', price: 0 } : shopItems.find((entry) => entry.id === id);
          const locked = id !== 'none' && !hasUnlocked(id);
          return `<button type="button" class="topping-option ${state.topping === id ? 'selected' : ''} ${locked ? 'locked' : ''}" data-topping="${id}" title="${locked ? `Beli ${item.name} di kedai` : item.name}"><span>${item.icon}</span><b>${item.name}</b>${locked ? '<small>✦</small>' : ''}</button>`;
        }).join('')}
      </div>`;
    area.querySelectorAll('[data-topping]').forEach((button) => {
      button.addEventListener('click', () => chooseTopping(button.dataset.topping));
    });
  }

  function chooseTopping(id) {
    initAudio();
    if (id !== 'none' && !hasUnlocked(id)) {
      showToast('Topping ini masih ngintip dari etalase. Buka kedai dulu ✦');
      openShop();
      return;
    }
    state.topping = id;
    tone(540, .07, 'sine', .028);
    renderToppings();
    if (id !== 'none') showToast(`${toppingName(id)} masuk daftar racikan.`, 'light');
  }

  function updateStageUI() {
    const stageData = [
      { title: 'Racik karakter tehnya', note: 'Tarik napas. Sore ini kita bikin yang pas.', badge: '3d diorama' },
      { title: 'Bikin manisnya melingkar', note: 'Tahan gula, lalu putar jari di dalam gelas.', badge: 'iso + swirl' },
      { title: 'Dengar esnya jatuh', note: 'Satu tap, satu klinting. Jangan buru-buru.', badge: 'ice physics' },
      { title: 'Finishing yang bikin kangen', note: 'Tutup rapat, lalu serahkan ke yang sedang butuh.', badge: 'last touch' }
    ][state.stage];
    setText('stageTitle', stageData.title);
    setText('toolbarNote', stageData.note);
    setText('canvasBadge', `✦ ${stageData.badge}`);
    document.querySelectorAll('.stage-step').forEach((button) => {
      const step = Number(button.dataset.stage);
      button.classList.toggle('active', step === state.stage);
      button.classList.toggle('done', step < state.stage || state.served);
    });
    ['melatiRange', 'sepetRange', 'pekatRange'].forEach((id) => {
      $(id).disabled = state.stage !== 0 || state.brewed;
    });
    $('brewButton').disabled = state.stage !== 0 || state.brewed;
    $('recipeCard').classList.toggle('recipe-locked', state.stage !== 0);
    setText('stepCount', `${state.stage + 1}/4`);
    renderActionControls();
    updateMeters();
  }

  function renderActionControls() {
    const controls = $('actionControls');
    const actionTitle = $('actionTitle');
    const actionKicker = $('actionKicker');
    const actionHelp = $('actionHelp');
    const actionButton = $('actionButton');
    if (state.stage === 0) {
      actionKicker.textContent = 'LANGKAH BERIKUTNYA';
      actionTitle.textContent = 'Rasa dulu, baru gula';
      actionHelp.textContent = 'Klik seduh untuk mengunci profil teh dan lanjut ke gula cair.';
      controls.innerHTML = `<button class="primary-button wide" id="actionButton" type="button">Seduh racikan <span>→</span></button>`;
      $('actionButton').addEventListener('click', brewTea);
      return;
    }
    if (state.stage === 1) {
      actionKicker.textContent = 'TAHAN & PUTAR';
      actionTitle.textContent = 'Gula cair, jangan panik';
      actionHelp.textContent = 'Tahan tombol untuk menuang. Setelah itu, putar jari di area gelas sampai pusaran menyatu.';
      controls.innerHTML = `
        <button class="primary-button wide hold-button" id="syrupButton" type="button">Tahan untuk tuang gula <span>↘</span></button>
        <div class="progress-track" aria-label="Takaran gula"><span id="syrupProgress"></span></div>
        <div class="hint" id="stirHint"><b>↻</b> Putar di dalam gelas · ${Math.round(state.stirTurns * 100)}% menyatu</div>
        <button class="secondary-button wide" id="nextStageButton" type="button" disabled>Lanjut ke es batu <span>→</span></button>`;
      const syrupButton = $('syrupButton');
      syrupButton.addEventListener('pointerdown', beginPour);
      syrupButton.addEventListener('pointerup', stopPour);
      syrupButton.addEventListener('pointercancel', stopPour);
      syrupButton.addEventListener('pointerleave', (event) => { if (state.pouring && event.buttons === 0) stopPour(); });
      $('nextStageButton').addEventListener('click', goToIce);
      updateActionProgress();
      return;
    }
    if (state.stage === 2) {
      actionKicker.textContent = 'KLANG KLANG';
      actionTitle.textContent = 'Es batu sesuai vibes';
      actionHelp.textContent = `Request-nya ${state.order.ice} batu. Tap tombol atau bagian atas gelas untuk menjatuhkan es satu per satu.`;
      controls.innerHTML = `
        <div class="ice-count"><span>es masuk gelas</span><strong id="iceCount">${state.ice} / ${state.order.ice}</strong></div>
        <button class="primary-button wide" id="iceButton" type="button">Jatuhkan satu es <span>✧</span></button>
        <div class="hint"><b>tips:</b> sedikit lebih banyak masih dimaafkan.</div>
        <button class="secondary-button wide" id="nextStageButton" type="button" disabled>Ke finishing <span>→</span></button>`;
      $('iceButton').addEventListener('click', addIce);
      $('nextStageButton').addEventListener('click', goToFinish);
      updateActionProgress();
      return;
    }
    actionKicker.textContent = 'PILIH RITUAL TERAKHIR';
    actionTitle.textContent = 'Bikin rapat, bikin nostalgia';
    actionHelp.textContent = state.finishMode === 'sealer'
      ? 'Tahan tuas sealer, lepas saat indikator berada di zona hijau.'
      : 'Swipe melingkar di bibir gelas minimal satu putaran untuk mengikat karetnya.';
    controls.innerHTML = `
      <div class="finish-choice">
        <button class="finish-mode ${state.finishMode === 'sealer' ? 'selected' : ''}" data-finish="sealer" type="button"><b>▣ Cup sealer</b>timing pas</button>
        <button class="finish-mode ${state.finishMode === 'rubber' ? 'selected' : ''}" data-finish="rubber" type="button"><b>◌ Karet gelang</b>nostalgia</button>
      </div>
      ${state.finishMode === 'sealer'
        ? `<button class="primary-button wide hold-button" id="sealButton" type="button">Tahan tuas sealer <span>↓</span></button><div class="progress-track" aria-label="Timing sealer"><span id="sealProgress"></span></div><div class="hint"><b>zona hijau:</b> sekitar 0,6–0,8 detik</div>`
        : `<div class="hint rubber-hint"><b>◌</b> Mulai dari bibir gelas, lalu putar sampai karet mengunci.</div><div class="progress-track" aria-label="Putaran karet"><span id="rubberProgress"></span></div>`}
      <button class="primary-button wide" id="serveButton" type="button" disabled>Sajikan ke ${state.order.name.split(' ')[0]} <span>↗</span></button>`;
    controls.querySelectorAll('[data-finish]').forEach((button) => {
      button.addEventListener('click', () => chooseFinish(button.dataset.finish));
    });
    if (state.finishMode === 'sealer') {
      const sealButton = $('sealButton');
      sealButton.addEventListener('pointerdown', beginSeal);
      sealButton.addEventListener('pointerup', releaseSeal);
      sealButton.addEventListener('pointercancel', releaseSeal);
      sealButton.addEventListener('pointerleave', (event) => { if (state.sealPressing && event.buttons === 0) releaseSeal(); });
    }
    $('serveButton').addEventListener('click', serveOrder);
    updateActionProgress();
  }

  function updateActionProgress() {
    const syrupProgress = $('syrupProgress');
    if (syrupProgress) syrupProgress.style.width = `${clamp(state.syrup, 0, 1) * 100}%`;
    const nextStage = $('nextStageButton');
    if (nextStage) {
      nextStage.disabled = state.stage === 1 ? !(state.syrup >= .08 && state.stirTurns >= .78) : state.ice < 1;
    }
    const iceCount = $('iceCount');
    if (iceCount) iceCount.textContent = `${state.ice} / ${state.order.ice}`;
    const stirHint = $('stirHint');
    if (stirHint) stirHint.innerHTML = `<b>↻</b> Putar di dalam gelas · ${Math.round(clamp(state.stirTurns, 0, 1) * 100)}% menyatu`;
    const sealProgress = $('sealProgress');
    if (sealProgress) sealProgress.style.width = `${state.sealProgress * 100}%`;
    const rubberProgress = $('rubberProgress');
    if (rubberProgress) rubberProgress.style.width = `${clamp(state.rubberTurns / 1.2, 0, 1) * 100}%`;
    const serveButton = $('serveButton');
    if (serveButton) serveButton.disabled = !state.finished;
  }

  function brewTea() {
    if (state.stage !== 0 || state.brewed) return;
    initAudio();
    state.brewed = true;
    state.stage = 1;
    tone(340, .16, 'sine', .035);
    tone(520, .2, 'sine', .025, .08);
    for (let i = 0; i < 10; i += 1) createParticle(470 + Math.random() * 80, 263 + Math.random() * 60, '#fff2d7', 'steam');
    showToast('Racikan terkunci. Sekarang bikin manisnya.', 'light');
    updateStageUI();
  }

  function beginPour(event) {
    if (state.stage !== 1) return;
    event.preventDefault();
    initAudio();
    state.pouring = true;
    event.currentTarget.classList.add('holding');
    tone(260, .12, 'sine', .022);
  }

  function stopPour(event) {
    if (!state.pouring) return;
    state.pouring = false;
    if (event && event.currentTarget) event.currentTarget.classList.remove('holding');
    updateActionProgress();
    if (state.syrup > .08) showToast(state.syrup > .8 ? 'Gulanya mulai punya ambisi.' : 'Pas, lanjut aduk melingkar.', 'light');
  }

  function goToIce() {
    if (state.syrup < .08 || state.stirTurns < .78) {
      showToast('Pusaran belum menyatu. Putar lagi pelan-pelan ya.');
      return;
    }
    state.stage = 2;
    state.pouring = false;
    tone(460, .1, 'triangle', .03);
    showToast('Manisnya sudah nyatu. Waktunya es.', 'light');
    updateStageUI();
  }

  function addIce() {
    if (state.stage !== 2) return;
    if (state.ice >= 10) {
      showToast('Gelasnya sudah penuh dingin. Jangan dipaksa.');
      return;
    }
    state.ice += 1;
    const x = GLASS.left + 29 + Math.random() * (GLASS.right - GLASS.left - 58);
    state.iceVisuals.push({ x, y: 180, targetY: 238 + Math.random() * 72, rotation: (Math.random() - .5) * .7, phase: Math.random() * TAU, born: state.now });
    for (let i = 0; i < 6; i += 1) createParticle(x + (Math.random() - .5) * 28, 231, '#effbfa', 'splash');
    clink();
    state.ripple = 1;
    updateActionProgress();
    if (state.ice === state.order.ice) showToast('Nah, ini dingin yang punya tujuan.', 'light');
  }

  function goToFinish() {
    if (state.ice < 1) {
      showToast('Satu es saja dulu, biar ada bunyi klinting.');
      return;
    }
    state.stage = 3;
    state.iceVisuals.forEach((ice) => { ice.targetY = 246 + Math.random() * 80; });
    tone(590, .1, 'triangle', .03);
    showToast('Tinggal finishing. Pilih ritual favoritmu.', 'light');
    updateStageUI();
  }

  function chooseFinish(mode) {
    if (state.finished || state.finishMode === mode) return;
    state.finishMode = mode;
    state.finishScore = 0;
    state.rubberTurns = 0;
    state.sealProgress = 0;
    state.sealPressing = false;
    tone(530, .08, 'sine', .025);
    updateStageUI();
  }

  function beginSeal(event) {
    if (state.stage !== 3 || state.finishMode !== 'sealer' || state.finished) return;
    event.preventDefault();
    initAudio();
    state.sealPressing = true;
    state.sealStartedAt = performance.now();
    state.sealProgress = 0;
    if (event.currentTarget.setPointerCapture) event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.classList.add('holding');
    tone(180, .1, 'sawtooth', .018);
  }

  function releaseSeal(event) {
    if (!state.sealPressing) return;
    state.sealPressing = false;
    if (event && event.currentTarget) event.currentTarget.classList.remove('holding');
    const elapsed = performance.now() - state.sealStartedAt;
    const timingScore = clamp(1 - Math.abs(elapsed - 680) / 680, 0, 1);
    state.finishScore = timingScore;
    state.sealProgress = clamp(elapsed / 1000, 0, 1);
    if (elapsed >= 560 && elapsed <= 840) {
      completeFinish(timingScore, 'Klik! Filmnya rapat dan timing-mu manis.');
    } else {
      tone(160, .13, 'triangle', .02);
      showToast(elapsed < 560 ? 'Kepagian. Tunggu indikator turun sedikit.' : 'Kelewat matang. Tuasnya diajak kompromi ya.');
    }
    updateActionProgress();
  }

  function completeFinish(score, message) {
    state.finished = true;
    state.finishScore = clamp(score, .35, 1);
    tone(660, .12, 'triangle', .035);
    tone(990, .16, 'sine', .025, .08);
    for (let i = 0; i < 16; i += 1) createParticle(510 + (Math.random() - .5) * 110, 197, i % 2 ? '#fff2d7' : '#e3ad61', 'spark');
    showToast(message, 'light');
    updateActionProgress();
  }

  function serveOrder() {
    if (!state.finished || state.served) return;
    initAudio();
    state.served = true;
    const profileScore = 1 - (Math.abs(state.profile.melati - state.order.profile.melati) + Math.abs(state.profile.sepet - state.order.profile.sepet) + Math.abs(state.profile.pekat - state.order.profile.pekat)) / 3;
    const sugarScore = clamp(1 - Math.abs(state.syrup - state.order.sugar) * 1.5, 0, 1);
    const iceScore = clamp(1 - Math.abs(state.ice - state.order.ice) * .12, 0, 1);
    const stirScore = clamp(state.stirTurns / 1.1, 0, 1);
    const toppingScore = state.topping === state.order.topping ? 1 : (state.order.topping === 'none' && state.topping === 'none' ? 1 : .42);
    const score = Math.round(clamp((profileScore * .37 + sugarScore * .2 + iceScore * .12 + stirScore * .13 + toppingScore * .1 + state.finishScore * .08) * 100, 0, 100));
    const reward = 7 + Math.round(score / 16) + (score >= 94 ? 3 : 0);
    state.coins += reward;
    state.totalServed += 1;
    state.orderInDay += 1;
    if (state.orderInDay >= 5) {
      state.day += 1;
      state.orderInDay = 0;
    }
    state.history.push({ name: state.order.name.split(' ')[0], score });
    state.history = state.history.slice(-5);
    saveGame();
    renderOrder();
    showResult(score, reward);
    tone(520, .14, 'triangle', .035);
    tone(780, .21, 'sine', .028, .11);
  }

  function showResult(score, reward) {
    const phrases = score >= 92
      ? ['Pas banget, kak.', 'Gelasnya pulang dengan tenang.']
      : score >= 75
        ? ['Nyaris wasgitel.', 'Customer bilang: boleh repeat.']
        : ['Tetap diminum sampai habis.', 'Belum viral, tapi jujur.'];
    setText('resultTitle', phrases[0]);
    setText('resultSubtitle', phrases[1]);
    setText('scoreValue', score);
    setText('earnedCoins', `+ ${reward} ✦`);
    setText('scoreCaption', score >= 92 ? 'wasgitel certified' : score >= 75 ? 'sore approved' : 'tetap cozy');
    const ring = $('scoreRing');
    const color = score >= 92 ? '#e7b265' : score >= 75 ? '#83aaa1' : '#d99a81';
    ring.style.borderColor = color;
    ring.style.borderRightColor = hexToRgba(color, .35);
    ring.style.borderBottomColor = hexToRgba(color, .35);
    $('shareFeedback').textContent = '';
    $('resultModal').classList.remove('hidden');
    $('closeResultButton').focus();
  }

  function closeModal(element) {
    element.classList.add('hidden');
  }

  function openShop() {
    renderShop();
    $('shopPanel').classList.remove('hidden');
    $('shopButton').setAttribute('aria-expanded', 'true');
  }

  function closeShop() {
    $('shopPanel').classList.add('hidden');
    $('shopButton').setAttribute('aria-expanded', 'false');
  }

  function renderShop() {
    setText('shopCoinLabel', formatNumber(state.coins));
    const grid = $('shopGrid');
    grid.innerHTML = shopItems.map((item) => {
      const owned = item.kind === 'topping' ? hasUnlocked(item.id) : hasDecor(item.id);
      return `<article class="shop-item"><span class="shop-icon">${item.icon}</span><h3>${item.name}</h3><p>${item.description}</p><button type="button" data-buy="${item.id}" class="${owned ? 'owned' : ''}" ${owned ? 'disabled' : ''}>${owned ? 'sudah punya ✓' : `beli · ${item.price} ✦`}</button></article>`;
    }).join('');
    grid.querySelectorAll('[data-buy]').forEach((button) => {
      button.addEventListener('click', () => buyItem(button.dataset.buy));
    });
  }

  function buyItem(id) {
    const item = shopItems.find((entry) => entry.id === id);
    if (!item || (item.kind === 'topping' ? hasUnlocked(id) : hasDecor(id))) return;
    if (state.coins < item.price) {
      showToast('Koinnya belum cukup. Layani satu pesanan lagi ya.');
      return;
    }
    state.coins -= item.price;
    if (item.kind === 'topping') state.unlocked.push(id);
    else state.decor.push(id);
    saveGame();
    setText('coinLabel', formatNumber(state.coins));
    renderShop();
    renderToppings();
    tone(720, .1, 'triangle', .035);
    showToast(`${item.name} resmi jadi bagian dari kedai.`, 'light');
  }

  function shareResult() {
    const score = $('scoreValue').textContent;
    const text = `Aku baru bikin Es Teh Simulator: ${score}/100 — ${state.order.quote} 🍹\n#EsTehSimulator #WarungSore`;
    const feedback = $('shareFeedback');
    if (navigator.share) {
      navigator.share({ title: 'Es Teh Simulator', text }).then(() => {
        feedback.textContent = 'Sip, tinggal tunggu reply dari Threads.';
      }).catch(() => {});
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        feedback.textContent = 'Caption disalin. Tinggal paste ke Threads ✦';
      }).catch(() => {
        feedback.textContent = text;
      });
    } else feedback.textContent = text;
  }

  function nextOrder() {
    closeModal($('resultModal'));
    loadOrder(state.orderIndex + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function addParticle(x, y, color, kind) {
    state.particles.push({ x, y, color, kind, vx: (Math.random() - .5) * (kind === 'spark' ? 1.8 : 1.2), vy: kind === 'steam' ? -.45 - Math.random() * .5 : -1.1 - Math.random() * 1.8, life: 1, size: 2 + Math.random() * (kind === 'splash' ? 3 : 2), rotation: Math.random() * TAU });
  }

  function createParticle(x, y, color, kind) {
    addParticle(x, y, color, kind);
  }

  function updateScene(delta) {
    const dt = Math.min(delta, 40);
    state.now += dt;
    if (state.pouring) {
      state.syrup = clamp(state.syrup + dt * .00025, 0, 1.12);
      if (Math.random() < .28) createParticle(170 + Math.random() * 10, 253, '#e3a24f', 'drop');
      if (Math.random() < .08) tone(180 + Math.random() * 22, .045, 'sine', .008);
    }
    if (state.sealPressing) {
      const elapsed = performance.now() - state.sealStartedAt;
      state.sealProgress = clamp(elapsed / 1000, 0, 1);
      if (Math.random() < .12) createParticle(824 + Math.random() * 40, 260 + state.sealProgress * 45, '#f5e1c1', 'spark');
      updateActionProgress();
    }
    state.ripple = Math.max(0, state.ripple - dt * .0019);
    state.iceVisuals.forEach((ice) => {
      ice.y = lerp(ice.y, ice.targetY, .11);
      ice.rotation += Math.sin(state.now * .002 + ice.phase) * .0015;
    });
    state.particles.forEach((particle) => {
      particle.x += particle.vx * dt * .06;
      particle.y += particle.vy * dt * .06;
      particle.vy += particle.kind === 'drop' ? .05 : .015;
      particle.life -= dt * (particle.kind === 'steam' ? .0008 : .0019);
      particle.rotation += .03;
    });
    state.particles = state.particles.filter((particle) => particle.life > 0);
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * ratio));
    canvas.height = Math.max(1, Math.round(rect.height * ratio));
    canvasScale = rect.width / WIDTH;
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / canvasScale,
      y: (event.clientY - rect.top) / canvasScale
    };
  }

  function isInsideGlass(point, radius = 100) {
    return Math.hypot(point.x - GLASS.stirX, point.y - GLASS.stirY) <= radius;
  }

  function angleAt(point, centerX = GLASS.stirX, centerY = GLASS.stirY) {
    return Math.atan2(point.y - centerY, point.x - centerX);
  }

  function angleDelta(current, previous) {
    let delta = current - previous;
    if (delta > Math.PI) delta -= TAU;
    if (delta < -Math.PI) delta += TAU;
    return delta;
  }

  function handlePointerDown(event) {
    const point = canvasPoint(event);
    initAudio();
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    if (state.stage === 1) {
      if (isInsideGlass(point, 101)) {
        state.stirring = true;
        state.lastAngle = angleAt(point);
        tone(420, .05, 'sine', .012);
        return;
      }
      if (point.x > 92 && point.x < 216 && point.y > 220 && point.y < 400) {
        state.pouring = true;
        showToast('Tahan… gula cair sedang turun.', 'light');
        return;
      }
    }
    if (state.stage === 2 && ((point.x > GLASS.left - 30 && point.x < GLASS.right + 30 && point.y > 177 && point.y < 310) || (point.x > 99 && point.x < 214 && point.y > 220 && point.y < 395))) {
      addIce();
      return;
    }
    if (state.stage === 3 && state.finishMode === 'rubber' && Math.hypot(point.x - GLASS.stirX, point.y - GLASS.stirY) > 67 && Math.hypot(point.x - GLASS.stirX, point.y - GLASS.stirY) < 150) {
      state.rubbering = true;
      state.lastAngle = angleAt(point);
      tone(300, .06, 'sine', .012);
    }
  }

  function handlePointerMove(event) {
    const point = canvasPoint(event);
    if (state.stirring && state.stage === 1) {
      if (isInsideGlass(point, 116)) {
        const angle = angleAt(point);
        if (state.lastAngle !== null) {
          const amount = angleDelta(angle, state.lastAngle);
          state.stirTurns += Math.abs(amount) / TAU;
          state.ripple = 1;
        }
        state.lastAngle = angle;
        updateActionProgress();
      }
    }
    if (state.rubbering && state.stage === 3) {
      const distance = Math.hypot(point.x - GLASS.stirX, point.y - GLASS.stirY);
      if (distance > 62 && distance < 155) {
        const angle = angleAt(point);
        if (state.lastAngle !== null) state.rubberTurns += Math.abs(angleDelta(angle, state.lastAngle)) / TAU;
        state.lastAngle = angle;
        updateActionProgress();
      }
    }
  }

  function handlePointerUp() {
    if (state.stirring) {
      state.stirring = false;
      state.lastAngle = null;
      if (state.stirTurns >= .78) showToast('Pusaran menyatu. Manisnya nggak lari ke mana-mana.', 'light');
    }
    if (state.rubbering) {
      state.rubbering = false;
      state.lastAngle = null;
      if (state.rubberTurns >= 1.08) {
        completeFinish(clamp(.65 + state.rubberTurns * .18, .65, 1), 'Sret! Karet gelangnya nostalgia sekali.');
      } else {
        showToast('Putarnya belum satu lingkaran penuh. Coba lagi.');
      }
      updateActionProgress();
    }
    if (state.pouring) {
      state.pouring = false;
      updateActionProgress();
    }
  }

  function draw() {
    const drawScale = canvas.width / WIDTH;
    ctx.setTransform(drawScale, 0, 0, drawScale, 0, 0);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawBackground();
    drawCounter();
    drawDecor();
    drawTeaJars();
    drawSugarDispenser();
    drawSealer();
    drawGlass();
    drawParticles();
    drawCanvasInstructions();
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, 470);
    sky.addColorStop(0, '#c9dbe3');
    sky.addColorStop(.48, '#f0d2ae');
    sky.addColorStop(1, '#e6a777');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Soft golden-hour glow plus rounded clouds keep the isometric scene playful.
    const glow = ctx.createRadialGradient(812, 88, 8, 812, 88, 190);
    glow.addColorStop(0, 'rgba(255, 247, 201, .95)');
    glow.addColorStop(1, 'rgba(255, 224, 166, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(610, -55, 410, 330);
    ctx.fillStyle = 'rgba(255, 244, 194, .82)';
    ctx.beginPath(); ctx.arc(812, 90, 34, 0, TAU); ctx.fill();

    const clouds = [[110, 92, .9], [381, 125, .63], [611, 74, .46]];
    clouds.forEach(([x, y, scale]) => {
      ctx.save(); ctx.globalAlpha = .42 * scale;
      ctx.fillStyle = '#fff9ee';
      ctx.beginPath();
      ctx.ellipse(x, y, 48 * scale, 15 * scale, 0, 0, TAU);
      ctx.ellipse(x - 24 * scale, y + 3 * scale, 23 * scale, 11 * scale, 0, 0, TAU);
      ctx.ellipse(x + 23 * scale, y + 2 * scale, 30 * scale, 12 * scale, 0, 0, TAU);
      ctx.fill(); ctx.restore();
    });

    // Wall grain and tiny isometric tiles add depth without feeling noisy.
    for (let i = 0; i < 65; i += 1) {
      const x = (i * 167) % WIDTH;
      const y = 42 + ((i * 71) % 285);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(88, 75, 102, .055)' : 'rgba(255,255,255,.12)';
      ctx.fillRect(x, y, 1.5, 1.5);
    }
    ctx.strokeStyle = 'rgba(112, 104, 125, .08)';
    ctx.lineWidth = 1;
    for (let i = -1; i < 8; i += 1) {
      ctx.beginPath(); ctx.moveTo(i * 150, 380); ctx.lineTo(i * 150 + 225, 306); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i * 150 + 225, 306); ctx.lineTo(i * 150 + 450, 380); ctx.stroke();
    }

    // Cute hanging menu card with a lifted corner.
    ctx.save();
    ctx.translate(710, 78);
    ctx.rotate(.025);
    polygon([[3, 4], [166, 7], [158, 123], [-5, 113]], 'rgba(73, 59, 75, .18)');
    polygon([[0, 0], [163, 3], [155, 116], [-8, 108]], '#fff3dc', 'rgba(126, 94, 92, .18)', 2);
    polygon([[137, 1], [163, 3], [155, 27]], '#f4ce9a');
    ctx.fillStyle = '#a15f5c';
    ctx.font = '800 14px Manrope, sans-serif';
    ctx.fillText('WARUNG SORE', 16, 25);
    ctx.fillStyle = '#9b8b91';
    ctx.font = '500 8px DM Mono, monospace';
    ctx.fillText('racikan kecil, cerita besar', 16, 42);
    ctx.strokeStyle = 'rgba(172, 114, 97, .34)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(16, 53); ctx.lineTo(143, 53); ctx.stroke();
    [['TEH MELATI', '7'], ['ES TEH LECI', '12'], ['TEH WASGITEL', '10']].forEach((item, index) => {
      ctx.fillStyle = '#766874'; ctx.font = '600 8px Manrope, sans-serif'; ctx.fillText(item[0], 16, 70 + index * 13);
      ctx.fillStyle = '#bd705d'; ctx.fillText(item[1], 136, 70 + index * 13);
    });
    ctx.restore();
  }

  function drawCounter() {
    // A chunky isometric counter: top, bevel, and front apron are separate faces.
    const apron = ctx.createLinearGradient(0, 460, 0, HEIGHT);
    apron.addColorStop(0, '#c67b70');
    apron.addColorStop(1, '#8e5d6b');
    ctx.fillStyle = apron;
    ctx.fillRect(0, 454, WIDTH, HEIGHT - 454);
    polygon([[0, 456], [500, 563], [1000, 456], [1000, 641], [0, 641]], apron);
    polygon([[0, 455], [500, 562], [1000, 455], [1000, 482], [500, 592], [0, 482]], 'rgba(103, 62, 78, .2)');
    polygon([[0, 370], [500, 309], [1000, 370], [500, 526]], '#e1a078', 'rgba(106, 73, 85, .23)', 3);
    polygon([[0, 370], [500, 309], [500, 327], [0, 389]], '#f0b685');
    polygon([[500, 309], [1000, 370], [1000, 389], [500, 327]], '#ce7e70');
    polygon([[0, 389], [500, 526], [1000, 389], [1000, 409], [500, 549], [0, 409]], 'rgba(142, 78, 86, .17)');

    // Plank seams follow the isometric perspective.
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 232, 183, .22)'; ctx.lineWidth = 2;
    for (let i = -2; i < 8; i += 1) {
      ctx.beginPath(); ctx.moveTo(i * 160, 371 + i * 9); ctx.lineTo(500 + i * 160, 526 + i * 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(500 + i * 160, 310 + i * 9); ctx.lineTo(1000 + i * 160, 370 + i * 9); ctx.stroke();
    }
    ctx.restore();

    // Little rug under the hero drink makes the center feel like a diorama.
    polygon([[363, 424], [512, 384], [660, 424], [510, 470]], 'rgba(255, 227, 182, .18)');
    ctx.strokeStyle = 'rgba(255, 243, 211, .26)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(403, 425); ctx.lineTo(510, 455); ctx.lineTo(617, 424); ctx.stroke();
    isoShadow(510, 514, 153, 23, .22);
  }

  function drawDecor() {
    // left tiny chalk sign
    ctx.save();
    ctx.translate(42, 335);
    ctx.rotate(-.035);
    ctx.fillStyle = 'rgba(68,44,35,.15)';
    roundRect(ctx, 3, 6, 173, 81, 7);
    ctx.fill();
    polygon([[166, 4], [178, 9], [178, 84], [166, 81]], '#c77c69', 'rgba(101, 63, 74, .2)', 1.5);
    ctx.fillStyle = '#f5e4bd';
    roundRect(ctx, 0, 0, 166, 77, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(166,101,67,.35)';
    ctx.lineWidth = 1;
    roundRect(ctx, 8, 8, 157, 65, 5);
    ctx.stroke();
    ctx.fillStyle = '#aa6349';
    ctx.font = '700 15px Manrope, sans-serif';
    ctx.fillText('ES TEH', 30, 32);
    ctx.fillStyle = '#c09255';
    ctx.font = '500 8px DM Mono, monospace';
    ctx.fillText('dingin • manis • personal', 17, 51);
    ctx.fillText('open sampai esnya habis', 27, 64);
    ctx.restore();
    // string lights
    if (hasDecor('string-lights')) {
      ctx.strokeStyle = 'rgba(105,66,48,.5)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(240, 63); ctx.quadraticCurveTo(470, 125, 720, 59); ctx.stroke();
      for (let i = 0; i < 8; i += 1) {
        const x = 270 + i * 58;
        const y = 77 + Math.sin(i * .9) * 13;
        ctx.strokeStyle = 'rgba(93,58,44,.4)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, y - 11); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = i % 2 ? '#ffe7a0' : '#fff4c8';
        ctx.shadowColor = '#ffeab0'; ctx.shadowBlur = 15;
        ctx.beginPath(); ctx.arc(x, y + 2, 5, 0, TAU); ctx.fill();
        ctx.shadowBlur = 0;
      }
    } else {
      ctx.strokeStyle = 'rgba(113,72,52,.18)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(248, 72); ctx.quadraticCurveTo(470, 129, 700, 77); ctx.stroke();
    }
    // plant / cat acquired decor
    if (hasDecor('mini-plant')) drawPlant(744, 394);
    if (hasDecor('sleepy-cat')) drawCat(840, 430);
  }

  function drawPlant(x, y) {
    ctx.save();
    isoShadow(x, y + 20, 33, 7, .18);
    polygon([[x + 19, y - 5], [x + 27, y - 1], [x + 23, y + 23], [x + 15, y + 25]], '#a96760');
    ctx.fillStyle = '#c27d59';
    roundRect(ctx, x - 20, y - 7, 39, 27, 8); ctx.fill();
    polygon([[x, y - 14], [x + 21, y - 7], [x, y + 1], [x - 21, y - 7]], '#e1a07a');
    ctx.fillStyle = '#7d9a6f';
    [[-17, -12, -.6], [-5, -28, .1], [8, -22, .65], [19, -10, .8]].forEach(([dx, dy, rotation]) => {
      ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(rotation);
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 18, 0, 0, TAU); ctx.fill(); ctx.restore();
    });
    ctx.restore();
  }

  function drawCat(x, y) {
    ctx.save();
    ctx.fillStyle = 'rgba(74,48,38,.18)';
    ctx.beginPath(); ctx.ellipse(x, y + 8, 48, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#dfb48d';
    ctx.beginPath(); ctx.ellipse(x, y - 3, 35, 17, -.04, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 18, y - 12, 16, 0, TAU); ctx.fill();
    ctx.fillStyle = '#dfb48d';
    ctx.beginPath(); ctx.moveTo(x + 8, y - 24); ctx.lineTo(x + 12, y - 42); ctx.lineTo(x + 22, y - 27); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 26, y - 27); ctx.lineTo(x + 37, y - 41); ctx.lineTo(x + 38, y - 19); ctx.fill();
    ctx.strokeStyle = '#76584d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 14, y - 13); ctx.lineTo(x + 18, y - 12); ctx.moveTo(x + 27, y - 13); ctx.lineTo(x + 31, y - 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(118,88,77,.65)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 10, y - 7); ctx.lineTo(x - 5, y - 5); ctx.moveTo(x + 10, y - 3); ctx.lineTo(x - 3, y + 1); ctx.stroke();
    ctx.restore();
  }

  function drawTeaJars() {
    const jars = [
      { x: 252, color: '#b7c69d', shade: '#849b85', label: 'MELATI', amount: state.profile.melati },
      { x: 315, color: '#d4a05f', shade: '#b8735f', label: 'SEPET', amount: state.profile.sepet },
      { x: 378, color: '#865343', shade: '#644052', label: 'PEKAT', amount: state.profile.pekat }
    ];
    jars.forEach((jar, index) => {
      const top = 294;
      const bottom = 424;
      const width = 49;
      const depth = 20;
      isoShadow(jar.x, bottom + 3, 30, 7, .18);
      // right side gives each glass jar its little isometric edge
      polygon([[jar.x + width / 2 - 2, top + 12], [jar.x + width / 2 + 9, top + 17], [jar.x + width / 2 + 9, bottom - 7], [jar.x + width / 2 - 2, bottom]], hexToRgba(jar.shade, .83), 'rgba(100, 69, 76, .25)', 1.5);
      ctx.fillStyle = 'rgba(255, 248, 224, .43)';
      roundRect(ctx, jar.x - width / 2, top + 11, width, bottom - top - 11, 9); ctx.fill();
      ctx.save();
      roundRect(ctx, jar.x - width / 2, top + 11, width, bottom - top - 11, 9); ctx.clip();
      const fillTop = bottom - 10 - jar.amount * 82;
      const teaFill = ctx.createLinearGradient(0, fillTop, 0, bottom);
      teaFill.addColorStop(0, hexToRgba(jar.color, .7));
      teaFill.addColorStop(1, hexToRgba(jar.shade, .93));
      ctx.fillStyle = teaFill;
      ctx.fillRect(jar.x - width / 2 - 2, fillTop, width + 6, bottom - fillTop + 5);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255, 247, 227, .84)'; ctx.lineWidth = 2;
      roundRect(ctx, jar.x - width / 2, top + 11, width, bottom - top - 11, 9); ctx.stroke();
      // diamond lid makes the jars read as small 3D props.
      polygon([[jar.x, top - 2 - depth / 2], [jar.x + width / 2 + 3, top + 5], [jar.x, top + 12], [jar.x - width / 2 - 3, top + 5]], '#fff1d2', 'rgba(116, 77, 78, .22)', 1.5);
      polygon([[jar.x + width / 2 + 3, top + 5], [jar.x + width / 2 + 9, top + 9], [jar.x, top + 18], [jar.x, top + 12]], 'rgba(199, 133, 103, .55)');
      ctx.fillStyle = '#7e6370';
      ctx.font = '800 7px DM Mono, monospace';
      ctx.textAlign = 'center'; ctx.fillText(jar.label, jar.x, 366); ctx.textAlign = 'left';
      if (index === 0) kawaiiFace(jar.x, 392, .43, '#65705f');
    });
    ctx.fillStyle = 'rgba(89, 62, 78, .72)';
    ctx.font = '800 9px DM Mono, monospace';
    ctx.fillText('PROFIL TEH', 248, 447);
  }

  function drawSugarDispenser() {
    const x = 150;
    const top = 266;
    const bottom = 424;
    ctx.save();
    isoShadow(x + 3, bottom + 3, 47, 8, .19);
    // chunky glass body with a darker right face
    polygon([[x + 31, top + 22], [x + 43, top + 28], [x + 43, bottom - 9], [x + 31, bottom]], '#c27a67', 'rgba(95, 63, 76, .28)', 2);
    ctx.fillStyle = 'rgba(255, 248, 220, .58)';
    roundRect(ctx, x - 36, top + 19, 68, bottom - top - 19, 14); ctx.fill();
    ctx.save();
    roundRect(ctx, x - 36, top + 19, 68, bottom - top - 19, 14); ctx.clip();
    const sugarFill = ctx.createLinearGradient(0, 345, 0, bottom);
    sugarFill.addColorStop(0, '#e9b65e'); sugarFill.addColorStop(1, '#c87854');
    ctx.fillStyle = sugarFill;
    ctx.fillRect(x - 38, 354 - state.syrup * 36, 74, 76 + state.syrup * 36);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 250, 223, .9)'; ctx.lineWidth = 2;
    roundRect(ctx, x - 36, top + 19, 68, bottom - top - 19, 14); ctx.stroke();
    // top plane, cap and tiny nozzle
    polygon([[x, top - 9], [x + 41, top + 5], [x, top + 20], [x - 41, top + 5]], '#fff1d2', 'rgba(111, 75, 80, .25)', 2);
    polygon([[x + 41, top + 5], [x + 48, top + 9], [x, top + 26], [x, top + 20]], '#d8916c');
    ctx.fillStyle = '#ad664e';
    polygon([[x - 7, top - 5], [x + 7, top - 5], [x + 4, top - 25], [x - 4, top - 25]], '#ad664e');
    ctx.fillStyle = '#a96858';
    ctx.font = '800 8px DM Mono, monospace';
    ctx.textAlign = 'center'; ctx.fillText('GULA CAIR', x, top + 4); ctx.textAlign = 'left';
    kawaiiFace(x, 353, .63, '#77515a');
    if (state.pouring) {
      const length = 14 + Math.sin(state.now * .018) * 3;
      const drop = ctx.createLinearGradient(x, top - 25, x, top - 25 + length);
      drop.addColorStop(0, '#d99a49'); drop.addColorStop(1, 'rgba(217, 154, 73, 0)');
      ctx.strokeStyle = drop; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, top - 25); ctx.lineTo(x, top - 25 + length); ctx.stroke();
      ctx.fillStyle = '#e5aa58'; ctx.beginPath(); ctx.arc(x, top - 25 + length, 3, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(93, 60, 76, .7)';
    ctx.font = '700 8px DM Mono, monospace';
    ctx.fillText('tahan untuk tuang', 103, 447);
    ctx.restore();
  }

  function drawSealer() {
    const x = 820;
    const top = 224;
    const bottom = 424;
    ctx.save();
    isoShadow(x + 8, bottom + 3, 76, 10, .2);
    // pastel machine body, built like a toy appliance with top and side planes
    polygon([[x + 65, top + 25], [x + 84, top + 33], [x + 84, bottom - 7], [x + 65, bottom]], '#b86469', 'rgba(95, 61, 75, .3)', 2);
    ctx.fillStyle = '#d97f72';
    roundRect(ctx, x - 65, top + 25, 130, bottom - top - 25, 16); ctx.fill();
    polygon([[x, top - 1], [x + 67, top + 23], [x, top + 49], [x - 67, top + 23]], '#eea47d', 'rgba(111, 68, 76, .3)', 2);
    polygon([[x + 67, top + 23], [x + 84, top + 31], [x, top + 59], [x, top + 49]], '#ba6b6b');
    // inset panel
    ctx.fillStyle = '#efa27f';
    roundRect(ctx, x - 50, top + 48, 100, 93, 11); ctx.fill();
    polygon([[x - 38, top + 62], [x + 31, top + 62], [x + 43, top + 68], [x - 27, top + 68]], 'rgba(255, 207, 153, .25)');
    ctx.fillStyle = '#765261';
    roundRect(ctx, x - 34, top + 70, 68, 40, 9); ctx.fill();
    ctx.fillStyle = '#fff0d3';
    ctx.font = '900 8px DM Mono, monospace'; ctx.textAlign = 'center'; ctx.fillText('SEAL', x, top + 95); ctx.textAlign = 'left';
    ctx.fillStyle = state.stage === 3 && state.finishMode === 'sealer' ? '#a8d383' : '#d7b09c';
    ctx.beginPath(); ctx.arc(x, top + 128, 6, 0, TAU); ctx.fill();
    // lever with an oversized candy-like handle
    const leverAmount = state.sealPressing ? easeOut(state.sealProgress) : state.finished && state.finishMode === 'sealer' ? .77 : .05;
    ctx.save();
    ctx.translate(x + 35, top + 16);
    ctx.rotate(-.16 + leverAmount * .76);
    ctx.strokeStyle = '#634a60'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 91); ctx.stroke();
    ctx.fillStyle = '#f5c479'; ctx.beginPath(); ctx.arc(0, 96, 17, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(117, 76, 77, .28)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#9b635f'; ctx.font = '900 7px DM Mono, monospace'; ctx.textAlign = 'center'; ctx.fillText('TARIK', 0, 99); ctx.textAlign = 'left';
    ctx.restore();
    if (state.stage === 3 && state.finishMode === 'sealer' && !state.finished) {
      const bandY = top + 16 + 91 * .58;
      ctx.strokeStyle = 'rgba(153, 203, 121, .85)'; ctx.lineWidth = 4;
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x + 55, bandY); ctx.lineTo(x + 96, bandY); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#5f8d66'; ctx.font = '800 8px DM Mono, monospace'; ctx.fillText('pas di sini', x + 55, bandY - 8);
    }
    kawaiiFace(x, top + 127, .34, '#6c4f60');
    ctx.fillStyle = 'rgba(93, 60, 76, .72)';
    ctx.font = '700 8px DM Mono, monospace'; ctx.fillText('ritual finishing', x - 45, 447);
    ctx.restore();
  }

  function glassPath() {
    const path = new Path2D();
    path.moveTo(GLASS.left, GLASS.top);
    path.lineTo(GLASS.right, GLASS.top);
    path.lineTo(GLASS.right - 13, GLASS.bottom - 18);
    path.quadraticCurveTo(GLASS.right - 18, GLASS.bottom, GLASS.x, GLASS.bottom + 3);
    path.quadraticCurveTo(GLASS.left + 18, GLASS.bottom, GLASS.left + 13, GLASS.bottom - 18);
    path.closePath();
    return path;
  }

  function drawGlass() {
    const path = glassPath();
    ctx.save();
    // shadow and glass body — the wide top ellipse sells the isometric cup.
    isoShadow(GLASS.x + 4, 515, 111, 17, .24);
    const teaTop = 242;
    const teaGradient = ctx.createLinearGradient(0, teaTop, 0, GLASS.bottom);
    const darkness = clamp(state.profile.pekat * .82 + state.syrup * .12, 0, 1);
    const topColor = darkness > .62 ? '#a55d39' : '#c98044';
    teaGradient.addColorStop(0, hexToRgba(topColor, .72));
    teaGradient.addColorStop(.5, hexToRgba(darkness > .62 ? '#8b4b34' : '#b86a39', .88));
    teaGradient.addColorStop(1, hexToRgba(darkness > .62 ? '#6d3c32' : '#9d5134', .94));
    ctx.save(); ctx.clip(path);
    ctx.fillStyle = 'rgba(237,249,239,.16)'; ctx.fillRect(GLASS.left - 5, GLASS.top - 4, GLASS.right - GLASS.left + 10, GLASS.bottom - GLASS.top + 12);
    ctx.fillStyle = teaGradient;
    ctx.fillRect(GLASS.left - 2, teaTop, GLASS.right - GLASS.left + 4, GLASS.bottom - teaTop + 12);
    // surface and subtle swirl
    ctx.fillStyle = hexToRgba(darkness > .62 ? '#875036' : '#bf733e', .72);
    ctx.beginPath(); ctx.ellipse(GLASS.x, teaTop + 4, 92, 17, 0, 0, TAU); ctx.fill();
    if (state.stage === 1 && (state.stirring || state.stirTurns > 0)) {
      ctx.strokeStyle = `rgba(255,224,157,${.16 + Math.min(state.stirTurns, 1) * .16})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath(); ctx.ellipse(GLASS.x, 322 + i * 18, 58 + i * 10 + state.ripple * 8, 11, 0, 0, TAU); ctx.stroke();
      }
    }
    // topping inside drink
    drawTopping(true);
    ctx.restore();
    // ice cubes sit above the liquid
    state.iceVisuals.forEach((ice) => drawIceCube(ice));
    // outside glass sheen and two translucent isometric facets
    ctx.fillStyle = 'rgba(240,252,245,.13)';
    ctx.fill(path);
    polygon([[GLASS.right - 24, GLASS.top + 2], [GLASS.right, GLASS.top], [GLASS.right - 13, GLASS.bottom - 18], [GLASS.x, GLASS.bottom + 3]], 'rgba(112, 173, 174, .08)');
    polygon([[GLASS.left, GLASS.top], [GLASS.left + 23, GLASS.top + 2], [GLASS.left + 35, GLASS.bottom - 25], [GLASS.x, GLASS.bottom + 3]], 'rgba(255, 255, 255, .13)');
    ctx.strokeStyle = 'rgba(255,250,232,.9)'; ctx.lineWidth = 3;
    ctx.stroke(path);
    ctx.fillStyle = 'rgba(244, 255, 249, .12)';
    ctx.beginPath(); ctx.ellipse(GLASS.x, GLASS.top + 2, 98, 19, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.72)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(GLASS.x, GLASS.top + 2, 98, 19, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(GLASS.left + 20, GLASS.top + 15); ctx.quadraticCurveTo(GLASS.left + 18, 343, GLASS.left + 29, GLASS.bottom - 31); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(GLASS.right - 16, GLASS.top + 23); ctx.quadraticCurveTo(GLASS.right - 12, 326, GLASS.right - 26, GLASS.bottom - 40); ctx.stroke();
    // condensation
    if (state.ice > 0) {
      const drops = [[436,282,4],[584,269,3],[431,356,2],[586,392,4],[451,447,3],[559,465,2],[577,326,2],[453,314,2]];
      drops.forEach(([x, y, size], index) => {
        const alpha = .25 + Math.sin(state.now * .002 + index) * .08;
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.beginPath(); ctx.ellipse(x, y, size * .55, size, -.3, 0, TAU); ctx.fill();
      });
    }
    if (state.ice > 0) kawaiiFace(GLASS.x, 405, .72, 'rgba(74, 57, 67, .68)');
    drawTopping(false);
    if (hasDecor('pastel-straw')) drawStraw();
    if (hasDecor('sticker')) drawSticker();
    // rubber loop / finishing halo
    if (state.stage === 3 && state.finishMode === 'rubber' && !state.finished) {
      const alpha = .33 + Math.sin(state.now * .004) * .08;
      ctx.strokeStyle = `rgba(188,91,82,${alpha})`; ctx.lineWidth = 4;
      ctx.setLineDash([9, 6]);
      ctx.beginPath(); ctx.ellipse(GLASS.x, GLASS.top + 6, 102, 18, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#8f5751'; ctx.font = '600 9px DM Mono, monospace'; ctx.textAlign = 'center'; ctx.fillText(`${Math.min(1.2, state.rubberTurns).toFixed(1)}× PUTAR`, GLASS.x, 177); ctx.textAlign = 'left';
    }
    ctx.restore();
  }

  function drawIceCube(ice) {
    const appear = clamp((state.now - ice.born) / 390, 0, 1);
    const y = lerp(ice.y - 40, ice.y, easeOut(appear));
    ctx.save();
    ctx.translate(ice.x, y);
    ctx.rotate(ice.rotation * .45);
    isoCube(0, 0, 16, 13, {
      top: 'rgba(241, 254, 255, .9)',
      left: 'rgba(198, 231, 232, .78)',
      right: 'rgba(168, 211, 215, .75)'
    });
    ctx.restore();
  }

  function drawTopping(inside) {
    const y = inside ? 282 : 236;
    const sway = Math.sin(state.now * .003 + (inside ? .2 : .7)) * (inside ? 1.5 : 2.5);
    if (state.topping === 'lemon') {
      ctx.save();
      ctx.translate(568 + sway, y + 6); ctx.rotate(-.23 + Math.sin(state.now * .002) * .025);
      ctx.fillStyle = '#f8d36d'; ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 1.05); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#fff0ad'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(19, 9); ctx.moveTo(0, 0); ctx.lineTo(10, 21); ctx.stroke();
      ctx.restore();
    } else if (state.topping === 'leci') {
      [[466 + sway, 285], [546 + sway * .5, 275], [564 + sway, 314]].forEach(([x, yy], index) => {
        ctx.fillStyle = 'rgba(250,244,218,.76)'; ctx.beginPath(); ctx.arc(x, yy + Math.sin(state.now * .003 + index) * 2, 13, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.84)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = 'rgba(203,142,99,.32)'; ctx.beginPath(); ctx.arc(x - 3 + index, yy - 3, 3, 0, TAU); ctx.fill();
      });
    } else if (state.topping === 'yakult') {
      ctx.fillStyle = 'rgba(253,247,221,.75)'; ctx.beginPath(); ctx.ellipse(480 + sway, y + 16, 54, 13, -.08, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(480 + sway, y + 16, 54, 13, -.08, 0, TAU); ctx.stroke();
    } else if (state.topping === 'cincau') {
      [[474, 344], [498, 354], [529, 338], [552, 359], [468, 383], [535, 397]].forEach(([x, yy], index) => {
        ctx.save(); ctx.translate(sway * (index % 2 ? .5 : 1), Math.sin(state.now * .002 + index) * 1.3);
        ctx.fillStyle = 'rgba(45,38,40,.72)'; roundRect(ctx, x - 10, yy - 8, 20, 16, 4); ctx.fill(); ctx.restore();
      });
    } else if (state.topping === 'milk-foam') {
      ctx.fillStyle = 'rgba(255,250,234,.83)'; ctx.beginPath(); ctx.ellipse(510 + sway, y + 5, 77, 20, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.beginPath(); ctx.arc(475 + sway, y - 3, 14, 0, TAU); ctx.arc(505 + sway, y - 9, 18, 0, TAU); ctx.arc(541 + sway, y - 2, 15, 0, TAU); ctx.fill();
    }
  }

  function drawStraw() {
    ctx.save();
    ctx.translate(548, 182);
    ctx.rotate(.15);
    ctx.fillStyle = '#d38ca0';
    roundRect(ctx, -4, -12, 9, 184, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = -2; i < 165; i += 22) ctx.fillRect(-4, i, 9, 6);
    ctx.restore();
  }

  function drawSticker() {
    ctx.save();
    ctx.translate(435, 425);
    ctx.rotate(-.12);
    ctx.fillStyle = '#f7e3ad';
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#c27b5c'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#c27b5c'; ctx.font = '700 13px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('♡', 0, 5); ctx.textAlign = 'left';
    ctx.restore();
  }

  function drawParticles() {
    state.particles.forEach((particle) => {
      ctx.save();
      ctx.globalAlpha = clamp(particle.life, 0, 1);
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);
      if (particle.kind === 'steam') {
        ctx.strokeStyle = particle.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, particle.size * 2, Math.PI * .2, Math.PI * 1.3); ctx.stroke();
      } else if (particle.kind === 'splash') {
        ctx.fillStyle = particle.color; ctx.beginPath(); ctx.arc(0, 0, particle.size, 0, TAU); ctx.fill();
      } else if (particle.kind === 'drop') {
        ctx.fillStyle = particle.color; ctx.beginPath(); ctx.ellipse(0, 0, particle.size * .75, particle.size * 1.5, 0, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = particle.color; ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
      }
      ctx.restore();
    });
  }

  function drawCanvasInstructions() {
    const labels = [
      { title: 'RACIK DULU', subtitle: 'profil rasa ada di sebelah kanan', x: 512, y: 572 },
      { title: state.syrup > .8 ? 'GULANYA BERANI' : 'TAHAN  ·  PUTAR', subtitle: 'tuang dari dispenser · aduk di dalam gelas', x: 512, y: 572 },
      { title: `${state.ice} / ${state.order.ice} ES BATU`, subtitle: 'tap gelas atau tombol untuk bunyi klinting', x: 512, y: 572 },
      { title: state.finished ? 'SIAP DISAJIKAN' : state.finishMode === 'sealer' ? 'TAHAN TUAS  ·  LEPAS DI ZONA HIJAU' : 'SWIPE MELINGKAR  ·  IKAT KARETNYA', subtitle: 'sentuhan terakhir sebelum masuk Threads', x: 512, y: 572 }
    ][state.stage];
    ctx.save();
    ctx.fillStyle = 'rgba(255,243,214,.76)';
    roundRect(ctx, labels.x - 190, labels.y - 22, 380, 40, 20); ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8b5a46'; ctx.font = '700 10px DM Mono, monospace'; ctx.fillText(labels.title, labels.x, labels.y - 3);
    ctx.fillStyle = 'rgba(116,83,67,.72)'; ctx.font = '500 9px Manrope, sans-serif'; ctx.fillText(labels.subtitle, labels.x, labels.y + 13);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  function tick(timestamp) {
    if (!state.lastFrame) state.lastFrame = timestamp;
    updateScene(timestamp - state.lastFrame);
    state.lastFrame = timestamp;
    draw();
    requestAnimationFrame(tick);
  }

  // Inputs and global controls
  ['melati', 'sepet', 'pekat'].forEach((key) => {
    const range = $(`${key}Range`);
    range.addEventListener('input', () => {
      state.profile[key] = Number(range.value) / 100;
      state.brewed = false;
      updateMeters();
      tone(240 + Number(range.value) * 2, .03, 'sine', .006);
    });
  });

  $('brewButton').addEventListener('click', brewTea);
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', handlePointerUp);
  canvas.addEventListener('pointerleave', (event) => {
    if (event.buttons === 0) handlePointerUp();
  });
  window.addEventListener('resize', resizeCanvas);

  document.querySelectorAll('.stage-step').forEach((button) => {
    button.addEventListener('click', () => {
      const requested = Number(button.dataset.stage);
      if (requested > state.stage || state.served) {
        showToast(requested > state.stage ? 'Selesaikan langkah ini dulu ya.' : 'Pesanan ini sudah jadi kenangan.');
        return;
      }
      state.stage = requested;
      if (requested === 0) state.brewed = false;
      updateStageUI();
    });
  });

  $('soundButton').addEventListener('click', () => {
    state.sound = !state.sound;
    $('soundButton').textContent = state.sound ? '♪' : '×';
    $('soundButton').setAttribute('aria-label', state.sound ? 'Matikan suara' : 'Nyalakan suara');
    saveGame();
    if (state.sound) { initAudio(); tone(600, .1, 'sine', .03); }
  });
  $('shopButton').addEventListener('click', openShop);
  $('closeShopButton').addEventListener('click', closeShop);
  $('shopPanel').addEventListener('click', (event) => { if (event.target === $('shopPanel')) closeShop(); });
  $('closeResultButton').addEventListener('click', () => closeModal($('resultModal')));
  $('resultModal').addEventListener('click', (event) => { if (event.target === $('resultModal')) closeModal($('resultModal')); });
  $('shareButton').addEventListener('click', shareResult);
  $('nextOrderButton').addEventListener('click', nextOrder);
  $('howToButton').addEventListener('click', () => $('howToModal').classList.remove('hidden'));
  $('closeHowToButton').addEventListener('click', () => closeModal($('howToModal')));
  $('gotItButton').addEventListener('click', () => closeModal($('howToModal')));
  $('howToModal').addEventListener('click', (event) => { if (event.target === $('howToModal')) closeModal($('howToModal')); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeShop();
      closeModal($('resultModal'));
      closeModal($('howToModal'));
    }
  });

  // Add compact topping styles here so the game remains a single easy-to-run bundle.
  const style = document.createElement('style');
  style.textContent = `
    #toppingArea { margin: 1px 0 13px; }
    .topping-heading { display:flex; align-items:center; justify-content:space-between; margin-bottom:7px; color:#a3978f; font:500 9px 'DM Mono',monospace; letter-spacing:.08em; }
    .topping-heading em { color:#b4a9a1; font:italic 9px 'Manrope',sans-serif; letter-spacing:0; text-transform:none; }
    .topping-options { display:flex; flex-wrap:wrap; gap:5px; }
    .topping-option { display:inline-flex; align-items:center; gap:4px; min-height:27px; padding:0 7px; border:1px solid #e9ddd3; border-radius:8px; color:#897a70; background:#fffdfa; font-size:9px; transition:.18s ease; }
    .topping-option span { color:#bb7c57; font-size:12px; }
    .topping-option:hover { border-color:#e1b7a6; color:#a95339; transform:translateY(-1px); }
    .topping-option.selected { border-color:#d98f76; color:#a9513a; background:#fff1ea; box-shadow:inset 0 0 0 1px #f6ddd2; }
    .topping-option.selected span { color:#c66145; }
    .topping-option.locked { color:#b4aaa2; background:#faf7f4; }
    .topping-option.locked span { color:#b9aaa0; }
    .topping-option small { color:#cc8a39; font-size:9px; }
    .recipe-locked #toppingArea { opacity:.7; }
  `;
  document.head.appendChild(style);

  $('soundButton').textContent = state.sound ? '♪' : '×';
  resizeCanvas();
  loadOrder(state.orderIndex);
  renderShop();
  requestAnimationFrame(tick);
})();
