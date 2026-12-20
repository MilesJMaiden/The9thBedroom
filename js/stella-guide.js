// Local examples only. Each class keeps its own choices until the reader leaves.
(() => {
  const kit = document.querySelector(".kit-console");
  const gear = kit.querySelectorAll('[name="gear"]');
  const parts = { helmet: 2, torso: 5, legs: 3 };
  const saved = new Map();

  function showKit(event) {
    const role = kit.querySelector('[name="role"]:checked').value;
    const runner = role === "runner";
    const previous = saved.get(role);
    if (event?.target.name === "role") {
      // Only the current movement item carries over to a new class.
      if (previous) {
        for (const radio of gear) radio.checked = radio.value === previous.gear;
      }
      for (const part of Object.keys(parts)) {
        const input = kit.querySelector('[name="' + part + '"]');
        input.checked = previous ? previous[part] : input.defaultChecked;
      }
    }
    const selection = { gear: kit.querySelector('[name="gear"]:checked').value };
    let fitted = 0;
    for (const [part, value] of Object.entries(parts)) {
      selection[part] = kit.querySelector('[name="' + part + '"]').checked;
      if (selection[part]) fitted += value;
    }
    saved.set(role, selection);
    kit.dataset.role = role;
    kit.querySelector("#suit-name").textContent = runner ? "Runner  /  Vector armour" : "Rigger  /  Plate armour";
    kit.querySelector("#ability").textContent = runner ? "Overdrive" : "Guard";
    kit.querySelector("#kit-effect").textContent = runner
      ? "Fire up to twice as fast for four seconds. Tap once for each shot."
      : "Take half damage for four seconds. Use it to buy time for a rescue.";
    kit.querySelector("#movement").textContent = selection.gear === "boots"
      ? "Dash boots let you dart across a firing lane."
      : "The jetpack gives you a higher jump and a short hover.";
    kit.querySelector("#bonus").textContent = runner
      ? `+${fitted}% walking speed`
      : `+${fitted} shield · ${20 + fitted} total`;
    kit.style.setProperty("--bonus", fitted * 10 + "%");
  }
  kit.addEventListener("change", showKit);
  showKit();
  kit.hidden = false;

  // Match FreightBridge.Cycle in RelayLayout.cs. Once level, the bridge latches.
  const lift = document.querySelector(".lift-console");
  const decks = [...lift.querySelectorAll(".deck")];
  const switches = lift.querySelectorAll("[data-pair]");
  const heights = ["Low", "Level", "High"];
  let positions;

  function updateBridge() {
    const open = positions.every(value => value === 1);
    lift.classList.toggle("is-level", open);
    decks.forEach((deck, index) => {
      deck.dataset.height = heights[positions[index]];
    });
    lift.querySelector(".lift-status").textContent = open
      ? "Bridge open · All three decks locked level"
      : decks.map((deck, index) => deck.textContent + " " + heights[positions[index]]).join("   /   ");
    switches.forEach(button => button.disabled = open);
    if (open) lift.querySelector(".lift-reset").focus({ preventScroll: true });
  }
  function resetBridge() {
    positions = [0, 1, 2];
    updateBridge();
  }
  switches.forEach(button => button.addEventListener("click", () => {
    const first = Number(button.dataset.pair);
    for (let i = first; i <= first + 1; i++) positions[i] = (positions[i] + 1) % 3;
    updateBridge();
  }));
  lift.querySelector(".lift-reset").addEventListener("click", resetBridge);
  resetBridge();
  lift.hidden = false;
})();
