// The three positions illustrate a single radio link. No level data or voice input is needed.
(() => {
  const demo = document.querySelector("#relay-07 .receiver");
  if (!demo) return;
  const range = demo.querySelector(".radio-range");
  const jammer = demo.querySelector(".jammer-control");
  const uplink = demo.querySelector(".uplink-control");
  const pickup = demo.querySelector(".uplink-state");
  const waveform = demo.querySelector(".signal-scale");
  const bars = Array.from({ length: 53 }, () => waveform.appendChild(document.createElement("i")));
  const status = demo.querySelector(".radio-status");

  function render() {
    const position = range.querySelector(":checked").value;
    const jammed = demo.dataset.jammed === "true";
    const linked = demo.dataset.linked === "true";
    const distorted = jammed && position === "far";
    const message = distorted ? "“I’m … the pad. Can you … me?”" : "“I’m at the pad. Can you hear me?”";
    const state = distorted ? "Distorted" : "Clear";
    const map = jammed ? "Fog of war" : "Full map";
    const device = jammed ? "Jammer active" : "Jammer off";
    demo.dataset.range = position;
    demo.dataset.static = String(distorted);
    demo.querySelector(".transmission").textContent = message;
    demo.querySelector(".signal-state").textContent = state;
    demo.querySelector(".fog-status").textContent = map;
    demo.querySelector(".jammer-status").textContent = device;
    jammer.textContent = jammed ? "Disable jammer" : "Jammer off";
    uplink.textContent = linked ? "Uplink online" : "Restore uplink";
    pickup.textContent = linked ? "Pickup available" : "Pickup locked";
    jammer.setAttribute("aria-disabled", !jammed);
    uplink.setAttribute("aria-disabled", linked);
    status.textContent = state + " radio. " + message + " " + device + ". " + map + ". " + pickup.textContent + ".";

    bars.forEach((bar, i) => {
      const speech = Math.abs(Math.sin(i * .28) * Math.cos(i * 1.72));
      const dropout = distorted && ((i > 10 && i < 19) || (i > 32 && i < 43));
      bar.style.height = dropout ? "8%" : (14 + speech * 84) + "%";
      bar.style.opacity = dropout ? ".36" : "1";
    });
  }
  range.addEventListener("change", render);
  jammer.addEventListener("click", () => {
    if (demo.dataset.jammed === "false") return;
    demo.dataset.jammed = "false";
    render();
  });
  uplink.addEventListener("click", () => {
    if (demo.dataset.linked === "true") return;
    demo.dataset.linked = "true";
    render();
  });
  demo.querySelector(".radio-reset").addEventListener("click", () => {
    range.querySelector('[value="far"]').checked = true;
    demo.dataset.jammed = "true";
    demo.dataset.linked = "false";
    render();
  });
  render();
  demo.hidden = false;
})();
