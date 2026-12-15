const form = document.querySelector("#contact-form");
const submitButton = form.querySelector("button");
const statusText = form.querySelector('[role="status"]');

const emailLink = document.querySelector(".contact-email a");
const copyButton = document.querySelector(".copy-email");
const copyStatus = document.querySelector('.contact-email [role="status"]');
if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  let clearStatus;
  copyButton.addEventListener("click", async () => {
    clearTimeout(clearStatus);
    try {
      await navigator.clipboard.writeText(emailLink.textContent);
      copyStatus.textContent = "Email address copied";
    } catch {
      copyStatus.textContent = "Select the address to copy it manually.";
    }
    clearStatus = setTimeout(() => { copyStatus.textContent = ""; }, 3000);
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submitButton.disabled) return;
  submitButton.disabled = true;
  statusText.textContent = "Sending…";
  try {
    const response = await fetch(form.action, { method: "POST", body: new FormData(form) });
    if (!response.ok || !response.headers.get("Content-Type")?.startsWith("text/plain")) {
      throw new Error("Message not accepted");
    }
    form.reset();
    statusText.textContent = await response.text();
  } catch {
    statusText.textContent = "Your message couldn’t be sent. Please try again or use the email link.";
  } finally {
    submitButton.disabled = false;
  }
});
