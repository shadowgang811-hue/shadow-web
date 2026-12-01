(() => {
  "use strict";
  const config = window.SHADOW_WEB_CONFIG || {};
  const menu = document.getElementById("mainNav");
  const toggle = document.getElementById("menuToggle");
  const installButton = document.getElementById("installButton");
  const footerInstall = document.getElementById("footerInstall");
  const form = document.getElementById("projectForm");
  const message = document.getElementById("formMessage");
  const toast = document.getElementById("toast");
  let installPrompt = null;
  let toastTimer;

  document.getElementById("year").textContent = new Date().getFullYear();

  // Show the branded poster briefly on each cold launch of the installed PWA.
  const launchScreen = document.getElementById("launchScreen");
  const isInstalledApp = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (launchScreen && isInstalledApp) {
    launchScreen.classList.add("is-visible");
    window.addEventListener("load", () => {
      window.setTimeout(() => {
        launchScreen.classList.add("is-leaving");
        window.setTimeout(() => launchScreen.remove(), 500);
      }, 1350);
    }, { once: true });
  } else {
    launchScreen?.remove();
  }

  const strategyUrl = String(config.shadowStrategyUrl || "").trim();
  document.querySelectorAll("[data-strategy-link]").forEach(link => {
    if (strategyUrl && /^https:\/\//i.test(strategyUrl)) {
      link.href = strategyUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.title = "Shadow Strategy website URL will be added when confirmed.";
    }
  });

  function showToast(text) {
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
  }

  toggle?.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  menu?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    menu.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  }));

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }

  function buildEnquiry(data) {
    return [
      "SHADOW WEB — NEW PROJECT ENQUIRY",
      "",
      "Name: " + data.name,
      "Business: " + data.business,
      "Phone / WhatsApp: " + data.phone,
      "Email: " + (data.email || "Not provided"),
      "Service: " + data.service,
      "",
      "Project details:",
      data.details,
      "",
      "Sent from the Shadow Web website."
    ].join("\n");
  }

  form?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Sending securely…";
    message.textContent = "Sending your enquiry to Shadow Web…";
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "The enquiry service is not ready yet. Please try again shortly.");
      form.reset();
      message.textContent = "Your enquiry has been received. Shadow Web will contact you using the details you provided.";
      showToast("Your project enquiry has been received.");
    } catch (error) {
      message.textContent = error.message || "We couldn't send your enquiry. Please try again.";
      showToast("Enquiry not sent. Your details have not been submitted.");
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'Send project enquiry <span>↗</span>';
    }
  });

  function requestInstall() {
    if (installPrompt) {
      installPrompt.prompt();
      installPrompt.userChoice.finally(() => {
        installPrompt = null;
        installButton.hidden = true;
      });
    } else {
      showToast("On your browser, open the menu and choose “Install app” or “Add to Home screen”.");
    }
  }
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
  });
  installButton?.addEventListener("click", requestInstall);
  footerInstall?.addEventListener("click", requestInstall);
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    installButton.hidden = true;
    showToast("Shadow Web has been installed.");
  });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(error => {
        console.error("Shadow Web service worker registration failed:", error);
      });
    });
  }
})();