(function () {
  window.AinainDoors = window.AinainDoors || {};

  window.AinainDoors[2] = {
    title: 'Kahwa',
    mount(ctx) {
      const { stage, reducedMotion, utils } = ctx;
      stage.innerHTML = `
        <div class="scene-kahwa">
          <div class="kahwa-window-backdrop" aria-hidden="true">
            <div class="kahwa-window-pane-v"></div>
            <div class="kahwa-window-pane-h"></div>
          </div>
          <div class="kahwa-stage">
            <div class="kahwa-cup-wrap" id="kahwa-cup-drop">
              <svg class="kahwa-steam" viewBox="0 0 150 110" aria-hidden="true">
                <path class="steam-curl s1" d="M46 98 C34 74, 62 56, 48 32 C38 16, 52 6, 56 2"/>
                <path class="steam-curl s2" d="M76 102 C88 76, 62 58, 78 34 C88 18, 72 8, 76 2"/>
                <path class="steam-curl s3" d="M104 98 C92 74, 114 54, 100 32 C92 18, 104 8, 106 3"/>
              </svg>
              <svg class="kahwa-cup-svg" viewBox="0 0 240 220" width="240" height="220" role="img" aria-label="Steaming Kashmiri kahwa cup">
                <defs>
                  <radialGradient id="teaBase" cx="50%" cy="48%" r="52%">
                    <stop offset="0%" stop-color="#e3c47a"/>
                    <stop offset="100%" stop-color="#b88438"/>
                  </radialGradient>
                  <radialGradient id="saffronBloomGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#ffd56b" stop-opacity="0.96"/>
                    <stop offset="48%" stop-color="#ea9726" stop-opacity="0.72"/>
                    <stop offset="100%" stop-color="#c66914" stop-opacity="0"/>
                  </radialGradient>
                  <linearGradient id="cupPorcelain" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#f4ead9"/>
                    <stop offset="65%" stop-color="#dccab2"/>
                    <stop offset="100%" stop-color="#b49c80"/>
                  </linearGradient>
                </defs>
                <!-- Saucer -->
                <ellipse cx="120" cy="176" rx="94" ry="24" fill="#d9c6ad" stroke="#8e6d4d" stroke-width="1.2"/>
                <ellipse cx="120" cy="173" rx="60" ry="13" fill="#c2ac90" opacity="0.55"/>
                <!-- Cup handle -->
                <path d="M178 106 C206 104, 210 144, 174 148" fill="none" stroke="#e4d3bc" stroke-width="11" stroke-linecap="round"/>
                <path d="M178 106 C206 104, 210 144, 174 148" fill="none" stroke="#b39778" stroke-width="2.5" stroke-linecap="round"/>
                <!-- Cup bowl -->
                <path d="M54 92 C54 156, 82 174, 120 174 C158 174, 186 156, 186 92 Z" fill="url(#cupPorcelain)" stroke="#9b7b59" stroke-width="1.4"/>
                <!-- Rim & liquid -->
                <ellipse cx="120" cy="92" rx="66" ry="22" fill="#efe2ce" stroke="#a68158" stroke-width="1.6"/>
                <ellipse cx="120" cy="94" rx="59" ry="18" fill="url(#teaBase)"/>
                <!-- Saffron gold bloom layer -->
                <g id="kahwa-bloom-layer"></g>
                <!-- Slivered almonds & cinnamon hint floating gently -->
                <ellipse cx="96" cy="94" rx="7" ry="2.6" transform="rotate(-14 96 94)" fill="#f3e2c4" opacity="0.82"/>
                <ellipse cx="141" cy="91" rx="6.5" ry="2.3" transform="rotate(18 141 91)" fill="#f3e2c4" opacity="0.78"/>
                <rect x="116" y="88" width="20" height="4.5" rx="2" transform="rotate(-24 116 88)" fill="#7d4323" opacity="0.88"/>
              </svg>
            </div>

            <div class="kahwa-tray" aria-label="Saffron strands, cinnamon and almonds">
              <!-- Cinnamon stick & almonds ornament -->
              <svg width="52" height="36" viewBox="0 0 52 36" aria-hidden="true">
                <rect x="4" y="18" width="38" height="8" rx="4" transform="rotate(-14 4 18)" fill="#804324" stroke="#592b13" stroke-width="1"/>
                <ellipse cx="42" cy="24" rx="7" ry="3.2" transform="rotate(20 42 24)" fill="#edd9b8"/>
              </svg>

              <!-- Draggable / tappable saffron strands -->
              <button class="saffron-strand is-idle-hint" type="button" aria-label="Saffron strand. Drag or tap to steep in the kahwa.">
                <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
                  <path d="M7 26 C12 18, 20 14, 27 7" stroke="#b92323" stroke-width="2.6" stroke-linecap="round" fill="none"/>
                  <path d="M24 9 L28 6 M24 9 L27 11" stroke="#d43f26" stroke-width="1.6" stroke-linecap="round"/>
                </svg>
              </button>
              <button class="saffron-strand" type="button" aria-label="Saffron strand. Drag or tap to steep in the kahwa.">
                <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
                  <path d="M8 25 C14 20, 18 11, 26 8" stroke="#b92323" stroke-width="2.6" stroke-linecap="round" fill="none"/>
                  <path d="M23 9 L28 7" stroke="#d43f26" stroke-width="1.6" stroke-linecap="round"/>
                </svg>
              </button>
              <button class="saffron-strand" type="button" aria-label="Saffron strand. Drag or tap to steep in the kahwa.">
                <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
                  <path d="M9 27 C13 17, 21 16, 26 6" stroke="#b92323" stroke-width="2.6" stroke-linecap="round" fill="none"/>
                  <path d="M24 8 L27 5" stroke="#d43f26" stroke-width="1.6" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      `;

      const cupDrop = stage.querySelector('#kahwa-cup-drop');
      const bloomLayer = stage.querySelector('#kahwa-bloom-layer');
      const strands = Array.from(stage.querySelectorAll('.saffron-strand'));
      let steepedCount = 0;

      function bloomInCup(clientX, clientY) {
        steepedCount += 1;
        utils.vibrate(10);

        const svgEl = stage.querySelector('.kahwa-cup-svg');
        const rect = svgEl.getBoundingClientRect();
        let cx = 120;
        let cy = 94;

        if (typeof clientX === 'number' && typeof clientY === 'number') {
          const relX = ((clientX - rect.left) / rect.width) * 240;
          const relY = ((clientY - rect.top) / rect.height) * 220;
          cx = Math.max(82, Math.min(158, relX));
          cy = Math.max(84, Math.min(104, relY));
        } else {
          cx = 104 + steepedCount * 10;
          cy = 92 + (steepedCount % 2) * 4;
        }

        const ns = 'http://www.w3.org/2000/svg';
        const bloom = document.createElementNS(ns, 'ellipse');
        bloom.setAttribute('cx', cx.toFixed(1));
        bloom.setAttribute('cy', cy.toFixed(1));
        bloom.setAttribute('rx', reducedMotion ? '58' : '6');
        bloom.setAttribute('ry', reducedMotion ? '18' : '3');
        bloom.setAttribute('fill', 'url(#saffronBloomGrad)');
        bloom.setAttribute('opacity', '0.92');

        const thread = document.createElementNS(ns, 'path');
        thread.setAttribute('d', `M${cx - 6} ${cy + 2} Q${cx} ${cy - 3} ${cx + 7} ${cy - 1}`);
        thread.setAttribute('stroke', '#b92323');
        thread.setAttribute('stroke-width', '1.8');
        thread.setAttribute('stroke-linecap', 'round');
        thread.setAttribute('fill', 'none');

        bloomLayer.appendChild(bloom);
        bloomLayer.appendChild(thread);

        if (!reducedMotion) {
          let step = 0;
          const maxSteps = 75;
          function growBloom() {
            step += 1;
            const t = step / maxSteps;
            const ease = 1 - Math.pow(1 - t, 3);
            bloom.setAttribute('rx', (6 + ease * 54).toFixed(1));
            bloom.setAttribute('ry', (3 + ease * 15).toFixed(1));
            if (step < maxSteps) requestAnimationFrame(growBloom);
          }
          requestAnimationFrame(growBloom);
        }
      }

      strands.forEach((strand) => {
        let startX = 0;
        let startY = 0;
        let moved = false;

        strand.addEventListener('pointerdown', (e) => {
          if (strand.classList.contains('is-used')) return;
          e.preventDefault();
          strands.forEach((s) => s.classList.remove('is-idle-hint'));
          startX = e.clientX;
          startY = e.clientY;
          moved = false;
          strand.setPointerCapture(e.pointerId);
          strand.classList.add('is-dragging');
          strand.style.left = `${e.clientX - 24}px`;
          strand.style.top = `${e.clientY - 24}px`;
        });

        strand.addEventListener('pointermove', (e) => {
          if (!strand.classList.contains('is-dragging')) return;
          if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) moved = true;
          strand.style.left = `${e.clientX - 24}px`;
          strand.style.top = `${e.clientY - 24}px`;
        });

        const finishDrag = (e) => {
          if (!strand.classList.contains('is-dragging')) return;
          strand.classList.remove('is-dragging');
          strand.style.left = '';
          strand.style.top = '';

          const cupRect = cupDrop.getBoundingClientRect();
          const inCup =
            e.clientX >= cupRect.left &&
            e.clientX <= cupRect.right &&
            e.clientY >= cupRect.top &&
            e.clientY <= cupRect.bottom;

          if (!moved || inCup) {
            strand.classList.add('is-used');
            bloomInCup(inCup ? e.clientX : null, inCup ? e.clientY : null);
          }
        };

        strand.addEventListener('pointerup', finishDrag);
        strand.addEventListener('pointercancel', finishDrag);
        strand.addEventListener('keydown', (e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !strand.classList.contains('is-used')) {
            e.preventDefault();
            strand.classList.add('is-used');
            bloomInCup(null, null);
          }
        });
      });
    }
  };
})();
