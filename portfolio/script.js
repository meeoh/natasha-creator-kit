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
  setupFeaturedPicker(select);
}

// Swaps the native select for a button + listbox styled like the page; the select stays in sync
// (and keeps working on its own when JS is off).
function setupFeaturedPicker(select) {
  const chevron = '<svg class="featured-picker-chevron" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const check = '<svg class="featured-picker-check" viewBox="0 0 12 9" aria-hidden="true"><path d="M1 4.5l3.5 3.5L11 1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const picker = document.createElement("div");
  picker.className = "featured-picker";
  picker.innerHTML = `<button class="featured-select featured-picker-button" type="button" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="featured-label featured-picker-value"><span id="featured-picker-value"></span>${chevron}</button><ul class="featured-picker-list" id="featured-picker-list" role="listbox" tabindex="-1" aria-labelledby="featured-label" hidden></ul>`;
  const button = picker.querySelector("button");
  const value = picker.querySelector("#featured-picker-value");
  const list = picker.querySelector("ul");
  button.setAttribute("aria-controls", list.id);

  const options = [...select.options].map((option, index) => {
    const item = document.createElement("li");
    item.className = "featured-picker-option";
    item.id = `featured-picker-option-${index}`;
    item.setAttribute("role", "option");
    item.dataset.value = option.value;
    item.innerHTML = `<span></span>${check}`;
    item.firstChild.textContent = option.textContent;
    list.append(item);
    return item;
  });

  let active = 0;
  const isOpen = () => !list.hidden;
  const setActive = (index) => {
    active = (index + options.length) % options.length;
    options.forEach((item, i) => item.classList.toggle("is-active", i === active));
    list.setAttribute("aria-activedescendant", options[active].id);
  };
  const render = () => {
    const index = Math.max(0, select.selectedIndex);
    value.textContent = select.options[index]?.textContent || "";
    options.forEach((item, i) => item.setAttribute("aria-selected", String(i === index)));
  };
  const open = () => {
    if (isOpen()) return;
    list.hidden = false;
    picker.classList.add("is-open");
    button.setAttribute("aria-expanded", "true");
    setActive(Math.max(0, select.selectedIndex));
    list.focus({ preventScroll: true });
  };
  const close = (refocus = true) => {
    if (!isOpen()) return;
    list.hidden = true;
    picker.classList.remove("is-open");
    button.setAttribute("aria-expanded", "false");
    if (refocus) button.focus({ preventScroll: true });
  };
  const choose = (index) => {
    if (select.selectedIndex !== index) {
      select.selectedIndex = index;
      select.dispatchEvent(new Event("change"));
    }
    close();
  };

  button.addEventListener("click", () => (isOpen() ? close() : open()));
  button.addEventListener("keydown", (event) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      open();
      if (event.key === "ArrowUp") setActive(active - 1);
    }
  });
  list.addEventListener("keydown", (event) => {
    const moves = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: options.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      close(); // focus goes back to the button, then Tab moves on from there
    } else if (event.key.length === 1) {
      const letter = event.key.toLowerCase();
      const match = options.findIndex((item, i) => i > active && item.textContent.trim().toLowerCase().startsWith(letter));
      const first = options.findIndex((item) => item.textContent.trim().toLowerCase().startsWith(letter));
      if (match >= 0 || first >= 0) setActive(match >= 0 ? match : first);
    }
  });
  list.addEventListener("mousedown", (event) => event.preventDefault());
  list.addEventListener("mousemove", (event) => {
    const item = event.target.closest("[role=option]");
    if (item) setActive(options.indexOf(item));
  });
  list.addEventListener("click", (event) => {
    const item = event.target.closest("[role=option]");
    if (item) choose(options.indexOf(item));
  });
  document.addEventListener("pointerdown", (event) => {
    if (isOpen() && !picker.contains(event.target)) close(false);
  });
  list.addEventListener("focusout", (event) => {
    if (isOpen() && !picker.contains(event.relatedTarget)) close(false);
  });
  select.addEventListener("change", render);

  render();
  select.hidden = true;
  select.after(picker);
}

setupFeaturedSelect();
