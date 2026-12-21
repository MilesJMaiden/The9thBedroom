// A schematic of the Classic route. Interactions stay in the browser.
(() => {
  const mission = document.getElementById("relay-07");
  const find = selector => mission.querySelector(selector);
  const plot = find(".relay-plot");
  const pilot = find(".relay-pilot");
  const run = find(".relay-run");
  const next = find(".run-next");
  const option = find(".run-option");
  const leave = find(".run-leave");
  const restart = find(".run-reset");
  const time = find(".relay-clock");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 1090px)");
  const instruments = find(".relay-keys");
  const panel = find(".tuning");
  const reader = find(".locker-panel");
  const dials = [...panel.querySelectorAll("input")];
  const rails = find(".repair-rails");
  const pins = [...rails.querySelectorAll("input")];
  let flight;

  // Keep the active instrument next to its button on narrow screens.
  function arrange() {
    const stage = mission.dataset.stage;
    if (panel.parentElement !== instruments) instruments.prepend(panel);
    if (reader.parentElement !== instruments) instruments.append(reader);
    if (!compact.matches) return;
    const active = stage === "tune" ? panel : stage === "bay" ? reader : null;
    if (active) find(".run-controls").before(active);
  }
  compact.addEventListener("change", arrange);

  const pad = [6.4, 32], cover = [42, 67], hall = [94, 75], bay = [49.6, 32];
  const select = room => { plot.querySelector('[value="' + room + '"]').checked = true; };
  function move(room, ...route) {
    select(room);
    const frames = route.map(([x, y]) => ({ left: x + "%", top: y + "%" }));
    flight?.cancel();
    Object.assign(pilot.style, frames.at(-1));
    if (frames.length > 1 && !reducedMotion.matches) {
      flight = pilot.animate(frames, { duration: 210 * frames.length, easing: "ease-in-out" });
    }
  }

  // AntennaAlignment and RelayMissionNode use a 240° sweep and a 0.035 tolerance.
  function tune() {
    const errors = dials.map((dial, i) => {
      const setting = dial.valueAsNumber;
      const error = setting - (i === 0 ? 70 : 35);
      const aligned = Math.abs(error) <= 3.5;
      dial.parentElement.classList.toggle("aligned", aligned);
      dial.parentElement.style.setProperty("--angle", (setting - 50) * 2.4 + "deg");
      dial.setAttribute("aria-valuetext", setting + "% · " + (aligned ? "in range" : error > 0 ? "lower" : "higher"));
      return error;
    });
    const strength = Math.round(100 / (1 + 4 * Math.hypot(...errors) / 100)) + "%";
    panel.style.setProperty("--signal", strength);
    find(".tune-value").textContent = strength;
    const axis = errors.findIndex(error => Math.abs(error) > 3.5);
    const ready = axis === -1;
    const active = mission.dataset.stage === "tune";
    const locked = mission.hasAttribute("data-online");
    dials.forEach(dial => dial.disabled = !active);
    const hint = locked ? "Bearing locked" : !active ? "Tune in the relay hall" : ready ? "Both dials in range" :
      (errors[axis] > 0 ? "Decrease " : "Increase ") + (axis === 0 ? "azimuth" : "elevation");
    const help = find("#dial-help");
    if (help.textContent !== hint) help.textContent = hint;
    next.disabled = active && !ready;
  }
  dials.forEach(dial => {
    dial.addEventListener("input", tune);
    dial.addEventListener("keydown", event => {
      if (event.key === "Enter" && !next.disabled) next.click();
    });
  });

  // SO_RecoveryRoom. The web sliders hold their positions for touch and keyboard users.
  let alignment;
  function checkPins() {
    clearTimeout(alignment);
    next.disabled = true;
    const hints = pins.map((pin, index) => {
      const error = pin.valueAsNumber - (index ? 36 : 72);
      const aligned = Math.abs(error) <= 10.5;
      pin.parentElement.classList.toggle("aligned", aligned);
      const hint = aligned ? "in range" : error < 0 ? "raise" : "lower";
      pin.setAttribute("aria-valuetext", pin.value + "% · " + hint);
      return aligned ? "" : (error < 0 ? "Raise " : "Lower ") + (index ? "right pin" : "left pin");
    });
    const prompt = find("#pin-hint");
    const hint = hints.find(Boolean) || "Hold steady";
    if (prompt.textContent !== hint) prompt.textContent = hint;
    if (!hints.some(Boolean)) {
      alignment = setTimeout(() => {
        prompt.textContent = "Both pins aligned";
        next.disabled = false;
      }, 180);
    }
  }
  pins.forEach(pin => pin.addEventListener("input", checkPins));

  function show(stage, title, hint, primary, secondary = "", exit = "") {
    mission.dataset.stage = stage;
    find(".run-message strong").textContent = title;
    find(".run-message span").textContent = hint;
    next.textContent = primary;
    for (const [button, label] of [[option, secondary], [leave, exit]]) {
      if (!label && document.activeElement === button) next.focus({ preventScroll: true });
      button.textContent = label;
      button.hidden = !label;
    }
    restart.hidden = stage === "ready";
    time.hidden = stage !== "countdown";
    const result = mission.dataset.result;
    const spent = result === "open" || result === "shared";
    find(".charge-count").textContent = spent ? "1 charge" : "2 charges";
    find(".card-state").textContent = ({
      mounted: "Mounted · Ready to open",
      open: "Open · 60 credits inside",
      shared: "Empty · Credits collected"
    })[result] || "Locked · Mount keycard first";
    find(".relay-locker span").textContent = result === "open" ? "Locker open" :
      result === "shared" ? "Collected" : result === "mounted" ? "Mounted" : "Credit locker";
    find(".gold-meter b").textContent = result === "shared" ? "60" : "0";
    const clear = mission.hasAttribute("data-clear");
    find(".signal-meter b").textContent = clear ? "On" : "Off";
    find(".relay-switch span").textContent = clear ? "Radio clear" : "Radio switch";
    const online = mission.hasAttribute("data-online");
    find(".uplink-meter b").textContent = online ? "Online" : "Offline";
    find(".relay-hall span").textContent = online ? "Link active" : "Tune antenna";
    arrange();
    tune();
    clearTimeout(alignment);
    rails.hidden = stage !== "repair";
    if (stage === "repair") {
      pins.forEach(pin => pin.value = 0);
      checkPins();
      pins[0].focus({ preventScroll: true });
      run.scrollIntoView({ block: "nearest" });
    }
    if (stage === "tune") dials[0].focus({ preventScroll: true });
  }

  const clock = pickupClock((seconds, fraction) => {
    time.textContent = Math.ceil(seconds) + "s";
    time.style.setProperty("--progress", (1 - fraction) * 100 + "%");
  }, () => {
    const credits = mission.dataset.result === "shared" ? 60 : 0;
    show("done", "Extracted", "Team credits · " + credits, "New run");
  });

  function resetMission() {
    clock.restart();
    for (const flag of ["online", "clear", "revived", "result"]) delete mission.dataset[flag];
    find(".relay-sample span").textContent = "Crew Recovery";
    dials.forEach(dial => dial.value = 50);
    show("ready", "Landing pad", "Restore the uplink.", "To junction", "Service bay");
    move("pad", pad);
  }

  function approach(...route) {
    move("junction", ...route, [31, 55]);
    show("sentry", "Sentry aiming", "Break line of sight.", "Take cover");
  }

  function showBay() {
    const result = mission.dataset.result;
    const onward = mission.hasAttribute("data-online") ? "To pad" : "To junction";
    const action = { mounted: "Open locker", open: "Collect 60", shared: onward }[result] || "Mount card";
    const clear = mission.hasAttribute("data-clear");
    show("bay", "Service bay", clear ? "Bypass active" : "Bypass uses no charge.",
      action, clear ? "" : "Clear radio", result === "shared" ? "" : onward);
  }

  function atPad(...route) {
    move("pad", ...route, pad);
    show("pad", "Landing pad", "Pickup takes 10 seconds.", "Call pilot");
  }

  function counting() {
    show("countdown", "Pickup active", "Resets left · " + clock.remaining, "Leave pad",
      clock.remaining ? "Reset timer" : "");
  }

  function leaveBay() {
    const left = narrow() ? 9.3 : 15.3;
    const route = [bay, [50, 17], [left, 17], [left, 55]];
    if (mission.hasAttribute("data-online")) atPad(...route);
    else approach(...route);
  }
  const narrow = () => plot.clientWidth <= 27 * parseFloat(getComputedStyle(document.documentElement).fontSize);

  function advance(alternate) {
    const right = narrow() ? 90.7 : 83.4;
    const left = narrow() ? 9.3 : 15.3;
    switch (mission.dataset.stage) {
      case "done":
        resetMission();
        break;
      case "ready":
        if (alternate) {
          move("radio", pad, [left, 55], [left, 17], [50, 17], bay);
          showBay();
        } else approach(pad, [15, 55]);
        break;
      case "sentry":
        move("junction", [31, 55], cover);
        show("cover", "Behind cover", "Shot blocked.", "Relay hall", "Carry sample");
        break;
      case "sample":
        show("repair", "Sample inserted", "Slide both pins into the green bands.", "Return pilot");
        break;
      case "repair":
        mission.setAttribute("data-revived", "");
        find(".relay-sample span").textContent = "Pilot restored";
        move("junction", [47, 80], cover);
        show("revived", "Pilot restored", "Full health · No shield", "Relay hall");
        break;
      case "revived":
      case "cover":
        if (alternate) {
          move("sample", cover, [47, 67], [47, 80]);
          show("sample", "Crew Recovery", "One slot occupied.", "Insert sample");
          break;
        }
        move("hall", cover, [47, 55], [83, 55], hall);
        show("tune", "Relay hall", "Adjust both sliders.", "Lock bearing");
        if (run.getBoundingClientRect().top < 120 || run.getBoundingClientRect().bottom > innerHeight) {
          run.scrollIntoView({ block: "start" });
        }
        break;
      case "tune":
        if (next.disabled) return;
        mission.setAttribute("data-online", "");
        show("linked", "Uplink online", "Pickup available.", "To pad",
          mission.hasAttribute("data-clear") && mission.dataset.result === "shared" ? "" : "Service bay");
        next.focus({ preventScroll: true });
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
          mission.setAttribute("data-clear", "");
        } else {
          if (mission.dataset.result === "shared") return leaveBay();
          select("locker");
          mission.dataset.result = { mounted: "open", open: "shared" }[mission.dataset.result] || "mounted";
        }
        showBay();
        break;
      case "pad":
        clock.call();
        counting();
        break;
      case "countdown":
        if (clock.expired()) return;
        if (alternate) {
          clock.reset();
          if (clock.running) counting();
          break;
        }
        clock.cancel();
        move("junction", pad, [15, 55], [42, 55], cover);
        show("outside", "Pickup cancelled", "Pad empty.", "Return to pad");
        break;
      case "outside":
        atPad(cover, [42, 55], [15, 55]);
        break;
    }
  }
  next.addEventListener("click", () => advance(false));
  option.addEventListener("click", () => advance(true));
  leave.addEventListener("click", leaveBay);
  restart.addEventListener("click", () => {
    resetMission();
    next.focus({ preventScroll: true });
  });
  for (const el of [run, pilot, instruments, find(".relay-hud")]) el.hidden = false;
  resetMission();
})();
