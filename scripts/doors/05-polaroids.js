(function () {
  window.AinainDoors = window.AinainDoors || {};

  const WARM_GLOWS = [
    'radial-gradient(circle at 35% 35%, #ffe0a3 0%, #d9873b 52%, #5e2c25 100%)',
    'radial-gradient(circle at 60% 35%, #f8d2b6 0%, #c6634b 54%, #3c2233 100%)',
    'radial-gradient(circle at 45% 40%, #f9e6b3 0%, #c89d4c 50%, #2c354c 100%)',
    'radial-gradient(circle at 50% 35%, #f4cbb8 0%, #b44b3e 54%, #2c1c28 100%)',
    'radial-gradient(circle at 40% 45%, #fde4bc 0%, #df9f52 52%, #4a3529 100%)',
    'radial-gradient(circle at 55% 35%, #f4dbb6 0%, #ba7c50 52%, #242d44 100%)'
  ];

  window.AinainDoors[5] = {
    title: 'Polaroids',
    mount(ctx) {
      const { stage, content, utils } = ctx;
      const rawPhotos = Array.isArray(content?.doors?.['5']?.photos)
        ? content.doors['5'].photos.filter((p) => typeof p === 'string' && p.trim() && !utils.isPlaceholder(p)).slice(0, 6)
        : [];

      const items = rawPhotos.length
        ? rawPhotos.map((file) => ({ type: 'photo', src: `assets/photos/${file}` }))
        : WARM_GLOWS.map((grad) => ({ type: 'glow', grad }));

      const tilts = ['-2.6deg', '1.8deg', '-1.4deg', '2.4deg', '-2deg', '1.5deg'];

      stage.innerHTML = `
        <div class="scene-polaroids">
          <div class="polaroid-lines">
            <div class="clothesline-row" id="line-1">
              <svg class="clothesline-string" viewBox="0 0 500 26" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 4 Q250 26 500 4" fill="none" stroke="rgba(222, 206, 180, 0.5)" stroke-width="1.6"/>
              </svg>
            </div>
            <div class="clothesline-row" id="line-2">
              <svg class="clothesline-string" viewBox="0 0 500 26" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 4 Q250 26 500 4" fill="none" stroke="rgba(222, 206, 180, 0.5)" stroke-width="1.6"/>
              </svg>
            </div>
          </div>

          <div class="polaroid-lightbox" id="polaroid-lightbox" role="dialog" aria-modal="true" aria-label="Full size photo" hidden>
            <div class="polaroid-lightbox-frame" id="polaroid-lightbox-frame"></div>
          </div>
        </div>
      `;

      const line1 = stage.querySelector('#line-1');
      const line2 = stage.querySelector('#line-2');
      const lightbox = stage.querySelector('#polaroid-lightbox');
      const lightboxFrame = stage.querySelector('#polaroid-lightbox-frame');

      if (items.length <= 3) {
        line2.style.display = 'none';
      }

      items.forEach((item, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'polaroid-card';
        card.style.setProperty('--tilt', tilts[idx % tilts.length]);
        card.setAttribute('aria-label', `Polaroid ${idx + 1}. Tap to develop.`);

        const peg = document.createElement('span');
        peg.className = 'polaroid-peg';
        peg.setAttribute('aria-hidden', 'true');

        const frame = document.createElement('div');
        frame.className = 'polaroid-frame';

        if (item.type === 'photo') {
          const img = document.createElement('img');
          img.className = 'polaroid-img';
          img.src = item.src;
          img.alt = 'Ainain';
          img.loading = 'lazy';
          frame.appendChild(img);
        } else {
          const glow = document.createElement('div');
          glow.className = 'polaroid-glow';
          glow.style.background = item.grad;
          frame.appendChild(glow);
        }

        const filmCover = document.createElement('div');
        filmCover.className = 'polaroid-film-cover';
        frame.appendChild(filmCover);

        card.appendChild(peg);
        card.appendChild(frame);

        let developed = false;
        card.addEventListener('click', () => {
          utils.vibrate(10);
          if (!developed) {
            developed = true;
            card.classList.add('is-developed');
            card.setAttribute('aria-label', `Polaroid ${idx + 1}. Tap to view full size.`);
            return;
          }

          lightboxFrame.innerHTML = '';
          if (item.type === 'photo') {
            const fullImg = document.createElement('img');
            fullImg.src = item.src;
            fullImg.alt = 'Ainain';
            lightboxFrame.appendChild(fullImg);
          } else {
            const fullGlow = document.createElement('div');
            fullGlow.className = 'polaroid-lightbox-glow';
            fullGlow.style.background = item.grad;
            lightboxFrame.appendChild(fullGlow);
          }
          lightbox.hidden = false;
        });

        (idx < 3 ? line1 : line2).appendChild(card);
      });

      lightbox.addEventListener('click', () => {
        lightbox.hidden = true;
      });
    }
  };
})();
