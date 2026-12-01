(function () {
  window.AinainDoors = window.AinainDoors || {};

  window.AinainDoors[11] = {
    title: 'Happy Birthday, Ainain',
    mount(ctx) {
      const { stage, content, config, reducedMotion, storage, utils } = ctx;

      const rawLetters = Array.isArray(content?.birthday?.letter)
        ? utils.filterValid(content.birthday.letter)
        : [];
      const rawAge =
        content?.birthday?.age !== undefined &&
        content?.birthday?.age !== null &&
        !utils.isPlaceholder(String(content.birthday.age))
          ? String(content.birthday.age).trim()
          : '';

      const alreadySeen = Boolean(storage.get('birthday_seen_v1', false));

      // Light up the valley behind the overlay too
      const theatre = document.getElementById('theatre');
      if (theatre) theatre.classList.add('is-birthday-lit');

      let rafId = null;
      const timers = [];

      function renderScene(playFinaleIntro) {
        timers.forEach(clearTimeout);
        timers.length = 0;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }

        const waMsg = encodeURIComponent('Thank you 💛');
        const waHref = `https://wa.me/${config.WHATSAPP_NUMBER}?text=${waMsg}`;

        stage.innerHTML = `
          <div class="scene-birthday">
            <canvas class="birthday-fx-canvas" aria-hidden="true"></canvas>

            <svg class="birthday-sky-name" viewBox="0 0 340 104" aria-hidden="true">
              <text x="170" y="72" text-anchor="middle" class="birthday-name-path ${playFinaleIntro ? '' : 'is-lit'}">Ainain</text>
            </svg>

            <div class="cake-stage ${playFinaleIntro && !reducedMotion ? 'is-entering' : ''}" id="cake-stage">
              <button type="button" class="cake-btn" id="cake-btn" aria-label="${playFinaleIntro ? 'Tap to blow out the candles' : 'Birthday cake'}">
                <svg viewBox="0 0 220 176" width="210" height="168" aria-hidden="true">
                  <!-- Plate -->
                  <ellipse cx="110" cy="156" rx="88" ry="12" fill="#e5d7c3" stroke="#9b7b56" stroke-width="1.2"/>
                  <!-- Bottom cake tier -->
                  <rect x="44" y="106" width="132" height="48" rx="10" fill="#f3e6d3" stroke="#c8ab84" stroke-width="1.4"/>
                  <path d="M44 120 Q60 130 76 120 Q92 130 110 120 Q128 130 144 120 Q160 130 176 120" fill="none" stroke="#e4b76e" stroke-width="4" stroke-linecap="round"/>
                  <!-- Top cake tier -->
                  <rect x="64" y="68" width="92" height="40" rx="8" fill="#faefe0" stroke="#c8ab84" stroke-width="1.4"/>
                  <path d="M64 80 Q79 88 94 80 Q110 88 126 80 Q141 88 156 80" fill="none" stroke="#e4b76e" stroke-width="3.5" stroke-linecap="round"/>
                  <!-- Five candles -->
                  <g id="cake-candles">
                    ${[78, 94, 110, 126, 142]
                      .map(
                        (x, idx) => `
                      <g data-candle="${idx}">
                        <rect x="${x - 2.5}" y="42" width="5" height="26" rx="2" fill="#e9b86b" stroke="#a6732d" stroke-width="0.8"/>
                        <path class="candle-flame" d="M${x} 26 C${x - 4.5} 34, ${x - 3.5} 41, ${x} 41 C${x + 3.5} 41, ${x + 4.5} 34, ${x} 26 Z" fill="#ffd978"/>
                        <path class="smoke-wisp" d="M${x} 40 Q${x - 5} 28 ${x + 3} 18"/>
                      </g>`
                      )
                      .join('')}
                  </g>
                </svg>
              </button>
              <p class="snowman-hint" id="cake-hint" style="${playFinaleIntro ? '' : 'display:none'}">Tap the candles to make a wish</p>
            </div>

            <div class="birthday-message-box" id="birthday-message-box" ${playFinaleIntro ? 'hidden' : ''}>
              ${rawAge ? `<span class="birthday-age">${rawAge}</span>` : ''}
              <h2 class="birthday-heading">Happy Birthday, Ainain.</h2>
              <div id="birthday-letter-body"></div>
              <div class="birthday-actions" id="birthday-actions" ${playFinaleIntro ? 'hidden' : ''}>
                <a class="tell-kamran-btn" id="tell-kamran-btn" href="${waHref}" target="_blank" rel="noopener noreferrer">Tell Kamran</a>
                <button type="button" class="ghost-link" id="replay-finale-btn">Replay celebration</button>
              </div>
            </div>
          </div>
        `;

        const fxCanvas = stage.querySelector('.birthday-fx-canvas');
        const c = fxCanvas.getContext('2d');
        const skyName = stage.querySelector('.birthday-name-path');
        const cakeStage = stage.querySelector('#cake-stage');
        const cakeBtn = stage.querySelector('#cake-btn');
        const cakeHint = stage.querySelector('#cake-hint');
        const flames = Array.from(stage.querySelectorAll('.candle-flame'));
        const smokes = Array.from(stage.querySelectorAll('.smoke-wisp'));
        const msgBox = stage.querySelector('#birthday-message-box');
        const letterBody = stage.querySelector('#birthday-letter-body');
        const actionsEl = stage.querySelector('#birthday-actions');
        const tellBtn = stage.querySelector('#tell-kamran-btn');
        const replayBtn = stage.querySelector('#replay-finale-btn');

        rawLetters.forEach((text) => {
          const p = document.createElement('p');
          p.className = 'birthday-para' + (playFinaleIntro ? '' : ' is-shown');
          p.textContent = text;
          letterBody.appendChild(p);
        });

        let width = 0;
        let height = 0;
        let particles = [];
        let balloons = [];
        let candlesBlown = !playFinaleIntro;

        function resizeFx() {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          width = window.innerWidth;
          height = window.innerHeight;
          fxCanvas.width = width * dpr;
          fxCanvas.height = height * dpr;
          c.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function spawnCelebrationFx() {
          if (reducedMotion) return;

          // Tasteful one-time confetti burst + drifting petals
          const confettiColors = ['#ffd88a', '#f2b85b', '#f7efe1', '#d87c56', '#e8c48d'];
          for (let i = 0; i < 42; i++) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
            const speed = 3 + Math.random() * 5.2;
            particles.push({
              kind: 'confetti',
              x: width * 0.5,
              y: height * 0.38,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 1.5,
              w: 5 + Math.random() * 4,
              h: 3 + Math.random() * 3,
              rot: Math.random() * Math.PI,
              vr: (Math.random() - 0.5) * 0.14,
              color: confettiColors[i % confettiColors.length],
              life: 1
            });
          }

          for (let i = 0; i < 24; i++) {
            particles.push({
              kind: 'petal',
              x: Math.random() * width,
              y: -20 - Math.random() * 140,
              vx: (Math.random() - 0.5) * 0.6,
              vy: 0.75 + Math.random() * 0.85,
              r: 4 + Math.random() * 3.5,
              rot: Math.random() * Math.PI,
              vr: (Math.random() - 0.5) * 0.03,
              color: i % 2 === 0 ? 'rgba(247, 219, 178, 0.78)' : 'rgba(222, 134, 98, 0.68)',
              life: 1
            });
          }

          const balloonPalette = ['#f2b85b', '#e7cfab', '#c96f4d', '#9bb0d4'];
          balloons = Array.from({ length: 7 }, (_, idx) => ({
            x: width * (0.14 + idx * 0.12) + (Math.random() - 0.5) * 20,
            y: height + 40 + Math.random() * 90,
            vy: 0.85 + Math.random() * 0.65,
            sway: Math.random() * Math.PI * 2,
            r: 14 + Math.random() * 6,
            color: balloonPalette[idx % balloonPalette.length]
          }));

          if (!rafId) rafId = requestAnimationFrame(tickFx);
        }

        function tickFx() {
          c.clearRect(0, 0, width, height);
          let alive = false;

          for (const b of balloons) {
            b.y -= b.vy;
            b.sway += 0.02;
            const bx = b.x + Math.sin(b.sway) * 10;
            if (b.y > -80) alive = true;
            c.save();
            c.strokeStyle = 'rgba(235, 224, 206, 0.35)';
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(bx, b.y + b.r);
            c.lineTo(bx, b.y + b.r + 34);
            c.stroke();
            c.fillStyle = b.color;
            c.globalAlpha = 0.78;
            c.beginPath();
            c.ellipse(bx, b.y, b.r * 0.84, b.r, 0, 0, Math.PI * 2);
            c.fill();
            c.restore();
          }

          for (const p of particles) {
            if (p.life <= 0) continue;
            if (p.kind === 'confetti') {
              p.vy += 0.11;
              p.vx *= 0.99;
              p.x += p.vx;
              p.y += p.vy;
              p.rot += p.vr;
              if (p.y > height * 0.78) p.life -= 0.02;
              if (p.life > 0) alive = true;
              c.save();
              c.translate(p.x, p.y);
              c.rotate(p.rot);
              c.globalAlpha = Math.max(0, p.life);
              c.fillStyle = p.color;
              c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
              c.restore();
            } else {
              p.y += p.vy;
              p.x += p.vx + Math.sin(p.y * 0.02) * 0.35;
              p.rot += p.vr;
              if (p.y < height + 20) {
                alive = true;
              } else {
                p.life = 0;
              }
              c.save();
              c.translate(p.x, p.y);
              c.rotate(p.rot);
              c.fillStyle = p.color;
              c.beginPath();
              c.ellipse(0, 0, p.r, p.r * 0.56, 0, 0, Math.PI * 2);
              c.fill();
              c.restore();
            }
          }

          if (alive) {
            rafId = requestAnimationFrame(tickFx);
          } else {
            rafId = null;
          }
        }

        function blowCandles() {
          if (candlesBlown) return;
          candlesBlown = true;
          utils.vibrate([20, 40, 20, 40, 35]);

          flames.forEach((f) => f.classList.remove('is-lit'));
          if (!reducedMotion) {
            smokes.forEach((s) => s.classList.add('is-puffed'));
          }
          cakeHint.style.display = 'none';
          cakeBtn.setAttribute('aria-label', 'Birthday cake');

          spawnCelebrationFx();

          msgBox.hidden = false;
          const paras = Array.from(letterBody.querySelectorAll('.birthday-para'));

          if (reducedMotion) {
            paras.forEach((p) => p.classList.add('is-shown'));
            actionsEl.hidden = false;
            storage.set('birthday_seen_v1', true);
            return;
          }

          paras.forEach((p, idx) => {
            timers.push(
              setTimeout(() => {
                p.classList.add('is-shown');
              }, 700 + idx * 1050)
            );
          });

          timers.push(
            setTimeout(() => {
              actionsEl.hidden = false;
              storage.set('birthday_seen_v1', true);
            }, 900 + paras.length * 1050)
          );
        }

        if (playFinaleIntro) {
          if (reducedMotion) {
            skyName.classList.add('is-lit');
            flames.forEach((f) => f.classList.add('is-lit'));
          } else {
            timers.push(setTimeout(() => cakeStage.classList.remove('is-entering'), 140));
            timers.push(setTimeout(() => skyName.classList.add('is-lit'), 320));
            flames.forEach((f, idx) => {
              timers.push(setTimeout(() => f.classList.add('is-lit'), 650 + idx * 240));
            });
          }
          cakeBtn.addEventListener('click', blowCandles);
        }

        tellBtn.addEventListener('click', () => {
          storage.set('birthday_seen_v1', true);
        });

        replayBtn.addEventListener('click', () => {
          renderScene(true);
        });

        resizeFx();
        window.addEventListener('resize', resizeFx);
        utils.onCleanup(() => {
          window.removeEventListener('resize', resizeFx);
        });
      }

      renderScene(!alreadySeen);

      utils.onCleanup(() => {
        timers.forEach(clearTimeout);
        if (rafId) cancelAnimationFrame(rafId);
      });
    }
  };
})();
