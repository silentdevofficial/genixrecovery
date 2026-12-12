(function initHeroRadarScene() {
  const canvas = document.getElementById("hero-3d-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null;
  let lastFrameTime = 0;
  const frameInterval = 1000 / 60;

  let targetRotY = 0;
  let targetRotX = 0.42;
  let currentRotY = 0;
  let currentRotX = 0.42;
  let sweepAngle = 0;

  const gridCols = 18;
  const gridRows = 14;
  const gridPoints = [];
  for (let r = -gridRows / 2; r <= gridRows / 2; r++) {
    for (let c = -gridCols / 2; c <= gridCols / 2; c++) {
      gridPoints.push({
        x: c * 62,
        y: 165,
        z: r * 62,
        phase: (c * 0.45) + (r * 0.35)
      });
    }
  }

  const floatingTraces = [];
  for (let i = 0; i < 42; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 90 + Math.random() * 340;
    floatingTraces.push({
      x: Math.cos(angle) * radius,
      y: -140 + Math.random() * 290,
      z: Math.sin(angle) * radius,
      speed: 0.25 + Math.random() * 0.55,
      size: 1.4 + Math.random() * 2.2,
      emerald: i % 3 === 0
    });
  }

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    width = parent.clientWidth;
    height = parent.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function project(x, y, z, rotX, rotY) {
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const fov = 680;
    const cameraZ = 780;
    const depth = cameraZ + z2;
    if (depth <= 40) return null;
    const scale = fov / depth;
    return {
      x: width * 0.5 + x1 * scale,
      y: height * 0.48 + y2 * scale,
      scale: scale,
      depth: depth
    };
  }

  function drawScene(time) {
    ctx.clearRect(0, 0, width, height);

    const bgGrad = ctx.createRadialGradient(width * 0.55, height * 0.42, 20, width * 0.5, height * 0.5, Math.max(width, height) * 0.72);
    bgGrad.addColorStop(0, "rgba(0, 229, 255, 0.09)");
    bgGrad.addColorStop(0.45, "rgba(16, 24, 39, 0.14)");
    bgGrad.addColorStop(1, "rgba(5, 8, 16, 0)");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const t = time * 0.001;
    if (isCoarsePointer || reducedMotion) {
      targetRotY = Math.sin(t * 0.25) * 0.22;
      targetRotX = 0.42 + Math.cos(t * 0.2) * 0.04;
    }

    currentRotY += (targetRotY - currentRotY) * 0.05;
    currentRotX += (targetRotX - currentRotX) * 0.05;
    sweepAngle = reducedMotion ? 0.8 : (t * 0.85) % (Math.PI * 2);

    const rings = [120, 210, 300, 390];
    rings.forEach((radius, idx) => {
      ctx.beginPath();
      const segs = 72;
      let started = false;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const p = project(Math.cos(a) * radius, 80, Math.sin(a) * radius, currentRotX, currentRotY);
        if (!p) continue;
        if (!started) {
          ctx.moveTo(p.x, p.y);
          started = true;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      }
      ctx.strokeStyle = idx % 2 === 0 ? "rgba(0, 229, 255, 0.17)" : "rgba(0, 230, 118, 0.12)";
      ctx.lineWidth = idx === 1 ? 1.4 : 1;
      ctx.stroke();
    });

    const centerP = project(0, 80, 0, currentRotX, currentRotY);
    if (centerP) {
      const sweepEnd = project(Math.cos(sweepAngle) * 390, 80, Math.sin(sweepAngle) * 390, currentRotX, currentRotY);
      const sweepTrail = project(Math.cos(sweepAngle - 0.35) * 390, 80, Math.sin(sweepAngle - 0.35) * 390, currentRotX, currentRotY);
      if (sweepEnd && sweepTrail) {
        ctx.beginPath();
        ctx.moveTo(centerP.x, centerP.y);
        ctx.lineTo(sweepEnd.x, sweepEnd.y);
        ctx.lineTo(sweepTrail.x, sweepTrail.y);
        ctx.closePath();
        ctx.fillStyle = "rgba(0, 229, 255, 0.12)";
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(centerP.x, centerP.y);
        ctx.lineTo(sweepEnd.x, sweepEnd.y);
        ctx.strokeStyle = "rgba(0, 229, 255, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    for (let i = 0; i < gridPoints.length; i++) {
      const gp = gridPoints[i];
      const waveY = reducedMotion ? gp.y : gp.y + Math.sin(t * 1.4 + gp.phase) * 9;
      const p = project(gp.x, waveY, gp.z, currentRotX, currentRotY);
      if (!p) continue;
      const alpha = Math.max(0.05, Math.min(0.45, (1150 - p.depth) / 1100));
      ctx.fillStyle = "rgba(0, 229, 255, " + alpha.toFixed(3) + ")";
      const dotR = Math.max(0.8, 1.8 * p.scale);
      ctx.fillRect(p.x - dotR * 0.5, p.y - dotR * 0.5, dotR, dotR);
    }

    for (let i = 0; i < floatingTraces.length; i++) {
      const ft = floatingTraces[i];
      if (!reducedMotion) {
        ft.y -= ft.speed * 0.45;
        if (ft.y < -180) ft.y = 145;
      }
      const p = project(ft.x, ft.y, ft.z, currentRotX, currentRotY);
      if (!p) continue;
      const alpha = Math.max(0.12, Math.min(0.85, (1100 - p.depth) / 900));
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.1, ft.size * p.scale), 0, Math.PI * 2);
      ctx.fillStyle = ft.emerald
        ? "rgba(0, 230, 118, " + alpha.toFixed(3) + ")"
        : "rgba(0, 229, 255, " + alpha.toFixed(3) + ")";
      ctx.fill();
    }
  }

  function animate(timestamp) {
    if (document.visibilityState === "hidden") {
      rafId = null;
      return;
    }
    if (timestamp - lastFrameTime >= frameInterval) {
      lastFrameTime = timestamp;
      drawScene(timestamp);
    }
    rafId = window.requestAnimationFrame(animate);
  }

  function start() {
    if (reducedMotion) {
      drawScene(0);
      return;
    }
    if (!rafId) {
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(animate);
    }
  }

  function stop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  if (!isCoarsePointer && !reducedMotion) {
    window.addEventListener("pointermove", (e) => {
      const nx = (e.clientX / window.innerWidth) - 0.5;
      const ny = (e.clientY / window.innerHeight) - 0.5;
      targetRotY = nx * 0.42;
      targetRotX = 0.42 + ny * 0.16;
    }, { passive: true });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      stop();
    } else {
      start();
    }
  });

  window.addEventListener("resize", () => {
    resize();
    if (reducedMotion) drawScene(0);
  }, { passive: true });

  resize();
  start();
})();
