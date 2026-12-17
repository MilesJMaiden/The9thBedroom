const article = document.querySelector(".post-container");

// A directory visit carries the chosen category and sort order. Keep article URLs shareable.
const directoryLink = article.querySelector('.post-nav [href="../case-studies.html"]');
const source = document.referrer && new URL(document.referrer);
if (directoryLink && source && source.origin === location.origin && source.pathname === directoryLink.pathname) {
  directoryLink.search = source.search;
  directoryLink.hash = "study-" + parseInt(location.pathname.split("/").pop(), 10);
}

// Keep the original section links usable as a plain contents list without JavaScript.
const contents = article.querySelector(".post-toc");
const chapters = Array.from(contents.querySelectorAll("a"), link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
})).filter(chapter => chapter.section);

const reader = document.createElement("div");
reader.className = "reading-bar";
reader.innerHTML = `
  <details>
    <summary>Contents <span class="current-chapter" aria-hidden="true"></span></summary>
  </details>
  <a href="#top">Back to top</a>
`;
const disclosure = reader.querySelector("details");
const currentLabel = reader.querySelector(".current-chapter");
disclosure.append(contents);
article.querySelector(".blog-post-hero").after(reader);

// Keep the menu on screen even when the cover still fills most of the viewport.
disclosure.addEventListener("toggle", () => {
  if (!disclosure.open) return;
  contents.scrollIntoView({ block: "nearest" });
  if (current) {
    contents.scrollTop = current.link.offsetTop - (contents.clientHeight - current.link.offsetHeight) / 2;
  }
});
contents.addEventListener("click", event => {
  if (event.target.closest("a")) disclosure.open = false;
});
function closeOutside(event) {
  if (!disclosure.contains(event.target)) disclosure.open = false;
}
document.addEventListener("click", closeOutside);
document.addEventListener("focusin", closeOutside);
reader.addEventListener("keydown", event => {
  if (event.key === "Escape" && disclosure.open) {
    disclosure.open = false;
    reader.querySelector("summary").focus({ preventScroll: true });
  }
});

let current;
let pendingFrame;
function updateReadingPosition() {
  pendingFrame = null;
  const boundary = reader.getBoundingClientRect().bottom + 1;
  const bounds = article.getBoundingClientRect();
  const distance = Math.max(1, bounds.height - window.innerHeight);
  const progress = Math.min(1, Math.max(0, -bounds.top / distance));
  const active = progress === 1 ? chapters.at(-1) :
    chapters.findLast(({ section }) => section.getBoundingClientRect().top <= boundary);
  reader.style.setProperty("--progress", progress);
  if (current === active) return;
  current?.link.removeAttribute("aria-current");
  current = active;
  current?.link.setAttribute("aria-current", "location");
  currentLabel.textContent = current?.link.textContent || "";
}

function scheduleUpdate() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(updateReadingPosition);
}

window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
window.addEventListener("load", scheduleUpdate);
updateReadingPosition();
