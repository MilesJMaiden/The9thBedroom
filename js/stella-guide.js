// Class and suit values follow the Relay equipment presets. No game save is involved.
(() => {
  const kit = document.querySelector(".kit-console");
  const parts = { helmet: 2, torso: 5, legs: 3 };
  const saved = new Map();
  const chosen = name => kit.querySelector('[name="' + name + '"]:checked').value;
  const fields = [...kit.querySelectorAll('input:not([name="role"])')];
  const set = (id, value) => { kit.querySelector("#" + id).textContent = value; };

  function showKit(event) {
    const role = chosen("role");
    if (event?.target.name === "role") {
      const previous = saved.get(role);
      for (const input of fields) {
        // A new class inherits only the current movement choice.
        if (previous) input.checked = previous.has(input);
        else if (input.name !== "gear") input.checked = input.defaultChecked;
      }
    }
    const equipped = fields.filter(input => input.checked);
    saved.set(role, new Set(equipped));
    const fitted = equipped.reduce((sum, input) => sum + (parts[input.name] || 0), 0);
    const runner = role === "runner";
    const alt = chosen("ability") === "alt";
    const boots = chosen("gear") === "boots";
    const base = runner ? "Overdrive" : "Guard";
    const upgrade = runner ? "Burst" : "Bulwark";
    kit.dataset.role = role;
    set("base-skill", base);
    set("alt-skill", upgrade);
    set("suit-name", runner ? "Runner / Vector armour" : "Rigger / Plate armour");
    set("ability", alt ? upgrade : base);
    set("kit-effect", runner ? (alt ? "4× fire rate" : "2× fire rate") : (alt ? "75% damage reduction" : "50% damage reduction"));
    set("duration", alt ? "2 s" : "4 s");
    set("movement", boots ? "Dash" : "Hover");
    set("gear-effect", boots ? "Forward or sideways · 2.5 s cooldown" : "Higher jump · 4 s cooldown");
    set("bonus", runner ? "+" + fitted + "% walking speed" : "+" + fitted + " shield · " + (20 + fitted) + " total");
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
      ? "Bridge open · Decks locked"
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
