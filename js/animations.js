document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

  const progressBar = document.getElementById("scroll-progress-bar");
  const navbar = document.getElementById("main-navbar");
  const engineSection = document.getElementById("engine");
  const engineBeam = document.getElementById("engine-progress-beam");
  const timelineSection = document.getElementById("how-to-use");
  const timelineBeam = document.getElementById("timeline-progress-beam");

  function updateScrollDrivenUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (progressBar) {
      progressBar.style.width = pct.toFixed(2) + "%";
    }

    if (navbar) {
      if (scrollTop > 24) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    }

    if (engineSection && engineBeam) {
      const rect = engineSection.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.45;
      const passed = window.innerHeight * 0.55 - rect.top;
      const ratio = total > 0 ? Math.min(1, Math.max(0, passed / total)) : 0;
      engineBeam.style.height = (ratio * 100).toFixed(1) + "%";
    }

    if (timelineSection && timelineBeam) {
      const rect = timelineSection.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.35;
      const passed = window.innerHeight * 0.52 - rect.top;
      const ratio = total > 0 ? Math.min(1, Math.max(0, passed / total)) : 0;
      timelineBeam.style.height = (ratio * 100).toFixed(1) + "%";
    }
  }

  window.addEventListener("scroll", updateScrollDrivenUI, { passive: true });
  updateScrollDrivenUI();

  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-menu-drawer");
  const mobileCloseLinks = document.querySelectorAll(".mobile-nav-link");

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = !mobileDrawer.classList.contains("hidden");
      mobileDrawer.classList.toggle("hidden");
      mobileToggle.setAttribute("aria-expanded", String(!isOpen));
    });
    mobileCloseLinks.forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.add("hidden");
        mobileToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function animateCounter(el) {
    if (el.dataset.counted === "true") return;
    el.dataset.counted = "true";
    const target = parseFloat(el.dataset.countTo || "0");
    const suffix = el.dataset.countSuffix || "";
    const prefix = el.dataset.countPrefix || "";
    const decimals = parseInt(el.dataset.countDecimals || "0", 10);

    if (reducedMotion) {
      el.textContent = prefix + target.toFixed(decimals) + suffix;
      return;
    }

    const duration = 1250;
    const startTime = performance.now();
    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = target * eased;
      el.textContent = prefix + val.toFixed(decimals) + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = prefix + target.toFixed(decimals) + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute("data-reveal-delay");
          if (delay) {
            entry.target.style.transitionDelay = delay + "ms";
          }
          entry.target.classList.add("is-visible");
          entry.target.querySelectorAll("[data-count-to]").forEach(animateCounter);
          if (entry.target.hasAttribute("data-count-to")) {
            animateCounter(entry.target);
          }
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    document.querySelectorAll(".reveal, .reveal-scale").forEach((el) => {
      revealObserver.observe(el);
    });

    const activeStepObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("layer-active", "step-active");
        }
      });
    }, { threshold: 0.35 });

    document.querySelectorAll(".engine-layer-card, .timeline-step-card").forEach((el) => {
      activeStepObserver.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal, .reveal-scale").forEach((el) => el.classList.add("is-visible"));
    document.querySelectorAll(".engine-layer-card, .timeline-step-card").forEach((el) => el.classList.add("layer-active", "step-active"));
    document.querySelectorAll("[data-count-to]").forEach(animateCounter);
  }

  if (!isCoarsePointer && !reducedMotion) {
    document.querySelectorAll(".tilt-3d").forEach((card) => {
      const maxX = parseFloat(card.getAttribute("data-tilt-x") || "8");
      const maxY = parseFloat(card.getAttribute("data-tilt-y") || "10");

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 2 * maxY;
        const rotX = (0.5 - py) * 2 * maxX;

        card.classList.remove("is-resetting");
        card.style.transform = "rotateX(" + rotX.toFixed(2) + "deg) rotateY(" + rotY.toFixed(2) + "deg)";
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });

      card.addEventListener("pointerleave", () => {
        card.classList.add("is-resetting");
        card.style.transform = "rotateX(0deg) rotateY(0deg)";
      });
    });
  }

  initLiveSimulator();
  initWipeDemo();
  initFaqAccordion();
});

function initLiveSimulator() {
  const tabs = document.querySelectorAll("[data-sim-tab]");
  const screens = document.querySelectorAll("[data-sim-screen]");
  const phoneShell = document.getElementById("sim-phone-shell");
  const titleEl = document.getElementById("sim-active-title");
  const descEl = document.getElementById("sim-active-desc");
  const badgeEl = document.getElementById("sim-active-badge");

  const meta = {
    splash: {
      badge: "SCREEN 01 • INSTANT LAUNCH",
      title: "Dark Cyber Splash Screen",
      desc: "Zero white-flash startup on #050810 dark window theme with animated 360° forensic radar sweep, expanding pulse rings, and MKCT GENIX studio branding."
    },
    home: {
      badge: "SCREEN 02 • TELEMETRY & CONTROLS",
      title: "Home Dashboard & Smart Toggles",
      desc: "Real-time StatFs circular storage gauge, interactive 3-Layer Deleted-Only switches, four media category deep scans, and live Restored Vault counter."
    },
    scan: {
      badge: "SCREEN 03 • REAL-TIME ENGINE",
      title: "Live Radar Scan Progress",
      desc: "Streams directories on Dispatchers.IO while tracking Found items, Recoverable Size, Active Gallery Skipped count, and live discovery thumbnails."
    },
    grid: {
      badge: "SCREEN 04 • 60/120FPS BATCHED GRID",
      title: "Zero-Lag Results & Source Filters",
      desc: "Filter instantly across Trash, Hidden Cache, Thumbdata, and Raw Trace. Tap items to multi-select or restore batches directly into /Pictures/GenixRecover."
    },
    preview: {
      badge: "SCREEN 05 • UNIVERSAL INSPECTOR",
      title: "Built-In Photo, Video & Audio Previewer",
      desc: "Pinch-to-zoom recovered photos, scrub recovered videos, play audio traces inline, and verify quality before restoring straight into the phone Gallery."
    }
  };

  function switchScreen(screenKey) {
    if (phoneShell) {
      phoneShell.classList.add("is-flipping");
      setTimeout(() => phoneShell.classList.remove("is-flipping"), 220);
    }

    tabs.forEach((t) => {
      const active = t.getAttribute("data-sim-tab") === screenKey;
      t.classList.toggle("bg-genix-cyan/15", active);
      t.classList.toggle("border-genix-cyan", active);
      t.classList.toggle("text-genix-cyan", active);
      t.classList.toggle("bg-genix-surface/70", !active);
      t.classList.toggle("border-genix-border", !active);
      t.classList.toggle("text-slate-300", !active);
    });

    screens.forEach((s) => {
      const isTarget = s.getAttribute("data-sim-screen") === screenKey;
      s.classList.toggle("active", isTarget);
    });

    if (meta[screenKey]) {
      if (badgeEl) badgeEl.textContent = meta[screenKey].badge;
      if (titleEl) titleEl.textContent = meta[screenKey].title;
      if (descEl) descEl.textContent = meta[screenKey].desc;
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      switchScreen(tab.getAttribute("data-sim-tab"));
    });
  });

  document.querySelectorAll("[data-sim-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchScreen(btn.getAttribute("data-sim-jump"));
    });
  });

  document.querySelectorAll("[data-engine-toggle]").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const isOn = toggle.getAttribute("aria-pressed") === "true";
      const next = !isOn;
      toggle.setAttribute("aria-pressed", String(next));
      const knob = toggle.querySelector(".toggle-knob");
      toggle.classList.toggle("bg-genix-emerald", next);
      toggle.classList.toggle("bg-slate-700", !next);
      if (knob) {
        knob.classList.toggle("translate-x-4", next);
        knob.classList.toggle("translate-x-0.5", !next);
      }
    });
  });

  const scanPctEl = document.getElementById("sim-scan-pct");
  const scanPathEl = document.getElementById("sim-scan-path");
  const scanFoundEl = document.getElementById("sim-scan-found");
  const scanSizeEl = document.getElementById("sim-scan-size");
  const scanSkippedEl = document.getElementById("sim-scan-skipped");
  const scanPauseBtn = document.getElementById("sim-scan-pause");
  const scanRestartBtn = document.getElementById("sim-scan-restart");
  const scanRadarSweep = document.getElementById("sim-scan-sweep");
  const scanDiscoveryTrack = document.getElementById("sim-discovery-track");

  const scanPaths = [
    "/storage/emulated/0/DCIM/.thumbnails/.thumbdata4",
    "/storage/emulated/0/Android/media/com.whatsapp/.Trash",
    "/storage/emulated/0/Pictures/.trashed-17340921",
    "/storage/emulated/0/Android/data/cache/.nomedia",
    "/storage/emulated/0/Download/.tmp_raw_8842.bak",
    "/storage/emulated/0/MIUI/gallery/cloud/.cache"
  ];

  let scanPct = 64;
  let scanPaused = false;

  setInterval(() => {
    if (scanPaused) return;
    scanPct += 1;
    if (scanPct > 100) scanPct = 8;

    const foundCount = Math.floor(scanPct * 2.18);
    const sizeMb = (scanPct * 3.42).toFixed(1);
    const skippedCount = Math.floor(scanPct * 18.4);
    const pathIdx = Math.floor(scanPct / 17) % scanPaths.length;

    if (scanPctEl) scanPctEl.textContent = scanPct + "%";
    if (scanFoundEl) scanFoundEl.textContent = String(foundCount);
    if (scanSizeEl) scanSizeEl.textContent = sizeMb + " MB";
    if (scanSkippedEl) scanSkippedEl.textContent = skippedCount.toLocaleString();
    if (scanPathEl) scanPathEl.textContent = scanPaths[pathIdx];
  }, 380);

  if (scanPauseBtn) {
    scanPauseBtn.addEventListener("click", () => {
      scanPaused = !scanPaused;
      scanPauseBtn.textContent = scanPaused ? "Resume" : "Pause";
      if (scanRadarSweep) scanRadarSweep.classList.toggle("radar-sweep-paused", scanPaused);
      if (scanDiscoveryTrack) scanDiscoveryTrack.classList.toggle("paused", scanPaused);
    });
  }

  if (scanRestartBtn) {
    scanRestartBtn.addEventListener("click", () => {
      scanPct = 4;
      scanPaused = false;
      if (scanPauseBtn) scanPauseBtn.textContent = "Pause";
      if (scanRadarSweep) scanRadarSweep.classList.remove("radar-sweep-paused");
      if (scanDiscoveryTrack) scanDiscoveryTrack.classList.remove("paused");
    });
  }

  const filterChips = document.querySelectorAll("[data-grid-filter]");
  const gridItems = document.querySelectorAll("[data-grid-item]");
  const gridSelectedCount = document.getElementById("sim-grid-selected-count");
  const gridRestoreBtn = document.getElementById("sim-grid-restore-btn");
  const gridSelectAllBtn = document.getElementById("sim-grid-select-all");
  const gridToast = document.getElementById("sim-grid-toast");

  function refreshGridSelection() {
    const selected = document.querySelectorAll("[data-grid-item].is-selected").length;
    if (gridSelectedCount) {
      gridSelectedCount.textContent = selected + (selected === 1 ? " file selected" : " files selected");
    }
    if (gridRestoreBtn) {
      gridRestoreBtn.disabled = selected === 0;
      gridRestoreBtn.classList.toggle("opacity-50", selected === 0);
    }
  }

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.getAttribute("data-grid-filter");
      filterChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle("bg-genix-cyan", active);
        c.classList.toggle("text-genix-void", active);
        c.classList.toggle("font-semibold", active);
        c.classList.toggle("bg-genix-elevated", !active);
        c.classList.toggle("text-slate-300", !active);
      });

      gridItems.forEach((item) => {
        const src = item.getAttribute("data-source");
        const visible = filter === "all" || src === filter;
        item.classList.toggle("hidden", !visible);
      });
    });
  });

  gridItems.forEach((item) => {
    item.addEventListener("click", () => {
      item.classList.toggle("is-selected");
      const check = item.querySelector(".sim-item-check");
      const selected = item.classList.contains("is-selected");
      item.classList.toggle("ring-2", selected);
      item.classList.toggle("ring-genix-emerald", selected);
      if (check) {
        check.classList.toggle("bg-genix-emerald", selected);
        check.classList.toggle("text-genix-void", selected);
        check.classList.toggle("bg-black/50", !selected);
        check.classList.toggle("text-transparent", !selected);
      }
      refreshGridSelection();
    });
  });

  if (gridSelectAllBtn) {
    gridSelectAllBtn.addEventListener("click", () => {
      const visibleItems = Array.from(gridItems).filter((el) => !el.classList.contains("hidden"));
      const allSelected = visibleItems.every((el) => el.classList.contains("is-selected"));
      visibleItems.forEach((item) => {
        const next = !allSelected;
        item.classList.toggle("is-selected", next);
        item.classList.toggle("ring-2", next);
        item.classList.toggle("ring-genix-emerald", next);
        const check = item.querySelector(".sim-item-check");
        if (check) {
          check.classList.toggle("bg-genix-emerald", next);
          check.classList.toggle("text-genix-void", next);
          check.classList.toggle("bg-black/50", !next);
          check.classList.toggle("text-transparent", !next);
        }
      });
      gridSelectAllBtn.textContent = allSelected ? "Select All" : "Clear";
      refreshGridSelection();
    });
  }

  if (gridRestoreBtn && gridToast) {
    gridRestoreBtn.addEventListener("click", () => {
      const selected = document.querySelectorAll("[data-grid-item].is-selected").length;
      if (selected === 0) return;
      gridToast.textContent = "Restored " + selected + " file(s) to /Pictures/GenixRecover";
      gridToast.classList.remove("opacity-0", "pointer-events-none");
      setTimeout(() => {
        gridToast.classList.add("opacity-0", "pointer-events-none");
      }, 2600);
    });
  }

  refreshGridSelection();

  const previewTabs = document.querySelectorAll("[data-preview-mode]");
  const previewViews = document.querySelectorAll("[data-preview-view]");
  const zoomBtn = document.getElementById("sim-photo-zoom-btn");
  const photoStage = document.getElementById("sim-photo-zoom-stage");
  const mediaPlayBtn = document.getElementById("sim-media-play-btn");
  const videoSeekBar = document.getElementById("sim-video-seek");
  const previewRestoreBtn = document.getElementById("sim-preview-restore-btn");
  const previewStatus = document.getElementById("sim-preview-status");

  let zoomed = false;
  let playing = true;
  let seekVal = 36;

  previewTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-preview-mode");
      previewTabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("bg-genix-cyan/20", active);
        b.classList.toggle("text-genix-cyan", active);
        b.classList.toggle("border-genix-cyan/60", active);
        b.classList.toggle("bg-genix-elevated", !active);
        b.classList.toggle("text-slate-400", !active);
        b.classList.toggle("border-genix-border", !active);
      });
      previewViews.forEach((v) => {
        v.classList.toggle("hidden", v.getAttribute("data-preview-view") !== mode);
      });
    });
  });

  if (zoomBtn && photoStage) {
    zoomBtn.addEventListener("click", () => {
      zoomed = !zoomed;
      photoStage.style.transform = zoomed ? "scale(1.42)" : "scale(1)";
      zoomBtn.textContent = zoomed ? "1.0x Reset" : "2.0x Zoom";
    });
  }

  setInterval(() => {
    if (!playing) return;
    seekVal = (seekVal + 2) % 100;
    if (videoSeekBar) videoSeekBar.style.width = seekVal + "%";
  }, 300);

  if (mediaPlayBtn) {
    mediaPlayBtn.addEventListener("click", () => {
      playing = !playing;
      mediaPlayBtn.textContent = playing ? "Pause" : "Play";
      document.querySelectorAll(".eq-bar").forEach((bar) => bar.classList.toggle("paused", !playing));
    });
  }

  if (previewRestoreBtn && previewStatus) {
    previewRestoreBtn.addEventListener("click", () => {
      previewStatus.textContent = "Saved to /Pictures/GenixRecover & indexed via MediaScannerConnection";
      previewStatus.classList.remove("opacity-0");
      setTimeout(() => previewStatus.classList.add("opacity-0"), 2800);
    });
  }
}

function initWipeDemo() {
  const modeBtns = document.querySelectorAll("[data-wipe-mode]");
  const startBtn = document.getElementById("wipe-demo-start");
  const bar = document.getElementById("wipe-demo-bar");
  const pctEl = document.getElementById("wipe-demo-pct");
  const statusEl = document.getElementById("wipe-demo-status");
  const targetLabel = document.getElementById("wipe-target-label");

  const modes = {
    quick: { label: "Quick Sanitize • 512 MB", speed: 120 },
    deep: { label: "Deep Sanitize • 2 GB", speed: 150 },
    full: { label: "Full Safe Wipe • Keeps 250 MB Buffer", speed: 185 }
  };

  let activeMode = "quick";
  let timer = null;
  let progress = 0;

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (timer) return;
      activeMode = btn.getAttribute("data-wipe-mode") || "quick";
      modeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("bg-genix-danger/20", active);
        b.classList.toggle("border-genix-danger", active);
        b.classList.toggle("text-white", active);
        b.classList.toggle("bg-genix-void/70", !active);
        b.classList.toggle("border-genix-border", !active);
        b.classList.toggle("text-slate-300", !active);
      });
      if (targetLabel) targetLabel.textContent = modes[activeMode].label;
      if (bar) bar.style.width = "0%";
      if (pctEl) pctEl.textContent = "0%";
      if (statusEl) statusEl.textContent = "Ready • Active photos, apps & user files stay untouched";
    });
  });

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
        if (bar) bar.style.width = "0%";
        if (pctEl) pctEl.textContent = "0%";
        if (statusEl) statusEl.textContent = "Cancelled • Temporary wipe blocks cleaned automatically";
        startBtn.textContent = "Simulate Safe Wipe";
        return;
      }

      progress = 0;
      startBtn.textContent = "Cancel Wipe";
      timer = setInterval(() => {
        progress += 5;
        if (bar) bar.style.width = Math.min(progress, 100) + "%";
        if (pctEl) pctEl.textContent = Math.min(progress, 100) + "%";

        if (progress < 80) {
          if (statusEl) statusEl.textContent = "Writing random entropy bytes with fd.sync() to unallocated blocks...";
        } else if (progress < 100) {
          if (statusEl) statusEl.textContent = "Auto-deleting temporary wipe buffer & reclaiming free space...";
        } else {
          clearInterval(timer);
          timer = null;
          startBtn.textContent = "Simulate Safe Wipe";
          if (statusEl) statusEl.textContent = "Complete • Deleted traces erased; all active files 100% safe";
        }
      }, modes[activeMode].speed);
    });
  }
}

function initFaqAccordion() {
  const items = document.querySelectorAll(".faq-item");
  items.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      items.forEach((other) => {
        other.classList.remove("open");
        const btn = other.querySelector(".faq-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });
}
