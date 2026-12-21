// Group desktop captures in threes. Keep every full-size link available to the viewer.
(() => {
  const bar = document.querySelector(".capture-bar");
  const shots = [...document.querySelectorAll(".prototype-shots figure")];
  const buttons = [...bar.querySelectorAll("button")];
  const perGroup = 3;
  function show(group) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", i === group));
    shots.forEach((shot, i) => shot.classList.toggle("offscreen-shot", Math.floor(i / perGroup) !== group));
    const start = group * perGroup;
    bar.querySelector("[role=status]").textContent = (start + 1) + "–" + (start + perGroup) + " / " + shots.length;
  }
  buttons.forEach((button, i) => button.addEventListener("click", () => show(i)));
  function followLink() {
    const group = buttons.findIndex(button => "#" + button.id === location.hash);
    if (group >= 0) show(group);
  }
  show(0);
  followLink();
  window.addEventListener("hashchange", followLink);
  bar.hidden = false;
})();
