/* Fondo Matrix ligero para SIMPLEP IPTV. No intercepta controles ni eventos. */
(() => {
  'use strict';
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'simplep-matrix-bg';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('role', 'presentation');
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) { canvas.remove(); return; }

  const glyphs = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ012345789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const fontSize = 16;
  let columns = 0;
  let drops = [];
  let width = 0;
  let height = 0;
  let lastFrame = 0;
  let raf = 0;
  const frameInterval = 1000 / 22; // Mantener consumo moderado en TV
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    columns = Math.ceil(width / fontSize);
    drops = Array.from({ length: columns }, () => Math.random() * (height / fontSize));
    ctx.clearRect(0, 0, width, height);
  }

  function draw(time) {
    raf = 0;
    if (document.hidden) return;
    if (time - lastFrame < frameInterval) { raf = requestAnimationFrame(draw); return; }
    lastFrame = time;
    ctx.fillStyle = 'rgba(5, 12, 9, 0.065)';
    ctx.fillRect(0, 0, width, height);
    ctx.font = '15px monospace';
    for (let i = 0; i < drops.length; i++) {
      const char = glyphs.charAt(Math.floor(Math.random() * glyphs.length));
      const x = i * fontSize;
      const y = drops[i] * fontSize;
      ctx.fillStyle = Math.random() > 0.965 ? 'rgba(205, 255, 225, .98)' : 'rgba(46, 235, 151, .84)';
      ctx.fillText(char, x, y);
      if (y > height && Math.random() > 0.975) drops[i] = 0;
      else drops[i] += 0.34 + Math.random() * 0.24;
    }
    raf = requestAnimationFrame(draw);
  }

  function start() { if (!document.hidden && !raf) raf = requestAnimationFrame(draw); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  resize();
  start();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  if (reduced && reduced.addEventListener) reduced.addEventListener('change', e => e.matches ? stop() : start());
})();
