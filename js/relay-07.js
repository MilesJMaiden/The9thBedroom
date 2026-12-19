// Standalone preview. The timing and equipment are illustrative, and choices stay on this page.
(() => {
  const mission = document.getElementById("relay-07");
  const find = selector => mission.querySelector(selector);
  const plot = find(".relay-plot");
  const trial = find(".relay-trial");
  const cardButton = find(".relay-trial button");
  const cardStatus = find('.relay-trial [role="status"]');
  const keys = find(".relay-options");
  const locker = find(".relay-locker span");
  const radio = find(".relay-switch span");
  const lockerNote = find("#locker-note");
  const radioNote = find("#radio-note");
  const initialLocker = lockerNote.textContent;
  const initialRadio = radioNote.textContent;
  const run = find(".relay-run");
  const pilot = find(".relay-pilot");
  const next = find(".run-next");
  const option = find(".run-option");
  const restart = find(".run-reset");
  const clock = find(".relay-clock");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let timer;
  let flight;

  const keyType = () => keys.querySelector(":checked").value;
  const select = room => { plot.querySelector('[value="' + room + '"]').checked = true; };

  function setRadio(clear) {
    radio.textContent = clear ? "Radio clear" : "Radio switch";
    radioNote.textContent = clear ? "The crew can hear each other clearly on the way back to the pad." : initialRadio;
    mission.toggleAttribute("data-clear", clear);
    find(".signal-meter b").textContent = clear ? "Clear" : "Static";
  }

  function cardState(result, label, status) {
    if (result) mission.dataset.result = result;
    else delete mission.dataset.result;
    cardButton.textContent = label;
    cardStatus.textContent = status;
    find(".gold-meter b").textContent = result === "shared" ? "Shared" : "Empty";
    syncCard();
    if (mission.dataset.stage === "bay") showBay();
    if (mission.dataset.stage === "linked") showRoutes();
  }

  // Before a run the reader is a standalone sandbox. A run keeps its own outcome.
  function syncCard() {
    const { stage, result } = mission.dataset;
    const preview = stage === "ready";
    const bypass = keyType() === "bypass";
    const onReturn = ["pad", "countdown", "outside", "done"].includes(stage);
    const usable = stage === "bay" || (bypass && stage === "linked");
    cardButton.disabled = !preview && (!usable || result === "shared" || result === "radio");
    for (const input of keys.querySelectorAll("input")) {
      input.disabled = !preview && Boolean(result || stage === "bay" || onReturn);
    }
    if (!result) {
      cardStatus.textContent = cardButton.disabled ?
        (onReturn ? "Card unused" :
          bypass ? "Use at relay hall" : "Use in service bay") : "Card equipped";
    } else if (!preview && result !== "open") {
      cardButton.textContent = result === "shared" ? "Gold shared" : "Radio clear";
    }
  }

  function resetCard() {
    locker.textContent = "Gold locker";
    lockerNote.textContent = initialLocker;
    setRadio(false);
    cardState("", keyType() === "bypass" ? "Bypass switch" : "Open locker", "Card equipped");
  }

  function useCard() {
    const key = keyType();
    const result = mission.dataset.result;
    if (result === "shared" || result === "radio") {
      resetCard();
      return;
    }
    if (key === "bypass") {
      select("radio");
      setRadio(true);
      cardState("radio", "Try again", "Radio clear · 1 charge spent");
      return;
    }

    select("locker");
    const cost = key === "charged" ? "1 charge spent" : "No charge spent";
    if (!result) {
      locker.textContent = "Locker open";
      lockerNote.textContent = "The locker is open. The gold stays inside until someone picks it up.";
      cardState("open", "Collect gold", "Locker open · " + cost);
    } else {
      locker.textContent = "Gold taken";
      lockerNote.textContent = "The gold is in the team pool. The locker is empty, so another player can’t collect it twice.";
      cardState("shared", "Try again", "Gold shared · " + cost);
    }
  }

  // Waypoints are percentages of the diagram. Follow the corners of the mobile detour too.
  const pad = [6.4, 32], cover = [42, 67], hall = [94, 75], bay = [49.6, 32];
  function move(room, ...route) {
    select(room);
    const frames = route.map(([x, y]) => ({ left: x + "%", top: y + "%" }));
    flight?.cancel();
    Object.assign(pilot.style, frames.at(-1));
    if (frames.length > 1 && !reducedMotion.matches) {
      flight = pilot.animate(frames, { duration: 240 * frames.length, easing: "ease-in-out" });
    }
  }

  function stage(name, heading, hint, primary, secondary = "") {
    mission.dataset.stage = name;
    find(".run-message strong").textContent = heading;
    find(".run-message span").textContent = hint;
    next.textContent = primary;
    option.textContent = secondary;
    if (document.activeElement === option && !secondary) next.focus({ preventScroll: true });
    option.hidden = !secondary;
    restart.hidden = name === "ready";
    syncCard();
    const online = !["ready", "sentry", "cover", "sample", "revived"].includes(name);
    mission.toggleAttribute("data-online", online);
    find(".uplink-meter b").textContent = online ? "Online" : "Offline";
    find(".relay-hall span").textContent = online ? "Link active" : "Restore uplink";
  }

  function resetMission() {
    clearInterval(timer);
    clock.hidden = true;
    mission.removeAttribute("data-revived");
    find(".relay-sample span").textContent = "Resurrection room";
    stage("ready", "Mission preview", "Get past the Sentry and restore the uplink.", "Start run");
    resetCard();
    move("pad", pad);
  }

  function showRoutes() {
    if (mission.hasAttribute("data-clear")) {
      stage("linked", "Radio clear", "The signal is clear. You can skip the service bay.", "Back to pad");
    } else if (keyType() === "bypass") {
      stage("linked", "Uplink restored", "Spend a charge to clear the radio or return with static.", "Bypass switch", "Direct route");
    } else {
      stage("linked", "Uplink restored", "Go straight back or risk the detour for loot.", "Direct route", "Service bay");
    }
  }

  function showBay() {
    const cleared = mission.hasAttribute("data-clear");
    const shared = mission.dataset.result === "shared";
    const hint = cleared ? "The radio is clear. Head back to the landing pad."
      : shared ? "Gold secured. Use the switch to clear the radio."
      : mission.dataset.result === "open" ? "Pick up the gold before you leave."
      : "Use your card or skip the loot and head back.";
    stage("bay", "Service bay", hint, cleared ? "Back to pad" : shared ? "Clear radio" : cardButton.textContent,
      cleared ? "" : "Back to pad");
  }

  function atPad(...route) {
    move("pad", ...route, pad);
    stage("pad", "Landing pad", "Start the 8-second demo countdown. Stay inside to extract.", "Start extraction");
  }

  function extract() {
    stage("countdown", "Extracting", "Leaving the pad now cancels the countdown.", "Leave pad");
    const duration = 8000; // Demo only. Gameplay tuning is still open.
    const finish = performance.now() + duration;
    clock.hidden = false;
    function tick() {
      const remaining = Math.max(0, finish - performance.now());
      const label = Math.ceil(remaining / 1000) + "s";
      if (clock.textContent !== label) clock.textContent = label;
      clock.style.setProperty("--progress", (1 - remaining / duration) * 100 + "%");
      if (remaining > 0) return;
      clearInterval(timer);
      clock.hidden = true;
      stage("done", "Extraction complete", mission.dataset.result === "shared" ?
        "The crew made it out with the gold." : "Uplink restored. The crew made it home.", "Run again");
    }
    timer = setInterval(tick, 100);
    tick();
  }

  function advance(alternate) {
    const narrow = plot.clientWidth <= 27 * parseFloat(getComputedStyle(document.documentElement).fontSize);
    const right = narrow ? 90.7 : 83.4;
    const left = narrow ? 9.3 : 15.3;
    switch (mission.dataset.stage) {
      case "done":
      case "ready":
        resetMission();
        if (plot.getBoundingClientRect().bottom > window.innerHeight) {
          run.scrollIntoView({ block: "start" });
        }
        move("junction", pad, [15, 55], [31, 55]);
        stage("sentry", "Sentry lock", "The Scout marked a Sentry. Get behind the barrier.", "Take cover");
        break;
      case "sentry":
        move("junction", [31, 55], cover);
        stage("cover", "Shot blocked", "Push on, or take a fallen pilot’s sample to the station.", "Restore uplink", "Rescue pilot");
        break;
      case "sample":
        mission.setAttribute("data-revived", "");
        find(".relay-sample span").textContent = "Pilot revived";
        move("junction", [47, 80], cover);
        stage("revived", "Pilot revived", "Your teammate is back. Restore the uplink together.", "Restore uplink");
        break;
      case "revived":
      case "cover":
        if (alternate) {
          move("sample", cover, [47, 67], [47, 80]);
          stage("sample", "Sample station", "Deliver the sample to bring your teammate back.", "Revive pilot");
          break;
        }
        move("hall", cover, [47, 55], [83, 55], hall);
        showRoutes();
        break;
      case "linked":
        if (keyType() === "bypass" && !alternate && !mission.hasAttribute("data-clear")) {
          useCard();
          break;
        }
        if (!alternate || keyType() === "bypass") {
          atPad(hall, [83, 55], [15, 55]);
          break;
        }
        move("locker", hall, [right, 55], [right, 17], [50, 17], bay);
        showBay();
        break;
      case "bay":
        if (alternate || mission.hasAttribute("data-clear")) {
          atPad(bay, [50, 17], [left, 17], [left, 55]);
        } else if (mission.dataset.result === "shared") {
          select("radio");
          setRadio(true);
          showBay();
        } else useCard();
        break;
      case "pad":
        extract();
        break;
      case "countdown":
        clearInterval(timer);
        clock.hidden = true;
        move("junction", pad, [15, 55], [42, 55], cover);
        stage("outside", "Extraction stopped", "The pad is empty. Return to start a fresh countdown.", "Return to pad");
        break;
      case "outside":
        atPad(cover, [42, 55], [15, 55]);
        break;
    }
  }

  keys.addEventListener("change", () => {
    resetCard();
    select(keyType() === "bypass" ? "radio" : "locker");
  });
  cardButton.addEventListener("click", useCard);
  next.addEventListener("click", () => advance(false));
  option.addEventListener("click", () => advance(true));
  restart.addEventListener("click", () => {
    resetMission();
    next.focus({ preventScroll: true });
  });

  resetMission();
  for (const element of [run, trial, pilot, find(".relay-hud"), find(".relay-reader")]) element.hidden = false;
})();
