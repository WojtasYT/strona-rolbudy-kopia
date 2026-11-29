(() => {
  const THEME_PALETTES = {
    light: { bgAlpha: 0, node: 'rgba(27, 133, 184, 0.28)', line: 'rgba(99, 102, 241, 0.11)', pulse: 'rgba(16, 185, 129, 0.24)' },
    dark: { bgAlpha: 0, node: 'rgba(56, 189, 248, 0.36)', line: 'rgba(129, 140, 248, 0.13)', pulse: 'rgba(45, 212, 191, 0.26)' },
    matrix: { bgAlpha: 0, node: 'rgba(16, 185, 129, 0.42)', line: 'rgba(52, 211, 153, 0.15)', pulse: 'rgba(163, 230, 53, 0.3)' },
    amber: { bgAlpha: 0, node: 'rgba(245, 158, 11, 0.38)', line: 'rgba(251, 191, 36, 0.14)', pulse: 'rgba(244, 63, 94, 0.24)' }
  };

  function getActivePaletteKey() {
    if (document.body.classList.contains('theme-matrix')) return 'matrix';
    if (document.body.classList.contains('theme-amber')) return 'amber';
    if (document.body.classList.contains('dark-theme')) return 'dark';
    return 'light';
  }

  function initAmbientField() {
    const canvas = document.getElementById('ambientCanvas');
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0;
    let h = 0;
    let nodes = [];
    let pointer = { x: -999, y: -999 };
    let visible = !document.hidden;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = w < 720 ? 22 : 44;
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: 1.4 + Math.random() * 2.1
      }));
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', e => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      visible = !document.hidden;
    });

    function draw() {
      if (visible) {
        ctx.clearRect(0, 0, w, h);
        const pal = THEME_PALETTES[getActivePaletteKey()];

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;

          const pd = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (pd < 150 && pd > 1) {
            n.x += ((n.x - pointer.x) / pd) * 0.45;
            n.y += ((n.y - pointer.y) / pd) * 0.45;
          }

          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fillStyle = pd < 170 ? pal.pulse : pal.node;
          ctx.fill();

          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dist = Math.hypot(n.x - m.x, n.y - m.y);
            if (dist < 135) {
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.strokeStyle = pal.line;
              ctx.lineWidth = 1 - dist / 145;
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  function initHeroTiltAndHotspots() {
    const shell = document.querySelector('.visual-shell');
    if (shell && !window.matchMedia('(max-width: 820px)').matches) {
      shell.addEventListener('pointermove', e => {
        const rect = shell.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        shell.style.transform = `perspective(1100px) rotateY(${(nx * 7).toFixed(2)}deg) rotateX(${(-ny * 7).toFixed(2)}deg) translateZ(0)`;
      });
      shell.addEventListener('pointerleave', () => {
        shell.style.transform = 'perspective(1100px) rotateY(0deg) rotateX(0deg) translateZ(0)';
      });
    }

    document.querySelectorAll('[data-hero-hotspot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.heroHotspot;
        window.RolbudaCore?.playSynth('switch');
        if (target === 'pizza') {
          window.RolbudaToolkit?.openToolkitTab('arcade');
          const mount = document.getElementById('toolkitMount');
          if (mount && window.RolbudaApp?.refreshToolkit) window.RolbudaApp.refreshToolkit();
        } else if (target === 'main') {
          if (window.RolbudaScanner) {
            window.RolbudaScanner.state.selectedBuildingFilter = 'main';
            window.RolbudaScanner.openRoomInRadar('31k');
            if (window.RolbudaApp?.refreshScanner) window.RolbudaApp.refreshScanner();
          }
        } else if (target === 'internat') {
          if (window.RolbudaScanner) {
            window.RolbudaScanner.state.selectedBuildingFilter = 'internat';
            window.RolbudaScanner.openRoomInRadar('i222k');
            if (window.RolbudaApp?.refreshScanner) window.RolbudaApp.refreshScanner();
          }
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initAmbientField();
    initHeroTiltAndHotspots();
  });
})();
