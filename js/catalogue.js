// The homepage slideshow can include gallery projects as well as articles.
// Keep the numbered articles in publication order, newest first.
const catalogue = [
  {
    file: "12_PROFESSIONAL_industrialDigitalTwin",
    name: "Industrial Digital Twin",
    image: "digital-twin-placeholder.svg",
    slide: 3,
    caption: "Inspect a pump in 3D and replay its simulated readings.",
    topic: "Unity · Simulation",
    description: "Walk through a site in 360°, inspect a pump with simulated readings and try out new equipment layouts in 3D."
  },
  {
    file: "11_PROFESSIONAL_groundedXRTraining",
    name: "Local AI for XR Training",
    image: "preview/HighlightComponent.webp",
    slide: 2,
    caption: "Select a part in VR and ask a local AI about it.",
    topic: "Unity XR · RAG",
    description: "A local AI assistant turns questions about technical manuals into narrated steps, with citations and highlights on a 3D model."
  },
  {
    file: "10_PROFESSIONAL_saimeWarehouseSimulation",
    categories: ["Professional", "Academic"],
    name: "SAIME",
    title: "SAIME: AI-Driven Warehouse Simulation",
    image: "preview/Saime1.webp",
    slide: 5,
    caption: "Watch robots share the aisles of a virtual warehouse.",
    topic: "Unity · Machine learning",
    description: "Watch robots navigate a warehouse, deliver boxes and avoid collisions from a desktop or a VR headset."
  },
  {
    file: "9_PROFESSIONAL_MIMAssetLoadingSystem",
    name: "MiM Asset Loading System",
    title: "Loading XR Assets for Museums in the Metaverse",
    image: "SoluisSubstreamedCube.png",
    topic: "Unity · XR",
    description: "How I packaged models and textures in encrypted files and let objects share the same assets in memory."
  },
  {
    project: "pagoda",
    name: "Midnight at the Pagoda",
    image: "preview/MPScene7.webp",
    slide: 1,
    caption: "An award-winning journey through a virtual pagoda.",
    topic: "Digital heritage",
    description: "Best Use of Technology at the 2024 Immersive Cultural Heritage Innovator Contest."
  },
  {
    project: "limited-space",
    categories: ["Academic"],
    name: "Limited Space",
    image: "LimitedSpaceObjectMove1.png",
    topic: "Ludum Dare 54",
    description: "A first-person physics puzzler where you resize objects and manipulate surfaces to find a way through each room."
  },
  {
    project: "grey-scout",
    categories: ["Academic"],
    name: "Grey Scout",
    image: "preview/GreyScoutDemake9.webp",
    topic: "Sokpop demake",
    description: "A third-person stealth adventure built around patrol routes, stamina and the scramble to find cover."
  },
  {
    file: "8_ACADEMIC_influx",
    name: "Influx",
    title: "Influx: Simulating a Crew Under Pressure",
    image: "preview/InfluxBanner2.webp",
    slide: 6,
    caption: "Can the crew repair their ship before the aliens win?",
    topic: "Unity · Game AI",
    description: "A crew races to repair a ship while alien agents sabotage its systems. Each run starts with a new floor plan."
  },
  {
    file: "7_ACADEMIC_terrainEcosystemGenerator",
    name: "World Chaos",
    title: "Procedural Terrain and Ecosystems",
    image: "preview/MountainTerrain.webp",
    slide: 7,
    caption: "Grow forests across procedurally generated mountains.",
    topic: "Unity · Procedural generation",
    description: "I combined noise, Voronoi regions and cellular automata to grow forests and place wildlife across a generated landscape."
  },
  {
    file: "6_ACADEMIC_beatboxVR",
    categories: ["Academic", "Personal"],
    name: "BeatBox VR",
    title: "Building a Playable Drum Kit in VR",
    image: "preview/BeatBoxVRCover2.webp",
    slide: 4,
    caption: "Pick up the sticks and play a full drum kit in VR.",
    topic: "Unity · Virtual reality",
    description: "A virtual drum kit for learning rhythms, playing along to music and practising at your own pace."
  },
  {
    file: "5_ACADEMIC_gameOfLifeUE5",
    name: "Game of Life",
    title: "Game of Life in Unreal Engine 5",
    image: "CASim.png",
    topic: "Unreal Engine 5 · Simulation",
    description: "A cellular automata simulator for watching patterns grow, repeat and disappear under different rules."
  },
  {
    file: "4_ACADEMIC_tetroidTetrisAI",
    name: "Tetroid",
    title: "Tetroid: Planning Ahead with Beam Search",
    topic: "Game AI · Search",
    description: "A Tetris agent scores possible placements, weighs gaps against height and looks ahead before committing to a move."
  },
  {
    file: "3_ACADEMIC_aetherTag",
    name: "Aether Tag",
    image: "Wands1.png",
    topic: "Meta Quest 3 · Mixed reality",
    description: "An arena game where virtual opponents navigate a physical room mapped by a Quest 3 headset."
  },
  {
    file: "2_ACADEMIC_snakeBTAI",
    name: "Snake AI",
    title: "Teaching Snake to Avoid Dead Ends",
    image: "AutoSnekAI.png",
    topic: "Game AI · Pathfinding",
    description: "A behaviour tree combines pathfinding with flood fill to estimate how much room the snake will have after each move."
  },
  {
    file: "1_ACADEMIC_lSystemRenderer",
    name: "Persephone - L-System Renderer",
    image: "Persephone10.png",
    topic: "Procedural generation",
    description: "A renderer that turns a few repeated instructions into branching, plant-like structures."
  }
].map(entry => {
  const tag = entry.file?.split("_")[1].toLowerCase() ?? "personal";
  return {
    ...entry,
    categories: entry.categories ?? [tag[0].toUpperCase() + tag.slice(1)],
    href: entry.file ? `blogPost/${entry.file}.html` : `gallery.html?project=${entry.project}`
  };
});

(() => {
  const home = document.body.dataset.page === "home";
  const articles = catalogue.filter(entry => entry.file);

  function card(entry) {
    const element = document.createElement("a");
    element.href = entry.href;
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
      </div>
      <span class="btn card-action">Read More</span>`;
    return element;
  }

  if (home) {
    document.querySelector("#featured-studies").append(...articles.slice(0, 3).map(card));
    return;
  }

  const list = document.querySelector("#study-list");
  const more = document.querySelector("#load-studies");
  const sort = document.querySelector("#study-sort");
  const status = document.querySelector("#article-count");
  const pageSize = 4;
  let filtered;

  function appendPage() {
    const start = list.childElementCount;
    const next = filtered.slice(start, start + pageSize);
    list.append(...next.map(card));
    more.hidden = list.childElementCount === filtered.length;
    const total = filtered.length === 1 ? "1 article" : `${filtered.length} articles`;
    status.textContent = more.hidden ? total : `${list.childElementCount} of ${total}`;
    if (start > 0) list.children[start].focus({ preventScroll: true });
  }

  function orderArticles() {
    const order = sort.value;
    if (order === "alpha") {
      filtered.sort((a, b) => (a.title || a.name).localeCompare(b.title || b.name));
    } else {
      filtered.sort((a, b) => {
        const difference = parseInt(a.file, 10) - parseInt(b.file, 10);
        return order === "oldest" ? difference : -difference;
      });
    }
    list.replaceChildren();
    appendPage();
  }

  more.addEventListener("click", appendPage);
  sort.addEventListener("change", orderArticles);
  setupFilters(articles, entries => {
    filtered = entries;
    orderArticles();
  });
})();
