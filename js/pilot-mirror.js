(() => {
  const viewer = document.querySelector(".suit-viewer");
  if (!viewer) return;

  const glass = viewer.querySelector(".suit-glass");
  const dial = viewer.querySelector(".suit-dial");
  const range = dial.querySelector("input");
  const [left, right] = dial.querySelectorAll("button");
  const options = viewer.querySelector(".suit-options");
  const pilots = [...options.querySelectorAll("button")];
  const notes = [...viewer.querySelectorAll("[data-pilot]")];
  const status = viewer.querySelector(".suit-status");
  const first = glass.querySelector("img");
  const initialAlt = first.alt;
  let selected = pilots[0];
  let pending;
  let drag;

  // Each strip contains thirteen equally spaced views from the cabin mirror.
  function turn(position) {
    range.value = position;
    const angle = range.valueAsNumber;
    const offset = (angle - range.min) / (range.max - range.min);
    glass.style.setProperty("--angle", (offset * 100) + "%");
    const side = angle < 0 ? "left" : "right";
    range.setAttribute("aria-valuetext", angle ? Math.abs(angle) + " steps " + side + " of centre" : "Front view");
    left.setAttribute("aria-disabled", range.value === range.min);
    right.setAttribute("aria-disabled", range.value === range.max);
  }
  left.addEventListener("click", () => turn(range.valueAsNumber - 1));
  right.addEventListener("click", () => turn(range.valueAsNumber + 1));
  range.addEventListener("input", () => turn(range.value));
  glass.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    glass.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, start: event.clientX, angle: range.valueAsNumber };
  });
  glass.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    turn(drag.angle + Math.round((event.clientX - drag.start) * 15 / glass.clientWidth));
  });
  glass.addEventListener("lostpointercapture", () => { drag = null; });

  function unavailable() {
    status.textContent = "Couldn’t load that view. Select the pilot to retry.";
  }
  first.addEventListener("error", () => {
    if (first.isConnected && !pending) unavailable();
  });
  if (first.complete && !first.naturalWidth) unavailable();

  // Keep the last good angle and caption visible until the new strip has decoded.
  async function choose(button) {
    pending = null;
    status.textContent = "";
    const previous = glass.querySelector("img");
    if (selected === button && previous.naturalWidth) return;
    const role = button.dataset.role;
    const panel = notes.find(note => note.dataset.pilot === role);
    const image = new Image();
    pending = image;
    image.alt = panel.dataset.alt || initialAlt;
    image.draggable = false;
    image.src = "../images/preview/stella-mirror-" + role + ".webp";
    status.textContent = "Loading " + button.textContent + "…";
    try {
      await image.decode();
    } catch {
      if (pending === image) {
        pending = null;
        unavailable();
      }
      return;
    }
    if (pending !== image) return;
    pending = null;
    selected = button;
    previous.replaceWith(image);
    for (const pilot of pilots) pilot.setAttribute("aria-pressed", pilot === button);
    for (const note of notes) note.hidden = note !== panel;
    status.textContent = "";
    if (location.hash.startsWith("#mirror-")) {
      history.replaceState(history.state, "", "#mirror-" + role);
    }
  }
  function followLink() {
    const pilot = pilots.find(button => location.hash === "#mirror-" + button.dataset.role);
    if (pilot) choose(pilot);
    else if (pending) {
      pending = null;
      status.textContent = "";
    }
  }
  for (const pilot of pilots) pilot.addEventListener("click", () => choose(pilot));
  window.addEventListener("hashchange", followLink);
  options.hidden = dial.hidden = viewer.querySelector(".suit-hint").hidden = false;
  turn(0);
  followLink();
})();
