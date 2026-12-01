(function () {
  window.AinainDoors = window.AinainDoors || {};

  const COUPONS = [
    {
      id: 'sushi',
      title: 'Sushi date',
      svg: `<svg viewBox="0 0 64 48" width="54" height="40" aria-hidden="true">
        <rect x="8" y="22" width="22" height="14" rx="5" fill="#f7f2ea" stroke="#4a382c" stroke-width="1.5"/>
        <path d="M8 24 Q19 15 30 24" fill="#d96b43" stroke="#4a382c" stroke-width="1.3"/>
        <circle cx="44" cy="28" r="9" fill="#2c333f" stroke="#222" stroke-width="1.4"/>
        <circle cx="44" cy="28" r="5" fill="#f7f2ea"/>
        <circle cx="44" cy="28" r="2.2" fill="#d96b43"/>
        <line x1="10" y1="10" x2="56" y2="14" stroke="#6f4a2e" stroke-width="2" stroke-linecap="round"/>
        <line x1="10" y1="15" x2="56" y2="17" stroke="#6f4a2e" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'badminton',
      title: 'Badminton date',
      svg: `<svg viewBox="0 0 64 48" width="54" height="40" aria-hidden="true">
        <ellipse cx="22" cy="18" rx="10" ry="13" transform="rotate(-24 22 18)" fill="none" stroke="#5b3e2b" stroke-width="2"/>
        <line x1="27" y1="30" x2="36" y2="44" stroke="#5b3e2b" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M44 26 L53 12 L58 17 Z" fill="#f7f2ea" stroke="#5b3e2b" stroke-width="1.4" stroke-linejoin="round"/>
        <circle cx="44" cy="27" r="3.5" fill="#d98a2b"/>
      </svg>`
    },
    {
      id: 'picnic',
      title: 'A picnic',
      svg: `<svg viewBox="0 0 64 48" width="54" height="40" aria-hidden="true">
        <path d="M12 24 L52 24 L47 40 L17 40 Z" fill="#c79558" stroke="#5c3e24" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M22 24 C22 10, 42 10, 42 24" fill="none" stroke="#5c3e24" stroke-width="2.2"/>
        <line x1="10" y1="24" x2="54" y2="24" stroke="#5c3e24" stroke-width="2"/>
      </svg>`
    },
    {
      id: 'shopping',
      title: 'Shopping, bags carried',
      svg: `<svg viewBox="0 0 64 48" width="54" height="40" aria-hidden="true">
        <rect x="12" y="16" width="18" height="24" rx="2" fill="#d88934" stroke="#4f331d" stroke-width="1.4"/>
        <path d="M17 16 C17 9, 25 9, 25 16" fill="none" stroke="#4f331d" stroke-width="1.6"/>
        <rect x="34" y="20" width="16" height="20" rx="2" fill="#b85b3f" stroke="#4f331d" stroke-width="1.4"/>
        <path d="M38 20 C38 14, 46 14, 46 20" fill="none" stroke="#4f331d" stroke-width="1.6"/>
      </svg>`
    },
    {
      id: 'clay',
      title: 'Clay making',
      svg: `<svg viewBox="0 0 64 48" width="54" height="40" aria-hidden="true">
        <ellipse cx="32" cy="40" rx="20" ry="4" fill="#8b6b54"/>
        <path d="M24 38 C20 28, 22 20, 26 14 L38 14 C42 20, 44 28, 40 38 Z" fill="#c8784e" stroke="#5c3420" stroke-width="1.5"/>
        <ellipse cx="32" cy="14" rx="6" ry="2" fill="#a25a37" stroke="#5c3420" stroke-width="1.2"/>
      </svg>`
    }
  ];

  window.AinainDoors[9] = {
    title: 'Coupons',
    mount(ctx) {
      const { stage, config, storage, utils } = ctx;
      const redeemedMap = storage.get('redeemed_coupons_v1', {});

      stage.innerHTML = `
        <div class="scene-coupons">
          <div class="coupon-booklet" id="coupon-booklet"></div>
          <div class="coupon-modal" id="coupon-modal" role="dialog" aria-modal="true" aria-label="Coupon ticket" hidden>
            <div class="coupon-torn-card" id="coupon-torn-card"></div>
          </div>
        </div>
      `;

      const booklet = stage.querySelector('#coupon-booklet');
      const modal = stage.querySelector('#coupon-modal');
      const modalCard = stage.querySelector('#coupon-torn-card');

      function openCouponModal(coupon, rowEl) {
        const isRedeemed = Boolean(redeemedMap[coupon.id]);
        const msg = encodeURIComponent(`Redeeming: ${coupon.title} 💛`);
        const waUrl = `https://wa.me/${config.WHATSAPP_NUMBER}?text=${msg}`;

        modalCard.innerHTML = `
          ${coupon.svg}
          <div class="coupon-title">${coupon.title}</div>
          ${
            isRedeemed
              ? '<span class="coupon-redeemed-stamp">Redeemed</span>'
              : `<a class="coupon-redeem-btn" id="redeem-link" href="${waUrl}" target="_blank" rel="noopener noreferrer">Redeem</a>`
          }
          <button type="button" class="ghost-link" style="color:#5c4534" id="coupon-close-modal">Keep in booklet</button>
        `;

        modal.hidden = false;

        const redeemLink = modalCard.querySelector('#redeem-link');
        if (redeemLink) {
          redeemLink.addEventListener('click', () => {
            utils.vibrate(10);
            redeemedMap[coupon.id] = true;
            storage.set('redeemed_coupons_v1', redeemedMap);
            renderBooklet();
            modal.hidden = true;
          });
        }

        modalCard.querySelector('#coupon-close-modal').addEventListener('click', () => {
          modal.hidden = true;
          if (rowEl) {
            const t = rowEl.querySelector('.coupon-ticket');
            if (t) {
              t.classList.remove('is-torn');
              t.style.transform = '';
            }
          }
        });
      }

      function renderBooklet() {
        booklet.innerHTML = '';
        COUPONS.forEach((coupon, index) => {
          const isRedeemed = Boolean(redeemedMap[coupon.id]);
          const row = document.createElement('div');
          row.className = 'coupon-row';

          const stub = document.createElement('div');
          stub.className = 'coupon-stub';
          stub.textContent = `No. 0${index + 1}`;

          const ticket = document.createElement('div');
          ticket.className = 'coupon-ticket';
          ticket.setAttribute('role', 'button');
          ticket.setAttribute('tabindex', '0');
          ticket.setAttribute('aria-label', `${coupon.title}. ${isRedeemed ? 'Redeemed.' : 'Drag or tap to tear off.'}`);

          ticket.innerHTML = `
            <div class="coupon-info">
              <span class="coupon-title">${coupon.title}</span>
              ${
                isRedeemed
                  ? '<span class="coupon-redeemed-stamp">Redeemed</span>'
                  : '<span class="coupon-sub">Drag to tear off</span>'
              }
            </div>
            ${coupon.svg}
          `;

          if (!isRedeemed) {
            let startX = 0;
            let dx = 0;
            let dragging = false;

            ticket.addEventListener('pointerdown', (e) => {
              startX = e.clientX;
              dx = 0;
              dragging = true;
              ticket.setPointerCapture(e.pointerId);
              ticket.classList.add('is-dragging');
            });

            ticket.addEventListener('pointermove', (e) => {
              if (!dragging) return;
              dx = Math.max(0, e.clientX - startX);
              ticket.style.transform = `translateX(${dx}px) rotate(${Math.min(5, dx * 0.04)}deg)`;
            });

            const finishTear = () => {
              if (!dragging) return;
              dragging = false;
              ticket.classList.remove('is-dragging');
              if (dx > 64 || dx < 8) {
                utils.vibrate(12);
                ticket.classList.add('is-torn');
                setTimeout(() => openCouponModal(coupon, row), 240);
              } else {
                ticket.style.transform = '';
              }
            };

            ticket.addEventListener('pointerup', finishTear);
            ticket.addEventListener('pointercancel', finishTear);
            ticket.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openCouponModal(coupon, row);
              }
            });
          }

          row.appendChild(stub);
          row.appendChild(ticket);
          booklet.appendChild(row);
        });
      }

      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.hidden = true;
      });

      renderBooklet();
    }
  };
})();
