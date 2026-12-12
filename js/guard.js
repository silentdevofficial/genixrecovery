(function initInspectGuard() {
  const isCoarse = window.matchMedia("(pointer: coarse)").matches;

  document.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });

  document.addEventListener("dragstart", (event) => {
    const target = event.target;
    if (!target) return;
    if (target.tagName === "IMG" || target.closest(".no-drag") || target.closest(".device-mockup")) {
      event.preventDefault();
    }
  });

  document.addEventListener("keydown", (event) => {
    const key = (event.key || "").toLowerCase();
    const ctrlOrCmd = event.ctrlKey || event.metaKey;
    const shift = event.shiftKey;
    const alt = event.altKey;

    if (event.key === "F12") {
      event.preventDefault();
      return false;
    }

    if (ctrlOrCmd && shift && (key === "i" || key === "j" || key === "c")) {
      event.preventDefault();
      return false;
    }

    if (event.metaKey && alt && (key === "i" || key === "j" || key === "c" || key === "u")) {
      event.preventDefault();
      return false;
    }

    if (ctrlOrCmd && (key === "u" || key === "s")) {
      event.preventDefault();
      return false;
    }
  });

  const overlay = document.getElementById("devtools-guard-overlay");
  if (!overlay) return;

  function isDesktopViewport() {
    return window.innerWidth >= 1024 && !isCoarse;
  }

  function evaluateDevTools() {
    if (!isDesktopViewport()) {
      overlay.classList.add("hidden");
      overlay.classList.remove("flex");
      return;
    }
    const widthDelta = Math.abs(window.outerWidth - window.innerWidth);
    const heightDelta = Math.abs(window.outerHeight - window.innerHeight);
    const detected = widthDelta > 160 || heightDelta > 160;
    if (detected) {
      overlay.classList.remove("hidden");
      overlay.classList.add("flex");
    } else {
      overlay.classList.add("hidden");
      overlay.classList.remove("flex");
    }
  }

  window.addEventListener("resize", evaluateDevTools, { passive: true });
  setInterval(evaluateDevTools, 1200);
})();
