(function () {
  window.AinainDoors = window.AinainDoors || {};

  window.AinainDoors[1] = {
    title: "It's your month",
    mount(ctx) {
      const { stage, reducedMotion, utils } = ctx;
      stage.innerHTML = `
        <div class="scene-frost">
          <canvas class="frost-snow-canvas" aria-hidden="true"></canvas>
          <div class="frost-underlight">
            <p class="frost-message">December is yours.</p>
          </div>
          <canvas class="frost-glass-canvas" role="button" tabindex="0" aria-label="Frosted glass window. Tap or drag to clear the frost."></canvas>
          <svg class="frost-name-svg" viewBox="0 0 340 120" aria-hidden="true">
            <text x="170" y="78" text-anchor="middle" class="frost-name-text">Ainain</text>
          </svg>
        </div>
      `;

      const snowCanvas = stage.querySelector('.frost-snow-canvas');
      const frostCanvas = stage.querySelector('.frost-glass-canvas');
      const nameText = stage.querySelector('.frost-name-text');
      const snowCtx = snowCanvas.getContext('2d');
      const frostCtx = frostCanvas.getContext('2d');

      let width = 0;
      let height = 0;
      let rafId = null;
      let frostProgress = reducedMotion ? 1 : 0;
      let nameTraced = false;
      let flakes = [];

      function initFlakes() {
        const count = reducedMotion ? 28 : Math.min(70, Math.max(36, Math.floor(width / 10)));
        flakes = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1 + Math.random() * 2.4,
          vy: 0.45 + Math.random() * 0.9,
          vx: (Math.random() - 0.5) * 0.45,
          a: 0.35 + Math.random() * 0.55
        }));
      }

      function paintFrostBase(alpha) {
        frostCtx.save();
        frostCtx.globalCompositeOperation = 'source-over';
        frostCtx.clearRect(0, 0, width, height);

        const grad = frostCtx.createRadialGradient(
          width * 0.5,
          height * 0.5,
          Math.min(width, height) * 0.08,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.72
        );
        grad.addColorStop(0, `rgba(208, 224, 246, ${0.78 * alpha})`);
        grad.addColorStop(0.55, `rgba(224, 236, 252, ${0.9 * alpha})`);
        grad.addColorStop(1, `rgba(235, 243, 255, ${0.96 * alpha})`);
        frostCtx.fillStyle = grad;
        frostCtx.fillRect(0, 0, width, height);

        // Delicate crystalline ice flecks along edges
        frostCtx.strokeStyle = `rgba(255, 255, 255, ${0.26 * alpha})`;
        frostCtx.lineWidth = 1;
        const crystals = 24;
        for (let i = 0; i < crystals; i++) {
          const angle = (i / crystals) * Math.PI * 2;
          const cx = width * 0.5 + Math.cos(angle) * width * 0.46;
          const cy = height * 0.5 + Math.sin(angle) * height * 0.44;
          frostCtx.beginPath();
          for (let b = 0; b < 5; b++) {
            const ba = angle + (b - 2) * 0.32;
            frostCtx.moveTo(cx, cy);
            frostCtx.lineTo(cx - Math.cos(ba) * 44, cy - Math.sin(ba) * 44);
          }
          frostCtx.stroke();
        }
        frostCtx.restore();
      }

      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = stage.clientWidth || window.innerWidth;
        height = stage.clientHeight || window.innerHeight;
        snowCanvas.width = width * dpr;
        snowCanvas.height = height * dpr;
        frostCanvas.width = width * dpr;
        frostCanvas.height = height * dpr;
        snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        frostCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        initFlakes();
        paintFrostBase(frostProgress);
      }

      function clearFrostPatch(x, y, radius) {
        frostCtx.save();
        frostCtx.globalCompositeOperation = 'destination-out';
        const g = frostCtx.createRadialGradient(x, y, radius * 0.2, x, y, radius);
        g.addColorStop(0, 'rgba(0, 0, 0, 0.96)');
        g.addColorStop(0.65, 'rgba(0, 0, 0, 0.55)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        frostCtx.fillStyle = g;
        frostCtx.beginPath();
        frostCtx.arc(x, y, radius, 0, Math.PI * 2);
        frostCtx.fill();
        frostCtx.restore();
      }

      let isPointerDown = false;
      function pointerCoords(e) {
        const rect = frostCanvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      }

      frostCanvas.addEventListener('pointerdown', (e) => {
        isPointerDown = true;
        utils.vibrate(10);
        const { x, y } = pointerCoords(e);
        clearFrostPatch(x, y, 48);
      });

      frostCanvas.addEventListener('pointermove', (e) => {
        if (!isPointerDown) return;
        const { x, y } = pointerCoords(e);
        clearFrostPatch(x, y, 42);
      });

      const handlePointerUp = () => {
        isPointerDown = false;
      };

      window.addEventListener('pointerup', handlePointerUp);

      frostCanvas.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          clearFrostPatch(width * 0.5, height * 0.5, 95);
        }
      });

      function tick() {
        snowCtx.clearRect(0, 0, width, height);
        for (const f of flakes) {
          if (!reducedMotion) {
            f.y += f.vy;
            f.x += f.vx + Math.sin(f.y * 0.012) * 0.25;
            if (f.y > height + 6) {
              f.y = -6;
              f.x = Math.random() * width;
            }
          }
          snowCtx.fillStyle = `rgba(232, 240, 252, ${f.a})`;
          snowCtx.beginPath();
          snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          snowCtx.fill();
        }

        if (frostProgress < 1) {
          frostProgress = Math.min(1, frostProgress + 0.016);
          paintFrostBase(frostProgress);
        } else if (!nameTraced) {
          nameTraced = true;
          nameText.classList.add('is-traced');
        }

        if (!reducedMotion || frostProgress < 1) {
          rafId = requestAnimationFrame(tick);
        }
      }

      resize();
      if (reducedMotion) {
        nameText.classList.add('is-traced');
        tick();
      } else {
        rafId = requestAnimationFrame(tick);
      }

      window.addEventListener('resize', resize);
      utils.onCleanup(() => {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointerup', handlePointerUp);
      });
    }
  };
})();
