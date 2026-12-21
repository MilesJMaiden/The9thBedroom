// Relay 07 uses SO_PreviewExtractionCountdown. An empty pad cancels the call
// without spending a manual reset. Both web examples use this clock.
function pickupClock(draw, finish) {
  const duration = 10000;
  let deadline, timer, resets;

  function tick() {
    const left = Math.max(0, deadline - performance.now());
    draw(left / 1000, left / duration, resets);
    if (left > 0) return;
    clearInterval(timer);
    timer = null;
    finish();
  }
  function cancel() {
    clearInterval(timer);
    timer = null;
    draw(10, 1, resets);
  }
  return {
    get running() { return Boolean(timer); },
    get remaining() { return resets; },
    // A late click can arrive between the deadline and the next display tick.
    expired() {
      if (!timer || performance.now() < deadline) return false;
      tick();
      return true;
    },
    restart() {
      resets = 2;
      cancel();
    },
    call() {
      if (timer) return;
      deadline = performance.now() + duration;
      timer = setInterval(tick, 50);
      tick();
    },
    reset() {
      if (!timer || !resets) return;
      if (performance.now() >= deadline) return tick();
      resets--;
      deadline = performance.now() + duration;
      tick();
    },
    cancel
  };
}

(() => {
  const panel = document.querySelector(".terminal .pickup-controls");
  if (!panel) return;
  const diagram = panel.closest(".terminal");
  const find = s => panel.querySelector(s);
  const call = find(".call-pilot");
  const reset = find(".reset-pilot");
  const self = find(".move-self");
  const crew = find(".move-crew");
  const time = find(".pickup-time");
  let inside, teammate, done;

  const clock = pickupClock((seconds, fraction, resets) => {
    time.textContent = (Math.ceil(seconds * 10) / 10).toFixed(1) + " s";
    panel.style.setProperty("--remaining", fraction * 100 + "%");
    find("#resets").textContent = resets;
  }, () => {
    done = true;
    render(inside && teammate ? "Both pilots extracted." : inside ? "You extracted alone." : "Only your teammate extracted.");
  });

  function render(note) {
    diagram.toggleAttribute("data-away", !inside);
    diagram.toggleAttribute("data-together", teammate);
    diagram.toggleAttribute("data-running", clock.running);
    find("#occupants").textContent = Number(inside) + Number(teammate) + " / 2";
    call.textContent = done ? "Try again" : "Call pilot";
    call.disabled = !done && (!inside || clock.running);
    reset.disabled = !inside || !clock.running || clock.remaining === 0;
    self.disabled = crew.disabled = done;
    self.textContent = inside ? "Leave pad" : "Return to pad";
    crew.textContent = teammate ? "Move teammate off" : "Add teammate";
    find(".pickup-feedback").textContent = note;
  }

  function start() {
    inside = true;
    teammate = done = false;
    clock.restart();
    render("Uplink online. Ready for pickup.");
  }

  function move() {
    if (!inside && !teammate && clock.running) {
      clock.cancel();
      render("Pad empty. Pickup cancelled.");
    } else if (clock.running) {
      render(inside && teammate ? "Both pilots on the pad." : "One pilot is holding the pad.");
    } else {
      render(inside ? "Ready to call for pickup." : "Return to the terminal to call.");
    }
  }
  self.addEventListener("click", () => {
    if (clock.expired()) return;
    inside = !inside;
    move();
  });
  crew.addEventListener("click", () => {
    if (clock.expired()) return;
    teammate = !teammate;
    move();
  });
  call.addEventListener("click", () => {
    if (done) return start();
    clock.call();
    render("Stay on the pad until zero.");
  });
  reset.addEventListener("click", () => {
    clock.reset();
    if (!done) render("Timer reset to 10 seconds.");
  });
  start();
  panel.hidden = false;
})();
