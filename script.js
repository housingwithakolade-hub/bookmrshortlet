const header = document.querySelector("[data-header]");
const menuButton = document.querySelector("[data-menu-button]");
const nav = document.querySelector("[data-nav]");
const bookingForms = document.querySelectorAll("[data-booking-form]");
const locationField = document.querySelector("[data-location-field]");
const locationInput = document.querySelector("[data-location-input]");
const locationOptions = document.querySelectorAll("[data-location-option]");
const sliders = document.querySelectorAll("[data-hero-slider], .image-slider");
const testimonialSlides = document.querySelectorAll("[data-testimonials] article");
const testimonialDots = document.querySelectorAll("[data-testimonial-dots] span");
const revealItems = document.querySelectorAll(
  ".section-heading, .story-copy, .story-text, .location-copy, .lagos-map-card, .apartment-card, .testimonial-stage, .amenity-list article, .amenity-visual, .experience-copy, .contact-panel, .process-grid article, .faq-grid details"
);

function setHeaderState() {
  header.classList.toggle("scrolled", window.scrollY > 18);
}

function closeMenu() {
  nav.classList.remove("open");
  header.classList.remove("menu-active");
  document.body.classList.remove("menu-open");
}

menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  header.classList.toggle("menu-active", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
});

nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    closeMenu();
  }
});

if (locationField && locationInput) {
  const setLocationOpen = (isOpen) => {
    locationField.classList.toggle("open", isOpen);
    locationInput.setAttribute("aria-expanded", String(isOpen));
  };

  const visibleLocationOptions = () => [...locationOptions].filter((option) => !option.hidden);

  function filterLocations() {
    const query = locationInput.value.trim().toLowerCase();

    locationOptions.forEach((option) => {
      option.hidden = query.length > 0 && !option.textContent.toLowerCase().includes(query);
    });
  }

  function chooseLocation(option) {
    locationInput.value = option.textContent;
    setLocationOpen(false);
    locationInput.focus();
  }

  locationInput.addEventListener("focus", () => {
    setLocationOpen(true);
    filterLocations();
  });

  locationInput.addEventListener("input", () => {
    setLocationOpen(true);
    filterLocations();
  });

  locationInput.addEventListener("keydown", (event) => {
    const options = visibleLocationOptions();
    if (!options.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setLocationOpen(true);
      options[0].focus();
    }

    if (event.key === "Escape") {
      setLocationOpen(false);
    }
  });

  locationOptions.forEach((option) => {
    option.addEventListener("click", () => {
      chooseLocation(option);
    });

    option.addEventListener("keydown", (event) => {
      const options = visibleLocationOptions();
      const currentIndex = options.indexOf(option);

      if (event.key === "ArrowDown") {
        event.preventDefault();
        options[(currentIndex + 1) % options.length].focus();
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        options[(currentIndex - 1 + options.length) % options.length].focus();
      }

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        chooseLocation(option);
      }

      if (event.key === "Escape") {
        setLocationOpen(false);
        locationInput.focus();
      }
    });
  });

  document.addEventListener("click", (event) => {
    if (!locationField.contains(event.target)) {
      setLocationOpen(false);
    }
  });
}

bookingForms.forEach((form) => {
  const today = new Date().toISOString().split("T")[0];
  if (form.elements.checkin) form.elements.checkin.min = today;
  if (form.elements.checkout) form.elements.checkout.min = today;

  form.elements.checkin?.addEventListener("change", () => {
    form.elements.checkout.min = form.elements.checkin.value || today;
    form.elements.checkout.setCustomValidity("");
  });

  form.elements.checkout?.addEventListener("change", () => {
    form.elements.checkout.setCustomValidity("");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const checkin = form.elements.checkin?.value;
    const checkout = form.elements.checkout?.value;

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (checkin && checkout && new Date(checkout) <= new Date(checkin)) {
      form.elements.checkout.setCustomValidity("Check-out date must be after check-in date.");
      form.reportValidity();
      form.elements.checkout.addEventListener(
        "input",
        () => form.elements.checkout.setCustomValidity(""),
        { once: true }
      );
      return;
    }

    form.elements.checkout?.setCustomValidity("");
    const data = new FormData(form);
    const message = [
      "Hello, I would like to check availability.",
      `Location or apartment: ${data.get("apartment")}`,
      `Check-in: ${data.get("checkin") || "Not selected"}`,
      `Check-out: ${data.get("checkout") || "Not selected"}`,
      `Guests: ${data.get("guests") || "Not specified"}`
    ].join("\n");

    const url = `https://wa.me/2348163348717?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener");
  });
});

window.addEventListener("scroll", setHeaderState, { passive: true });
setHeaderState();

revealItems.forEach((item) => item.classList.add("reveal-on-scroll"));

sliders.forEach((slider, sliderIndex) => {
  const slides = [...slider.querySelectorAll("img")];
  if (slides.length < 2) return;
  const count = slider.querySelector("[data-slide-count]");
  const prevButton = slider.querySelector("[data-slide-prev]");
  const nextButton = slider.querySelector("[data-slide-next]");

  let activeIndex = slides.findIndex((slide) => slide.classList.contains("active"));
  if (activeIndex < 0) activeIndex = 0;

  function showSlide(index) {
    slides[activeIndex].classList.remove("active");
    activeIndex = (index + slides.length) % slides.length;
    slides[activeIndex].classList.add("active");
    if (count) count.textContent = `${activeIndex + 1} / ${slides.length}`;
  }

  slides[activeIndex].classList.add("active");
  if (count) count.textContent = `${activeIndex + 1} / ${slides.length}`;

  prevButton?.addEventListener("click", () => showSlide(activeIndex - 1));
  nextButton?.addEventListener("click", () => showSlide(activeIndex + 1));

  setInterval(() => {
    showSlide(activeIndex + 1);
  }, 4200 + sliderIndex * 650);
});

if (testimonialSlides.length > 1) {
  let testimonialIndex = 0;

  setInterval(() => {
    testimonialSlides[testimonialIndex].classList.remove("active");
    testimonialDots[testimonialIndex]?.classList.remove("active");
    testimonialIndex = (testimonialIndex + 1) % testimonialSlides.length;
    testimonialSlides[testimonialIndex].classList.add("active");
    testimonialDots[testimonialIndex]?.classList.add("active");
  }, 5600);
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

revealItems.forEach((item) => observer.observe(item));
