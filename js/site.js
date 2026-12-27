// Shared by root pages and articles, including when opened directly from disk.
(() => {
  const page = document.body.dataset.page;
  const base = document.body.classList.contains("blog-post-page") ? "../" : "";
  const header = document.querySelector(".site-header");
  const footer = document.querySelector(".site-footer");
  const links = [
    ["home", "Home", "index.html#home"],
    ["about", "About", "index.html#about"],
    ["projects", "Projects", "projects.html"],
    ["studies", "Case Studies", "case-studies.html"],
    ["gallery", "Portfolio", "gallery.html"],
    ["contact", "Contact & CV", "cv.html"]
  ];

  header.innerHTML = `
    <a class="skip-link" href="#main">Skip to content</a>
    <nav class="navbar container" aria-label="Main">
      <a class="brand-logo" href="${page === "home" ? "#home" : base + "index.html"}" aria-label="9TH BEDROOM home">
        <img width="40" height="40" src="${base}images/logo.svg" alt="">
        9TH BEDROOM
      </a>
      <button class="hamburger" type="button" aria-expanded="false" aria-controls="navbar-menu" aria-label="Open menu">
        <span></span><span></span><span></span>
      </button>
      <div class="navbar-links" id="navbar-menu">
        ${links.map(([id, label, path]) => {
          const anchor = page === "home" && document.getElementById(id);
          const href = anchor ? "#" + id : base + path;
          return `<a href="${href}" data-section="${id}">${label}</a>`;
        }).join("")}
      </div>
    </nav>`;

  // Set the creator URL here to enable the footer link and project support buttons.
  const patreonUrl = "";
  if (patreonUrl) {
    document.querySelectorAll("a[data-patreon]").forEach(link => {
      link.href = patreonUrl;
      link.hidden = false;
    });
  }

  const socials = [
    ["LinkedIn", "linkedin", "#238bee", "https://www.linkedin.com/in/joshuajdavies/"],
    ["GitHub", "github", "#181717", "https://github.com/MilesJMaiden"],
    ["itch.io", "itchio", "#fa5c5c", "https://milesjmaiden.itch.io/"],
    ["X", "x", "#000000", "https://x.com/MilesJMaiden"],
    ["Bluesky", "bluesky", "#0285ff", ""],
    ["Facebook", "facebook", "#0866ff", ""],
    ["Fiverr", "fiverr", "#1dbf73", ""],
    ["Patreon", "patreon", "#ff424d", patreonUrl],
    ["YouTube", "youtube", "#ff0033", ""]
  ];
  // Browsers can block external SVG masks when previewing a page directly from disk.
  function socialIcon(icon) {
    const src = `${base}icons/${icon}.svg`;
    return location.protocol === "file:"
      ? `<img class="social-icon" src="${src}" alt="">`
      : `<span class="social-icon" style="--icon:url('${src}')"></span>`;
  }
  footer.innerHTML = `
    <div class="container footer-content">
      <p>© ${new Date().getFullYear()} Joshua Davies <a class="text-link" href="#main">Back to top ↑</a></p>
      <nav aria-label="Social links">
        ${socials.filter(([, , , url]) => url).map(([name, icon, color, url]) => `
          <a href="${url}" style="--brand:${color}" aria-label="${name}" title="${name}">
            ${socialIcon(icon)}
          </a>`).join("")}
        ${patreonUrl ? "" : `
          <button type="button" class="patreon-preview" style="--brand:#ff424d" aria-label="Patreon" title="Patreon coming soon">
            ${socialIcon("patreon")}
          </button>
          <span class="patreon-notice" role="status"></span>`}
      </nav>
    </div>`;

  const preview = footer.querySelector(".patreon-preview");
  if (preview) {
    const notice = footer.querySelector(".patreon-notice");
    let dismiss;
    preview.addEventListener("click", () => {
      clearTimeout(dismiss);
      notice.textContent = "Patreon coming soon";
      dismiss = setTimeout(() => { notice.textContent = ""; }, 3000);
    });
  }

  const menu = header.querySelector(".hamburger");
  const navLinks = header.querySelectorAll("[data-section]");
  function setOpen(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  menu.addEventListener("click", () => setOpen(menu.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) setOpen(false);
  });
  header.addEventListener("focusout", event => {
    if (!header.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      menu.focus();
    }
  });
  matchMedia("(max-width: 850px)").addEventListener("change", () => setOpen(false));

  function markSection(id) {
    navLinks.forEach(link => {
      if (link.dataset.section === id) {
        link.setAttribute("aria-current", page === "home" ? "location" : "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }
  markSection(page);

  if (page === "home") {
    const sections = [...document.querySelectorAll("main > section")];
    let current = page;
    function trackSection() {
      const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const active = atEnd ? sections.at(-1) :
        sections.filter(section => section.getBoundingClientRect().top <= innerHeight * 0.35).pop();
      const section = active?.id;
      if (section && current !== section) {
        current = section;
        markSection(current);
      }
    }
    window.addEventListener("scroll", trackSection, { passive: true });
    window.addEventListener("resize", trackSection);
    trackSection();
  }

  // The page background and the control above it have separate coordinate systems.
  const hover = matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
  let pointerFrame, pointer;
  function positionLights() {
    pointerFrame = null;
    const { target, clientX, clientY } = pointer;
    const field = target.closest(".band, .directory-page");
    const surface = target.closest(".circle, .project-card, .project-cover, .post-row, .gallery-image, a.btn, button.btn");
    const fieldRect = field?.classList.contains("band") ? field.getBoundingClientRect() : null;
    const surfaceRect = surface?.getBoundingClientRect();
    if (field) {
      field.style.setProperty("--spot-x", clientX - (fieldRect?.left ?? 0) + "px");
      field.style.setProperty("--spot-y", clientY - (fieldRect?.top ?? 0) + "px");
    }
    if (surface) {
      surface.style.setProperty("--x", clientX - surfaceRect.left + "px");
      surface.style.setProperty("--y", clientY - surfaceRect.top + "px");
    }
  }
  document.addEventListener("pointermove", event => {
    if (!hover.matches || event.pointerType === "touch") return;
    pointer = event;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(positionLights);
  }, { passive: true });

  const viewer = document.createElement("dialog");
  viewer.className = "viewer";
  viewer.setAttribute("aria-label", "Image viewer");
  viewer.innerHTML = `
    <button type="button" class="circle dismiss" aria-label="Close image" autofocus>×</button>
    <div class="viewer-tools">
      <button type="button" class="gif-toggle" hidden></button>
      <button type="button" class="viewer-zoom">Zoom in</button>
    </div>
    <figure>
      <div class="viewer-frame art-frame">
        <div class="viewer-media" role="group" aria-label="Image"><img alt="" draggable="false"></div>
        <button hidden type="button" class="ai-mark" aria-label="AI-generated image" title="This image was AI-generated.">AI</button>
      </div>
      <figcaption>
        <span aria-live="polite"></span>
        <a class="viewer-study" hidden>Read case study ↗</a>
      </figcaption>
    </figure>
    <button type="button" class="circle prev" aria-label="Previous image"></button>
    <button type="button" class="circle next" aria-label="Next image"></button>`;
  document.body.append(viewer);
  const image = viewer.querySelector("img");
  const caption = viewer.querySelector("figcaption span");
  const previous = viewer.querySelector(".prev");
  const next = viewer.querySelector(".next");
  const gifToggle = viewer.querySelector(".gif-toggle");
  const media = viewer.querySelector(".viewer-media");
  const credit = viewer.querySelector(".ai-mark");
  const zoom = viewer.querySelector(".viewer-zoom");
  const study = viewer.querySelector(".viewer-study");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let items = [];
  let index = 0;
  let viewerPlaying = false;

  // Zoom into the original file. Native scrolling also supports touch and keyboard panning.
  function setZoom(enlarge) {
    const width = enlarge ? image.getBoundingClientRect().width : 0;
    zoom.textContent = enlarge ? "Fit image" : "Zoom in";
    media.classList.toggle("enlarged", enlarge);
    image.style.width = enlarge ? Math.round(width * 2.5) + "px" : "";
    if (enlarge) {
      media.tabIndex = 0;
      media.scrollLeft = (media.scrollWidth - media.clientWidth) / 2;
      media.scrollTop = (media.scrollHeight - media.clientHeight) / 2;
      media.focus({ preventScroll: true });
    } else {
      media.removeAttribute("tabindex");
    }
  }
  zoom.addEventListener("click", () => setZoom(!media.classList.contains("enlarged")));
  image.addEventListener("load", () => { zoom.disabled = false; });
  let drag;
  media.addEventListener("pointerdown", event => {
    if (!media.classList.contains("enlarged") || event.pointerType !== "mouse" || event.button !== 0) return;
    media.setPointerCapture(event.pointerId);
    drag = { x: event.clientX + media.scrollLeft, y: event.clientY + media.scrollTop };
  });
  media.addEventListener("pointermove", event => {
    if (!drag) return;
    media.scrollLeft = drag.x - event.clientX;
    media.scrollTop = drag.y - event.clientY;
  });
  media.addEventListener("lostpointercapture", () => { drag = null; });

  function playGif(play) {
    const item = items[index];
    viewerPlaying = play;
    image.src = play && !document.hidden ? item.href : item.querySelector("img").src;
    gifToggle.textContent = play ? "Stop GIF" : "Play GIF";
  }
  gifToggle.addEventListener("click", () => playGif(!viewerPlaying));

  // Wait for the gallery, reel and article navigation to be built by their deferred scripts.
  document.addEventListener("DOMContentLoaded", () => {
    const links = document.querySelectorAll("a[data-lightbox][data-animated]");
    if (!links.length) return;

    const gifs = new Map();
    function sync(gif) {
      const play = gif.enabled && gif.visible && !document.hidden && !viewer.open;
      // Preserve the WebP in src so the viewer can always retrieve the still frame.
      if (play === gif.img.hasAttribute("srcset")) return;
      if (play) gif.img.srcset = gif.link.dataset.motion || gif.link.href;
      else gif.img.removeAttribute("srcset");
    }

    for (const link of links) {
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "gif-toggle";
      link.parentElement.classList.add("gif-demo");
      link.before(toggle);
      const gif = { link, img: link.querySelector("img"), visible: false, enabled: !reducedMotion.matches };
      gifs.set(link, gif);
      function setEnabled(enabled) {
        gif.enabled = enabled;
        toggle.textContent = enabled ? "Stop GIF" : "Play GIF";
        toggle.classList.toggle("is-stopped", !enabled);
        toggle.title = toggle.textContent;
        toggle.setAttribute("aria-label", toggle.textContent + " — " + (link.dataset.title || gif.img.alt));
        sync(gif);
      }
      setEnabled(gif.enabled);
      toggle.addEventListener("click", () => setEnabled(!gif.enabled));
      reducedMotion.addEventListener("change", () => setEnabled(!reducedMotion.matches));
    }

    // Exclude the sticky bars and let the browser account for clipping and hidden tiles.
    const reader = document.querySelector(".reading-bar");
    let observer;
    let inset;
    const resize = new ResizeObserver(() => {
      const top = header.offsetHeight + (reader?.offsetHeight || 0);
      if (inset === top) return;
      inset = top;
      observer?.disconnect();
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const gif = gifs.get(entry.target);
          gif.visible = entry.isIntersecting && entry.intersectionRatio > 0;
          sync(gif);
        }
      }, { rootMargin: `-${top}px 0px 0px`, threshold: .001 });
      for (const link of links) observer.observe(link);
    });
    resize.observe(header);
    if (reader) resize.observe(reader);

    viewer.addEventListener("toggle", () => gifs.forEach(sync));
    document.addEventListener("visibilitychange", () => {
      gifs.forEach(sync);
      if (viewer.open && !gifToggle.hidden) playGif(viewerPlaying);
    });
    reducedMotion.addEventListener("change", () => {
      if (viewer.open && !gifToggle.hidden) playGif(!reducedMotion.matches);
    });
  });

  function showImage(position) {
    index = (position + items.length) % items.length;
    const item = items[index];
    setZoom(false);
    zoom.disabled = true;
    credit.hidden = !item.parentElement.querySelector(":scope > .ai-mark");
    image.alt = item.querySelector("img")?.alt || "";
    gifToggle.hidden = !item.dataset.animated;
    if (gifToggle.hidden) image.src = item.href;
    else playGif(!reducedMotion.matches);
    if (image.complete && image.naturalWidth) zoom.disabled = false;
    study.hidden = !item.dataset.study;
    if (item.dataset.study) study.href = item.dataset.study;
    else study.removeAttribute("href");
    const title = item.dataset.title || image.alt;
    caption.textContent = items.length > 1 ? `${title}  ·  ${index + 1} / ${items.length}` : title;
    previous.hidden = next.hidden = items.length < 2;
  }

  document.addEventListener("click", event => {
    const link = event.target.closest("a[data-lightbox]");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    items = [...document.querySelectorAll("a[data-lightbox]")].filter(item =>
      item.dataset.lightbox === link.dataset.lightbox && !item.closest("[hidden]"));
    showImage(items.indexOf(link));
    viewer.showModal();
  });
  previous.addEventListener("click", () => showImage(index - 1));
  next.addEventListener("click", () => showImage(index + 1));
  viewer.addEventListener("keydown", event => {
    if (media.classList.contains("enlarged")) return;
    if (event.key === "ArrowLeft") showImage(index - 1);
    if (event.key === "ArrowRight") showImage(index + 1);
  });
  viewer.addEventListener("click", event => {
    if (event.target === viewer || event.target.closest(".dismiss")) viewer.close();
  });
  viewer.addEventListener("close", () => {
    image.removeAttribute("src");
    items = [];
  });
  enableSwipe(viewer, direction => {
    if (!media.classList.contains("enlarged") && items.length > 1) showImage(index + direction);
  });
})();

// One tooltip for the page, including freshly sorted cards and the modal viewer.
(() => {
  const tip = document.createElement("div");
  tip.className = "ai-tooltip";
  tip.id = "ai-tooltip";
  tip.setAttribute("role", "tooltip");
  tip.textContent = "This image was AI-generated.";
  let active, pinned, leaveTimer;

  function hide() {
    clearTimeout(leaveTimer);
    active?.removeAttribute("aria-describedby");
    tip.remove();
    active = null;
    pinned = false;
  }

  function position() {
    if (!active) return;
    const box = active.getBoundingClientRect();
    if (!box.width || box.bottom < 0 || box.top > innerHeight) return hide();
    const left = Math.min(box.left + (box.width - tip.offsetWidth) / 2, innerWidth - tip.offsetWidth - 8);
    tip.style.left = Math.max(8, left) + "px";
    tip.style.top = (box.bottom + tip.offsetHeight + 12 < innerHeight
      ? box.bottom + 6 : box.top - tip.offsetHeight - 6) + "px";
  }

  function show(button) {
    clearTimeout(leaveTimer);
    if (active === button) return;
    hide();
    active = button;
    button.removeAttribute("title");
    button.setAttribute("aria-describedby", tip.id);
    (button.closest("dialog") || document.body).append(tip);
    position();
  }

  document.addEventListener("pointerover", event => {
    if (event.pointerType === "touch") return;
    if (event.target === tip) clearTimeout(leaveTimer);
    else if (event.target.matches(".ai-mark")) show(event.target);
  });
  document.addEventListener("pointerout", event => {
    if (pinned || (event.target !== active && event.target !== tip)) return;
    if (!active?.matches(":focus-visible")) leaveTimer = setTimeout(hide, 160);
  });
  document.addEventListener("focusin", event => {
    if (event.target.matches(".ai-mark:focus-visible")) show(event.target);
  });
  document.addEventListener("focusout", event => {
    if (event.target === active) hide();
  });
  document.addEventListener("click", event => {
    const button = event.target.closest(".ai-mark");
    if (!button || (active === button && pinned)) return hide();
    show(button);
    pinned = true;
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !active) return;
    event.preventDefault();
    hide();
  });
  document.addEventListener("close", hide, true);
  document.addEventListener("scroll", position, { passive: true, capture: true });
  window.addEventListener("resize", position);
})();

function enableSwipe(element, move) {
  let start;
  element.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  element.addEventListener("touchend", event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = start.clientX - end.clientX;
    const dy = start.clientY - end.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) move(Math.sign(dx));
    start = null;
  }, { passive: true });
  element.addEventListener("touchcancel", () => { start = null; });
}

// Let touch users browse a project without opening the full-size viewer.
document.querySelectorAll(".project-scenes").forEach(gallery => {
  const scenes = [...gallery.querySelectorAll('input[type="radio"]')];
  function showCaption() {
    for (const scene of scenes) {
      const id = scene.getAttribute("aria-describedby");
      if (id) document.getElementById(id).setAttribute("aria-hidden", String(!scene.checked));
    }
  }
  gallery.addEventListener("change", showCaption);
  window.addEventListener("pageshow", showCaption);
  enableSwipe(gallery, direction => {
    const index = scenes.findIndex(scene => scene.checked);
    scenes[(index + direction + scenes.length) % scenes.length].click();
  });
});

// Derive filter choices from actual entries. Keep the choice on return from a project.
function setupFilters(entries, render) {
  const bar = document.querySelector(".filter-bar");
  const categories = ["All", ...["Professional", "Academic", "Personal"].filter(category =>
    entries.some(entry => entry.categories.includes(category)))];
  const url = new URL(location.href);
  const initial = url.searchParams.get("category");
  const buttons = categories.map(category => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = category;
    button.addEventListener("click", () => {
      const current = new URL(location.href);
      current.hash = "";
      current.searchParams.delete("project");
      if (category === "All") current.searchParams.delete("category");
      else current.searchParams.set("category", category.toLowerCase());
      if (location.protocol !== "file:") history.replaceState(null, "", current);
      select(category);
    });
    bar.append(button);
    return button;
  });

  function select(category) {
    buttons.forEach(button => button.setAttribute("aria-pressed", String(button.textContent === category)));
    render(category === "All" ? entries : entries.filter(entry => entry.categories.includes(category)), category);
  }

  select(categories.find(value => value.toLowerCase() === initial) || "All");
}
