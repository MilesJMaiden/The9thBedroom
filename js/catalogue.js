// The homepage slideshow can include gallery projects as well as articles.
// Keep the numbered articles in publication order, newest first.
const catalogue = [
  {
    file: "12_PROFESSIONAL_industrialDigitalTwin",
    name: "Industrial Digital Twin",
    image: "digital-twin-placeholder.svg",
    topic: "Unity · Simulation",
    description: "Walk through a site in 360°, inspect a pump with simulated readings and try out new equipment layouts in 3D."
  },
  {
    file: "11_PROFESSIONAL_groundedXRTraining",
    resources: ["XR gallery"],
    name: "Local AI for XR Training",
    image: "preview/grounded-xr-selecting-a-component.webp",
    caption: "Select a part in VR and ask a local AI about it.",
    topic: "Unity XR · RAG",
    description: "A local AI assistant turns questions about technical manuals into narrated steps, with citations and highlights on a 3D model."
  },
  {
    file: "10_PROFESSIONAL_saimeWarehouseSimulation",
    categories: ["Professional", "Academic"],
    name: "SAIME",
    title: "SAIME: AI-Driven Warehouse Simulation",
    image: "preview/saime-shop-floor-and-warehouse-from-above.webp",
    caption: "Follow the flow of goods from warehouse storage to the shop floor.",
    topic: "Unity · Machine learning",
    description: "Watch robots navigate a warehouse, deliver boxes and avoid collisions from a desktop or a VR headset."
  },
  {
    file: "9_PROFESSIONAL_MIMAssetLoadingSystem",
    name: "MiM Asset Loading System",
    title: "Loading XR Assets for Museums in the Metaverse",
    image: "thumb/mim-asset-loading-system-cube-loaded-from-separate-streams.webp",
    topic: "Unity · XR",
    description: "How I packaged models and textures in encrypted files and let objects share the same assets in memory."
  },
  {
    project: "eyeora",
    name: "Eyeora",
    categories: ["Professional"],
    image: "preview/eyeora-lounge-overlooking-the-autumn-landscape.webp",
    topic: "Virtual reality",
    description: "Explore a virtual venue, from the lounge to the mirrored gallery and main stage."
  },
  {
    project: "vr-shooter",
    name: "VR Shooter",
    categories: ["Academic"],
    topic: "Virtual reality",
    description: "Move through the corridors and open plazas of a space station in VR."
  },
  {
    project: "real-time-strategy",
    name: "Real-time strategy",
    topic: "Strategy prototype",
    description: "Position your units on the streets of a frontier town."
  },
  {
    project: "super-chill",
    name: "Super-Chill",
    topic: "Virtual reality",
    description: "A personal VR shooter prototype inspired by SUPERHOT."
  },
  {
    project: "third-person-game-mechanics",
    name: "Third-Person Game Mechanics",
    image: "preview/third-person-game-mechanics-sword-and-shield-exchange.webp",
    topic: "Combat prototype",
    description: "Switch between sword, shield and bow in a snow-covered village."
  },
  {
    project: "level-design",
    name: "Level Design",
    image: "preview/level-design-arena-towers-and-crossing-paths.webp",
    topic: "Environment design",
    description: "See how ramps, bridges and towers give players different routes through an arena."
  },
  {
    project: "fps-level-design",
    name: "FPS with Procedurally Generated Environments",
    categories: ["Academic"],
    image: "preview/fps-level-design-green-walkways-and-pink-pickups.webp",
    topic: "Procedural generation",
    description: "Explore generated cityscapes, rolling hills and a multi-level shooter arena."
  },
  {
    project: "pagoda",
    name: "Midnight at the Pagoda",
    categories: ["Academic", "Personal"],
    image: "preview/pagoda-lotus-pond-at-sunset.webp",
    topic: "Digital heritage",
    description: "Best Use of Technology at the 2024 Immersive Cultural Heritage Innovator Contest."
  },
  {
    project: "limited-space",
    categories: ["Academic"],
    name: "Limited Space",
    image: "thumb/limited-space-moving-a-cube-towards-the-beam.webp",
    topic: "Ludum Dare 54",
    description: "A first-person physics puzzler where you resize objects and manipulate surfaces to find a way through each room."
  },
  {
    project: "grey-scout",
    categories: ["Academic"],
    name: "Grey Scout",
    image: "preview/grey-scout-scout-between-two-guards.webp",
    topic: "Sokpop demake",
    description: "A third-person stealth adventure built around patrol routes, stamina and the scramble to find cover."
  },
  {
    file: "8_ACADEMIC_influx",
    resources: ["Playable build", "Source code", "Video"],
    name: "Influx",
    title: "Influx: Simulating a Crew Under Pressure",
    image: "preview/influx-view-from-the-far-end-of-the-station.webp",
    caption: "Can the crew repair their ship before the aliens win?",
    topic: "Unity · Game AI",
    description: "A crew races to repair a ship while alien agents sabotage its systems. Each run starts with a new floor plan."
  },
  {
    file: "7_ACADEMIC_terrainEcosystemGenerator",
    resources: ["Playable build", "Source code", "Video"],
    name: "World Chaos",
    title: "Procedural Terrain and Ecosystems",
    image: "preview/world-chaos-pine-trees-on-the-mountain-slopes.webp",
    caption: "Generate landscapes ranging from pine forests to snow-covered canyons.",
    topic: "Unity · Procedural generation",
    description: "I combined noise, Voronoi regions and cellular automata to grow forests and place wildlife across a generated landscape."
  },
  {
    file: "6_ACADEMIC_beatboxVR",
    resources: ["Source code", "Video"],
    categories: ["Academic", "Personal"],
    name: "BeatBox VR",
    title: "Building a Playable Drum Kit in VR",
    image: "preview/beatbox-vr-studio-kit-from-the-side.webp",
    homeCovers: [
      "thumb/beatbox-vr-playing-a-song-in-the-studio.webp",
      "thumb/beatbox-vr-drum-kit-with-illuminated-cymbals.webp",
      "thumb/beatbox-vr-hi-hat-lighting-test.webp",
      "thumb/beatbox-vr-play-along-track-selection.webp",
      "thumb/beatbox-vr-tutorial-controls-above-the-kit.webp"
    ],
    caption: "Pick up the sticks and play a full drum kit in VR.",
    topic: "Unity · Virtual reality",
    description: "A virtual drum kit for learning rhythms, playing along to music and practising at your own pace."
  },
  {
    file: "5_ACADEMIC_gameOfLifeUE5",
    resources: ["Video"],
    name: "Game of Life",
    title: "Game of Life in Unreal Engine 5",
    image: "inline/game-of-life-patterns-on-the-simulation-board.webp",
    topic: "Unreal Engine 5 · Simulation",
    description: "A cellular automata simulator for watching patterns grow, repeat and disappear under different rules."
  },
  {
    file: "4_ACADEMIC_tetroidTetrisAI",
    resources: ["Video"],
    name: "Tetroid",
    title: "Tetroid: Planning Ahead with Beam Search",
    topic: "Game AI · Search",
    description: "A Tetris agent scores possible placements, weighs gaps against height and looks ahead before committing to a move."
  },
  {
    file: "3_ACADEMIC_aetherTag",
    resources: ["Source code"],
    name: "Aether Tag",
    image: "inline/aether-tag-three-elemental-wands.webp",
    topic: "Meta Quest 3 · Mixed reality",
    description: "An arena game where virtual opponents navigate a physical room mapped by a Quest 3 headset."
  },
  {
    file: "2_ACADEMIC_snakeBTAI",
    name: "Snake AI",
    title: "Teaching Snake to Avoid Dead Ends",
    image: "inline/snake-ai-game-board-and-profiler.webp",
    topic: "Game AI · Pathfinding",
    description: "A behaviour tree combines pathfinding with flood fill to estimate how much room the snake will have after each move."
  },
  {
    file: "1_ACADEMIC_lSystemRenderer",
    name: "Persephone - L-System Renderer",
    image: "inline/persephone-l-system-renderer-arching-branches-above-the-hills.webp",
    topic: "Procedural generation",
    description: "A renderer that turns a few repeated instructions into branching, plant-like structures."
  }
].map(entry => {
  const tag = entry.file?.split("_")[1].toLowerCase() ?? "personal";
  return {
    ...entry,
    caption: entry.caption ?? entry.description,
    categories: entry.categories ?? [tag[0].toUpperCase() + tag.slice(1)],
    href: entry.file ? `blogPost/${entry.file}.html` : `gallery.html?project=${entry.project}`
  };
});

function selectFeaturedStudies(articles) {
  const key = "9thBedroom.featuredStudies";
  let previous = [];
  try {
    previous = (sessionStorage.getItem(key) || "").split(",");
  } catch { /* Rotation also works when storage is disabled. */ }

  const pick = list => list[Math.floor(Math.random() * list.length)];
  const used = new Set();
  function choose(category) {
    const candidates = articles.filter(entry => entry.categories.includes(category) && !used.has(entry.file));
    if (!candidates.length) return;
    const fresh = candidates.filter(entry => !previous.includes(entry.file));
    const entry = pick(fresh.length ? fresh : candidates);
    used.add(entry.file);
    // Label the slot on the homepage, preserving all tags in the catalogue.
    const card = { ...entry, categories: [category] };
    if (entry.homeCovers) {
      const covers = entry.homeCovers.filter(image => !previous.includes(image));
      card.image = pick(covers.length ? covers : entry.homeCovers);
    }
    return card;
  }

  // Reserve the smallest pool first so BeatBox VR can't be taken by Academic.
  const personal = choose("Personal");
  const cards = [choose("Professional"), choose("Academic")].filter(Boolean);
  if (Math.random() < 0.5) cards.reverse();
  if (personal) {
    const slots = Array.from({ length: cards.length + 1 }, (_, i) => i);
    const alternate = slots.filter(i => previous[i] !== personal.file);
    cards.splice(pick(alternate.length ? alternate : slots), 0, personal);
  }

  try {
    sessionStorage.setItem(key, [...cards.map(card => card.file), ...cards.map(card => card.image)].join(","));
  } catch { /* No previous selection will be available on the next load. */ }
  return cards;
}

const featuredStudies = (() => {
  if (document.body.dataset.page === "gallery") return;
  const home = document.body.dataset.page === "home";
  const articles = catalogue.filter(entry => entry.file);

  function card(entry) {
    const element = document.createElement("a");
    element.href = entry.href;
    if (!home) element.id = "study-" + parseInt(entry.file, 10);
    element.className = home ? "project-card" : "post-row";
    const title = home ? entry.name : entry.title || entry.name;
    const heading = home ? "h3" : "h2";
    element.innerHTML = `
      <div class="cover">${entry.image
        ? `<img src="images/${entry.image}" loading="lazy" alt="">`
        : '<div class="type-cover" aria-hidden="true">Tetroid</div>'}</div>
      <div class="card-copy">
        <div class="card-meta">
          ${entry.categories.map(tag => `<span class="category ${tag.toLowerCase()}">${tag}</span>`).join("")}
          <span class="card-topic">${entry.topic}</span>
        </div>
        <${heading}>${title}</${heading}>
        <p>${entry.description}</p>
        ${!home && entry.resources ? `<span class="card-resources">${entry.resources.join(" · ")}</span>` : ""}
      </div>
      <span class="btn card-action">Read More</span>`;
    return element;
  }

  if (home) {
    const featured = selectFeaturedStudies(articles);
    document.querySelector("#featured-studies").append(...featured.map(card));
    return featured;
  }

  const list = document.querySelector("#study-list");
  const sort = document.querySelector("#study-sort");
  const status = document.querySelector("#article-count");
  const initialOrder = new URL(location.href).searchParams.get("sort");
  sort.value = ["oldest", "alpha"].includes(initialOrder) ? initialOrder : "newest";
  let filtered;

  function orderArticles() {
    const ordered = [...filtered];
    if (sort.value === "alpha") {
      ordered.sort((a, b) => (a.title || a.name).localeCompare(b.title || b.name));
    } else if (sort.value === "oldest") {
      ordered.reverse();
    }
    list.replaceChildren(...ordered.map(card));
    status.textContent = ordered.length === 1 ? "1 case study" : `${ordered.length} case studies`;
  }

  sort.addEventListener("change", () => {
    const url = new URL(location.href);
    if (sort.value === "newest") url.searchParams.delete("sort");
    else url.searchParams.set("sort", sort.value);
    if (location.protocol !== "file:") history.replaceState(null, "", url);
    orderArticles();
  });
  setupFilters(articles, entries => {
    filtered = entries;
    orderArticles();
  });
  document.querySelector(".study-controls").hidden = false;

  // These fragment targets only exist once the filtered list has been rendered.
  const returning = document.getElementById(location.hash.slice(1));
  if (returning?.classList.contains("post-row")) {
    returning.focus({ preventScroll: true });
    returning.scrollIntoView({ behavior: "instant", block: "start" });
  }
})();
