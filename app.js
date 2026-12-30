const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector("#site-nav");
const filterChips = document.querySelectorAll(".filter-chip");
const capabilityCards = document.querySelectorAll(".capability-card");
const certificateDialog = document.querySelector("#certificate-dialog");
const certificateImage = document.querySelector("#certificate-dialog-image");
const certificateTitle = document.querySelector("#certificate-dialog-title");
const certificateExtra = document.querySelector("#certificate-dialog-extra");
const openCertificateButtons = document.querySelectorAll("[data-open-certificate]");
const closeCertificateButton = document.querySelector("[data-close-certificate]");
const prevCertificateButton = document.querySelector("[data-cert-prev]");
const nextCertificateButton = document.querySelector("[data-cert-next]");
const certificateCards = [...document.querySelectorAll("#certifications .cert-card")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentCertificateIndex = 0;

function closeNav() {
  siteNav.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open menu");
}

navToggle.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeNav);
});

filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const filter = chip.dataset.filter;

    filterChips.forEach((item) => {
      const active = item === chip;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    capabilityCards.forEach((card) => {
      const categories = card.dataset.categories.split(" ");
      const visible = filter === "all" || categories.includes(filter);
      card.classList.toggle("is-hidden", !visible);
    });
  });
});

function certificateTriggers() {
  return certificateCards.map((card) => card.querySelector(".cert-preview"));
}

function showCertificate(index) {
  const items = certificateTriggers();
  currentCertificateIndex = (index + items.length) % items.length;
  const button = items[currentCertificateIndex];
  const sequence = String(currentCertificateIndex + 1).padStart(2, "0");

  certificateImage.src = button.dataset.certSrc;
  certificateImage.alt = button.dataset.certAlt;
  certificateTitle.textContent = `${sequence} · ${button.dataset.certTitle.replaceAll("&amp;", "&")}`;

  const card = certificateCards[currentCertificateIndex];
  certificateExtra.replaceChildren();

  const issuer = card.querySelector(".card-kicker");
  if (issuer) {
    const issuerLine = document.createElement("p");
    issuerLine.className = "card-kicker";
    issuerLine.textContent = issuer.textContent.trim();
    certificateExtra.append(issuerLine);
  }

  const credential = card.querySelector(".cert-id");
  if (credential) {
    certificateExtra.append(credential.cloneNode(true));
  }

  const verifyLink = card.querySelector(".cert-actions a.btn-primary");
  if (verifyLink) {
    certificateExtra.append(verifyLink.cloneNode(true));
  }

  const courses = card.querySelector(".cert-courses");
  if (courses) {
    certificateExtra.append(courses.cloneNode(true));
  }

  certificateExtra.hidden = certificateExtra.childElementCount === 0;
}

function openCertificate(button) {
  const items = certificateTriggers();
  const index = items.findIndex((item) => item.dataset.certSrc === button.dataset.certSrc);
  showCertificate(index < 0 ? 0 : index);

  if (typeof certificateDialog.showModal === "function") {
    certificateDialog.showModal();
  } else {
    certificateDialog.setAttribute("open", "");
  }
}

function closeCertificate() {
  if (typeof certificateDialog.close === "function") {
    certificateDialog.close();
  } else {
    certificateDialog.removeAttribute("open");
  }
}

openCertificateButtons.forEach((button) => {
  button.addEventListener("click", () => openCertificate(button));
});

closeCertificateButton.addEventListener("click", closeCertificate);
prevCertificateButton.addEventListener("click", () => showCertificate(currentCertificateIndex - 1));
nextCertificateButton.addEventListener("click", () => showCertificate(currentCertificateIndex + 1));

certificateDialog.addEventListener("click", (event) => {
  if (event.target === certificateDialog) {
    closeCertificate();
  }
});

certificateDialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    showCertificate(currentCertificateIndex - 1);
  }
  if (event.key === "ArrowRight") {
    event.preventDefault();
    showCertificate(currentCertificateIndex + 1);
  }
});

const spotlightCards = document.querySelectorAll(
  ".about-copy, .about-aside, .about-pillar, .approach-card, .capability-card, .timeline-card, .cert-card, .contact-panel, .portrait-frame"
);

spotlightCards.forEach((card) => {
  card.classList.add("spotlight-card");
  card.addEventListener("pointermove", (event) => {
    if (reduceMotion.matches) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    card.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  });
});

const revealNodes = document.querySelectorAll(
  ".hero, .stack-marquee, .section, .about-pillar, .approach-card, .capability-card, .timeline-item, .cert-card"
);

revealNodes.forEach((node) => node.classList.add("reveal"));

function revealNode(node) {
  node.classList.add("is-visible");
}

function revealVisible() {
  const viewportBottom = window.innerHeight - 24;
  revealNodes.forEach((node) => {
    if (reduceMotion.matches) {
      revealNode(node);
      return;
    }
    if (node.classList.contains("is-visible")) return;
    const rect = node.getBoundingClientRect();
    const inView = rect.bottom > 48 && rect.top < viewportBottom;
    if (inView) revealNode(node);
  });
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.intersectionRatio > 0) {
          revealNode(entry.target);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: "80px 0px 80px 0px" }
  );

  revealNodes.forEach((node) => revealObserver.observe(node));
}

revealVisible();
document.documentElement.classList.add("reveal-ready");

window.addEventListener("scroll", revealVisible, { passive: true });
window.addEventListener("resize", revealVisible);
window.addEventListener("hashchange", () => {
  window.requestAnimationFrame(revealVisible);
});

siteNav.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    window.setTimeout(revealVisible, 40);
    window.setTimeout(revealVisible, 280);
  });
});

reduceMotion.addEventListener("change", () => {
  revealVisible();
});
