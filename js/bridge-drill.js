// Each point is a detail in the illustration, in percentages of its width and height.
(() => {
  const bridge = document.querySelector(".bridge");
  const marker = bridge.querySelector(".bridge-target");
  const button = bridge.querySelector(".guide-panel button");
  const views = [
    [70, 41, "Planet", "The planet fills the lower half of the canopy. Look higher for the station."],
    [41, 14, "Docking ring", "The ring marks the station. Something smaller is moving below it."],
    [50, 26, "Boarding craft", "The two orange thrusters belong to a boarding craft heading for your ship."]
  ];
  let index = 0;
  button.hidden = false;
  button.addEventListener("click", () => {
    const [x, y, title, text] = views[index];
    marker.style.left = x + "%";
    marker.style.top = y + "%";
    marker.hidden = false;
    bridge.querySelector("h3").textContent = title;
    bridge.querySelector("p").textContent = text;
    index = (index + 1) % views.length;
    button.textContent = index ? "Next signal" : "Scan again";
  });
})();
