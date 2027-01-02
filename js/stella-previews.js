// Schematic previews. The full mission notes and clip links also work without JS.
(() => {
  const chart = document.querySelector("[data-mission]");
  if (chart) {
    const controls = chart.querySelector(".console-controls");
    const choices = [...controls.querySelectorAll("button")];
    function select(choice) {
      chart.dataset.mission = choice.getAttribute("aria-controls");
      for (const button of choices) {
        button.setAttribute("aria-pressed", button === choice);
        document.getElementById(button.getAttribute("aria-controls")).hidden = button !== choice;
      }
    }
    for (const button of choices) button.addEventListener("click", () => select(button));
    select(choices[0]);
    controls.hidden = false;
  }

  const patrol = document.querySelector("[data-patrol]");
  if (patrol) {
    const controls = patrol.querySelector(".console-controls");
    const reports = patrol.querySelectorAll("[data-report]");
    function showCue(cue) {
      patrol.dataset.patrol = cue;
      for (const option of controls.children) option.setAttribute("aria-pressed", option.dataset.cue === cue);
      for (const report of reports) report.hidden = report.dataset.report !== cue;
    }
    for (const option of controls.children) {
      option.addEventListener("click", () => showCue(option.dataset.cue));
    }
    showCue(patrol.dataset.patrol);
    controls.hidden = false;
  }

  const drill = document.querySelector("[data-cover]");
  if (!drill) return;
  const targets = drill.querySelector(".cover-aim");
  const reset = drill.querySelector(".reset-cover");
  const status = drill.querySelector("[role=status]");
  const initial = status.textContent;
  const broken = new Set();

  function update(message) {
    for (const button of targets.children) {
      const part = button.dataset.shot;
      const hit = broken.has(part);
      drill.querySelector('[data-piece="' + part + '"]').classList.toggle("broken", hit);
      const beam = drill.querySelector('[data-beam="' + part + '"]');
      if (beam) beam.classList.toggle("exposed", hit);
      button.hidden = hit;
    }
    status.textContent = message;
  }

  for (const button of targets.children) {
    button.addEventListener("click", () => {
      const part = button.dataset.shot;
      const blast = part === "tank";
      if (blast) {
        broken.add("left").add("right").add("tank");
        drill.classList.add("blast");
      } else {
        broken.add(part);
      }
      const side = part === "left" ? "left" : "right";
      if (blast) update("The canister explodes. Both firing lanes are open and the Sentries can see you.");
      else if (broken.size === 2) update("Both panels are down. You’re exposed to fire from both sides.");
      else update("The " + side + " panel breaks. The Sentry on that side has a clear shot back.");
      (targets.querySelector("button:not([hidden])") || reset).focus({ preventScroll: true });
    });
  }

  reset.addEventListener("click", () => {
    broken.clear();
    drill.classList.remove("blast");
    update(initial);
    targets.firstElementChild.focus({ preventScroll: true });
  });
  targets.hidden = reset.hidden = false;
})();
