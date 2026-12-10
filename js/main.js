/* ==========================================================================
   NIBIN HOLIDAYS — Discover Wayanad (2D/1N)
   Interactive Features, Parallax, Scroll Reveals & Booking Validation
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  /**
   * PLACEHOLDER WHATSAPP BUSINESS NUMBER
   * Replace with the actual Nibin Holidays WhatsApp number in international
   * format without '+' or spaces (e.g., '919876543210').
   */
  const WHATSAPP_BUSINESS_NUMBER = "919876543210";

  const navbar = document.getElementById("mainNavbar");
  const navbarCollapse = document.getElementById("navbarContent");
  const navLinks = document.querySelectorAll(".navbar-nibin .nav-link");
  const heroParallax = document.getElementById("heroParallax");
  const backToTopBtn = document.getElementById("backToTopBtn");
  const sections = document.querySelectorAll("main section[id]");

  /* ------------------------------------------------------------------------
     1. Sticky Navbar State, Active Section Highlight & Parallax Hero
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ticking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    // Toggle scrolled navbar appearance
    if (navbar) {
      navbar.classList.toggle("navbar-scrolled", scrollY > 60);
    }

    // Back-to-top button visibility
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("show", scrollY > 480);
    }

    // Subtle parallax on hero background (disabled on reduced motion)
    if (heroParallax && !prefersReducedMotion && scrollY < window.innerHeight * 1.2) {
      const offset = scrollY * 0.28;
      heroParallax.style.transform = `translate3d(0, ${offset}px, 0) scale(1.06)`;
    }

    // Active navigation link spy
    const probePosition = scrollY + 130;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute("id");

      if (probePosition >= top && probePosition < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      }
    });

    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateOnScroll();

  /* ------------------------------------------------------------------------
     2. Smooth Scroll & Auto-Close Mobile Navigation
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();

      // Close Bootstrap mobile menu if open
      if (navbarCollapse && navbarCollapse.classList.contains("show")) {
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navbarCollapse);
        bsCollapse.hide();
      }

      const navHeight = navbar ? navbar.offsetHeight : 76;
      const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight + 8;

      window.scrollTo({
        top: targetId === "#home" ? 0 : targetPosition,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll-Triggered Section & Card Reveals
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     4. Itinerary Day Filter (All Days / Day 01 / Day 02)
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll(".itinerary-filter-btn");
  const dayColumns = document.querySelectorAll(".day-column");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedDay = btn.dataset.dayFilter;

      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      dayColumns.forEach((col) => {
        const matches = selectedDay === "all" || col.dataset.day === selectedDay;
        col.classList.toggle("is-hidden", !matches);

        if (selectedDay !== "all" && matches) {
          col.classList.remove("col-lg-6");
          col.classList.add("col-lg-9", "mx-auto");
        } else {
          col.classList.remove("col-lg-9", "mx-auto");
          col.classList.add("col-lg-6");
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Interactive Destination Showcase Modal
     ------------------------------------------------------------------------ */
  const destinationModalEl = document.getElementById("destinationModal");
  const destinationCards = document.querySelectorAll(".destination-card");

  if (destinationModalEl && destinationCards.length > 0) {
    const destModal = new bootstrap.Modal(destinationModalEl);
    const modalImg = document.getElementById("modalDestImg");
    const modalTitle = document.getElementById("destinationModalLabel");
    const modalTag = document.getElementById("modalDestTag");
    const modalDesc = document.getElementById("modalDestDesc");
    const modalBookBtn = document.getElementById("modalBookBtn");
    const specialRequestsInput = document.getElementById("specialRequests");

    function openDestinationModal(card) {
      const title = card.dataset.destTitle || "";
      const tag = card.dataset.destTag || "Wayanad Highlight";
      const img = card.dataset.destImage || "";
      const desc = card.dataset.destDesc || "";

      modalImg.src = img;
      modalImg.alt = title;
      modalTitle.textContent = title;
      modalTag.textContent = tag;
      modalDesc.textContent = desc;

      if (modalBookBtn && specialRequestsInput) {
        modalBookBtn.onclick = () => {
          const prefix = `Interested in visiting ${title}. `;
          if (!specialRequestsInput.value.includes(title)) {
            specialRequestsInput.value = prefix + specialRequestsInput.value;
          }
          const contactSection = document.getElementById("contact");
          if (contactSection) {
            setTimeout(() => {
              contactSection.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
            }, 220);
          }
        };
      }

      destModal.show();
    }

    destinationCards.forEach((card) => {
      card.addEventListener("click", () => openDestinationModal(card));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openDestinationModal(card);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Booking Form Validation & WhatsApp Integration
     ------------------------------------------------------------------------ */
  const bookingForm = document.getElementById("bookingForm");
  const fullNameInput = document.getElementById("fullName");
  const phoneInput = document.getElementById("phoneNumber");
  const emailInput = document.getElementById("emailAddress");
  const travelDateInput = document.getElementById("travelDate");
  const travellersInput = document.getElementById("travellersCount");
  const requestsInput = document.getElementById("specialRequests");

  const confirmationBox = document.getElementById("bookingConfirmation");
  const confirmationSummary = document.getElementById("confirmationSummary");
  const confirmedWhatsappLink = document.getElementById("confirmedWhatsappLink");
  const formWhatsappBtn = document.getElementById("formWhatsappBtn");
  const resetBookingBtn = document.getElementById("resetBookingBtn");

  // Restrict travel date picker to today or later
  if (travelDateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    travelDateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  function setFieldValidity(input, isValid) {
    if (!input) return false;
    input.classList.toggle("is-invalid", !isValid);
    input.classList.toggle("is-valid", isValid);
    return isValid;
  }

  function validateBookingForm() {
    let valid = true;

    const nameVal = fullNameInput.value.trim();
    valid = setFieldValidity(fullNameInput, nameVal.length >= 2) && valid;

    const phoneDigits = phoneInput.value.replace(/[^\d]/g, "");
    valid = setFieldValidity(phoneInput, phoneDigits.length >= 10 && phoneDigits.length <= 15) && valid;

    const emailVal = emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    valid = setFieldValidity(emailInput, emailRegex.test(emailVal)) && valid;

    const dateVal = travelDateInput.value;
    const isDateValid = Boolean(dateVal) && (!travelDateInput.min || dateVal >= travelDateInput.min);
    valid = setFieldValidity(travelDateInput, isDateValid) && valid;

    const travellersNum = Number(travellersInput.value);
    valid =
      setFieldValidity(
        travellersInput,
        Number.isInteger(travellersNum) && travellersNum >= 1 && travellersNum <= 50
      ) && valid;

    return valid;
  }

  function buildWhatsappUrl() {
    const name = fullNameInput.value.trim() || "Guest";
    const phone = phoneInput.value.trim() || "Not provided";
    const email = emailInput.value.trim() || "Not provided";
    const date = travelDateInput.value || "Flexible";
    const travellers = travellersInput.value || "2";
    const notes = requestsInput.value.trim() || "None";

    const message = [
      "Hello NIBIN HOLIDAYS,",
      "I would like to book / enquire about the Wayanad 2 Days / 1 Night Nature Escape package.",
      "",
      `Full Name: ${name}`,
      `Phone: ${phone}`,
      `Email: ${email}`,
      `Travel Date: ${date}`,
      `Number of Travellers: ${travellers}`,
      `Special Requests: ${notes}`,
    ].join("\n");

    return `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  if (bookingForm) {
    [fullNameInput, phoneInput, emailInput, travelDateInput, travellersInput].forEach((field) => {
      if (!field) return;
      field.addEventListener("input", () => {
        if (field.classList.contains("is-invalid") || field.classList.contains("is-valid")) {
          validateBookingForm();
        }
      });
    });

    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validateBookingForm()) {
        const firstInvalid = bookingForm.querySelector(".is-invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const whatsappUrl = buildWhatsappUrl();
      confirmedWhatsappLink.href = whatsappUrl;
      confirmationSummary.textContent = `Inquiry prepared for ${fullNameInput.value.trim()} (${travellersInput.value} traveller(s), travel date: ${travelDateInput.value}). Click "Continue on WhatsApp" below to send it directly to NIBIN HOLIDAYS.`;

      confirmationBox.classList.remove("d-none");
      confirmationBox.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest" });
    });
  }

  if (formWhatsappBtn) {
    formWhatsappBtn.addEventListener("click", () => {
      if (bookingForm && !validateBookingForm()) {
        const firstInvalid = bookingForm.querySelector(".is-invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      window.open(buildWhatsappUrl(), "_blank", "noopener,noreferrer");
    });
  }

  if (resetBookingBtn && bookingForm) {
    resetBookingBtn.addEventListener("click", () => {
      bookingForm.reset();
      if (travellersInput) travellersInput.value = "2";
      bookingForm.querySelectorAll(".form-control").forEach((el) => {
        el.classList.remove("is-valid", "is-invalid");
      });
      confirmationBox.classList.add("d-none");
    });
  }
});
