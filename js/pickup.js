// A story choice for the two pilot markers, independent of the game clock.
(() => {
  const terminal = document.querySelector(".terminal");
  const controls = terminal.querySelector(".pickup-controls");
  const actions = controls.querySelectorAll("button");
  const scenes = {
    pad: ["On the pad", "Your radio crackles. “I’m still out here.”",
      ["Go back", "bridge"], ["Call pickup", "call"]],
    call: ["Pickup called", "Your teammate is out of sight. There’s still time to go back.",
      ["Go back", "bridge"], ["Leave alone", "alone"]],
    alone: ["Flying solo", "You made it out. The other pilot is still on the bridge.",
      ["Try again", "pad"], ["See the rescue", "bridge"]],
    bridge: ["On the bridge", "You find your teammate hurt but conscious. They reach for you.",
      ["Help them back", "together"], ["Start again", "pad"]],
    together: ["Crew together", "You’re both back on the pad. Your teammate gives you a nod.",
      ["Call pickup", "home"], ["Start again", "pad"]],
    home: ["Both aboard", "The doors close behind you. This time, nobody is missing.",
      ["Start again", "pad"], ["Try going solo", "call"]]
  };
  function show(scene) {
    const [title, text, ...options] = scenes[scene];
    terminal.toggleAttribute("data-together", scene === "together" || scene === "home");
    terminal.toggleAttribute("data-away", scene === "bridge");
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
