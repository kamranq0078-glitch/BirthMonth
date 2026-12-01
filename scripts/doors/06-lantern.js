(function () {
  window.AinainDoors = window.AinainDoors || {};

  window.AinainDoors[6] = {
    title: 'Wish lantern',
    mount(ctx) {
      const { stage, reducedMotion, utils } = ctx;
      stage.innerHTML = `
        <div class="scene-wish">
          <canvas class="wish-stars-canvas" aria-hidden="true"></canvas>

          <div class="wish-lantern-actor" id="wish-lantern">
            <svg viewBox="0 0 180 230" width="180" height="230" aria-hidden="true">
              <defs>
                <radialGradient id="wishPaperGlow" cx="50%" cy="62%" r="58%">
                  <stop offset="0%" stop-color="#fff4cb"/>
                  <stop offset="55%" stop-color="#f5b858"/>
                  <stop offset="100%" stop-color="#c97226"/>
                </radialGradient>
                <radialGradient id="wishPaperDim" cx="50%" cy="62%" r="58%">
                  <stop offset="0%" stop-color="#f6ebd6"/>
                  <stop offset="100%" stop-color="#c9b495"/>
                </radialGradient>
              </defs>
              <path id="wish-paper-body" d="M46 28 Q90 12 134 28 L152 128 Q144 176 118 194 L62 194 Q36 176 28 128 Z"
                    fill="url(#wishPaperDim)" stroke="#9a7244" stroke-width="1.5"/>
              <ellipse cx="90" cy="194" rx="28" ry="6" fill="none" stroke="#805e3a" stroke-width="2"/>
              <path id="wish-flame" d="M90 162 C82 174, 83 186, 90 188 C97 186, 98 174, 90 162 Z"
                    fill="#ffe598" opacity="0"/>
            </svg>
          </div>

          <form class="wish-form" id="wish-form">
            <input
              type="text"
              class="wish-input"
              id="wish-input"
              maxlength="140"
              autocomplete="off"
              autocorrect="off"
              spellcheck="false"
              placeholder="Write a quiet wish (optional)"
              aria-label="Write a wish, optional"
            />
            <button type="submit" class="pill-btn">Light &amp; release</button>
          </form>

          <div class="wish-after" id="wish-after">
            <button type="button" class="ghost-link" id="wish-again">Light another</button>
          </div>
        </div>
      `;

      const canvas = stage.querySelector('.wish-stars-canvas');
      const c = canvas.getContext('2d');
      const lantern = stage.querySelector('#wish-lantern');
      const paperBody = stage.querySelector('#wish-paper-body');
      const flame = stage.querySelector('#wish-flame');
      const form = stage.querySelector('#wish-form');
      const input = stage.querySelector('#wish-input');
      const after = stage.querySelector('#wish-after');
      const againBtn = stage.querySelector('#wish-again');

      let width = 0;
      let height = 0;
      let rafId = null;
      const timers = [];
      let shimmerStars = [];
      let bgStars = [];

      function initStars() {
        bgStars = Array.from({ length: 42 }, () => ({
          x: Math.random() * width,
          y: Math.random() * height * 0.72,
          r: 0.7 + Math.random() * 1.4,
          a: 0.25 + Math.random() * 0.45
        }));
      }

      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = stage.clientWidth || window.innerWidth;
        height = stage.clientHeight || window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        initStars();
        drawFrame();
      }

      function spawnShimmerCluster() {
        const cx = width * 0.5;
        const cy = height * 0.2;
        shimmerStars = [
          { x: cx - 28, y: cy + 12, phase: 0, life: 1 },
          { x: cx + 16, y: cy - 14, phase: 1.4, life: 1 },
          { x: cx - 4, y: cy - 28, phase: 2.6, life: 1 },
          { x: cx + 34, y: cy + 18, phase: 0.8, life: 1 }
        ];
      }

      function drawFrame(now = 0) {
        c.clearRect(0, 0, width, height);
        for (const s of bgStars) {
          c.fillStyle = `rgba(225, 234, 252, ${s.a})`;
          c.beginPath();
          c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          c.fill();
        }
        for (const s of shimmerStars) {
          const pulse = reducedMotion ? 0.9 : 0.45 + 0.55 * Math.sin(now * 0.005 + s.phase);
          c.save();
          c.fillStyle = `rgba(255, 232, 168, ${pulse})`;
          c.beginPath();
          c.arc(s.x, s.y, 2.2 + pulse * 1.6, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
      }

      function loop(now) {
        drawFrame(now);
        rafId = requestAnimationFrame(loop);
      }

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        utils.vibrate(10);
        // Wish is never stored or sent; clear immediately on release
        input.value = '';
        form.classList.add('is-hidden');
        paperBody.setAttribute('fill', 'url(#wishPaperGlow)');
        flame.setAttribute('opacity', '0.95');

        timers.push(
          setTimeout(() => {
            lantern.classList.add('is-rising');
          }, reducedMotion ? 100 : 450)
        );

        timers.push(
          setTimeout(() => {
            spawnShimmerCluster();
            after.classList.add('is-visible');
          }, reducedMotion ? 900 : 3800)
        );
      });

      againBtn.addEventListener('click', () => {
        shimmerStars = [];
        lantern.classList.remove('is-rising');
        paperBody.setAttribute('fill', 'url(#wishPaperDim)');
        flame.setAttribute('opacity', '0');
        after.classList.remove('is-visible');
        form.classList.remove('is-hidden');
      });

      resize();
      if (!reducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
      window.addEventListener('resize', resize);

      utils.onCleanup(() => {
        input.value = '';
        if (rafId) cancelAnimationFrame(rafId);
        timers.forEach(clearTimeout);
        window.removeEventListener('resize', resize);
      });
    }
  };
})();
