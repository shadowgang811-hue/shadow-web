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
    const enquiry = buildEnquiry(data);
    const number = String(config.whatsappNumber || "").replace(/\D/g, "");

    if (number.length >= 10) {
      const url = "https://wa.me/" + number + "?text=" + encodeURIComponent(enquiry);
      window.open(url, "_blank", "noopener,noreferrer");
      message.textContent = "Your enquiry is ready in WhatsApp. Please press Send there to submit it.";
      showToast("WhatsApp opened with your project enquiry.");
      return;
    }

    try {
      await navigator.clipboard.writeText(enquiry);
      message.textContent = "Your enquiry has been copied. Shadow Web's WhatsApp number has not been configured yet; paste this message into your business chat.";
      showToast("Enquiry copied. Add your WhatsApp number in site-config.js to enable direct sending.");
    } catch {
      message.textContent = "Please copy your details and contact Shadow Web directly. The business WhatsApp number needs to be configured.";
      showToast("Contact details are not configured yet.");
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