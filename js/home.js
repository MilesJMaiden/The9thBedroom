const motion = matchMedia("(prefers-reduced-motion: reduce)");
const frameNumber = n => String(n).padStart(2, "0");

// Draw both sets once per visit. The original filename identifies a photo
// across its full-size, slideshow and thumbnail versions.
function selectHomeMedia(groups, studies) {
  const photoKey = file => file.split("/").pop().replace(/\.\w+$/, "");
  const used = new Set(studies.filter(study => study.image).map(study => photoKey(study.image)));
  const shownProjects = new Set();
  const key = "9thBedroom.homeMedia";
  let previous = [];
  try {
    previous = (sessionStorage.getItem(key) || "").split(",");
  } catch { /* Storage is optional on local previews and in private browsing. */ }

  const pick = list => list[Math.floor(Math.random() * list.length)];

  function select(kind, count, previousFirst, openingProjects = new Set()) {
    const pools = new Map();
    for (const group of groups.values()) {
      const available = group.entries.filter(entry => entry[kind] && !used.has(photoKey(entry.file)));
      if (!available.length) continue;
      // One candidate per project, even for large collections. Prefer fresh shots.
      const fresh = available.filter(entry => !previous.includes(entry.file));
      const entry = pick(fresh.length ? fresh : available);
      // A dual-tagged project gets one place in the draw and keeps both labels.
      const category = group.categories[0];
      if (!pools.has(category)) pools.set(category, []);
      pools.get(category).push(entry);
    }

    const result = [];
    while (result.length < count && pools.size) {
      const round = [...pools.keys()];
      while (round.length && result.length < count) {
        const [category] = round.splice(Math.floor(Math.random() * round.length), 1);
        const pool = pools.get(category);
        // Vary the two opening rows, then favour projects not yet shown anywhere.
        const avoid = result.length < 3 ? openingProjects : shownProjects;
        const preferred = pool.filter(item => !avoid.has(item.project));
        const entry = pick(preferred.length ? preferred : pool);
        pool.splice(pool.indexOf(entry), 1);
        result.push(entry);
        used.add(photoKey(entry.file));
        shownProjects.add(entry.project);
        if (!pool.length) pools.delete(category);
      }
    }
    if (result.length > 1 && result[0].file === previousFirst) {
      [result[0], result[1]] = [result[1], result[0]];
    }
    return result;
  }

  const slides = select("slide", 10, previous[0]);
  const openingProjects = new Set(slides.slice(0, 3).map(entry => entry.project));
  const reel = select("reel", 15, previous[slides.length], openingProjects);
  try {
    sessionStorage.setItem(key, [...slides, ...reel].map(entry => entry.file).join(","));
  } catch { /* Selection still works without remembering the last visit. */ }
  return { slides, reel };
}

// Keep autoplay independent of visible controls. On phones the progress bars can be hidden.
function setupPlayback(root, { name, duration, advance, live, hoverAreas, progress }) {
  const toggle = root.querySelector(".playback");
  const viewer = document.querySelector(".viewer");
  let paused = motion.matches;
  let visible = false;
  let hovered = false;
  let remaining = duration;
  let deadline;
  let timer;

  const running = () => !paused && visible && !hovered && !document.hidden && !viewer.open;

  function sync() {
    const stopped = !running();
    progress?.classList.toggle("stopped", stopped);
    if (stopped && timer) {
      remaining = Math.max(0, deadline - performance.now());
      clearTimeout(timer);
      timer = null;
    } else if (!stopped && !timer) {
      deadline = performance.now() + remaining;
      timer = setTimeout(() => {
        timer = null;
        remaining = duration;
        if (running()) advance();
      }, remaining);
    }
  }

  function restart() {
    clearTimeout(timer);
    timer = null;
    remaining = duration;
    sync();
  }

  function setPaused(value) {
    paused = value;
    toggle.classList.toggle("is-paused", paused);
    toggle.setAttribute("aria-label", (paused ? "Play " : "Pause ") + name);
    live.setAttribute("aria-live", paused ? "polite" : "off");
    sync();
  }

  // Keyboard focus and manual browsing stop rotation until the visitor chooses Play.
  const pause = () => { if (!paused) setPaused(true); };
  root.addEventListener("focusin", event => {
    if (event.target.matches(":focus-visible")) pause();
  });
  toggle.addEventListener("click", () => {
    hovered = false;
    setPaused(!paused);
  });
  for (const area of hoverAreas) {
    area.addEventListener("pointerenter", event => {
      if (event.pointerType !== "mouse") return;
      hovered = true;
      sync();
    });
    area.addEventListener("pointerleave", () => {
      hovered = false;
      sync();
    });
  }
  motion.addEventListener("change", () => { if (motion.matches) pause(); });
  document.addEventListener("visibilitychange", sync);
  viewer.addEventListener("toggle", sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    sync();
  }, { threshold: .25 }).observe(root);
  if (progress) {
    // Restoring a hidden indicator on resize restarts its CSS animation from zero.
    new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width) return;
      const elapsed = duration - (timer ? deadline - performance.now() : remaining);
      const bar = progress.getAnimations({ subtree: true }).find(a => a.animationName === "progress");
      if (bar) bar.currentTime = Math.max(0, elapsed);
    }).observe(progress);
  }
  setPaused(paused);
  return { pause, restart, running };
}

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
  const credit = hero.querySelector(".ai-mark");
  const controls = hero.querySelector(".slider-controls");
  const indicators = hero.querySelector(".indicators");
  const title = hero.querySelector(".feature a");
  const copy = hero.querySelector(".feature-copy");
  const category = copy.querySelector(".feature-category");
  const topic = copy.querySelector(".feature-topic");
  const count = controls.querySelector(".feature-count");
  const description = copy.querySelector("p");
  const selection = selectHomeMedia(homeGallery.groups, featuredStudies);
  // Keep the studio's featured game first, including when JavaScript is off.
  const spotlight = {
    name: title.textContent,
    href: title.getAttribute("href"),
    categories: [category.textContent],
    topic: topic.textContent,
    caption: description.textContent,
    aiGenerated: stage.querySelector("img").hasAttribute("data-ai"),
    src: stage.querySelector("img").src
  };
  const slides = [spotlight, ...selection.slides.map(homeGallery.slideFor)];
  homeGallery.renderReel(selection.reel);
  let current = 0;
  let requested = 0;
  let pending;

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

  function updateCaption(index) {
    const project = slides[index];
    category.textContent = project.categories.join(" + ");
    topic.textContent = project.topic;
    count.textContent = frameNumber(index + 1) + " / " + frameNumber(slides.length);
    title.textContent = project.name;
    title.href = project.href;
    description.textContent = project.caption;
  }

  // The opening image and its caption are already in the document.
  count.textContent = "01 / " + frameNumber(slides.length);

  const markers = slides.map((slide, index) => {
    const marker = document.createElement("button");
    marker.type = "button";
    marker.setAttribute("aria-label", "Show " + slide.name);
    marker.addEventListener("click", () => select(index));
    indicators.append(marker);
    return marker;
  });

  const playback = setupPlayback(hero, {
    name: "slideshow", duration: 9000, advance: () => select(current + 1, true),
    live: copy, hoverAreas: [copy, controls, credit], progress: indicators
  });

  credit.addEventListener("click", playback.pause);

  function select(position, automatic = false) {
    const index = (position + slides.length) % slides.length;
    if (!automatic) playback.pause();
    pending?.removeAttribute("src");
    pending = null;
    requested = index;
    if (index === current) return;
    const incoming = new Image();
    pending = incoming;
    incoming.alt = "";
    incoming.toggleAttribute("data-ai", !!slides[index].aiGenerated);
    incoming.decoding = "async";

    // Commit the image, link, metadata and marker together. A slow request can be superseded.
    function show(loaded) {
      if (pending !== incoming) return;
      pending = null;
      if (automatic && !playback.running()) {
        requested = current;
        return;
      }
      current = index;
      markers.forEach((marker, i) => marker.setAttribute("aria-current", String(i === index)));
      updateCaption(index);
      playback.restart();
      const scene = document.createElement("div");
      scene.className = "hero-scene";
      if (loaded) scene.append(incoming);
      if (!loaded || motion.matches) {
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
    }
    incoming.onload = () => show(true);
    incoming.onerror = () => show(false);
    incoming.src = slides[index].src;
  }

  controls.hidden = false;
  markers[0].setAttribute("aria-current", "true");
  controls.querySelector(".prev").addEventListener("click", () => select(requested - 1));
  controls.querySelector(".next").addEventListener("click", () => select(requested + 1));
  hero.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") select(requested + 1);
    if (event.key === "ArrowLeft") select(requested - 1);
  });
  enableSwipe(hero, direction => select(requested + direction));
})();

// A single press also works with touch and keyboard. Only offer the rescue if both illustrations load.
(() => {
  const game = document.querySelector(".game-spotlight");
  if (!game) return;
  const action = game.querySelector(".rescue-action");
  const label = action.querySelector("span");
  const initialLabel = label.textContent;
  const progress = action.querySelector(".rescue-progress");
  const images = [...game.querySelectorAll(".rescue-scene img")];
  function enableRescue() {
    action.hidden = !images.every(image => image.complete && image.naturalWidth);
  }
  images.forEach(image => image.addEventListener("load", enableRescue, { once: true }));
  enableRescue();

  // A tap starts the web preview. A second tap interrupts the same three-second timer.
  let interval;
  action.addEventListener("click", () => {
    if (interval || game.classList.contains("revived")) {
      clearInterval(interval);
      interval = null;
      progress.style.removeProperty("stroke-dashoffset");
      game.classList.remove("revived");
      label.textContent = initialLabel;
      return;
    }
    const started = performance.now();
    label.textContent = "Cancel revive";
    interval = setInterval(() => {
      const fraction = Math.min(1, (performance.now() - started) / 3000);
      if (!motion.matches) progress.style.strokeDashoffset = 1 - fraction;
      if (fraction < 1) return;
      clearInterval(interval);
      interval = null;
      game.classList.add("revived");
      label.textContent = "Reset scene";
    }, 50);
  });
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
  let step, visible, last, start;
  let direction = 1;

  const playback = setupPlayback(reel, {
    name: "portfolio reel", duration: 5000, live: count,
    hoverAreas: [track, reel.querySelector(".reel-controls")],
    advance() {
      if (!last) return;
      // Reverse at either end so the reel never races back across every image.
      if (start === last) direction = -1;
      if (start === 0) direction = 1;
      moveTo(start + direction);
    }
  });

  // Keep the native scroll position authoritative for autoplay and manual input.
  function sync() {
    const first = Math.max(0, Math.min(last, Math.round(track.scrollLeft / step)));
    if (first === start) return;
    start = first;
    frames.forEach((frame, i) => frame.classList.toggle("is-current", i === first));
    back.disabled = first === 0;
    forward.disabled = first === last;
    seek.value = first + 1;
    const range = visible === 1 ? frameNumber(first + 1) :
      frameNumber(first + 1) + "–" + frameNumber(first + visible);
    count.textContent = range + " / " + frameNumber(frames.length);
    seek.setAttribute("aria-valuetext", range + " of " + frames.length);
    seek.style.setProperty("--progress", (last ? first / last : 1) * 100 + "%");
    playback.restart();
  }

  function measure() {
    step = frames[1].getBoundingClientRect().left - frames[0].getBoundingClientRect().left;
    visible = Math.min(frames.length, Number(getComputedStyle(track).getPropertyValue("--visible")));
    last = frames.length - visible;
    seek.max = last + 1;
    start = null;
    sync();
  }

  function moveTo(index, behavior = "auto") {
    track.scrollTo({ left: index * step, behavior });
    // Keep the centred caption in the same frame as a jump on the slider.
    if (behavior === "instant") sync();
  }
  track.addEventListener("focusin", event => {
    const target = frames.indexOf(event.target);
    if (visible === 1 && target >= 0 && target !== start) moveTo(target);
  });
  function browse(index, behavior) {
    playback.pause();
    moveTo(index, behavior);
  }
  back.addEventListener("click", () => browse(start - 1));
  forward.addEventListener("click", () => browse(start + 1));
  seek.addEventListener("input", () => browse(seek.valueAsNumber - 1, "instant"));
  track.addEventListener("scroll", sync, { passive: true });
  measure();
  new ResizeObserver(measure).observe(track);
  track.addEventListener("wheel", event => {
    if (event.deltaX || event.shiftKey) playback.pause();
  }, { passive: true });
  let touch;
  track.addEventListener("touchstart", event => { touch = event.touches[0]; }, { passive: true });
  track.addEventListener("touchmove", event => {
    if (!touch) return;
    const dx = Math.abs(event.touches[0].clientX - touch.clientX);
    const dy = Math.abs(event.touches[0].clientY - touch.clientY);
    if (dx > 6 && dx > dy) playback.pause();
  }, { passive: true });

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
      playback.pause();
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
