/* ==========================================================================
   VeloraIT - script.js
   Mobile menu toggle, smooth scrolling, header scroll effect,
   contact form handling, active nav link highlighting.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /*  DOM Elements                                                      */
  /* ------------------------------------------------------------------ */
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");
  const header = document.getElementById("header");
  const contactForm = document.getElementById("contact-form");
  const formMessage = document.getElementById("form-message");
  const yearEl = document.getElementById("year");

  /* ------------------------------------------------------------------ */
  /*  Light / dark theme                                                */
  /* ------------------------------------------------------------------ */
  const savedTheme = localStorage.getItem("velorait-theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  const initialTheme = savedTheme || (prefersLight ? "light" : "dark");

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("velorait-theme", theme);
    const toggle = document.querySelector(".theme-toggle");
    if (!toggle) return;
    const lightMode = theme === "light";
    toggle.setAttribute("aria-pressed", String(lightMode));
    toggle.setAttribute("aria-label", lightMode ? "Switch to dark mode" : "Switch to light mode");
    toggle.title = lightMode ? "Switch to dark mode" : "Switch to light mode";
    toggle.innerHTML = lightMode ? "☾<span>Dark</span>" : "☼<span>Light</span>";
  }

  const nav = document.querySelector(".nav");
  if (nav && !document.querySelector(".theme-toggle")) {
    const themeToggle = document.createElement("button");
    themeToggle.className = "theme-toggle";
    themeToggle.type = "button";
    themeToggle.addEventListener("click", () => {
      applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
    });
    nav.appendChild(themeToggle);
  }
  applyTheme(initialTheme);

  /* ------------------------------------------------------------------ */
  /*  Helpers                                                           */
  /* ------------------------------------------------------------------ */

  // Set current year in footer
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Toggle mobile menu accessibility attributes
  function setMenuAria(expanded) {
    if (navToggle) navToggle.setAttribute("aria-expanded", expanded);
    if (navMenu) navMenu.setAttribute("aria-hidden", !expanded);
  }
  /* ------------------------------------------------------------------ */
  /*  Mobile Menu Toggle                                                */
  /* ------------------------------------------------------------------ */
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.contains("open");

      if (isOpen) {
        navMenu.classList.remove("open");
        navToggle.classList.remove("open");
        setMenuAria(false);
      } else {
        navMenu.classList.add("open");
        navToggle.classList.add("open");
        setMenuAria(true);
      }
    });

    // Close mobile menu when a nav link is clicked
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.classList.remove("open");
        setMenuAria(false);
      });
    });
  }
  /* ------------------------------------------------------------------ */
  /*  Header scroll effect (hide/show on scroll)                        */
  /* ------------------------------------------------------------------ */
  let lastScrollY = window.scrollY;
  const headerThreshold = 50; // px before hiding

  window.addEventListener(
    "scroll",
    () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > headerThreshold) {
        if (currentScrollY > lastScrollY) {
          // Scrolling down -> hide header
          header.classList.add("header-hidden");
        } else {
          // Scrolling up -> show header
          header.classList.remove("header-hidden");
        }
      } else {
        header.classList.remove("header-hidden");
      }

      lastScrollY = currentScrollY;
    },
    { passive: true }
  );
  /* ------------------------------------------------------------------ */
  /*  Active Nav Link Highlighting on Scroll                            */
  /* ------------------------------------------------------------------ */
  const sections = document.querySelectorAll("section[id]");

  function highlightNavLink() {
    const scrollPos = window.scrollY + 120; // offset for header height

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionBottom = sectionTop + section.offsetHeight;
      const sectionId = section.getAttribute("id");

      if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
        navLinks.forEach((link) => {
          link.classList.remove("active");
          if (link.getAttribute("href") === `#${sectionId}`) {
            link.classList.add("active");
          }
        });
      }
    });
  }

  window.addEventListener("scroll", highlightNavLink, { passive: true });
  // Run once on load
  highlightNavLink();
  /* ------------------------------------------------------------------ */
  /*  Contact Form Handling                                             */
  /* ------------------------------------------------------------------ */
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      // Gather form data
      const formData = new FormData(contactForm);
      const data = Object.fromEntries(formData.entries());

      // Basic validation (HTML5 required handles most, but we double-check)
      if (!data.name || !data.email || !data.message) {
        showFormMessage("Please fill in all required fields.", "error");
        return;
      }

      // Simple email format check
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        showFormMessage("Please enter a valid email address.", "error");
        return;
      }

      // Simulate form submission (placeholder — replace with real endpoint)
      showFormMessage("Sending your message...", "success");

      // Reset form after short delay
      setTimeout(() => {
        contactForm.reset();
        showFormMessage(
          "Thank you! Your message has been sent. We'll get back to you shortly.",
          "success"
        );
        setTimeout(() => {
          formMessage.style.display = "none";
        }, 4000);
      }, 1200);
    });
  }

  function showFormMessage(text, type) {
    if (!formMessage) return;
    formMessage.textContent = text;
    formMessage.className = `form-message ${type}`;
    formMessage.style.display = "block";
  }
  /* ------------------------------------------------------------------ */
  /*  Smooth Scroll for Anchor Links                                    */
  /* ------------------------------------------------------------------ */
  document.addEventListener(
    "click",
    (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (href === "#" || href === "#!") return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      // Close mobile menu if open
      if (navMenu) navMenu.classList.remove("open");
      if (navToggle) navToggle.classList.remove("open");
      setMenuAria(false);

      const headerOffset = header ? header.offsetHeight : 0;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition =
        elementPosition + window.pageYOffset - headerOffset - 20;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    },
    { passive: false }
  );

  /* ------------------------------------------------------------------ */
  /*  Initialize                                                        */
  /* ------------------------------------------------------------------ */
  // Add lightweight motion that respects reduced-motion preferences.
  const revealItems = document.querySelectorAll(
    ".section-header, .service-card, .about-image, .about-content, .why-us-item, .contact-info, .contact-form-wrapper"
  );
  revealItems.forEach((item, index) => {
    item.classList.add("reveal");
    item.style.transitionDelay = `${(index % 3) * 70}ms`;
  });

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  document.addEventListener("pointermove", (event) => {
    document.documentElement.style.setProperty("--mouse-x", `${event.clientX}px`);
    document.documentElement.style.setProperty("--mouse-y", `${event.clientY}px`);
  });

  document.addEventListener("DOMContentLoaded", () => {
    // Ensure mobile menu is closed on load
    if (navMenu) navMenu.classList.remove("open");
    if (navToggle) navToggle.classList.remove("open");
    setMenuAria(false);
  });
})();
