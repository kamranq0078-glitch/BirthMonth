(function () {
  window.AinainDoors = window.AinainDoors || {};

  window.AinainDoors[4] = {
    title: 'Build one',
    mount(ctx) {
      const { stage, config, reducedMotion, storage, utils } = ctx;
      const scarfColor =
        config.SCARF_COLOR && !utils.isPlaceholder(config.SCARF_COLOR)
          ? config.SCARF_COLOR.trim()
          : '#d98a2b';

      const saved = storage.get('snowman_v1', null);
      const state = {
        balls: saved?.balls ?? 0, // 0..3
        eyes: Boolean(saved?.eyes),
        nose: Boolean(saved?.nose),
        scarf: Boolean(saved?.scarf),
        blinkTimer: 0,
        isBlinking: false,
        hatTipProgress: 0,
        tipping: false,
        greeted: Boolean(saved?.eyes && saved?.nose && saved?.scarf)
      };

      stage.innerHTML = `
        <div class="scene-snowman">
          <canvas class="snowman-canvas" aria-label="Snowy clearing. Drag across the snow to roll a snowball."></canvas>
          <div class="snowman-hud">
            <p class="snowman-hint" id="snowman-hint"></p>
          </div>
          <div class="snowman-controls" id="snowman-controls"></div>
        </div>
      `;

      const canvas = stage.querySelector('.snowman-canvas');
      const c = canvas.getContext('2d');
      const hintEl = stage.querySelector('#snowman-hint');
      const controlsEl = stage.querySelector('#snowman-controls');

      let width = 0;
      let height = 0;
      let rafId = null;
      let rolling = null; // { x, y, r, lastX, lastY }
      let trail = [];
      const targetRadii = [48, 36, 26];
      const timers = [];

      function persist() {
        storage.set('snowman_v1', {
          balls: state.balls,
          eyes: state.eyes,
          nose: state.nose,
          scarf: state.scarf
        });
      }

      function updateUI() {
        controlsEl.innerHTML = '';
        if (state.balls < 3) {
          hintEl.textContent = `Drag across the snow to roll ball ${state.balls + 1} of 3`;
          const rollBtn = document.createElement('button');
          rollBtn.type = 'button';
          rollBtn.className = 'snowman-item-btn';
          rollBtn.textContent = 'Roll snowball';
          rollBtn.addEventListener('click', () => {
            utils.vibrate(10);
            state.balls = Math.min(3, state.balls + 1);
            persist();
            updateUI();
            draw();
          });
          controlsEl.appendChild(rollBtn);
        } else if (!state.eyes || !state.nose || !state.scarf) {
          hintEl.textContent = 'Tap to dress your snowman';
          const items = [
            { key: 'eyes', label: 'Coal eyes' },
            { key: 'nose', label: 'Carrot nose' },
            { key: 'scarf', label: 'Scarf' }
          ];
          items.forEach((item) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'snowman-item-btn' + (state[item.key] ? ' is-done' : '');
            btn.textContent = item.label;
            btn.addEventListener('click', () => {
              if (state[item.key]) return;
              utils.vibrate(10);
              state[item.key] = true;
              persist();
              updateUI();
              checkGreeting();
              draw();
            });
            controlsEl.appendChild(btn);
          });
        } else {
          hintEl.textContent = 'He is yours.';
          const resetBtn = document.createElement('button');
          resetBtn.type = 'button';
          resetBtn.className = 'ghost-link';
          resetBtn.textContent = 'Build another';
          resetBtn.addEventListener('click', () => {
            state.balls = 0;
            state.eyes = false;
            state.nose = false;
            state.scarf = false;
            state.greeted = false;
            state.tipping = false;
            state.hatTipProgress = 0;
            trail = [];
            persist();
            updateUI();
            draw();
          });
          controlsEl.appendChild(resetBtn);
        }
      }

      function checkGreeting() {
        if (state.eyes && state.nose && state.scarf && !state.greeted) {
          state.greeted = true;
          if (reducedMotion) {
            draw();
            return;
          }
          timers.push(
            setTimeout(() => {
              state.isBlinking = true;
              draw();
              timers.push(
                setTimeout(() => {
                  state.isBlinking = false;
                  state.tipping = true;
                  animateTip();
                }, 220)
              );
            }, 420)
          );
        }
      }

      function animateTip() {
        let step = 0;
        function frame() {
          step += 1;
          state.hatTipProgress = Math.sin((step / 52) * Math.PI);
          draw();
          if (step < 52) {
            rafId = requestAnimationFrame(frame);
          } else {
            state.tipping = false;
            state.hatTipProgress = 0;
            draw();
          }
        }
        rafId = requestAnimationFrame(frame);
      }

      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = stage.clientWidth || window.innerWidth;
        height = stage.clientHeight || window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw();
      }

      function drawSnowball(x, y, r) {
        const g = c.createRadialGradient(x - r * 0.28, y - r * 0.3, r * 0.15, x, y, r);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.75, '#e2ebf7');
        g.addColorStop(1, '#b9cbe0');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }

      function draw() {
        c.clearRect(0, 0, width, height);
        const groundY = height * 0.625;
        const cx = width * 0.5;
        const baseY = groundY + 74;

        // Soft snow shadow under snowman
        if (state.balls > 0) {
          c.fillStyle = 'rgba(116, 140, 173, 0.32)';
          c.beginPath();
          c.ellipse(cx, baseY + 42, 62, 12, 0, 0, Math.PI * 2);
          c.fill();
        }

        // Snow drag trail
        if (trail.length > 1) {
          c.save();
          c.strokeStyle = 'rgba(155, 178, 208, 0.45)';
          c.lineCap = 'round';
          for (let i = 1; i < trail.length; i++) {
            c.lineWidth = Math.max(4, trail[i].r * 0.65);
            c.beginPath();
            c.moveTo(trail[i - 1].x, trail[i - 1].y);
            c.lineTo(trail[i].x, trail[i].y);
            c.stroke();
          }
          c.restore();
        }

        const r1 = targetRadii[0];
        const r2 = targetRadii[1];
        const r3 = targetRadii[2];

        const y1 = baseY;
        const y2 = y1 - r1 - r2 + 12;
        const y3 = y2 - r2 - r3 + 10;

        if (state.balls >= 1) drawSnowball(cx, y1, r1);
        if (state.balls >= 2) drawSnowball(cx, y2, r2);

        if (state.balls >= 3) {
          // Twig arms appear gently when torso & head are built
          c.save();
          c.strokeStyle = '#4e3729';
          c.lineWidth = 3;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(cx - r2 + 4, y2 - 4);
          c.lineTo(cx - r2 - 28, y2 - 20);
          c.moveTo(cx + r2 - 4, y2 - 4);
          c.lineTo(cx + r2 + 28, y2 - 20 - state.hatTipProgress * 18);
          c.stroke();
          c.restore();

          // Head (subtle friendly nod during invisible hat tip)
          const headY = y3 + state.hatTipProgress * 2;
          drawSnowball(cx, headY, r3);

          // Scarf
          if (state.scarf) {
            c.save();
            c.fillStyle = scarfColor;
            c.beginPath();
            c.roundRect(cx - 24, y3 + r3 - 9, 48, 11, 5);
            c.fill();
            // Hanging scarf tail
            c.beginPath();
            c.roundRect(cx + 8, y3 + r3 - 4, 11, 30, 4);
            c.fill();
            c.restore();
          }

          // Coal eyes
          if (state.eyes) {
            c.fillStyle = '#202634';
            if (state.isBlinking) {
              c.lineWidth = 2;
              c.strokeStyle = '#202634';
              c.beginPath();
              c.moveTo(cx - 12, headY - 5);
              c.lineTo(cx - 5, headY - 5);
              c.moveTo(cx + 5, headY - 5);
              c.lineTo(cx + 12, headY - 5);
              c.stroke();
            } else {
              c.beginPath();
              c.arc(cx - 9, headY - 5, 3, 0, Math.PI * 2);
              c.arc(cx + 9, headY - 5, 3, 0, Math.PI * 2);
              c.fill();
            }
          }

          // Carrot nose
          if (state.nose) {
            c.fillStyle = '#e06d2b';
            c.beginPath();
            c.moveTo(cx, headY + 1);
            c.lineTo(cx + 18, headY + 4);
            c.lineTo(cx, headY + 7);
            c.closePath();
            c.fill();
          }

          // Invisible hat tip shimmer arc
          if (state.hatTipProgress > 0.05) {
            c.save();
            c.strokeStyle = `rgba(255, 224, 148, ${state.hatTipProgress * 0.75})`;
            c.lineWidth = 1.6;
            c.setLineDash([4, 4]);
            c.beginPath();
            c.arc(cx + 14, headY - r3 - 8 - state.hatTipProgress * 12, 18, Math.PI * 1.1, Math.PI * 1.9);
            c.stroke();
            c.restore();
          }
        }

        // Active rolling snowball
        if (rolling) {
          drawSnowball(rolling.x, rolling.y, rolling.r);
        }
      }

      canvas.addEventListener('pointerdown', (e) => {
        if (state.balls >= 3) return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (y < height * 0.55) return; // Keep dragging on snow ground
        canvas.setPointerCapture(e.pointerId);
        rolling = { x, y, r: 9, lastX: x, lastY: y };
        trail = [{ x, y, r: 9 }];
        draw();
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!rolling) return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = Math.max(height * 0.62, e.clientY - rect.top);
        const dist = Math.hypot(x - rolling.lastX, y - rolling.lastY);
        const goal = targetRadii[state.balls];
        rolling.r = Math.min(goal, rolling.r + dist * 0.16);
        rolling.x = x;
        rolling.y = y;
        rolling.lastX = x;
        rolling.lastY = y;
        trail.push({ x, y, r: rolling.r });
        if (trail.length > 48) trail.shift();
        draw();

        if (rolling.r >= goal) {
          rolling = null;
          trail = [];
          utils.vibrate(12);
          state.balls += 1;
          persist();
          updateUI();
          draw();
        }
      });

      const stopRoll = () => {
        if (!rolling) return;
        const goal = targetRadii[state.balls];
        if (rolling.r >= goal * 0.58) {
          utils.vibrate(10);
          state.balls += 1;
          persist();
          updateUI();
        }
        rolling = null;
        trail = [];
        draw();
      };

      canvas.addEventListener('pointerup', stopRoll);
      canvas.addEventListener('pointercancel', stopRoll);

      resize();
      updateUI();
      window.addEventListener('resize', resize);

      utils.onCleanup(() => {
        if (rafId) cancelAnimationFrame(rafId);
        timers.forEach(clearTimeout);
        window.removeEventListener('resize', resize);
      });
    }
  };
})();
