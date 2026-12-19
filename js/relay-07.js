// This is a local preview of proposed rules. No vote or game progress is saved.
(() => {
  const mission = document.getElementById("relay-07");
  const trial = mission.querySelector(".relay-trial");
  const button = trial.querySelector("button");
  const status = trial.querySelector('[role="status"]');
  const keys = mission.querySelector(".relay-options");
  const plot = mission.querySelector(".relay-plot");
  const locker = plot.querySelector(".relay-locker span");
  const radio = plot.querySelector(".relay-switch span");
  const lockerNote = mission.querySelector("#locker-note");
  const radioNote = mission.querySelector("#radio-note");
  const initialLocker = lockerNote.textContent;
  const initialRadio = radioNote.textContent;

  function reset() {
    delete plot.dataset.result;
    locker.textContent = "Gold locker";
    radio.textContent = "Radio switch";
    lockerNote.textContent = initialLocker;
    radioNote.textContent = initialRadio;
    const bypass = keys.querySelector(":checked").value === "bypass";
    button.textContent = bypass ? "Bypass switch" : "Open locker";
    status.textContent = "Card equipped";
  }

  function selectTarget(key) {
    const room = key === "bypass" ? "radio" : "locker";
    plot.querySelector(`[value="${room}"]`).checked = true;
  }

  keys.addEventListener("change", event => {
    reset();
    selectTarget(event.target.value);
  });

  button.addEventListener("click", () => {
    const key = keys.querySelector(":checked").value;
    const result = plot.dataset.result;
    if (result === "shared" || result === "radio") {
      reset();
      return;
    }
    selectTarget(key);
    if (key === "bypass") {
      plot.dataset.result = "radio";
      radio.textContent = "Radio clear";
      radioNote.textContent = "The bypass cleared the crew’s channel. You can go straight back to the pad without visiting the switch.";
      status.textContent = "Radio clear · 1 charge spent";
    } else {
      const cost = key === "charged" ? "1 charge spent" : "No charge spent";
      if (!result) {
        plot.dataset.result = "open";
        locker.textContent = "Locker open";
        lockerNote.textContent = "The locker is open. The gold stays inside until someone picks it up.";
        button.textContent = "Collect gold";
        status.textContent = "Locker open · " + cost;
        return;
      }
      plot.dataset.result = "shared";
      locker.textContent = "Gold taken";
      lockerNote.textContent = "The gold is in the team pool. The locker is empty, so another player can’t collect it twice.";
      status.textContent = "Gold shared · " + cost;
    }
    button.textContent = "Try again";
  });

  reset();
  trial.hidden = false;
})();
