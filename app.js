const DESIGNS = {
  1: { name: "01 · Obsidian Staff Engineer", themeColor: "#09090b" },
  2: { name: "02 · Swiss Editorial Light", themeColor: "#ffffff" },
  3: { name: "03 · Midnight Glass Architect", themeColor: "#07111f" },
  4: { name: "04 · Playwright CLI Native", themeColor: "#0b1220" },
  5: { name: "05 · Executive Split-Screen", themeColor: "#111111" },
  6: { name: "06 · Modern Bento Grid", themeColor: "#f4f6fb" },
  7: { name: "07 · Warm Ivory Consultant", themeColor: "#f6f1e7" },
  8: { name: "08 · QA Systems Blueprint", themeColor: "#071525" },
  9: { name: "09 · Ultra-Clean Web Dossier", themeColor: "#fafafa" },
  10: { name: "10 · Indigo Spotlight Studio", themeColor: "#120b2e" },
};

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
let currentCertificateIndex = 0;
const themeColor = document.querySelector('meta[name="theme-color"]');
const designButtons = document.querySelectorAll("[data-design-option]");
const designName = document.querySelector("#design-bar-name");
const designCopy = document.querySelector("#design-copy");

function clampDesign(value) {
  const design = Number(value);
  return design >= 1 && design <= 10 ? design : 1;
}

function currentDesign() {
  return clampDesign(document.documentElement.dataset.design);
}

function designUrl(design) {
  const url = new URL(window.location.href);
  url.searchParams.set("design", String(design));
  return url;
}

function applyDesign(design, updateHistory) {
  const next = clampDesign(design);
  const meta = DESIGNS[next];
  document.documentElement.dataset.design = String(next);
  localStorage.setItem("design", String(next));
  themeColor.setAttribute("content", meta.themeColor);
  designName.textContent = meta.name;

  designButtons.forEach((button) => {
    const active = Number(button.dataset.designOption) === next;
    button.setAttribute("aria-pressed", String(active));
    button.classList.toggle("is-active", active);
  });

  if (updateHistory) {
    history.replaceState({}, "", designUrl(next));
  }
}

function closeNav() {
  siteNav.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open menu");
}

applyDesign(currentDesign(), false);

designButtons.forEach((button) => {
  button.addEventListener("click", () => {
    applyDesign(button.dataset.designOption, true);
  });
});

designCopy.addEventListener("click", async () => {
  const link = designUrl(currentDesign()).toString();
  try {
    await navigator.clipboard.writeText(link);
    designCopy.textContent = "Copied";
    window.setTimeout(() => {
      designCopy.textContent = "Copy link";
    }, 1400);
  } catch {
    designCopy.textContent = "Copy failed";
    window.setTimeout(() => {
      designCopy.textContent = "Copy link";
    }, 1400);
  }
});

window.addEventListener("popstate", () => {
  const fromQuery = new URLSearchParams(window.location.search).get("design");
  applyDesign(fromQuery || currentDesign(), false);
});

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
