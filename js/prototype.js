// Without scripting, all three stills and captions stay in the article.
(() => {
  // Keep links to retired test galleries and article sections useful.
  const previousSections = new Map([
    ["captures-bridge", "compare-starboard-gauss"], ["captures-instruments", "compare-wrist-map"],
    ["captures-encounters", "compare-crucible"], ["captures-recovery", "rescue"],
    ["debrief", "playtest"], ["interrupted", "playtest"], ["extraction", "relay-07"], ["loot", "captures-field"]
  ]);
  function followOldLink() {
    const target = previousSections.get(location.hash.slice(1));
    if (target) location.replace("#" + target);
  }
  followOldLink();
  window.addEventListener("hashchange", followOldLink);

  const player = document.querySelector("#shorts .short-player");
  if (!player) return;
  const choices = player.querySelector(".short-choices");
  const controls = player.querySelector(".short-controls");
  const toggle = controls.querySelector("button");
  const status = controls.querySelector("[role=status]");
  const clips = [...player.querySelectorAll("figure[data-gif]")].map(figure => ({
    figure,
    hash: "#" + figure.id,
    frame: figure.querySelector(".art-frame"),
    title: figure.querySelector("strong").textContent,
    seconds: parseFloat(figure.querySelector(".short-duration").textContent)
  }));
  if (!clips.length || clips.some(clip => !(clip.seconds > 0 && clip.seconds <= 8))) return;

  let current = clips[0];
  let active;
  let playNumber = 0;
  function update(action, message) {
    toggle.textContent = action;
    toggle.setAttribute("aria-label", action + " " + current.title);
    toggle.classList.toggle("is-playing", !!active);
    status.textContent = message;
  }

  function reset(action, message) {
    if (active) {
      const old = active;
      active = null;
      clearTimeout(old.timer);
      old.request.abort();
      old.image.remove();
      old.image.removeAttribute("src");
      if (old.url) URL.revokeObjectURL(old.url);
    }
    update(action, message);
  }

  function stop() {
    if (active) reset("Replay", "Stopped");
  }

  async function play() {
    if (document.hidden) return;
    const run = { image: new Image(), request: new AbortController() };
    active = run;
    update("Stop", "Loading…");
    const fail = () => {
      if (run === active) reset("Retry", "Couldn’t load this clip.");
    };
    run.timer = setTimeout(fail, 30000);
    try {
      // A new image URL starts each single-pass GIF at its first frame.
      const source = new URL(current.figure.dataset.gif, document.baseURI);
      if (source.protocol === "file:") {
        // Browsers restrict fetch() on local file previews.
        source.searchParams.set("play", ++playNumber);
      } else {
        const response = await fetch(source, { signal: run.request.signal, mode: "same-origin" });
        if (!response.ok) throw new Error("Clip unavailable");
        const blob = await response.blob();
        if (run !== active) return;
        run.url = URL.createObjectURL(blob);
      }
      run.image.alt = "";
      run.image.onerror = fail;
      run.image.onload = () => {
        if (run !== active) return;
        if (document.hidden || !player.isConnected) return stop();
        clearTimeout(run.timer);
        current.frame.style.setProperty("--play-time", current.seconds + "s");
        current.frame.append(run.image);
        update("Stop", "Playing");
        run.timer = setTimeout(() => {
          if (run === active) reset("Replay", "Finished");
        }, current.seconds * 1000);
      };
      run.image.src = run.url || source.href;
    } catch {
      fail();
    }
  }

  function select(clip) {
    current = clip;
    reset("Play", clip.title);
    clips.forEach(item => {
      item.button.setAttribute("aria-pressed", item === clip);
      item.figure.setAttribute("aria-hidden", item !== clip);
    });
  }

  clips.forEach(clip => {
    // Point all three deep links at the full player after enhancement.
    const anchor = document.createElement("span");
    anchor.className = "short-anchor";
    anchor.id = clip.figure.id;
    clip.figure.removeAttribute("id");
    player.prepend(anchor);
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-controls", "short-stage");
    const thumb = clip.frame.querySelector("img").cloneNode();
    thumb.alt = "";
    button.append(thumb, clip.figure.querySelector("strong").cloneNode(true),
      clip.figure.querySelector(".short-duration").cloneNode(true));
    button.addEventListener("click", () => {
      if (current === clip) return;
      select(clip);
      if (clips.some(item => item.hash === location.hash)) {
        history.replaceState(history.state, "", clip.hash);
      }
    });
    const item = document.createElement("div");
    item.className = "art-frame";
    item.append(button);
    choices.append(item);
    clip.button = button;
  });

  toggle.addEventListener("click", () => active ? stop() : play());
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide", stop);
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", stop);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); });
    observer.observe(player);
  }
  function followLink() {
    const linked = clips.find(item => item.hash === location.hash);
    if (linked) select(linked);
    else stop();
  }
  window.addEventListener("hashchange", followLink);
  select(clips.find(item => item.hash === location.hash) || current);
  player.classList.add("enhanced");
  choices.hidden = controls.hidden = false;
  document.querySelector("#shorts .short-hint").hidden = false;
})();
