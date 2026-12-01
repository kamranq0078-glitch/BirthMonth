(function () {
  window.AinainDoors = window.AinainDoors || {};

  window.AinainDoors[3] = {
    title: 'From me',
    isAvailable(ctx) {
      const note = ctx.content?.doors?.['3']?.note;
      if (Array.isArray(note)) {
        return ctx.utils.filterValid(note).length > 0;
      }
      return !ctx.utils.isPlaceholder(note);
    },
    mount(ctx) {
      const { stage, content, reducedMotion, utils } = ctx;
      const rawNote = content?.doors?.['3']?.note;
      let lines = [];

      if (Array.isArray(rawNote)) {
        lines = utils.filterValid(rawNote);
      } else if (typeof rawNote === 'string' && !utils.isPlaceholder(rawNote)) {
        lines = rawNote
          .split(/\n+|(?<=[.!?])\s+/)
          .map((s) => s.trim())
          .filter(Boolean);
      }

      stage.innerHTML = `
        <div class="scene-letter">
          <div class="envelope-wrap" id="envelope-wrap">
            <div class="envelope-card" aria-hidden="true">
              <svg viewBox="0 0 360 228" width="100%" height="100%">
                <polygon points="0,0 180,126 360,0 360,228 0,228" fill="#efe2cd"/>
                <polyline points="0,228 180,114 360,228" fill="none" stroke="#d9c6aa" stroke-width="1.2"/>
              </svg>
              <svg class="envelope-flap" viewBox="0 0 360 126" preserveAspectRatio="none">
                <polygon points="0,0 360,0 180,124" fill="#f7efe1" stroke="#d9c6aa" stroke-width="1.2"/>
              </svg>
            </div>

            <button type="button" class="wax-seal-btn" id="wax-seal-btn" aria-label="Break wax seal to read Kamran's note">
              <svg viewBox="0 0 68 68" width="68" height="68" aria-hidden="true">
                <circle cx="34" cy="34" r="28" fill="#9c3224" stroke="#752015" stroke-width="2"/>
                <circle cx="34" cy="34" r="21" fill="#b43e2d" stroke="#7f2418" stroke-width="1"/>
                <path d="M34 22 L38 29 L45 30 L39 35 L41 42 L34 38 L27 42 L29 35 L23 30 L30 29 Z" fill="#84271a" opacity="0.65"/>
              </svg>
            </button>
          </div>

          <article class="letter-paper" id="letter-paper" aria-live="polite" hidden></article>
        </div>
      `;

      const wrap = stage.querySelector('#envelope-wrap');
      const sealBtn = stage.querySelector('#wax-seal-btn');
      const paper = stage.querySelector('#letter-paper');
      let opened = false;
      const timers = [];

      lines.forEach((line) => {
        const p = document.createElement('p');
        p.className = 'letter-line';
        p.textContent = line;
        paper.appendChild(p);
      });

      function openEnvelope() {
        if (opened) return;
        opened = true;
        utils.vibrate(10);
        wrap.classList.add('is-opened');
        paper.hidden = false;

        const lineEls = Array.from(paper.querySelectorAll('.letter-line'));
        if (reducedMotion) {
          paper.classList.add('is-visible');
          lineEls.forEach((el) => el.classList.add('is-shown'));
          return;
        }

        const t0 = setTimeout(() => {
          paper.classList.add('is-visible');
        }, 120);
        timers.push(t0);

        lineEls.forEach((el, idx) => {
          const t = setTimeout(() => {
            el.classList.add('is-shown');
          }, 700 + idx * 850);
          timers.push(t);
        });
      }

      sealBtn.addEventListener('click', openEnvelope);
      paper.addEventListener('click', () => {
        const nextHidden = paper.querySelector('.letter-line:not(.is-shown)');
        if (nextHidden) nextHidden.classList.add('is-shown');
      });

      utils.onCleanup(() => {
        timers.forEach(clearTimeout);
      });
    }
  };
})();
