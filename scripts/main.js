(function () {
  'use strict';

  const CONFIG = {
    WHATSAPP_NUMBER: typeof WHATSAPP_NUMBER !== 'undefined' ? WHATSAPP_NUMBER : '',
    BIRTHDAY: typeof BIRTHDAY !== 'undefined' ? BIRTHDAY : { month: 12, day: 11 },
    FIRST_DOOR: typeof FIRST_DOOR !== 'undefined' ? FIRST_DOOR : { month: 12, day: 1 },
    YEAR: typeof YEAR !== 'undefined' ? YEAR : 2026,
    SCARF_COLOR: typeof SCARF_COLOR !== 'undefined' ? SCARF_COLOR : '',
    UNLOCK_ALL_DOORS: typeof UNLOCK_ALL_DOORS !== 'undefined' ? UNLOCK_ALL_DOORS : false
  };

  const DOOR_TITLES = {
    1: "It's your month",
    2: 'Kahwa',
    3: 'From me',
    4: 'Build one',
    5: 'Polaroids',
    6: 'Wish lantern',
    7: 'Hear me',
    8: 'Chinar leaf',
    9: 'Coupons',
    10: 'Every star',
    11: 'Birthday'
  };

  // Safe localStorage wrapper (site works normally even if storage is disabled)
  const storage = {
    get(key, fallback) {
      try {
        const raw = window.localStorage.getItem(`ainain_dec_${key}`);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_err) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(`ainain_dec_${key}`, JSON.stringify(value));
      } catch (_err) {
        // Storage unavailable; continue silently
      }
    }
  };

  function isPlaceholder(val) {
    if (typeof val !== 'string') return true;
    const trimmed = val.trim();
    if (!trimmed) return true;
    if (trimmed === '...') return true;
    if (/^\[[\s\S]*\]$/.test(trimmed)) return true;
    return false;
  }

  function filterValid(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter((item) => !isPlaceholder(item)).map((item) => item.trim());
  }

  function vibrate(pattern) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (_err) {
      // Ignore unsupported vibration
    }
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedMotionQuery.matches;
  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', (e) => {
      reducedMotion = e.matches;
    });
  }

  const params = new URLSearchParams(window.location.search);
  const previewAll = params.get('preview') === 'all';

  function getLocalDateParts() {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      midnightEpoch: new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    };
  }

  function isDoorUnlocked(doorNum) {
    if (previewAll || CONFIG.UNLOCK_ALL_DOORS) return true;
    const today = getLocalDateParts();
    const doorEpoch = new Date(CONFIG.YEAR, CONFIG.FIRST_DOOR.month - 1, doorNum).getTime();
    return today.midnightEpoch >= doorEpoch;
  }

  function isTodayDoor(doorNum) {
    const today = getLocalDateParts();
    return (
      today.year === CONFIG.YEAR &&
      today.month === CONFIG.FIRST_DOOR.month &&
      today.day === doorNum
    );
  }

  function isAfterBirthdayMode() {
    const today = getLocalDateParts();
    const afterStart = new Date(CONFIG.YEAR, CONFIG.BIRTHDAY.month - 1, CONFIG.BIRTHDAY.day + 1).getTime();
    return today.midnightEpoch >= afterStart;
  }

  // DOM References
  const theatreEl = document.getElementById('theatre');
  const subtitleEl = document.getElementById('valley-subtitle');
  const skyCanvas = document.getElementById('sky-canvas');
  const lanternSkyEl = document.getElementById('lantern-sky');
  const moonBtn = document.getElementById('moon-button');
  const moonStarsEl = document.getElementById('moon-stars');
  const lockedToastEl = document.getElementById('locked-toast');
  const moonDrawerEl = document.getElementById('moon-drawer');
  const moonDrawerNoteEl = document.getElementById('moon-drawer-note');
  const moonDrawerGridEl = document.getElementById('moon-drawer-grid');
  const doorOverlayEl = document.getElementById('door-overlay');
  const doorBloomEl = document.getElementById('door-bloom');
  const doorStageEl = document.getElementById('door-stage');
  const doorCloseEl = document.getElementById('door-close');

  let contentData = {
    doors: {},
    birthday: { letter: [], age: '' },
    daily: []
  };
  let openedDoors = storage.get('opened_doors_v1', {});
  let activeCleanups = [];
  let activeDoorNum = null;
  let toastTimer = null;

  // Responsive sky arc coordinates (x%, y%) for 11 lanterns above the mountains
  const LANTERN_POSITIONS = [
    { x: 13, y: 31, stringLen: 26, sway: '6.4s', delay: '-0.8s' },
    { x: 28, y: 24, stringLen: 22, sway: '5.8s', delay: '-2.1s' },
    { x: 45, y: 20, stringLen: 24, sway: '6.8s', delay: '-1.2s' },
    { x: 63, y: 22, stringLen: 22, sway: '6.1s', delay: '-3.4s' },
    { x: 82, y: 27, stringLen: 26, sway: '5.6s', delay: '-0.4s' },
    { x: 17, y: 46, stringLen: 30, sway: '6.6s', delay: '-2.7s' },
    { x: 35, y: 40, stringLen: 26, sway: '5.9s', delay: '-1.6s' },
    { x: 54, y: 37, stringLen: 24, sway: '6.3s', delay: '-3.0s' },
    { x: 72, y: 41, stringLen: 28, sway: '5.7s', delay: '-0.9s' },
    { x: 87, y: 47, stringLen: 30, sway: '6.5s', delay: '-2.2s' },
    { x: 50, y: 53, stringLen: 20, sway: '7.1s', delay: '-1.4s' }
  ];

  function createSharedContext() {
    return {
      stage: doorStageEl,
      overlay: doorOverlayEl,
      content: contentData,
      config: CONFIG,
      reducedMotion,
      storage,
      utils: {
        isPlaceholder,
        filterValid,
        vibrate,
        closeDoor,
        onCleanup(fn) {
          if (typeof fn === 'function') activeCleanups.push(fn);
        }
      }
    };
  }

  function isDoorAvailable(doorNum) {
    const mod = window.AinainDoors && window.AinainDoors[doorNum];
    if (!mod) return false;
    if (typeof mod.isAvailable === 'function') {
      return mod.isAvailable(createSharedContext());
    }
    return true;
  }

  function renderMoonStars() {
    const ns = 'http://www.w3.org/2000/svg';
    moonStarsEl.innerHTML = '';
    for (let i = 1; i <= 11; i++) {
      const angle = (-145 + (i - 1) * 29) * (Math.PI / 180);
      const radius = 34 + (i % 2) * 5;
      const cx = 72 + Math.cos(angle) * radius;
      const cy = 48 + Math.sin(angle) * radius;
      const star = document.createElementNS(ns, 'circle');
      star.setAttribute('cx', cx.toFixed(1));
      star.setAttribute('cy', cy.toFixed(1));
      star.setAttribute('r', i === 11 ? '2.5' : '1.8');
      const isLit = Boolean(openedDoors[i]) || (isDoorUnlocked(i) && isAfterBirthdayMode());
      star.setAttribute('class', 'moon-star' + (isLit ? ' is-lit' : ''));
      moonStarsEl.appendChild(star);
    }
  }

  function showLockedMessage() {
    lockedToastEl.hidden = false;
    requestAnimationFrame(() => {
      lockedToastEl.classList.add('is-visible');
    });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      lockedToastEl.classList.remove('is-visible');
      setTimeout(() => {
        if (!lockedToastEl.classList.contains('is-visible')) {
          lockedToastEl.hidden = true;
        }
      }, 360);
    }, 2400);
  }

  // Snow wisp emitter on canvas when locked lantern is tapped
  let wisps = [];
  function spawnSnowWisp(clientX, clientY) {
    if (reducedMotion) return;
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.6 + Math.random() * 1.6;
      wisps.push({
        x: clientX,
        y: clientY,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.5,
        r: 1.2 + Math.random() * 2,
        life: 1
      });
    }
  }

  function renderLanterns() {
    lanternSkyEl.innerHTML = `
      <svg width="0" height="0" style="position:absolute" aria-hidden="true">
        <defs>
          <radialGradient id="lanternWarmGrad" cx="50%" cy="46%" r="58%">
            <stop offset="0%" stop-color="#fff4cb"/>
            <stop offset="62%" stop-color="#f2b85b"/>
            <stop offset="100%" stop-color="#d4842c"/>
          </radialGradient>
        </defs>
      </svg>
    `;

    for (let n = 1; n <= 11; n++) {
      if (!isDoorAvailable(n)) continue;

      const pos = LANTERN_POSITIONS[n - 1];
      const unlocked = isDoorUnlocked(n);
      const opened = Boolean(openedDoors[n]);
      const today = isTodayDoor(n);
      const isFinale = n === 11;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lantern-door';
      if (unlocked) btn.classList.add('is-unlocked');
      else btn.classList.add('is-locked');
      if (opened) btn.classList.add('is-opened');
      if (today) btn.classList.add('is-today');
      if (isFinale) btn.classList.add('is-finale');

      btn.style.left = `${pos.x}%`;
      btn.style.top = `${pos.y}%`;
      btn.style.setProperty('--string-len', `${pos.stringLen}px`);
      btn.style.setProperty('--sway-dur', pos.sway);
      btn.style.setProperty('--sway-delay', pos.delay);

      btn.setAttribute('aria-label', `Door ${n}, ${unlocked ? 'open' : 'locked'}`);

      btn.innerHTML = `
        <span class="lantern-string" aria-hidden="true"></span>
        <span class="lantern-body-wrap">
          <span class="lantern-aura" aria-hidden="true"></span>
          <svg class="lantern-svg" viewBox="0 0 60 80" aria-hidden="true">
            <path class="lantern-cap" d="M16 14 Q30 6 44 14 L47 20 L13 20 Z"/>
            <path class="lantern-paper" d="M13 20 C7 36, 7 52, 15 66 L45 66 C53 52, 53 36, 47 20 Z"/>
            <path class="lantern-cap" d="M17 66 L43 66 L38 73 L22 73 Z"/>
            <text class="lantern-num" x="30" y="45">${n}</text>
          </svg>
          <span class="lantern-lock" aria-hidden="true">
            <svg width="12" height="14" viewBox="0 0 12 14" fill="none">
              <rect x="2" y="6" width="8" height="6" rx="1.5" stroke="currentColor" stroke-width="1.2"/>
              <path d="M4 6 V4 C4 2.5, 8 2.5, 8 4 V6" stroke="currentColor" stroke-width="1.2"/>
            </svg>
          </span>
        </span>
      `;

      btn.addEventListener('click', (e) => {
        if (!unlocked) {
          vibrate(8);
          btn.classList.remove('is-shaking', 'show-lock');
          void btn.offsetWidth;
          btn.classList.add('is-shaking', 'show-lock');
          const rect = btn.getBoundingClientRect();
          spawnSnowWisp(rect.left + rect.width / 2, rect.top + rect.height / 2);
          showLockedMessage();
          setTimeout(() => btn.classList.remove('is-shaking'), 520);
          setTimeout(() => btn.classList.remove('show-lock'), 1600);
          return;
        }

        openDoor(n, btn, e);
      });

      lanternSkyEl.appendChild(btn);
    }
  }

  function openDoor(doorNum, sourceEl) {
    const mod = window.AinainDoors && window.AinainDoors[doorNum];
    if (!mod) return;

    vibrate(10);
    activeDoorNum = doorNum;
    closeMoonDrawer();

    if (sourceEl) {
      sourceEl.classList.add('is-opening');
      const rect = sourceEl.getBoundingClientRect();
      const bx = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
      const by = ((rect.top + rect.height / 2) / window.innerHeight) * 100;
      doorBloomEl.style.setProperty('--bloom-x', `${bx}%`);
      doorBloomEl.style.setProperty('--bloom-y', `${by}%`);
    } else {
      doorBloomEl.style.setProperty('--bloom-x', '50%');
      doorBloomEl.style.setProperty('--bloom-y', '40%');
    }

    openedDoors[doorNum] = true;
    storage.set('opened_doors_v1', openedDoors);
    renderMoonStars();
    if (sourceEl) sourceEl.classList.add('is-opened');

    doorStageEl.innerHTML = '';
    doorOverlayEl.hidden = false;
    doorOverlayEl.setAttribute('aria-label', `Door ${doorNum}: ${DOOR_TITLES[doorNum] || ''}`);

    const runMount = () => {
      activeCleanups = [];
      mod.mount(createSharedContext());
      requestAnimationFrame(() => {
        doorOverlayEl.classList.add('is-open');
        doorCloseEl.focus();
      });
    };

    if (reducedMotion) {
      runMount();
    } else {
      doorBloomEl.classList.add('is-blooming');
      setTimeout(() => {
        runMount();
        setTimeout(() => {
          doorBloomEl.classList.remove('is-blooming');
          if (sourceEl) sourceEl.classList.remove('is-opening');
        }, 380);
      }, 240);
    }
  }

  function closeDoor() {
    if (doorOverlayEl.hidden) return;
    activeCleanups.forEach((fn) => {
      try {
        fn();
      } catch (_err) {
        // Ignore cleanup errors
      }
    });
    activeCleanups = [];
    doorOverlayEl.classList.remove('is-open');
    setTimeout(() => {
      doorOverlayEl.hidden = true;
      doorStageEl.innerHTML = '';
      activeDoorNum = null;
    }, reducedMotion ? 80 : 420);
  }

  doorCloseEl.addEventListener('click', closeDoor);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!moonDrawerEl.hidden) closeMoonDrawer();
      else if (!doorOverlayEl.hidden) closeDoor();
    }
  });

  // Moon drawer
  function openMoonDrawer() {
    moonDrawerGridEl.innerHTML = '';
    const after = isAfterBirthdayMode();
    const validDaily = filterValid(contentData.daily);
    if (after && validDaily.length) {
      const today = getLocalDateParts();
      const idx = Math.max(0, today.day - 12) % validDaily.length;
      moonDrawerNoteEl.textContent = validDaily[idx];
      moonDrawerNoteEl.hidden = false;
    } else {
      moonDrawerNoteEl.textContent = 'Every unlocked lantern waits for you here.';
      moonDrawerNoteEl.hidden = false;
    }

    for (let n = 1; n <= 11; n++) {
      if (!isDoorAvailable(n)) continue;
      const unlocked = isDoorUnlocked(n);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'drawer-door-btn' + (unlocked ? '' : ' is-locked');
      btn.setAttribute('aria-label', `Door ${n}, ${unlocked ? 'open' : 'locked'}`);
      btn.innerHTML = `
        <span class="drawer-door-num">${n}</span>
        <span class="drawer-door-label">${unlocked ? DOOR_TITLES[n] : 'Waiting'}</span>
      `;
      btn.addEventListener('click', () => {
        if (!unlocked) {
          vibrate(8);
          showLockedMessage();
          return;
        }
        openDoor(n, null);
      });
      moonDrawerGridEl.appendChild(btn);
    }

    moonDrawerEl.hidden = false;
    moonBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMoonDrawer() {
    if (moonDrawerEl.hidden) return;
    moonDrawerEl.hidden = true;
    moonBtn.setAttribute('aria-expanded', 'false');
  }

  moonBtn.addEventListener('click', openMoonDrawer);
  moonDrawerEl.querySelectorAll('[data-close-drawer]').forEach((el) => {
    el.addEventListener('click', closeMoonDrawer);
  });

  // Update header & after-birthday atmosphere
  function updateAtmosphere() {
    const after = isAfterBirthdayMode();
    const birthdaySeen = Boolean(storage.get('birthday_seen_v1', false));

    if (after || (isDoorUnlocked(11) && birthdaySeen)) {
      theatreEl.classList.add('is-birthday-lit');
    } else {
      theatreEl.classList.remove('is-birthday-lit');
    }

    if (after) {
      const validDaily = filterValid(contentData.daily);
      if (validDaily.length) {
        const today = getLocalDateParts();
        const idx = Math.max(0, today.day - 12) % validDaily.length;
        subtitleEl.innerHTML = '';
        subtitleEl.textContent = validDaily[idx];
      } else {
        subtitleEl.innerHTML = '<em>(December keeps glowing)</em>';
      }
    } else if (CONFIG.UNLOCK_ALL_DOORS) {
      subtitleEl.innerHTML = '<em>(every lantern is open for you)</em>';
    } else {
      subtitleEl.innerHTML = "<em>(today's door glows; the rest wait)</em>";
    }
  }

  // =========================================================
  // Sky Canvas: Stars + Soft Snow + Adaptive Performance
  // =========================================================
  const skyCtx = skyCanvas.getContext('2d');
  let skyW = 0;
  let skyH = 0;
  let bgStars = [];
  let snowFlakes = [];
  let particleScale = 1;
  let perfSamples = [];
  let lastFrameTime = performance.now();

  function buildSkyParticles() {
    const today = getLocalDateParts();
    const extraDays = isAfterBirthdayMode() ? Math.min(20, Math.max(0, today.day - 11)) : 0;
    const starCount = Math.round((34 + extraDays * 2) * particleScale);
    const snowCount = reducedMotion
      ? 24
      : Math.round((Math.min(58, Math.max(28, skyW / 12)) + extraDays * 1.5) * particleScale);

    bgStars = Array.from({ length: starCount }, () => ({
      x: Math.random() * skyW,
      y: Math.random() * skyH * 0.62,
      r: 0.6 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
      baseA: 0.2 + Math.random() * 0.45
    }));

    snowFlakes = Array.from({ length: snowCount }, () => ({
      x: Math.random() * skyW,
      y: Math.random() * skyH,
      r: 0.9 + Math.random() * 2.1,
      vy: 0.25 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.25,
      a: 0.25 + Math.random() * 0.5
    }));
  }

  function resizeSky() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    skyW = window.innerWidth;
    skyH = window.innerHeight;
    skyCanvas.width = skyW * dpr;
    skyCanvas.height = skyH * dpr;
    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildSkyParticles();
  }

  function drawSkyFrame(now) {
    const dt = now - lastFrameTime;
    lastFrameTime = now;

    // Monitor frame timing and scale particles down if frames drop on mid-range phones
    if (!reducedMotion && perfSamples.length < 75 && dt < 250) {
      perfSamples.push(dt);
      if (perfSamples.length === 75) {
        const avg = perfSamples.reduce((a, b) => a + b, 0) / perfSamples.length;
        if (avg > 28 && particleScale > 0.5) {
          particleScale = 0.55;
          buildSkyParticles();
        }
      }
    }

    skyCtx.clearRect(0, 0, skyW, skyH);

    for (const s of bgStars) {
      const tw = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(now * 0.0018 + s.phase);
      skyCtx.fillStyle = `rgba(228, 236, 252, ${s.baseA * tw})`;
      skyCtx.beginPath();
      skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      skyCtx.fill();
    }

    for (const f of snowFlakes) {
      if (!reducedMotion) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.015) * 0.18;
        if (f.y > skyH + 6) {
          f.y = -6;
          f.x = Math.random() * skyW;
        }
        if (f.x < -6) f.x = skyW + 6;
        if (f.x > skyW + 6) f.x = -6;
      }
      skyCtx.fillStyle = `rgba(232, 240, 252, ${f.a})`;
      skyCtx.beginPath();
      skyCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      skyCtx.fill();
    }

    for (let i = wisps.length - 1; i >= 0; i--) {
      const w = wisps[i];
      w.x += w.vx;
      w.y += w.vy;
      w.life -= 0.028;
      if (w.life <= 0) {
        wisps.splice(i, 1);
        continue;
      }
      skyCtx.fillStyle = `rgba(232, 242, 255, ${w.life * 0.8})`;
      skyCtx.beginPath();
      skyCtx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      skyCtx.fill();
    }

    if (!reducedMotion || wisps.length > 0) {
      requestAnimationFrame(drawSkyFrame);
    }
  }

  // Gentle paper-theatre parallax
  const parallaxLayers = Array.from(document.querySelectorAll('.diorama-layer'));
  function applyParallax(nx, ny) {
    if (reducedMotion) return;
    parallaxLayers.forEach((layer) => {
      const depth = parseFloat(layer.getAttribute('data-depth') || '0.15');
      const tx = (nx * depth * 22).toFixed(2);
      const ty = (ny * depth * 10).toFixed(2);
      layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    });
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      if (reducedMotion || !doorOverlayEl.hidden) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      applyParallax(nx, ny);
    },
    { passive: true }
  );

  window.addEventListener(
    'deviceorientation',
    (e) => {
      if (reducedMotion || !doorOverlayEl.hidden) return;
      if (typeof e.gamma !== 'number' || typeof e.beta !== 'number') return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 28));
      const ny = Math.max(-1, Math.min(1, (e.beta - 40) / 28));
      applyParallax(nx, ny);
    },
    { passive: true }
  );

  // Schedule midnight refresh so Dec 11 (or any new door) unlocks promptly at 00:00 local time
  let midnightKey = getLocalDateParts().midnightEpoch;
  function scheduleMidnightCheck() {
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    const delay = Math.max(1000, nextMidnight.getTime() - now.getTime());
    setTimeout(() => {
      refreshCalendarState();
      scheduleMidnightCheck();
    }, Math.min(delay, 2147483647));
  }

  function refreshCalendarState() {
    const currentKey = getLocalDateParts().midnightEpoch;
    if (currentKey !== midnightKey) {
      midnightKey = currentKey;
      updateAtmosphere();
      renderLanterns();
      renderMoonStars();
      buildSkyParticles();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshCalendarState();
  });

  async function loadContentAndBoot() {
    try {
      const res = await fetch('content.json', { cache: 'no-store' });
      if (res.ok) {
        const parsed = await res.json();
        if (parsed && typeof parsed === 'object') {
          contentData = parsed;
        }
      }
    } catch (_err) {
      // Offline / file:// fallback keeps safe empty content without placeholders
    }

    updateAtmosphere();
    renderLanterns();
    renderMoonStars();
    resizeSky();
    requestAnimationFrame(drawSkyFrame);
    scheduleMidnightCheck();
  }

  window.addEventListener('resize', resizeSky);
  loadContentAndBoot();
})();
