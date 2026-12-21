/* ==========================================================================
   Jiggle Like Me — Landing Page Interactions
   1. Scroll-snap carousel (arrows, dots, keyboard, swipe sync)
   2. Live 60fps Natural Mode vs Standard Mode interactive canvas preview
      with 2 pt Instant Human Takeover simulation
   3. One-click SHA-256 copy button
   ========================================================================== */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Scroll-Snap Carousel
  // --------------------------------------------------------------------------
  const track = document.getElementById('showcase-track');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const dots = Array.from(document.querySelectorAll('#carousel-dots .carousel-dot'));

  if (track && dots.length > 0) {
    const slides = Array.from(track.querySelectorAll('.carousel-slide'));
    let activeIndex = 0;

    const updateDots = (index) => {
      activeIndex = Math.max(0, Math.min(slides.length - 1, index));
      dots.forEach((dot, i) => {
        dot.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
      });
    };

    const goToSlide = (index) => {
      const wrapped = (index + slides.length) % slides.length;
      const target = slides[wrapped];
      if (!target) return;
      track.scrollTo({
        left: target.offsetLeft - track.offsetLeft,
        behavior: 'smooth'
      });
      updateDots(wrapped);
    };

    prevBtn?.addEventListener('click', () => goToSlide(activeIndex - 1));
    nextBtn?.addEventListener('click', () => goToSlide(activeIndex + 1));

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => goToSlide(idx));
    });

    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(activeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(activeIndex - 1);
      }
    });

    let scrollTimer = null;
    track.addEventListener('scroll', () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const slideWidth = track.clientWidth || 1;
        const idx = Math.round(track.scrollLeft / slideWidth);
        updateDots(idx);
      }, 60);
    }, { passive: true });
  }

  // --------------------------------------------------------------------------
  // 2. Copy SHA-256 Checksum
  // --------------------------------------------------------------------------
  const copyBtn = document.getElementById('copy-sha-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const value = copyBtn.getAttribute('data-copy') || '';
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const area = document.createElement('textarea');
        area.value = value;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      copyBtn.textContent = 'Copied!';
      copyBtn.classList.add('is-copied');
      setTimeout(() => {
        copyBtn.textContent = 'Copy SHA-256';
        copyBtn.classList.remove('is-copied');
      }, 2000);
    });
  }

  // --------------------------------------------------------------------------
  // 3. Live 60fps Natural Mode vs Standard Mode Canvas Demo
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('motion-demo-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const modeBtns = Array.from(document.querySelectorAll('[data-demo-mode]'));
  const statusPill = document.getElementById('demo-status-pill');
  const statusText = document.getElementById('demo-status-text');

  let mode = 'natural'; // 'natural' | 'standard'
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  let isDark = darkQuery.matches;
  darkQuery.addEventListener('change', (e) => {
    isDark = e.matches;
  });

  // Safe inset geometry matching the real app (32 pt edge inset, 64x64 hot corners)
  const MENU_BAR_H = 30;
  const EDGE_INSET = 32;
  const CORNER_SIZE = 64;

  // Simulated cursor state
  const cursor = { x: 0, y: 0 };
  const trail = [];
  const MAX_TRAIL = 58;

  // Stroke playback state
  let stroke = null;
  let pauseUntil = 0;
  let takeoverUntil = 0;
  let multiStrokePending = false;
  let standardDir = 1;
  let lastPointer = null;

  const clampSafe = (x, y) => {
    const minX = EDGE_INSET + 28;
    const maxX = Math.max(minX + 40, width - EDGE_INSET - 28);
    const minY = MENU_BAR_H + EDGE_INSET + 62;
    const maxY = Math.max(minY + 40, height - EDGE_INSET - 46);
    return {
      x: Math.min(Math.max(x, minX), maxX),
      y: Math.min(Math.max(y, minY), maxY)
    };
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (cursor.x === 0 && cursor.y === 0) {
      cursor.x = width * 0.44;
      cursor.y = height * 0.56;
    } else {
      const c = clampSafe(cursor.x, cursor.y);
      cursor.x = c.x;
      cursor.y = c.y;
    }
  };

  const easeHumanBell = (t) => {
    // Asymmetric minimum-jerk human hand velocity curve (smooth start, crisp mid-sweep, gentle settle)
    const t2 = t * t;
    const t3 = t2 * t;
    return t3 * (10 - 15 * t + 6 * t2);
  };

  const cubicPoint = (p0, p1, p2, p3, u) => {
    const inv = 1 - u;
    const inv2 = inv * inv;
    const u2 = u * u;
    return {
      x: inv2 * inv * p0.x + 3 * inv2 * u * p1.x + 3 * inv * u2 * p2.x + u2 * u * p3.x,
      y: inv2 * inv * p0.y + 3 * inv2 * u * p1.y + 3 * inv * u2 * p2.y + u2 * u * p3.y
    };
  };

  const planNextStroke = (now) => {
    const start = { x: cursor.x, y: cursor.y };

    if (mode === 'natural') {
      // Pick organic curved target well inside safe bounds
      const angle = Math.random() * Math.PI * 2;
      const dist = multiStrokePending
        ? 45 + Math.random() * 65
        : 120 + Math.random() * Math.min(200, width * 0.28);

      let rawTarget = {
        x: start.x + Math.cos(angle) * dist,
        y: start.y + Math.sin(angle) * dist * 0.65
      };

      // Gently pull toward center if getting close to edges (mirrors nearEdgeWarmStrokeSteersInward)
      const cx = width * 0.5;
      const cy = height * 0.54;
      rawTarget.x = rawTarget.x * 0.78 + cx * 0.22;
      rawTarget.y = rawTarget.y * 0.78 + cy * 0.22;

      const end = clampSafe(rawTarget.x, rawTarget.y);
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const perpX = -dy;
      const perpY = dx;
      const bow1 = (Math.random() - 0.5) * 0.55;
      const bow2 = (Math.random() - 0.5) * 0.45;

      const cp1 = clampSafe(start.x + dx * 0.33 + perpX * bow1, start.y + dy * 0.33 + perpY * bow1);
      const cp2 = clampSafe(start.x + dx * 0.70 + perpX * bow2, start.y + dy * 0.70 + perpY * bow2);

      const duration = multiStrokePending
        ? 320 + Math.random() * 240
        : 520 + Math.random() * 440;

      stroke = {
        type: 'natural',
        p0: start,
        p1: cp1,
        p2: cp2,
        p3: end,
        startTime: now,
        duration
      };

      if (multiStrokePending) {
        multiStrokePending = false;
      } else {
        multiStrokePending = Math.random() < 0.38;
      }
    } else {
      // Standard Mode: clean predictable short back-and-forth
      const step = 76 * standardDir;
      standardDir *= -1;
      const end = clampSafe(start.x + step, start.y + (standardDir > 0 ? 18 : -18));
      stroke = {
        type: 'standard',
        p0: start,
        p3: end,
        startTime: now,
        duration: 460
      };
    }
  };

  const updateStatusLabel = (now) => {
    if (!statusPill || !statusText) return;
    if (now < takeoverUntil) {
      statusPill.classList.add('is-takeover');
      statusText.textContent = 'Human Takeover · Paused immediately';
    } else {
      statusPill.classList.remove('is-takeover');
      statusText.textContent = mode === 'natural'
        ? 'Active · Organic Bézier Cadence'
        : 'Active · Standard Linear Cadence';
    }
  };

  const drawSafeZones = () => {
    const safeX = EDGE_INSET;
    const safeY = MENU_BAR_H + EDGE_INSET;
    const safeW = width - EDGE_INSET * 2;
    const safeH = height - MENU_BAR_H - EDGE_INSET * 2;

    // Subtle safe-bounds dashed guide
    ctx.save();
    ctx.strokeStyle = isDark ? 'rgba(90, 200, 250, 0.14)' : 'rgba(0, 113, 227, 0.14)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 6]);
    ctx.strokeRect(safeX, safeY, safeW, safeH);
    ctx.setLineDash([]);

    // 4 subtle Hot Corner exclusion boxes (64x64)
    const cornerFill = isDark ? 'rgba(255, 159, 10, 0.07)' : 'rgba(255, 149, 0, 0.08)';
    const cornerStroke = isDark ? 'rgba(255, 159, 10, 0.22)' : 'rgba(255, 149, 0, 0.24)';
    const corners = [
      [0, MENU_BAR_H],
      [width - CORNER_SIZE, MENU_BAR_H],
      [0, height - CORNER_SIZE],
      [width - CORNER_SIZE, height - CORNER_SIZE]
    ];
    ctx.fillStyle = cornerFill;
    ctx.strokeStyle = cornerStroke;
    for (const [cx, cy] of corners) {
      ctx.fillRect(cx, cy, CORNER_SIZE, CORNER_SIZE);
      ctx.strokeRect(cx + 0.5, cy + 0.5, CORNER_SIZE - 1, CORNER_SIZE - 1);
    }

    // Subtle floating desktop window silhouette in background
    const cardW = Math.min(380, width * 0.52);
    const cardH = Math.min(210, height * 0.44);
    const cardX = (width - cardW) / 2;
    const cardY = (height - cardH) / 2 + 12;

    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.035)' : 'rgba(255, 255, 255, 0.62)';
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 14);
    ctx.fill();
    ctx.stroke();

    // Window traffic lights
    const dotsColors = ['#ff5f57', '#febc2e', '#28c840'];
    dotsColors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.globalAlpha = isDark ? 0.55 : 0.72;
      ctx.beginPath();
      ctx.arc(cardX + 18 + i * 16, cardY + 18, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Minimal placeholder content bars inside desktop window
    const barColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)';
    ctx.fillStyle = barColor;
    ctx.beginPath();
    ctx.roundRect(cardX + 20, cardY + 46, cardW * 0.48, 12, 6);
    ctx.roundRect(cardX + 20, cardY + 72, cardW * 0.76, 9, 4.5);
    ctx.roundRect(cardX + 20, cardY + 92, cardW * 0.64, 9, 4.5);
    ctx.roundRect(cardX + 20, cardY + 124, cardW * 0.34, 28, 8);
    ctx.fill();

    // Corner label
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.32)' : 'rgba(29, 29, 31, 0.36)';
    ctx.font = '500 10.5px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Safe Inset 32 pt · Hot Corners Protected', safeX + 8, safeY + safeH - 8);
    ctx.restore();
  };

  const drawTrail = (now) => {
    if (trail.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < trail.length; i++) {
      const prev = trail[i - 1];
      const curr = trail[i];
      const age = (now - curr.t) / 1450;
      const alpha = Math.max(0, 1 - age);
      if (alpha <= 0.01) continue;

      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.lineWidth = 1.5 + alpha * 3.8;
      if (mode === 'natural') {
        ctx.strokeStyle = isDark
          ? `rgba(90, 200, 250, ${alpha * 0.72})`
          : `rgba(0, 113, 227, ${alpha * 0.65})`;
      } else {
        ctx.strokeStyle = isDark
          ? `rgba(174, 174, 178, ${alpha * 0.55})`
          : `rgba(110, 110, 115, ${alpha * 0.52})`;
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawMacCursor = (x, y, isPaused) => {
    ctx.save();
    ctx.translate(x, y);

    // Soft ambient halo
    const glow = ctx.createRadialGradient(4, 6, 1, 4, 6, 22);
    if (isPaused) {
      glow.addColorStop(0, 'rgba(48, 209, 88, 0.36)');
      glow.addColorStop(1, 'rgba(48, 209, 88, 0)');
    } else {
      glow.addColorStop(0, isDark ? 'rgba(41, 151, 255, 0.38)' : 'rgba(0, 113, 227, 0.28)');
      glow.addColorStop(1, 'rgba(0, 113, 227, 0)');
    }
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(4, 6, 22, 0, Math.PI * 2);
    ctx.fill();

    // Crisp macOS arrow pointer
    ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 19);
    ctx.lineTo(4.6, 14.8);
    ctx.lineTo(8.1, 21.8);
    ctx.lineTo(10.8, 20.4);
    ctx.lineTo(7.4, 13.6);
    ctx.lineTo(13.4, 13.4);
    ctx.closePath();

    ctx.fillStyle = '#111113';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.restore();
  };

  const render = (now) => {
    ctx.clearRect(0, 0, width, height);
    drawSafeZones();

    const isTakeover = now < takeoverUntil;
    updateStatusLabel(now);

    if (!isTakeover) {
      if (!stroke && now >= pauseUntil) {
        planNextStroke(now);
      }

      if (stroke) {
        const rawT = (now - stroke.startTime) / stroke.duration;
        if (rawT >= 1) {
          cursor.x = stroke.p3.x;
          cursor.y = stroke.p3.y;
          trail.push({ x: cursor.x, y: cursor.y, t: now });
          stroke = null;
          pauseUntil = now + (mode === 'natural'
            ? (multiStrokePending ? 150 + Math.random() * 140 : 620 + Math.random() * 680)
            : 820);
        } else {
          const u = stroke.type === 'natural' ? easeHumanBell(rawT) : rawT;
          const pt = stroke.type === 'natural'
            ? cubicPoint(stroke.p0, stroke.p1, stroke.p2, stroke.p3, u)
            : {
                x: stroke.p0.x + (stroke.p3.x - stroke.p0.x) * u,
                y: stroke.p0.y + (stroke.p3.y - stroke.p0.y) * u
              };
          cursor.x = pt.x;
          cursor.y = pt.y;
          trail.push({ x: cursor.x, y: cursor.y, t: now });
        }
      }
    }

    while (trail.length > MAX_TRAIL || (trail.length > 0 && now - trail[0].t > 1500)) {
      trail.shift();
    }

    drawTrail(now);
    drawMacCursor(cursor.x, cursor.y, isTakeover);

    requestAnimationFrame(render);
  };

  // Mode switcher inside demo
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.getAttribute('data-demo-mode') || 'natural';
      modeBtns.forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      stroke = null;
      multiStrokePending = false;
      trail.length = 0;
      pauseUntil = performance.now() + 140;
    });
  });

  // Real 2 pt Instant Human Takeover interaction
  canvas.addEventListener('pointermove', (e) => {
    const pt = { x: e.clientX, y: e.clientY };
    if (lastPointer) {
      const dist = Math.hypot(pt.x - lastPointer.x, pt.y - lastPointer.y);
      if (dist >= 2) {
        takeoverUntil = performance.now() + 1800;
        stroke = null;
      }
    }
    lastPointer = pt;
  }, { passive: true });

  canvas.addEventListener('pointerleave', () => {
    lastPointer = null;
  });

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(render);
})();
