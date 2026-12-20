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
  const leave = find(".run-leave");
  const restart = find(".run-reset");
  const clock = find(".relay-clock");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let timer;
  let flight;

  const keyType = () => keys.querySelector(":checked").value;
  const select = room => { plot.querySelector('[value="' + room + '"]').checked = true; };

  function setRadio(clear) {
    radio.textContent = clear ? "Radio clear" : "Radio switch";
    radioNote.textContent = clear ? "Bypass active. The planned radio link would now work at any distance. You still need the antenna to reveal the map and call for pickup." : initialRadio;
    mission.toggleAttribute("data-clear", clear);
    find(".signal-meter b").textContent = clear ? "On" : "Off";
  }

  // Compare all three cards before starting. The walkthrough uses the current charged key.
  function syncCard() {
    const { stage, result } = mission.dataset;
    const preview = stage === "ready";
    const collected = result === "shared";
    const used = collected || result === "radio";
    const disabled = !preview && (stage !== "bay" || collected);
    for (const input of keys.querySelectorAll("input")) input.disabled = !preview;
    if (disabled && document.activeElement === cardButton) next.focus();
    cardButton.disabled = disabled;
    cardButton.textContent = used ? (preview ? "Try again" : "Collected")
      : result === "open" ? "Collect 60" : keyType() === "bypass" ? "Clear radio" : "Open locker";
    if (!result) {
      cardStatus.textContent = disabled ? (mission.hasAttribute("data-online") && stage !== "linked" ? "Card unused" : "Use in service bay") : "Card equipped";
    }
    find(".gold-meter b").textContent = collected ? "60" : "0";
  }

  function resetCard() {
    delete mission.dataset.result;
    locker.textContent = "Credit locker";
    lockerNote.textContent = initialLocker;
    setRadio(false);
    syncCard();
  }

  function useCard() {
    const { stage, result } = mission.dataset;
    if (result === "shared" || result === "radio") {
      if (stage === "ready") resetCard();
      return;
    }
    if (keyType() === "bypass") {
      select("radio");
      setRadio(true);
      mission.dataset.result = "radio";
      cardStatus.textContent = "Radio clear · 1 charge spent";
    } else {
      select("locker");
      const cost = keyType() === "charged" ? "1 charge spent" : "No charge spent";
      if (!result) {
        mission.dataset.result = "open";
        locker.textContent = "Locker open";
        lockerNote.textContent = "The 60 credits are still in the locker. Any pilot can pick them up.";
        cardStatus.textContent = "Locker open · " + cost;
      } else {
        mission.dataset.result = "shared";
        locker.textContent = "Locker empty";
        lockerNote.textContent = "The crew has collected 60 credits. A successful extraction pays each pilot their share.";
        cardStatus.textContent = "60 collected · " + cost;
      }
    }
    if (stage === "bay") showBay();
    else syncCard();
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

  function stage(name, heading, hint, primary, secondary = "", exit = "") {
    mission.dataset.stage = name;
    find(".run-message strong").textContent = heading;
    find(".run-message span").textContent = hint;
    next.textContent = primary;
    for (const [button, label] of [[option, secondary], [leave, exit]]) {
      if (document.activeElement === button && !label) next.focus({ preventScroll: true });
      button.textContent = label;
      button.hidden = !label;
    }
    restart.hidden = name === "ready";
    syncCard();
  }

  function setUplink(online) {
    mission.toggleAttribute("data-online", online);
    find(".uplink-meter b").textContent = online ? "Online" : "Offline";
    find(".relay-hall span").textContent = online ? "Link active" : "Tune antenna";
  }

  function resetMission() {
    clearInterval(timer);
    clock.hidden = true;
    mission.removeAttribute("data-revived");
    find(".relay-sample span").textContent = "Resurrection room";
    keys.querySelector('[value="charged"]').checked = true;
    setUplink(false);
    resetCard();
    stage("ready", "Classic walkthrough", "Head for the antenna or visit the service bay first.", "Start run", "Bay first");
    move("pad", pad);
  }

  function approach(...route) {
    move("junction", ...route, [31, 55]);
    stage("sentry", "Sentry lock", "The beam’s on you. Duck behind the barrier.", "Take cover");
  }

  function showBay() {
    const cleared = mission.hasAttribute("data-clear");
    const collected = mission.dataset.result === "shared";
    const open = mission.dataset.result === "open";
    const onward = mission.hasAttribute("data-online") ? "Back to pad" : "To junction";
    const label = cleared ? "Radio clear" : "Service bay";
    const hint = collected ? "60 team credits collected. Extract to get paid."
      : open ? "The key worked. All 60 credits are still inside."
      : cleared ? "The locker holds 60 credits. Opening it costs one charge."
      : "The radio switch is free. Only the locker needs a key.";
    stage("bay", label, hint, collected ? onward : open ? "Collect 60" : "Open locker",
      cleared ? "" : "Clear radio", collected ? "" : onward);
  }

  function atPad(...route) {
    move("pad", ...route, pad);
    stage("pad", "Landing pad", "Start the 8-second demo countdown. Stay inside to extract.", "Start extraction");
  }

  function extract() {
    stage("countdown", "Extracting", "You’re the last defender. Step off to cancel the call.", "Leave pad");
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
        "Your crew brought home 60 credits. Each pilot gets their share." : "You made it home. The locker credits stayed behind.", "Run again");
    }
    timer = setInterval(tick, 100);
    tick();
  }

  function leaveBay() {
    const left = plot.clientWidth <= 27 * parseFloat(getComputedStyle(document.documentElement).fontSize) ? 9.3 : 15.3;
    const route = [bay, [50, 17], [left, 17], [left, 55]];
    if (mission.hasAttribute("data-online")) atPad(...route);
    else approach(...route);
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
        if (alternate) {
          move("radio", pad, [left, 55], [left, 17], [50, 17], bay);
          showBay();
        } else approach(pad, [15, 55]);
        break;
      case "sentry":
        move("junction", [31, 55], cover);
        stage("cover", "Shot blocked", "Push on or use a free slot to carry a fallen pilot’s sample.", "Relay hall", "Carry sample");
        break;
      case "sample":
        find(".relay-sample span").textContent = "Repair needed";
        stage("repair", "Sample delivered", "Use both hands to line up the two repair pins.", "Align both pins");
        break;
      case "repair":
        mission.setAttribute("data-revived", "");
        find(".relay-sample span").textContent = "Pilot restored";
        move("junction", [47, 80], cover);
        stage("revived", "Back at full health", "Your teammate has used their one resurrection this mission.", "Relay hall");
        break;
      case "revived":
      case "cover":
        if (alternate) {
          move("sample", cover, [47, 67], [47, 80]);
          stage("sample", "Sample station", "Fit the sample into the socket to start the repair.", "Deliver sample");
          break;
        }
        move("hall", cover, [47, 55], [83, 55], hall);
        stage("dial-one", "Weak signal", "Turn the first dial until the signal rises.", "Tune dial 1");
        break;
      case "dial-one":
        stage("dial-two", "Signal rising", "Hold the first dial steady. Turn the second to find the peak.", "Tune dial 2");
        break;
      case "dial-two":
        stage("peak", "Peak signal", "Both dials are aligned. Lock the bearing to restore the uplink.", "Lock bearing");
        break;
      case "peak":
        setUplink(true);
        stage("linked", "Uplink restored", "Full map and all living pilots visible. Call for pickup at the pad.", "Direct route",
          mission.hasAttribute("data-clear") && mission.dataset.result === "shared" ? "" : "Service bay");
        break;
      case "linked":
        if (alternate) {
          move("locker", hall, [right, 55], [right, 17], [50, 17], bay);
          showBay();
        } else atPad(hall, [83, 55], [15, 55]);
        break;
      case "bay":
        if (alternate) {
          select("radio");
          setRadio(true);
          showBay();
        } else if (mission.dataset.result !== "shared") {
          useCard();
        } else leaveBay();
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
  leave.addEventListener("click", leaveBay);
  restart.addEventListener("click", () => {
    resetMission();
    next.focus({ preventScroll: true });
  });

  resetMission();
  for (const element of [run, trial, pilot, find(".relay-hud"), find(".relay-reader")]) element.hidden = false;
})();
