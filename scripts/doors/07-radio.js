(function () {
  window.AinainDoors = window.AinainDoors || {};

  window.AinainDoors[7] = {
    title: 'Hear me',
    isAvailable(ctx) {
      const cfg = ctx.content?.doors?.['7'];
      if (cfg === false || cfg?.hidden === true) return false;
      return true;
    },
    mount(ctx) {
      const { stage, utils } = ctx;

      stage.innerHTML = `
        <div class="scene-radio">
          <div class="radio-stage" id="radio-stage">
            <span class="sound-ring r1" aria-hidden="true"></span>
            <span class="sound-ring r2" aria-hidden="true"></span>
            <span class="sound-ring r3" aria-hidden="true"></span>

            <button type="button" class="radio-btn" id="radio-btn" aria-label="Radio">
              <svg viewBox="0 0 220 164" width="220" height="164" aria-hidden="true">
                <!-- Antenna -->
                <line x1="168" y1="36" x2="196" y2="6" stroke="#b6a082" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="196" cy="6" r="3" fill="#e5c896"/>
                <!-- Handle -->
                <path d="M62 34 L62 20 Q110 12 158 20 L158 34" fill="none" stroke="#8a6244" stroke-width="5" stroke-linecap="round"/>
                <!-- Walnut cabinet -->
                <rect x="16" y="34" width="188" height="118" rx="18" fill="#4f3325" stroke="#8c6144" stroke-width="2"/>
                <rect x="24" y="42" width="172" height="102" rx="12" fill="#3a241a"/>
                <!-- Speaker grille -->
                <rect x="34" y="54" width="96" height="78" rx="8" fill="#d9c4a3"/>
                <g stroke="#9c7e58" stroke-width="1.4" opacity="0.65">
                  <line x1="44" y1="54" x2="44" y2="132"/>
                  <line x1="56" y1="54" x2="56" y2="132"/>
                  <line x1="68" y1="54" x2="68" y2="132"/>
                  <line x1="80" y1="54" x2="80" y2="132"/>
                  <line x1="92" y1="54" x2="92" y2="132"/>
                  <line x1="104" y1="54" x2="104" y2="132"/>
                  <line x1="116" y1="54" x2="116" y2="132"/>
                </g>
                <!-- Glowing tuning dial -->
                <rect x="140" y="56" width="46" height="34" rx="6" fill="#231c24" stroke="#967452" stroke-width="1.2"/>
                <rect id="radio-dial-glow" x="142" y="58" width="42" height="30" rx="5" fill="#f3bd60" opacity="0.16"/>
                <!-- Tiny sleeping moon (shown when no audio file is present) -->
                <g id="radio-sleeping-moon" opacity="0">
                  <path d="M167 65 C159 66, 156 75, 162 80 C166 83, 171 82, 174 80 C168 83, 160 80, 158 74 C156 68, 161 63, 167 65 Z" fill="#dbe6f8"/>
                  <text x="172" y="70" fill="#dbe6f8" font-size="7" font-family="serif">z</text>
                </g>
                <!-- Tuning knobs -->
                <circle cx="163" cy="108" r="10" fill="#b8915c" stroke="#7d5c34" stroke-width="1.5"/>
                <circle cx="163" cy="130" r="7" fill="#9a774b" stroke="#6a4e2b" stroke-width="1.2"/>
              </svg>
            </button>
          </div>
          <p class="radio-caption" id="radio-caption"></p>
        </div>
      `;

      const radioStage = stage.querySelector('#radio-stage');
      const radioBtn = stage.querySelector('#radio-btn');
      const dialGlow = stage.querySelector('#radio-dial-glow');
      const sleepingMoon = stage.querySelector('#radio-sleeping-moon');
      const caption = stage.querySelector('#radio-caption');

      const audio = new Audio();
      audio.preload = 'metadata';
      audio.src = 'assets/voice/note.mp3';

      let hasAudio = false;
      let disposed = false;

      audio.addEventListener('loadedmetadata', () => {
        if (disposed) return;
        hasAudio = true;
        dialGlow.setAttribute('opacity', '0.72');
        sleepingMoon.setAttribute('opacity', '0');
        caption.textContent = 'Tap to listen';
        radioBtn.setAttribute('aria-label', 'Play Kamran voice note');
      });

      audio.addEventListener('error', () => {
        if (disposed) return;
        hasAudio = false;
        dialGlow.setAttribute('opacity', '0.08');
        sleepingMoon.setAttribute('opacity', '0.92');
        caption.textContent = 'Coming soon';
        radioBtn.setAttribute('aria-label', 'Voice note coming soon');
      });

      audio.addEventListener('ended', () => {
        radioStage.classList.remove('is-playing');
        caption.textContent = 'Tap to listen again';
      });

      radioBtn.addEventListener('click', () => {
        if (!hasAudio) return;
        utils.vibrate(10);
        if (audio.paused) {
          audio.play().then(() => {
            radioStage.classList.add('is-playing');
            caption.textContent = 'Playing…';
          }).catch(() => {
            caption.textContent = 'Tap to listen';
          });
        } else {
          audio.pause();
          radioStage.classList.remove('is-playing');
          caption.textContent = 'Paused';
        }
      });

      utils.onCleanup(() => {
        disposed = true;
        audio.pause();
        audio.src = '';
      });
    }
  };
})();
