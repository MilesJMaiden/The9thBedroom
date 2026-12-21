// The figures are also the no-script gallery. Keep the capture and painting
// in separate lightbox groups so the image credit follows the right layer.
(() => {
  const gallery = document.querySelector("#comparison .comparison");
  const find = selector => gallery.querySelector(selector);
  const pairs = [...gallery.querySelectorAll(".scene-pair")];
  const modes = gallery.querySelectorAll("[data-mode]");
  const panel = find(".comparison-panel");
  const rail = find(".comparison-thumbs");
  const slider = find(".comparison-slider");
  const handle = find(".comparison-handle");
  const hint = find("#comparison-hint");
  const splitHint = hint.textContent;
  const number = n => String(n).padStart(2, "0");
  let current = 0;

  // Stack captions in a single grid cell so the next button stays in place.
  const captions = pairs.map(pair => pair.querySelector("figcaption span").cloneNode(true));
  find(".comparison-copy p").append(...captions);

  const choices = pairs.map((pair, index) => {
    const frame = document.createElement("div");
    frame.className = "art-frame";
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", pair.querySelector("strong").textContent);
    const thumb = new Image();
    thumb.loading = "lazy";
    thumb.alt = "";
    thumb.src = pair.querySelector("[data-thumb]").dataset.thumb;
    button.append(thumb);
    button.addEventListener("click", () => select(index));
    frame.append(button, pair.querySelector(".ai-mark").cloneNode(true));
    rail.append(frame);
    return button;
  });

  function reveal() {
    const split = slider.valueAsNumber;
    const pair = pairs[current];
    gallery.style.setProperty("--split", split + "%");
    slider.setAttribute("aria-valuetext", split + "% Godot, " + (100 - split) + "% concept art");
    pair.querySelector(".ai-mark").hidden = gallery.dataset.view === "capture" ||
      (gallery.dataset.view === "compare" && split === 100);
    pair.querySelector(".pair-capture span").hidden = gallery.dataset.view === "compare" && split === 0;
  }

  function view(mode) {
    if (mode === "compare" && gallery.dataset.view !== mode &&
        (slider.value === "0" || slider.value === "100")) slider.value = slider.defaultValue;
    gallery.dataset.view = mode;
    const comparing = mode === "compare";
    slider.hidden = handle.hidden = !comparing;
    hint.textContent = comparing ? splitHint : "Select the image to enlarge it.";
    modes.forEach(button => button.setAttribute("aria-pressed", button.dataset.mode === mode));
    // In split view the range covers both links. The single views can be enlarged.
    pairs[current].querySelectorAll("[data-lightbox]").forEach(link => {
      link.tabIndex = comparing ? -1 : 0;
    });
    reveal();
  }

  function select(index) {
    current = (index + pairs.length) % pairs.length;
    const pair = pairs[current];
    pairs.forEach((item, i) => {
      item.classList.toggle("selected", i === current);
      choices[i].setAttribute("aria-pressed", i === current);
      captions[i].setAttribute("aria-hidden", i !== current);
    });
    find(".comparison-mission").textContent = pair.dataset.mission;
    find(".comparison-copy h3").textContent = pair.querySelector("strong").textContent;
    find(".comparison-count").textContent = number(current + 1) + " / " + number(pairs.length);
    view(gallery.dataset.view || "compare");
  }

  function linkedScene() {
    return pairs.findIndex(pair => "#" + pair.id === location.hash);
  }

  slider.addEventListener("input", reveal);
  modes.forEach(button => button.addEventListener("click", () => view(button.dataset.mode)));
  find(".prev").addEventListener("click", () => select(current - 1));
  find(".next").addEventListener("click", () => select(current + 1));
  gallery.addEventListener("keydown", event => {
    if (event.target === slider || event.altKey || event.ctrlKey || event.metaKey) return;
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step && !/^[1-8]$/.test(event.key)) return;
    event.preventDefault();
    select(step ? current + step : Number(event.key) - 1);
    if (choices.includes(event.target) || event.target.closest(".scene-pair")) {
      choices[current].focus({ preventScroll: true });
    }
  });
  enableSwipe(find(".comparison-images"), direction => {
    if (gallery.dataset.view !== "compare") select(current + direction);
  });

  gallery.classList.add("game-spotlight");
  panel.hidden = rail.hidden = false;
  select(Math.max(0, linkedScene()));
  window.addEventListener("hashchange", () => {
    const index = linkedScene();
    if (index < 0) return;
    select(index);
    view("compare");
    gallery.scrollIntoView({ block: "start" });
  });
})();
