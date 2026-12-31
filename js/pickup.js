// A story choice for the two pilot markers, independent of the game clock.
(() => {
  const terminal = document.querySelector(".terminal");
  const controls = terminal.querySelector(".pickup-controls");
  const actions = controls.querySelectorAll("button");
  const scenes = {
    pad: ["Uplink restored", "You’re alone on the pad. Your teammate is down on the bridge.",
      ["Go back", "bridge"], ["Call pickup", "call"]],
    call: ["Pickup in progress", "You’re keeping the pad active. Stay here to leave alone or step off to reach your teammate.",
      ["Go back", "cancelled"], ["Leave alone", "alone"]],
    alone: ["You extracted", "You kept your cargo. Your teammate didn’t make the pickup.",
      ["Try again", "pad"], ["Try a rescue", "bridge"]],
    cancelled: ["Pickup cancelled", "You left the pad empty. Help your teammate up, then make a fresh call.",
      ["Revive teammate", "together"], ["Start again", "pad"]],
    bridge: ["On the bridge", "Your teammate has a glove raised. Hold on to help them up.",
      ["Revive teammate", "together"], ["Start again", "pad"]],
    together: ["Back on the pad", "Both pilots are safe on the pad. You still need to call for pickup.",
      ["Call pickup", "home"], ["Start again", "pad"]],
    home: ["Crew extracted", "You kept the pad occupied until pickup. Both pilots made it out.",
      ["Start again", "pad"], ["Try leaving alone", "call"]]
  };
  function show(scene) {
    const [title, text, ...options] = scenes[scene];
    terminal.toggleAttribute("data-together", scene === "together" || scene === "home");
    terminal.toggleAttribute("data-away", scene === "bridge" || scene === "cancelled");
    terminal.toggleAttribute("data-running", scene === "call" || scene === "home");
    terminal.querySelector(".player").style.visibility = scene === "alone" ? "hidden" : "";
    controls.querySelector(".pickup-state").textContent = title;
    controls.querySelector(".pickup-feedback").textContent = text;
    actions.forEach((button, i) => {
      const [label, next] = options[i];
      button.textContent = label;
      button.onclick = () => show(next);
    });
  }
  show("pad");
  controls.hidden = false;
})();
