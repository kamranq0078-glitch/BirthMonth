(function () {
  window.AinainDoors = window.AinainDoors || {};

  window.AinainDoors[8] = {
    title: 'Chinar leaf',
    isAvailable(ctx) {
      const notes = ctx.content?.doors?.['8']?.note;
      return Array.isArray(notes) && ctx.utils.filterValid(notes).length > 0;
    },
    mount(ctx) {
      const { stage, content, utils } = ctx;
      const lines = utils.filterValid(content?.doors?.['8']?.note || []).slice(0, 5);
      let revealedIndex = 0;

      stage.innerHTML = `
        <div class="scene-chinar">
          <svg class="chinar-bough" viewBox="0 0 420 220" aria-hidden="true">
            <path d="M-10 36 C90 52, 165 68, 250 112" fill="none" stroke="#1b1416" stroke-width="11" stroke-linecap="round"/>
            <path d="M128 62 C164 38, 204 28, 248 24" fill="none" stroke="#1b1416" stroke-width="5.5" stroke-linecap="round"/>
            <path d="M192 84 C236 74, 272 78, 314 68" fill="none" stroke="#1b1416" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M248 24 L242 15 L251 14 L255 6 L259 14 L267 16 L260 24 L263 30 L254 27 L247 31 Z" fill="#c86532"/>
            <path d="M314 68 L309 61 L317 60 L320 53 L323 60 L330 62 L324 68 L326 74 L319 71 L313 75 Z" fill="#d88934"/>
          </svg>

          <button type="button" class="falling-leaf-btn" id="falling-leaf-btn" aria-label="Tap falling chinar leaf to unfold a line">
            <svg viewBox="0 0 100 100" width="76" height="76" aria-hidden="true">
              <path d="M50 92 C50 76, 50 68, 50 62" stroke="#6b341c" stroke-width="2.6" stroke-linecap="round"/>
              <path d="M50 68 L28 74 L35 61 L14 55 L29 45 L18 32 L38 35 L39 16 L50 28 L61 16 L62 35 L82 32 L71 45 L86 55 L65 61 L72 74 Z"
                    fill="#d88934" stroke="#8a3c1d" stroke-width="1.6" stroke-linejoin="round"/>
              <path d="M50 66 L50 28 M50 56 L32 45 M50 56 L68 45 M50 44 L38 30 M50 44 L62 30"
                    stroke="#9b4c24" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
            </svg>
          </button>

          <div class="chinar-notes" id="chinar-notes" aria-live="polite"></div>
        </div>
      `;

      const leafBtn = stage.querySelector('#falling-leaf-btn');
      const notesBox = stage.querySelector('#chinar-notes');
      let busy = false;
      const timers = [];

      leafBtn.addEventListener('click', () => {
        if (busy || revealedIndex >= lines.length) return;
        busy = true;
        utils.vibrate(10);
        leafBtn.classList.add('is-crunching');

        timers.push(
          setTimeout(() => {
            leafBtn.classList.remove('is-crunching');
            const card = document.createElement('p');
            card.className = 'chinar-leaf-card';
            card.textContent = lines[revealedIndex];
            notesBox.appendChild(card);
            revealedIndex += 1;
            busy = false;

            if (revealedIndex >= lines.length) {
              leafBtn.style.opacity = '0';
              leafBtn.style.pointerEvents = 'none';
              leafBtn.disabled = true;
            }
          }, 420)
        );
      });

      utils.onCleanup(() => {
        timers.forEach(clearTimeout);
      });
    }
  };
})();
