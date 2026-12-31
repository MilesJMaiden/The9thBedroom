(() => {
  const preview = document.querySelector(".pilot-preview");
  const group = preview.querySelector(".pilot-options");
  const pilots = [...group.querySelectorAll("button")];
  const portraits = preview.querySelectorAll("[data-portrait]");
  function select(active) {
    preview.dataset.pilot = active.getAttribute("aria-controls");
    for (const portrait of portraits) portrait.hidden = portrait.dataset.portrait !== preview.dataset.pilot;
    for (const button of pilots) {
      const bio = document.getElementById(button.getAttribute("aria-controls"));
      button.setAttribute("aria-pressed", active === button);
      bio.setAttribute("aria-hidden", active !== button);
    }
  }
  function followPilot() {
    const linked = pilots.find(button => location.hash === "#pilot-" + button.getAttribute("aria-controls"));
    if (linked) select(linked);
  }
  for (const button of pilots) {
    button.addEventListener("click", () => {
      select(button);
      if (location.hash.startsWith("#pilot-")) {
        history.replaceState(history.state, "", "#pilot-" + preview.dataset.pilot);
      }
    });
  }
  select(pilots[0]);
  followPilot();
  window.addEventListener("hashchange", followPilot);
  group.hidden = false;

  const movement = document.querySelector(".traversal");
  const diagram = movement.querySelector(".motion-screen");
  const options = movement.querySelector(".motion-options");
  const marker = diagram.querySelector(".motion-marker");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let motion;

  function stopMotion() {
    cancelAnimationFrame(motion);
    marker.style.display = "none";
  }

  function trace(path) {
    const length = path.getTotalLength();
    const start = performance.now();
    function advance(time) {
      const progress = Math.max(0, (time - start) / 1350);
      if (progress >= 1) return stopMotion();
      const point = path.getPointAtLength(length * progress);
      marker.setAttribute("cx", point.x);
      marker.setAttribute("cy", point.y);
      marker.style.display = "block";
      motion = requestAnimationFrame(advance);
    }
    motion = requestAnimationFrame(advance);
  }

  function compare(button, animate) {
    stopMotion();
    for (const choice of options.children) {
      const note = document.getElementById(choice.getAttribute("aria-controls"));
      const drawing = document.getElementById(note.id.replace("move-", "motion-"));
      const selected = choice === button;
      choice.setAttribute("aria-pressed", selected);
      note.hidden = !selected;
      drawing.style.display = selected ? "inline" : "none";
      if (selected && animate && !reduced.matches) trace(drawing.querySelector(".motion-path"));
    }
  }

  for (const button of options.children) {
    button.addEventListener("click", () => compare(button, true));
  }
  compare(options.firstElementChild, false);
  diagram.hidden = options.hidden = false;
  reduced.addEventListener("change", stopMotion);

  const handoff = document.querySelector(".handoff");
  const supplies = [...handoff.querySelectorAll(".supply-options button")];
  const release = handoff.querySelector("[data-release]");
  const collectors = handoff.querySelectorAll("[data-collect]");
  const status = handoff.querySelector("[role=status]");
  let supply;
  function showSupply(item) {
    supply = item;
    for (const choice of supplies) choice.setAttribute("aria-pressed", choice === item);
    handoff.dataset.item = item.dataset.item;
    const holder = item.dataset.holder || "Runner";
    handoff.dataset.holder = holder.toLowerCase();
    const onDeck = holder === "Deck";
    release.hidden = onDeck;
    for (const button of collectors) button.hidden = !onDeck;
    const location = item.dataset.storage === "belt" ? "belt" : "cargo clip";
    status.textContent = onDeck
      ? item.textContent + " on the deck. Who picks it up?"
      : item.textContent + " on the " + holder + "’s " + location + ".";
  }
  for (const item of supplies) item.addEventListener("click", () => showSupply(item));
  release.addEventListener("click", () => {
    supply.dataset.holder = "Deck";
    showSupply(supply);
    collectors[0].focus({ preventScroll: true });
  });
  for (const button of collectors) {
    button.addEventListener("click", () => {
      supply.dataset.holder = button.dataset.collect;
      showSupply(supply);
      release.focus({ preventScroll: true });
    });
  }
  showSupply(supplies[0]);
  handoff.hidden = false;
})();
