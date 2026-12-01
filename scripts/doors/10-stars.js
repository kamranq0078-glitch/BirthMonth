(function () {
  window.AinainDoors = window.AinainDoors || {};

  // 9 stars forming a small open doorway + 10th star waiting dimly
  const STARS = [
    { x: 120, y: 274 }, // 1: bottom-left frame
    { x: 120, y: 184 }, // 2: mid-left frame
    { x: 120, y: 96 },  // 3: top-left frame
    { x: 214, y: 96 },  // 4: top-right frame
    { x: 214, y: 184 }, // 5: mid-right frame
    { x: 214, y: 274 }, // 6: bottom-right frame
    { x: 176, y: 114 }, // 7: top of ajar door
    { x: 176, y: 290 }, // 8: bottom of ajar door
    { x: 158, y: 202 }  // 9: doorknob star
  ];

  const LINES = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 0],
    [2, 6],
    [6, 7],
    [7, 0]
  ];

  window.AinainDoors[10] = {
    title: 'Every star',
    mount(ctx) {
      const { stage, reducedMotion, utils } = ctx;
      const ns = 'http://www.w3.org/2000/svg';

      stage.innerHTML = `
        <div class="scene-stars">
          <svg class="constellation-svg" viewBox="0 0 340 360" role="img" aria-label="Nine stars connected into a small open door, with a tenth star waiting dimly.">
            <g id="constellation-dust"></g>
            <g id="constellation-lines"></g>
            <g id="constellation-stars"></g>
          </svg>
        </div>
      `;

      const dustG = stage.querySelector('#constellation-dust');
      const linesG = stage.querySelector('#constellation-lines');
      const starsG = stage.querySelector('#constellation-stars');
      const timers = [];

      // Subtle background stardust
      for (let i = 0; i < 36; i++) {
        const dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('cx', (20 + Math.random() * 300).toFixed(1));
        dot.setAttribute('cy', (20 + Math.random() * 320).toFixed(1));
        dot.setAttribute('r', (0.6 + Math.random() * 1).toFixed(2));
        dot.setAttribute('fill', '#cddbf5');
        dot.setAttribute('opacity', (0.12 + Math.random() * 0.28).toFixed(2));
        dustG.appendChild(dot);
      }

      const lineEls = LINES.map(([a, b]) => {
        const l = document.createElementNS(ns, 'line');
        l.setAttribute('x1', STARS[a].x);
        l.setAttribute('y1', STARS[a].y);
        l.setAttribute('x2', STARS[b].x);
        l.setAttribute('y2', STARS[b].y);
        l.setAttribute('class', 'constellation-line');
        linesG.appendChild(l);
        return l;
      });

      const starEls = STARS.map((pt) => {
        const s = document.createElementNS(ns, 'circle');
        s.setAttribute('cx', pt.x);
        s.setAttribute('cy', pt.y);
        s.setAttribute('r', '3.6');
        s.setAttribute('class', 'constellation-star');
        starsG.appendChild(s);
        return s;
      });

      // Tenth dim star waiting beside the open door (tomorrow)
      const tenth = document.createElementNS(ns, 'circle');
      tenth.setAttribute('cx', '264');
      tenth.setAttribute('cy', '128');
      tenth.setAttribute('r', '3.1');
      tenth.setAttribute('class', 'constellation-star is-tenth');
      starsG.appendChild(tenth);

      if (reducedMotion) {
        starEls.forEach((s) => s.classList.add('is-lit'));
        lineEls.forEach((l) => l.classList.add('is-drawn'));
      } else {
        starEls.forEach((s, idx) => {
          timers.push(
            setTimeout(() => {
              s.classList.add('is-lit');
            }, 350 + idx * 380)
          );
        });

        const linesStart = 350 + starEls.length * 380 + 250;
        lineEls.forEach((l, idx) => {
          timers.push(
            setTimeout(() => {
              l.classList.add('is-drawn');
            }, linesStart + idx * 360)
          );
        });
      }

      utils.onCleanup(() => {
        timers.forEach(clearTimeout);
      });
    }
  };
})();
