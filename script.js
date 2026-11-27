document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const toastEl = document.getElementById("toast");
  let toastTimer;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  // Mobile Menu Toggle
  const menuToggle = document.getElementById("menuToggle");
  const primaryNav = document.getElementById("primaryNav");

  function setMenuState(open) {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    primaryNav.classList.toggle("is-open", open);
  }

  menuToggle?.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuState(!isExpanded);
  });

  primaryNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  // Copy Email Button
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  copyEmailBtn?.addEventListener("click", async () => {
    const email = copyEmailBtn.dataset.email || "";
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email} to clipboard`);
    } catch {
      showToast(`Email: ${email}`);
    }
  });

  // Project Category Filter
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));

      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // Case Study Modal
  const modal = document.getElementById("projectModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalTitle = document.getElementById("modalTitle");
  const modalCategory = document.getElementById("modalCategory");
  const modalRole = document.getElementById("modalRole");
  const modalSummary = document.getElementById("modalSummary");
  const modalHighlights = document.getElementById("modalHighlights");
  const modalImpact = document.getElementById("modalImpact");
  const modalStack = document.getElementById("modalStack");
  let lastFocusedElement = null;

  function openProjectModal(card) {
    if (!modal) return;
    lastFocusedElement = document.activeElement;

    modalTitle.textContent = card.dataset.title || "Project";
    modalCategory.textContent = (card.dataset.category || "project").toUpperCase();
    modalRole.textContent = card.dataset.role ? `Role: ${card.dataset.role}` : "";
    modalSummary.textContent = card.dataset.summary || "";
    modalImpact.textContent = card.dataset.impact || "";
    modalStack.textContent = card.dataset.stack || "";

    modalHighlights.innerHTML = "";
    const points = (card.dataset.highlights || "").split("|").filter(Boolean);
    points.forEach((point) => {
      const li = document.createElement("li");
      li.textContent = point;
      modalHighlights.appendChild(li);
    });

    modal.hidden = false;
    closeModalBtn?.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (lastFocusedElement instanceof HTMLElement) {
      lastFocusedElement.focus();
    }
  }

  document.querySelectorAll(".open-project-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".project-card");
      if (card) openProjectModal(card);
    });
  });

  closeModalBtn?.addEventListener("click", closeProjectModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeProjectModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProjectModal();
      setMenuState(false);
    }
  });

  // Active Section Highlight on Scroll
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".primary-nav .nav-link");

  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // Contact Form Validation
  const form = document.getElementById("contactForm");
  const statusEl = document.getElementById("formStatus");

  function setFieldError(fieldName, message) {
    const errorEl = form?.querySelector(`.error-msg[data-for="${fieldName}"]`);
    if (errorEl) errorEl.textContent = message;
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (statusEl) statusEl.textContent = "";

    const nameInput = form.elements.namedItem("name");
    const emailInput = form.elements.namedItem("email");
    const messageInput = form.elements.namedItem("message");

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();

    let valid = true;
    setFieldError("name", "");
    setFieldError("email", "");
    setFieldError("message", "");

    if (!name) {
      setFieldError("name", "Please enter your name.");
      valid = false;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError("email", "Please enter a valid email address.");
      valid = false;
    }

    if (message.length < 10) {
      setFieldError("message", "Please share a brief note (at least 10 characters).");
      valid = false;
    }

    if (!valid) return;

    if (statusEl) {
      statusEl.textContent = `Thanks, ${name}! Your note is ready—connect this form to Formspree, Web3Forms, or your backend to receive submissions directly.`;
    }
    showToast("Message validated");
    form.reset();
  });
});