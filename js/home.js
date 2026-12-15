const motion = matchMedia("(prefers-reduced-motion: reduce)");

(() => {
  const studio = document.querySelector(".studio-view");
  const reveal = studio.querySelector("input");
  function revealStudio() {
    const photo = reveal.valueAsNumber;
    studio.style.setProperty("--split", photo);
    reveal.setAttribute("aria-valuetext", `${photo}% studio photo, ${100 - photo}% BeatBox VR`);
  }
  reveal.hidden = false;
  reveal.addEventListener("input", revealStudio);
  revealStudio();

  const hero = document.querySelector(".hero");
  const stage = hero.querySelector(".hero-art");
  const controls = hero.querySelector(".slider-controls");
  const indicators = hero.querySelector(".indicators");
  const toggle = hero.querySelector(".playback");
  const title = hero.querySelector(".feature a");
  const copy = hero.querySelector(".feature-copy");
  const description = copy.querySelector("p");
  const slides = catalogue.filter(project => project.slide).sort((a, b) => a.slide - b.slide);
  let current = 0;
  let paused = motion.matches;
  let visible = true;
  let held = false;

  // Runs once per document load, independently of slide changes and navigation.
  if (!motion.matches) {
    const wordmark = hero.querySelector("h1");
    const text = wordmark.textContent;
    let length = 0;
    function typeLetter() {
      if (motion.matches || length === text.length) {
        delete wordmark.dataset.typed;
        return;
      }
      wordmark.dataset.typed = text.slice(0, ++length);
      setTimeout(typeLetter, 105);
    }
    typeLetter();
  }

  function updateCaption(project) {
    title.textContent = project.name;
    title.href = project.href;
    description.textContent = project.caption;
  }

  // The static cover paints immediately. Keep it in sync when the featured order changes.
  const cover = stage.querySelector("img");
  const firstImage = "images/" + slides[0].image;
  if (cover.getAttribute("src") !== firstImage) cover.src = firstImage;
  updateCaption(slides[0]);

  const markers = slides.map((slide, index) => {
    const marker = document.createElement("button");
    marker.type = "button";
    marker.setAttribute("aria-label", "Show " + slide.name);
    marker.addEventListener("click", () => select(index));
    indicators.append(marker);
    return marker;
  });

  function syncPlayback() {
    toggle.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    toggle.classList.toggle("is-paused", paused);
    const stopped = paused || !visible || held || document.hidden;
    indicators.classList.toggle("stopped", stopped);
    copy.setAttribute("aria-live", stopped ? "polite" : "off");
  }

  function select(position) {
    const index = (position + slides.length) % slides.length;
    if (index === current) return;
    const project = slides[index];
    current = index;
    markers.forEach((marker, i) => marker.setAttribute("aria-current", String(i === index)));
    const incoming = new Image();
    incoming.alt = "";
    incoming.onload = () => {
      if (current !== index) return;
      const scene = document.createElement("div");
      scene.className = "hero-scene";
      scene.append(incoming);
      updateCaption(project);
      if (motion.matches) {
        stage.replaceChildren(scene);
        return;
      }
      // Finish an interrupted reveal before starting another one.
      const previous = stage.lastElementChild;
      previous.getAnimations().forEach(animation => animation.finish());
      stage.append(scene);
      const wipe = scene.animate([
        { "--scan": "0%" },
        { "--scan": "105%" }
      ], { duration: 650, easing: "cubic-bezier(.22,.72,.24,1)" });
      wipe.onfinish = () => previous.remove();
      copy.animate([
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 350, easing: "ease-out" });
    };
    incoming.src = "images/" + project.image;
  }

  controls.hidden = false;
  markers[0].setAttribute("aria-current", "true");
  indicators.addEventListener("animationiteration", event => {
    if (event.target === markers[current]) select(current + 1);
  });
  controls.querySelector(".prev").addEventListener("click", () => select(current - 1));
  controls.querySelector(".next").addEventListener("click", () => select(current + 1));
  toggle.addEventListener("click", () => {
    paused = !paused;
    syncPlayback();
  });
  hero.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") select(current + 1);
    if (event.key === "ArrowLeft") select(current - 1);
  });
  enableSwipe(hero, direction => select(current + direction));
  function holdFeature() {
    held = copy.matches(":focus-within") || (matchMedia("(hover: hover)").matches && copy.matches(":hover"));
    syncPlayback();
  }
  ["pointerenter", "pointerleave", "focusin", "focusout"].forEach(type =>
    copy.addEventListener(type, holdFeature));
  motion.addEventListener("change", () => {
    paused = motion.matches;
    syncPlayback();
  });
  document.addEventListener("visibilitychange", syncPlayback);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(hero);
  syncPlayback();
})();

// The strip itself scrolls, so touch and trackpad gestures keep their native momentum.
(() => {
  const reel = document.querySelector(".reel");
  const track = reel.querySelector(".reel-track");
  const frames = [...track.querySelectorAll(".gallery-image")];
  const back = reel.querySelector(".prev");
  const forward = reel.querySelector(".next");
  const seek = reel.querySelector(".reel-seek");
  const count = reel.querySelector(".reel-count");
  const toggle = reel.querySelector(".playback");
  const viewer = document.querySelector(".viewer");
  const hover = matchMedia("(hover: hover)");
  const number = n => String(n).padStart(2, "0");
  let step, visible, last, start;
  let paused = motion.matches;
  let inView = false;
  let timer;
  let direction = 1;

  // Keep the native scroll position authoritative for autoplay and manual input.
  function scheduleAdvance() {
    clearTimeout(timer);
    if (paused || !inView || document.hidden || last <= 0) return;
    timer = setTimeout(() => {
      if (!viewer.open && !reel.matches(":active") && !track.matches(":focus-within") &&
          !(hover.matches && track.matches(":hover"))) {
        // Reverse at either end so the reel never races back across every image.
        if (start === last) direction = -1;
        if (start === 0) direction = 1;
        moveTo(start + direction);
      }
      scheduleAdvance();
    }, 5000);
  }

  function setPaused(value) {
    paused = value;
    toggle.classList.toggle("is-paused", paused);
    toggle.setAttribute("aria-label", paused ? "Play portfolio reel" : "Pause portfolio reel");
    count.setAttribute("aria-live", paused ? "polite" : "off");
    scheduleAdvance();
  }

  function sync() {
    const first = Math.max(0, Math.min(last, Math.round(track.scrollLeft / step)));
    if (first === start) return;
    start = first;
    back.disabled = first === 0;
    forward.disabled = first === last;
    seek.value = first + 1;
    const range = visible === 1 ? number(first + 1) : number(first + 1) + "–" + number(first + visible);
    count.textContent = range + " / " + number(frames.length);
    seek.setAttribute("aria-valuetext", range + " of " + frames.length);
    seek.style.setProperty("--progress", (last ? first / last : 1) * 100 + "%");
    scheduleAdvance();
  }

  function measure() {
    step = frames[1].getBoundingClientRect().left - frames[0].getBoundingClientRect().left;
    visible = Math.round(track.clientWidth / step);
    last = frames.length - visible;
    seek.max = last + 1;
    start = null;
    sync();
  }

  const moveTo = (index, behavior = "auto") => track.scrollTo({ left: index * step, behavior });
  back.addEventListener("click", () => moveTo(start - 1));
  forward.addEventListener("click", () => moveTo(start + 1));
  seek.addEventListener("input", () => moveTo(seek.valueAsNumber - 1, "instant"));
  track.addEventListener("scroll", sync, { passive: true });
  measure();
  new ResizeObserver(measure).observe(track);
  toggle.addEventListener("click", () => setPaused(!paused));
  motion.addEventListener("change", () => {
    if (motion.matches) setPaused(true);
  });
  document.addEventListener("visibilitychange", scheduleAdvance);
  viewer.addEventListener("close", scheduleAdvance);
  track.addEventListener("pointerleave", scheduleAdvance);
  track.addEventListener("focusout", scheduleAdvance);
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .25;
    scheduleAdvance();
  }, { threshold: .25 }).observe(track);
  setPaused(paused);

  track.addEventListener("keydown", event => {
    const current = frames.indexOf(event.target);
    if (current === -1) return;
    const target = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: frames.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    if (!frames[target]) return;
    frames[target].focus({ preventScroll: true });
    if (target < start) moveTo(target);
    if (target >= start + visible) moveTo(target - visible + 1);
  });

  // Capture the pointer only after a deliberate drag so ordinary clicks still open the viewer.
  let drag;
  track.addEventListener("dragstart", event => event.preventDefault());
  track.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag = { x: event.clientX, left: track.scrollLeft };
  });
  track.addEventListener("pointermove", event => {
    if (!drag || !(event.buttons & 1)) return;
    const distance = drag.x - event.clientX;
    if (!track.hasPointerCapture(event.pointerId)) {
      if (Math.abs(distance) < 6) return;
      track.setPointerCapture(event.pointerId);
      track.classList.add("dragging");
    }
    track.scrollLeft = drag.left + distance;
  });
  function endDrag() {
    drag = null;
    if (!track.classList.contains("dragging")) return;
    const nearest = Math.round(track.scrollLeft / step);
    track.classList.remove("dragging");
    moveTo(nearest);
  }
  track.addEventListener("pointerup", endDrag);
  track.addEventListener("pointercancel", endDrag);
  track.addEventListener("lostpointercapture", endDrag);
})();
