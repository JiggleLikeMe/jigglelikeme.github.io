/* Home page demo: the app's popover driving a cursor on a drawn desktop.
   The movement follows the app's own rules (MotionSynthesizer), with shorter waits. */
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const desktop = $("desktop");
  if (desktop) startDemo();

  const copyBtn = $("copy-sha-btn");
  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copyBtn.dataset.copy);
      copyBtn.textContent = "Copied";
      copyBtn.classList.add("is-copied");
    } catch {
      copyBtn.textContent = "Select it and press ⌘C";
    }
    setTimeout(() => {
      copyBtn.textContent = "Copy";
      copyBtn.classList.remove("is-copied");
    }, 1800);
  });

  function startDemo() {
    const strokes = window.JLM_STROKES.map((flat) => {
      const steps = [];
      for (let i = 0; i < flat.length; i += 3) steps.push({ dx: flat[i], dy: flat[i + 1], dt: flat[i + 2] / 1000 });
      return steps;
    });

    const START = ["10 s", "30 s", "1 min", "3 min", "5 min", "10 min"];
    // [Natural label, Standard label, shortest, longest] in seconds
    const EVERY = [
      ["∞", "∞", 0.7, 1.8],
      ["2–5 s", "5 s", 2, 5],
      ["5–15 s", "15 s", 5, 15],
      ["15–30 s", "30 s", 15, 30],
      ["30–60 s", "1 min", 30, 60],
      ["1–2 min", "2 min", 60, 120],
      ["2–3 min", "3 min", 120, 180],
      ["3–5 min", "5 min", 180, 300],
      ["5–10 min", "10 min", 300, 600],
    ];
    const RANGE = { Adaptive: [40, 160], Small: [8, 30], Medium: [60, 220], Full: [250, 700] };
    const MODES = {
      natural: {
        status: "Active • Natural Mode",
        desc: "<b>Natural mode:</b> Mimics your natural cursor rhythm and pauses.",
        caption: "Natural replays the way a real hand moves a mouse. It hurries, hesitates and overshoots.",
      },
      standard: {
        status: "Active • Standard movement",
        desc: "<b>Standard mode:</b> Smooth, predictable cursor movement without learning.",
        caption: "Standard draws one smooth curve, waits, and draws another. Always the same rhythm.",
      },
      silent: {
        status: "Active • Moving silently",
        desc: "<b>Silent mode:</b> Keeps your Mac awake without moving the cursor.",
        caption: "Silent keeps your Mac awake and leaves the cursor alone. Nothing moves, and that's the point.",
      },
    };

    // Browsers treat a closed menu as keyboard focus, so remember what was really used.
    addEventListener("pointerdown", () => { desktop.dataset.input = "pointer"; }, true);
    addEventListener("keydown", () => { desktop.dataset.input = "keyboard"; }, true);

    const popover = $("popover"), statusItem = $("status-item"), power = $("power");
    const sprite = $("sprite"), canvas = $("trail"), ctx = canvas.getContext("2d");
    const state = { mode: "natural", on: true, open: true, start: 2, every: 3, range: "Adaptive" };

    // ---- Popover ----

    function fill(id, labels, selected) {
      $("sel-" + id).replaceChildren(...labels.map((l, i) => new Option(l, i, false, i === selected)));
      $("val-" + id).textContent = labels[selected];
    }

    function render() {
      const mode = MODES[state.mode];
      const natural = state.mode === "natural";
      const ranges = Object.keys(RANGE).filter((r) => natural || r !== "Adaptive");
      popover.dataset.mode = state.mode;
      popover.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === state.mode));
      $("mode-desc").innerHTML = mode.desc;
      $("demo-caption").textContent = state.on ? mode.caption : "Switched off. The cursor stays put until you turn it back on.";
      fill("start", START, state.start);
      fill("every", EVERY.map((e) => e[natural ? 0 : 1]), state.every);
      fill("range", ranges, ranges.indexOf(state.range));
      $("sel-range").disabled = state.mode === "silent";
      $("row-range").classList.toggle("is-disabled", state.mode === "silent");
      power.checked = state.on;
      desktop.classList.toggle("is-on", state.on);
      setStatus();
    }

    let armedTimer = 0;
    function setStatus(armed = false) {
      clearTimeout(armedTimer);
      $("status-text").textContent = !state.on ? "Inactive" : armed ? `Armed • Starts in ${START[state.start]}` : MODES[state.mode].status;
      $("status-dot").className = state.on ? "" : "is-off";
      if (armed) armedTimer = setTimeout(setStatus, 1400);
    }

    popover.querySelectorAll("[data-mode]").forEach((b) =>
      b.addEventListener("click", () => {
        const previous = state.mode;
        state.mode = b.dataset.mode;
        if (state.mode === "standard" && state.range === "Adaptive") state.range = "Medium";
        if (state.mode === "natural" && previous !== "natural") state.range = "Adaptive";
        render();
        restart(0.35);
      })
    );
    power.addEventListener("change", () => {
      state.on = power.checked;
      render();
      if (state.on) setStatus(true);
      restart(1.4);
    });
    $("sel-start").addEventListener("change", (e) => { state.start = +e.target.value; render(); });
    $("sel-every").addEventListener("change", (e) => { state.every = +e.target.value; render(); restart(0.4); });
    $("sel-range").addEventListener("change", (e) => { state.range = e.target.selectedOptions[0].text; render(); restart(0.4); });
    function setOpen(open) {
      state.open = open;
      popover.hidden = !open;
      statusItem.setAttribute("aria-expanded", open);
      measure();
    }
    statusItem.addEventListener("click", () => setOpen(!state.open));
    // Quit would leave nothing to click, so here it only switches off and closes.
    $("quit").addEventListener("click", () => {
      state.on = false;
      render();
      restart(1);
      setOpen(false);
      statusItem.focus({ preventScroll: true });
    });

    // The hint has done its job once the visitor uses any of the controls.
    const tried = () => popover.classList.add("is-tried");
    popover.addEventListener("click", tried, { once: true });
    popover.addEventListener("change", tried, { once: true });

    // ---- Movement ----

    const rnd = (a, b) => a + Math.random() * (b - a);
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    let size = { w: 0, h: 0 }, frame = null, cursor = null;
    let path = null, elapsed = 0, wait = 0.8, burst = 0, trail = [];

    // The part of the desktop the cursor may use: clear of the edges, the Dock and the open popover.
    function measure() {
      const box = desktop.getBoundingClientRect();
      size = { w: box.width, h: box.height };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = size.w * dpr;
      canvas.height = size.h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const icon = statusItem.getBoundingClientRect();
      const pop = popover.getBoundingClientRect();
      const scale = popover.offsetWidth ? pop.width / popover.offsetWidth : 1;
      frame = { x0: 32, y0: 56, x1: size.w - 40, y1: size.h - 92 };
      if (state.open) {
        popover.style.setProperty("--arrow", (icon.left + icon.width / 2 - pop.left) / scale + "px");
        if (size.w < 784) frame.y0 = pop.bottom - box.top + 20;
        else frame.x1 = pop.left - box.left - 32;
      }
      if (!cursor) cursor = { x: frame.x0 + (frame.x1 - frame.x0) * 0.72, y: frame.y0 + (frame.y1 - frame.y0) * 0.6 };
      place();
    }

    const inside = (p) => p.x >= frame.x0 && p.x <= frame.x1 && p.y >= frame.y0 && p.y <= frame.y1;
    const heading = (p) => Math.atan2((frame.y0 + frame.y1) / 2 - p.y, (frame.x0 + frame.x1) / 2 - p.x);

    function transform(steps, scale, angle) {
      const c = Math.cos(angle) * scale, s = Math.sin(angle) * scale;
      let { x, y } = cursor, t = 0;
      return steps.map((k) => {
        x += k.dx * c - k.dy * s;
        y += k.dx * s + k.dy * c;
        t += k.dt;
        return { x, y, t };
      });
    }

    function naturalPath() {
      const steps = pick(strokes);
      const length = steps.reduce((sum, k) => sum + Math.hypot(k.dx, k.dy), 0);
      const net = steps.reduce((a, k) => ({ x: a.x + k.dx, y: a.y + k.dy }), { x: 0, y: 0 });
      const scale = state.range === "Adaptive" ? rnd(0.85, 1.15) : rnd(...RANGE[state.range]) / length;
      const base = rnd(-0.35, 0.35);
      const inward = heading(cursor) - Math.atan2(net.y, net.x);
      const angles = [base, base + Math.PI, base + Math.PI / 2, base - Math.PI / 2, inward];
      const jittered = steps.map((k) => ({ ...k, dt: k.dt * rnd(0.9, 1.1) }));
      for (let shrink = 1; shrink > 0.1; shrink -= 0.15) {
        for (const angle of angles) {
          const points = transform(jittered, scale * shrink, angle);
          if (points.every(inside)) return points;
        }
      }
      return standardPath();
    }

    function standardPath() {
      const start = { ...cursor };
      const distance = rnd(...RANGE[state.range === "Adaptive" ? "Medium" : state.range]);
      let angle = rnd(0, 2 * Math.PI);
      const at = (a, d) => ({ x: start.x + Math.cos(a) * d, y: start.y + Math.sin(a) * d });
      if (!inside(at(angle, distance))) angle = heading(start) + rnd(-0.7, 0.7);
      const raw = at(angle, distance);
      const end = {
        x: Math.min(frame.x1, Math.max(frame.x0, raw.x)),
        y: Math.min(frame.y1, Math.max(frame.y0, raw.y)),
      };
      const dx = end.x - start.x, dy = end.y - start.y, length = Math.hypot(dx, dy);
      const bend = rnd(0.12, 0.3) * pick([-1, 1]);
      const mid = { x: (start.x + end.x) / 2 - dy * bend, y: (start.y + end.y) / 2 + dx * bend };
      const duration = Math.max(0.18, Math.min(1.1, 0.2 + length / 450));
      const count = 48;
      return Array.from({ length: count }, (_, i) => {
        const l = (i + 1) / count, t = l * l * (3 - 2 * l), u = 1 - t;
        return {
          x: u * u * start.x + 2 * u * t * mid.x + t * t * end.x,
          y: u * u * start.y + 2 * u * t * mid.y + t * t * end.y,
          t: l * duration,
        };
      });
    }

    // Real waits run up to ten minutes; keep their order but fit them into a few seconds.
    const shorten = (seconds) => 0.35 + 0.8 * Math.log10(1 + seconds);

    function nextWait() {
      const [, , lo, hi] = EVERY[state.every];
      if (state.mode !== "natural") return shorten(hi);
      if ($("multi").checked && burst < 2 && Math.random() < 0.35) {
        burst++;
        return rnd(0.3, 0.7);
      }
      burst = 0;
      return shorten(rnd(lo, hi)) * rnd(0.6, 1.3);
    }

    function restart(delay) {
      path = null;
      trail = [];
      burst = 0;
      wait = delay;
    }

    function place() {
      sprite.style.transform = `translate(${cursor.x}px, ${cursor.y}px)`;
    }

    function advance(dt) {
      if (!state.on || state.mode === "silent") return;
      if (!path) {
        wait -= dt;
        if (wait > 0) return;
        path = [{ ...cursor, t: 0 }, ...(state.mode === "natural" && inside(cursor) ? naturalPath() : standardPath())];
        elapsed = 0;
        return;
      }
      elapsed += dt;
      const i = path.findIndex((p) => p.t >= elapsed);
      if (i === -1) {
        const end = path[path.length - 1];
        cursor = { x: end.x, y: end.y };
        path = null;
        wait = nextWait();
      } else if (i > 0) {
        const a = path[i - 1], b = path[i], k = (elapsed - a.t) / (b.t - a.t || 1);
        cursor = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      }
      trail.push({ ...cursor, at: now });
      place();
    }

    let trailColor = "";
    const readColor = () => { trailColor = getComputedStyle(desktop).getPropertyValue("--trail"); };
    document.addEventListener("themechange", readColor);
    readColor();

    const LIFE = 2600;
    function drawTrail() {
      ctx.clearRect(0, 0, size.w, size.h);
      trail = trail.filter((p) => now - p.at < LIFE);
      ctx.lineCap = "butt";
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i];
        const life = 1 - (now - b.at) / LIFE;
        ctx.strokeStyle = `rgba(${trailColor},${(life * 0.9).toFixed(3)})`;
        ctx.lineWidth = 1 + 2.5 * life;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    let now = 0, visible = true, frameId = 0;
    function tick(time) {
      const dt = Math.min(0.05, (time - now) / 1000);
      now = time;
      advance(dt);
      drawTrail();
      frameId = visible && !document.hidden ? requestAnimationFrame(tick) : 0;
    }
    const wake = () => {
      if (!frameId && visible && !document.hidden) frameId = requestAnimationFrame(tick);
    };

    // ---- Start ----

    const today = () => {
      const d = new Date();
      const part = (o) => d.toLocaleDateString("en-GB", o);
      $("clock").textContent = `${part({ weekday: "short" })} ${d.getDate()} ${part({ month: "short" })}  ${d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
      $("dock-month").textContent = part({ month: "short" }).toUpperCase();
      $("dock-day").textContent = d.getDate();
    };
    today();
    setInterval(today, 20000);

    // Reduced motion: start switched off, the visitor can still turn it on.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) state.on = false;
    $("learned").textContent = `Learned ${strokes.length} gesture profiles`;
    render();
    measure();
    new ResizeObserver(measure).observe(desktop);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(desktop);
    document.addEventListener("visibilitychange", wake);
    wake();
  }
})();
