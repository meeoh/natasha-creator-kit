function setupBrandCarousel() {
  const carousel = document.querySelector("[data-brand-carousel]");
  if (!carousel) return;

  const firstSet = carousel.querySelector(".brand-logo-set");
  if (!firstSet) return;

  const updateMetrics = () => {
    carousel.style.setProperty("--brand-carousel-width", `${carousel.clientWidth}px`);
    carousel.style.setProperty("--brand-slide-distance", `${firstSet.offsetWidth}px`);
  };

  updateMetrics();
  window.addEventListener("resize", updateMetrics);
}

setupBrandCarousel();
