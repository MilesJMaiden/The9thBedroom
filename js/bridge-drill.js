// Solo walkthrough of BridgeDrill. Heading and gun aim are absolute, in 5° steps.
(() => {
  const panel = document.querySelector(".drill-console");
  const find = selector => panel.querySelector(selector);
  const stations = panel.querySelectorAll("[data-station]");
  const turns = panel.querySelectorAll("[data-step]");
  const use = find(".drill-action");
  const sight = find(".sight");
  const duration = 12000;
  const bearing = 30;
  let phase, helm, heading, aim, jam, hits, timer, deadline;
  const degrees = value => (value > 0 ? "+" : "") + value + "°";
  const position = value => (value + 60) / 120 * 100 + "%";

  function displayTime(ms) {
    find("#flight-time").textContent = (Math.ceil(ms / 100) / 10).toFixed(1) + " s";
    sight.style.setProperty("--time", ms / duration * 100 + "%");
  }

  function render(missed = false) {
    const current = helm ? heading : aim;
    const incoming = phase === "Approach";
    const docked = phase === "Docked";
    const practice = phase === "Practice";
    const boarding = phase === "Breach";
    const target = incoming || (practice && !helm) ? bearing : 0;
    const turning = !docked && (helm || (!jam && (practice || incoming)));
    const blocked = !helm && jam && (practice || incoming);
    const locked = !blocked && current === target;
    panel.dataset.phase = phase;
    stations.forEach(button => {
      button.setAttribute("aria-pressed", (button.dataset.station === "helm") === helm);
      button.disabled = docked;
    });
    turns.forEach(button => {
      const value = current + Number(button.dataset.step);
      button.disabled = !turning || (helm ? Math.abs(value) > 45 : value < 0 || value > 60);
    });
    sight.style.setProperty("--aim", position(current));
    sight.style.setProperty("--target", position(target));
    sight.classList.toggle("on-target", locked);
    find("#phase").textContent = phase;
    find("#aim").textContent = (helm ? "Helm " : "Gun ") + degrees(current);
    find("#target").textContent = boarding && !helm ? "Hits " + hits + " / 2" :
      (target ? "Target " : "Dock ") + degrees(target);
    find("#flight-time").hidden = !practice && !incoming;

    let cue, action, enabled = true;
    if (docked) {
      cue = "Docking complete.";
      action = "Fly again";
    } else if (blocked) {
      cue = jam === 2 ? "Gun jammed. Pull the handle." : "Push the handle back to clear the gun.";
      action = jam === 2 ? "Pull handle" : "Return handle";
    } else if (practice) {
      cue = !helm ? "Gun ready. Switch to the helm." : heading ? "Turn the helm to 0°." :
        jam ? "Switch to the side gun to clear the jam." : "You have 12 seconds to hit the target at +30°.";
      action = "Start approach";
      enabled = helm && !heading && !jam;
    } else if (incoming) {
      cue = locked ? "On target. Fire now." : (missed ? "Missed. " : "") + "Turn " + (current < target ? "right" : "left") + " to +30°.";
      action = helm ? "Fire bow gun" : "Fire side gun";
    } else if (boarding && !helm) {
      cue = hits ? "One more hit will clear the Welder." : "A Welder boarded. Fire twice.";
      action = "Fire at Welder";
    } else {
      cue = !helm ? "Clear. Switch to the helm to dock." : heading ? "Return the helm to 0°." :
        boarding ? "A Welder boarded. Use the side gun or dock now." : "Clear. Ready to dock.";
      action = "Dock";
      enabled = helm && !heading;
    }
    use.textContent = action;
    use.disabled = !enabled;
    find("#drill-cue").textContent = cue;
  }

  function start() {
    clearInterval(timer);
    phase = "Practice";
    heading = -10;
    helm = true;
    aim = hits = 0;
    jam = 2;
    displayTime(duration);
    render();
  }

  function expired() {
    if (phase !== "Approach") return false;
    const left = Math.max(0, deadline - performance.now());
    displayTime(left);
    if (left > 0) return false;
    clearInterval(timer);
    phase = "Breach";
    jam = 0;
    render();
    return true;
  }

  stations.forEach(button => button.addEventListener("click", () => {
    helm = button.dataset.station === "helm";
    render();
  }));
  turns.forEach(button => button.addEventListener("click", () => {
    if (expired()) return;
    if (helm) heading += Number(button.dataset.step);
    else aim += Number(button.dataset.step);
    render();
  }));
  use.addEventListener("click", () => {
    if (expired()) return;
    if (phase === "Docked") return start();
    if (!helm && jam) {
      jam--;
    } else if (phase === "Practice") {
      phase = "Approach";
      jam = 2;
      aim = 0;
      deadline = performance.now() + duration;
      timer = setInterval(expired, 50);
    } else if (phase === "Approach") {
      if ((helm ? heading : aim) !== bearing) return render(true);
      clearInterval(timer);
      phase = "Clear";
      displayTime(0);
    } else if (!helm && phase === "Breach") {
      if (++hits === 2) phase = "Clear";
    } else {
      phase = "Docked";
    }
    render();
  });
  find(".drill-reset").addEventListener("click", start);
  start();
  panel.hidden = false;
})();
