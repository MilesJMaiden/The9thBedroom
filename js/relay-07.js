// Illustrative radio for the concept gallery. The dial blends the stills with static.
(() => {
  const radio = document.querySelector(".receiver");
  const dial = radio.querySelector("input");
  const scale = radio.querySelector(".signal-scale");
  const image = radio.querySelector("img");
  const channels = [...radio.querySelectorAll(".channels button")];
  const signals = [
    ["launch", "Launch bay", "“Can you hear me in the other pod?”", "Three pilots crossing the launch bay."],
    ["rescue-look-up", "Flooded tunnel", "“I’m down in the tunnel. Can you see my light?”", image.alt],
    ["rescue-the-last-step", "Landing pad", "“We’re both here. You can call it in.”", "A pilot helps a teammate onto the pad."]
  ];
  const bars = Array.from({ length: 49 }, () => scale.appendChild(document.createElement("i")));
  let last;
  function tune() {
    const position = dial.valueAsNumber / 100;
    const index = Math.round(position * (signals.length - 1));
    const [file, title, caption, alt] = signals[index];
    const noise = Math.abs(position * (signals.length - 1) - index) * 2;
    const clear = noise < .1;
    const name = channels[index].textContent;
    dial.setAttribute("aria-valuetext", name + (clear ? ", clear" : ", static"));
    scale.style.setProperty("--tuning", dial.value + "%");
    radio.classList.toggle("tuned", clear && last !== undefined);
    radio.style.setProperty("--noise", noise);
    image.style.opacity = 1 - noise * .8;
    bars.forEach((bar, i) => {
      const distance = Math.abs(i / (bars.length - 1) - position);
      const strength = Math.abs(Math.cos(i * 5 + position * 7)) / (1 + distance * 7);
      bar.style.height = 6 + strength * 94 + "%";
    });
    if (last === index) return;
    last = index;
    channels.forEach((button, i) => button.setAttribute("aria-pressed", i === index));
    image.src = "../images/preview/stella-heroes-" + file + ".webp";
    image.alt = alt;
    radio.querySelector("h3").textContent = title;
    radio.querySelector("p").textContent = caption;
  }
  channels.forEach((button, index) => button.addEventListener("click", () => {
    dial.value = index * 100 / (signals.length - 1);
    tune();
  }));
  dial.addEventListener("input", tune);
  tune();
  radio.querySelector(".receiver-panel").hidden = false;
  document.querySelector("#relay-07 .radio-hint").hidden = false;
})();
