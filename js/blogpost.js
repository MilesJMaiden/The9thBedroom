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
const stellaPage = document.body.dataset.stella;
if (stellaPage) {
  // Use the existing reading bar so the game menu and contents share one sticky row.
  reader.classList.add("stella-bar");
  reader.querySelector('[href="#top"]').setAttribute("aria-label", "Back to top");
  reader.insertAdjacentHTML("afterbegin", `
    <a class="stella-brand" data-view="game" href="../projects/stella-heroes.html#top">Stella Heroes</a>
    <nav class="stella-links" aria-label="Stella Heroes">
      <a data-view="guide" href="../projects/stella-heroes-guide.html#top">Pilot guide</a>
      <a data-view="relay-07" href="../blogPost/13_PERSONAL_stellaHeroes.html#relay-07">Relay 07</a>
      <a data-view="rescue-gallery" href="../projects/stella-heroes.html#rescue-gallery">Rescue gallery</a>
      <a data-view="notes" href="../blogPost/13_PERSONAL_stellaHeroes.html#top">Dev notes</a>
    </nav>`);
  const links = reader.querySelector(".stella-links");
  const panel = document.createElement("div");
  panel.className = "stella-panel";
  panel.append(contents);
  disclosure.append(panel);
  const summary = reader.querySelector("summary");
  const compact = matchMedia("(max-width: 960px)");
  function arrangeLinks() {
    disclosure.open = false;
    if (compact.matches) panel.prepend(links);
    else disclosure.before(links);
    summary.firstChild.textContent = compact.matches ? "Explore" : "Contents";
  }
  arrangeLinks();
  compact.addEventListener("change", arrangeLinks);
  links.addEventListener("click", () => disclosure.open = false);
  article.prepend(reader);
} else {
  disclosure.append(contents);
  article.querySelector(".blog-post-hero").after(reader);
}

// Keep the menu on screen even when the cover still fills most of the viewport.
disclosure.addEventListener("toggle", () => {
  if (!disclosure.open) return;
  if (stellaPage) {
    disclosure.querySelector(".stella-panel").scrollTop = 0;
    return;
  }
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

let current = null;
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
  if (stellaPage) {
    const id = current?.section.closest(".post-section")?.id;
    const selected = id === "relay-07" || id === "rescue-gallery" ? id : stellaPage;
    for (const link of reader.querySelectorAll("[data-view]")) {
      if (link.dataset.view === selected) link.setAttribute("aria-current", selected === id ? "location" : "page");
      else link.removeAttribute("aria-current");
    }
  }
}

function scheduleUpdate() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(updateReadingPosition);
}

window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
window.addEventListener("load", scheduleUpdate);
updateReadingPosition();
