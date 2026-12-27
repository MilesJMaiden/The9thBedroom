(() => {
  const preview = document.querySelector(".pilot-preview");
  const group = preview.querySelector(".pilot-options");
  const pilots = [...group.querySelectorAll("button")];
  function select(active) {
    preview.dataset.pilot = active.getAttribute("aria-controls");
    for (const button of pilots) {
      const bio = document.getElementById(button.getAttribute("aria-controls"));
      button.setAttribute("aria-pressed", active === button);
      bio.setAttribute("aria-hidden", active !== button);
    }
  }
  for (const button of pilots) button.addEventListener("click", () => select(button));
  select(pilots[0]);
  group.hidden = false;

  const handoff = document.querySelector(".handoff");
  const pass = handoff.querySelector("button");
  function giveTo(runner) {
    handoff.dataset.holder = runner ? "runner" : "rigger";
    handoff.querySelector("[role=status]").textContent =
      (runner ? "Runner" : "Rigger") + " has the med patch.";
    pass.textContent = "Pass to " + (runner ? "Rigger" : "Runner");
  }
  giveTo(true);
  handoff.hidden = false;
  pass.addEventListener("click", () => giveTo(handoff.dataset.holder !== "runner"));
})();
