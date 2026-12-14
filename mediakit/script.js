function setupBrandCarousel() {
  const carousel = document.querySelector("[data-brand-carousel]");
  if (!carousel) return;

  const firstSet = carousel.querySelector(".brand-logo-set");
  if (!firstSet) return;

  // The track holds the logo set twice; scrolling one set's width looks identical,
  // so the position wraps within [0, loopWidth) for an endless loop either way.
  const loopSeconds = 32;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let loopWidth = 0;
  let position = 0;
  let autoScroll = true;
  let hovering = false;
  let lastFrame = 0;
  let drag = null;
  let suppressClick = false;

  const wrap = (x) => ((x % loopWidth) + loopWidth) % loopWidth;
  const scrollToPosition = (x) => {
    position = wrap(x);
    carousel.scrollLeft = position;
  };

  const updateMetrics = () => {
    carousel.style.setProperty("--brand-carousel-width", `${carousel.clientWidth}px`);
    loopWidth = firstSet.offsetWidth;
    scrollToPosition(position);
  };

  const stopAutoScroll = () => {
    autoScroll = false;
  };

  const tick = (time) => {
    const elapsed = lastFrame ? Math.min(time - lastFrame, 50) : 0;
    lastFrame = time;
    if (!autoScroll) return;
    if (!hovering && !reduceMotion.matches && loopWidth) {
      scrollToPosition(position + (loopWidth / loopSeconds) * (elapsed / 1000));
    }
    requestAnimationFrame(tick);
  };

  // Hand scrolling (trackpad, touch, keyboard) jumps one loop width where the browser
  // would stop at an edge, so it loops seamlessly either way.
  const maxScroll = () => carousel.scrollWidth - carousel.clientWidth;
  const unclamp = (x) => {
    if (x <= 0) return x + loopWidth;
    if (x >= maxScroll() - 1) return x - loopWidth;
    return x;
  };
  carousel.addEventListener("scroll", () => {
    if (autoScroll || drag) return;
    const x = carousel.scrollLeft;
    position = unclamp(x);
    if (position !== x) carousel.scrollLeft = position;
  }, { passive: true });

  carousel.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") hovering = true;
  });
  carousel.addEventListener("pointerleave", () => {
    hovering = false;
  });

  carousel.addEventListener("pointerdown", (event) => {
    stopAutoScroll();
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag = { id: event.pointerId, startX: event.clientX, startScroll: carousel.scrollLeft, moved: false };
  });
  carousel.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 5) {
      drag.moved = true;
      carousel.setPointerCapture(drag.id);
      carousel.classList.add("is-dragging");
    }
    if (drag.moved) scrollToPosition(drag.startScroll - dx);
  });
  const endDrag = () => {
    if (!drag) return;
    suppressClick = drag.moved;
    drag = null;
    carousel.classList.remove("is-dragging");
  };
  carousel.addEventListener("pointerup", endDrag);
  carousel.addEventListener("pointercancel", endDrag);
  // A drag that ends on a logo must not open its link.
  carousel.addEventListener("click", (event) => {
    if (!suppressClick) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  carousel.addEventListener("dragstart", (event) => event.preventDefault());

  carousel.addEventListener("touchstart", stopAutoScroll, { passive: true });
  carousel.addEventListener("wheel", (event) => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) stopAutoScroll();
  }, { passive: true });
  carousel.addEventListener("focusin", stopAutoScroll);
  carousel.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    stopAutoScroll();
    const distance = step * carousel.clientWidth / 3;
    // Jump to the identical spot in the other copy first, so the smooth scroll never hits an edge.
    const x = unclamp(carousel.scrollLeft + distance) - distance;
    carousel.scrollLeft = x;
    carousel.scrollTo({ left: x + distance, behavior: reduceMotion.matches ? "auto" : "smooth" });
  });

  updateMetrics();
  window.addEventListener("resize", updateMetrics);
  requestAnimationFrame(tick);
}

setupBrandCarousel();

function setupFeaturedSelect() {
  const select = document.querySelector("[data-featured-select]");
  if (!select) return;

  const groups = document.querySelectorAll("[data-featured-group]");
  const showSelected = () => {
    groups.forEach((group) => {
      group.hidden = group.dataset.featuredGroup !== select.value;
    });
  };

  showSelected();
  select.addEventListener("change", showSelected);
}

setupFeaturedSelect();
