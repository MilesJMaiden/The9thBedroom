// Each route rejoins the crew at the pad. Keep the other route available on replay.
(() => {
  const gallery = document.querySelector(".rescue-story");
  const scenes = [...gallery.querySelectorAll('input[name="rescue-scene"]')];
  const art = gallery.querySelector(".story-art");
  const actions = gallery.querySelector(".story-actions");
  const routes = {
    "go-back": [["Reach them in time", "look-up"], ["Arrive too late", "still-here"]],
    "look-up": [["Take their hand", "the-last-step"], ["What if help comes late?", "still-here"]],
    "still-here": [["Follow the sample", "through-the-glass"], ["Try the hand rescue", "look-up"]],
    "through-the-glass": [["Return to the pad", "the-last-step"], ["Revisit the CCTV room", "still-here"]]
  };
  let alternate = "still-here";
  const current = () => scenes.find(scene => scene.checked);

  function updateChoices() {
    const scene = current().value;
    if (scene === "look-up") alternate = "still-here";
    if (scene === "still-here" || scene === "through-the-glass") alternate = "look-up";
    const choices = scene === "the-last-step" ?
      [["Start again", "go-back"], ["Take the other route", alternate]] : routes[scene];
    choices.forEach(([label, target], index) => {
      const button = actions.children[index];
      button.textContent = label;
      button.dataset.target = target;
    });
  }

  function changeScene() {
    updateChoices();
    // Reveal a clipped painting without moving the reader away from the controls on small screens.
    const inset = parseFloat(getComputedStyle(gallery).scrollMarginTop);
    if (gallery.offsetHeight + inset <= innerHeight) gallery.scrollIntoView({ block: "nearest" });
  }

  function select(scene) {
    const focus = document.activeElement;
    scene.checked = true;
    changeScene();
    if (scenes.includes(focus)) scene.focus({ preventScroll: true });
    if (focus.matches(".story-art a")) {
      art.querySelector('[data-scene="' + scene.value + '"]').focus({ preventScroll: true });
    }
  }

  function step(direction) {
    const index = scenes.indexOf(current());
    select(scenes[(index + direction + scenes.length) % scenes.length]);
  }

  gallery.addEventListener("change", changeScene);
  document.querySelector('#return a[href="#rescue-gallery"]').addEventListener("click", () => {
    scenes[0].checked = true;
    updateChoices();
  });
  actions.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) select(scenes.find(scene => scene.value === button.dataset.target));
  });
  gallery.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    } else if (/^[1-5]$/.test(event.key)) {
      select(scenes[Number(event.key) - 1]);
    }
  });

  updateChoices();
  actions.hidden = false;
  enableSwipe(art, step);
})();
