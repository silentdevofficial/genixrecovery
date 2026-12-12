const SITE_CONFIG = {
  appName: "GenixRecover",
  brandOwner: "MKCT GENIX",
  developer: "Malith Poorna",
  version: "1.0.0",
  packageName: "com.mkctgenix.genixrecover",
  minAndroid: "Android 8.0+ (API 26)",
  architecture: "Kotlin + Jetpack Compose",
  apkSize: "[APK Size, e.g. 1.23 MB]",
  apkDownloadUrl: "https://www.mediafire.com/file/m8luh6fhafii9hm/genixrecover%2528v1%2529.apk/file",
  supportEmail: "info.mkctgenix@gmail.com",
  logos: {
    mainAppLogo: "assets/logos/app-logo.png",
    studioLogo: "assets/logos/mkct-genix-logo.png",
    ecosystemLogo: "assets/logos/yozora-logo.png",
    favicon: "assets/logos/favicon.png"
  }
};

function applySiteConfig() {
  const faviconEl = document.getElementById("site-favicon");
  if (faviconEl && SITE_CONFIG.logos.favicon) {
    faviconEl.setAttribute("href", SITE_CONFIG.logos.favicon);
  }

  document.querySelectorAll("[data-config-text]").forEach((el) => {
    const key = el.getAttribute("data-config-text");
    if (key && Object.prototype.hasOwnProperty.call(SITE_CONFIG, key)) {
      el.textContent = SITE_CONFIG[key];
    }
  });

  document.querySelectorAll("[data-config-logo]").forEach((img) => {
    const logoKey = img.getAttribute("data-config-logo");
    if (logoKey && SITE_CONFIG.logos[logoKey]) {
      img.setAttribute("src", SITE_CONFIG.logos[logoKey]);
    }
  });

  document.querySelectorAll("[data-config-email]").forEach((el) => {
    const email = SITE_CONFIG.supportEmail;
    el.textContent = email;
    if (email && !email.startsWith("[")) {
      el.setAttribute("href", "mailto:" + email);
    } else {
      el.setAttribute("href", "#download");
    }
  });

  document.querySelectorAll("[data-config-download]").forEach((btn) => {
    const url = SITE_CONFIG.apkDownloadUrl;
    const isPlaceholder = !url || url.trim().startsWith("[");
    if (!isPlaceholder) {
      btn.setAttribute("href", url);
      btn.setAttribute("download", SITE_CONFIG.appName + "_v" + SITE_CONFIG.version + ".apk");
    } else {
      btn.setAttribute("href", "#download");
      btn.addEventListener("click", (e) => {
        if (btn.getAttribute("data-download-trigger") === "direct") {
          e.preventDefault();
          showConfigToast("Replace apkDownloadUrl in js/config.js with your signed release APK URL before publishing.");
        }
      });
    }
  });
}

function showConfigToast(message) {
  let toast = document.getElementById("genix-global-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "genix-global-toast";
    toast.className = "fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] max-w-md w-[92%] px-4 py-3 rounded-xl bg-genix-elevated border border-genix-cyan/60 text-slate-100 text-xs sm:text-sm shadow-2xl flex items-center gap-3 transition-opacity duration-300";
    document.body.appendChild(toast);
  }
  toast.innerHTML = '<span class="w-2.5 h-2.5 rounded-full bg-genix-cyan shrink-0"></span><span>' + message + "</span>";
  toast.style.opacity = "1";
  clearTimeout(window.__genixToastTimer);
  window.__genixToastTimer = setTimeout(() => {
    toast.style.opacity = "0";
  }, 4200);
}

document.addEventListener("DOMContentLoaded", applySiteConfig);
