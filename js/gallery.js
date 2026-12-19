const homeGallery = (() => {
  const groups = new Map();
  const images = [];

  // Each filename is the collection ID followed by the shot title and extension.
  function imageTitle(shot) {
    const text = shot.replace(/\.\w+$/, "").replaceAll("-", " ")
      .replace(/\b(vr|rpg|pdf)\b/g, word => word.toUpperCase())
      .replace(/\bunity\b/g, "Unity").replace("gantt", "Gantt")
      .replace("hi hat", "hi-hat").replace("upsurge", "UpSurge")
      .replace(/^the pit /, "The Pit · ").replace(/^first RPG /, "My First RPG · ")
      .replace(/^verticality /, "Verticality · ");
    return text[0].toUpperCase() + text.slice(1);
  }

  // Slideshow shots have a large WebP in images/preview. They can also
  // appear in the reel when they haven't been picked for the slideshow.
  const slide = file => ({ file, slide: true, reel: true });
  const reel = file => ({ file, reel: true });

  function addCollection(id, title, shots, category) {
    const info = catalogue.find(entry => entry.name === title);
    const categories = info?.categories ?? [category];
    const entries = shots.map(shot => {
      const { file, slide, reel } = typeof shot === "string" ? { file: shot } : shot;
      return { project: id, title, categories, file: id + "-" + file, detail: imageTitle(file), slide, reel };
    });
    images.push(...entries);
    groups.set(id, {
      id, title, categories, entries, info,
      study: info?.file ? info.href : "",
      description: info?.project ? info.description : ""
    });
  }

  addCollection("grounded-xr", "Local AI for XR Training", [
    "starting-the-local-assistant.gif",
    slide("selecting-a-component.png"),
    "inspecting-a-part.gif",
    "adding-a-part-to-a-question.gif",
    slide("asking-a-question-in-vr.png"),
    "sample-question-with-selected-parts.png",
    "waiting-for-a-reply.png",
    reel("assistant-beside-the-model.png"),
    reel("training-step-and-source-page.png"),
    reel("citation-beside-the-highlighted-part.png"),
    "opening-a-cited-pdf.gif",
    "opening-the-caution-for-step-seven.gif",
    "reviewing-the-caution-for-step-twelve.gif",
    "main-menu.png",
    "disclaimer-panel.png",
    "component-selection-controls.png",
    "restoring-hidden-parts.png",
    "question-panel.png",
    "thinking-indicator.png",
    "training-step-layout.png",
    "pdf-reader-controls.png"
  ]);

  addCollection("eyeora", "Eyeora", [
    reel("neon-lobby-and-controller.jpg"),
    slide("lobby-portal-between-screens.jpg"),
    slide("lounge-overlooking-the-autumn-landscape.png"),
    "circular-menu-layout.png",
    "radial-menu-above-an-avatar.jpg",
    reel("avatar-at-the-blue-portal.png"),
    "floating-platforms-in-the-mirrored-room.png",
    reel("circular-portals-and-reflections.png"),
    "stage-lighting-in-unity.png",
    "circular-platform-from-above.png",
    "curtain-and-stage-spotlight.png",
    "collapsed-avatar-menu.jpg",
    "lounge-table-and-forest-screen.png",
    "media-browser-beside-an-avatar.png",
    reel("avatars-meeting-in-the-lobby.png"),
    reel("cyan-stage-and-suspended-ring.png"),
    slide("light-beams-in-the-mirrored-gallery.png"),
    reel("curved-seating-in-the-glass-room.png"),
    "mirrored-walkway-and-glass-frame.png",
    reel("screen-above-the-stage.png"),
    reel("city-skyline-above-the-water.png"),
    reel("aerial-view-between-glass-towers.png"),
    "avatar-customisation.png",
    "chat-indicator-sketches.png",
    "radial-menu-storyboard.png",
    "circular-platform-layout.png",
    "platform-spacing-around-the-stage.png"
  ]);

  addCollection("pagoda", "Midnight at the Pagoda", [
    slide("landscapes-around-the-offering-table.png"),
    "gallery-interaction-markers.png",
    reel("open-chest-by-the-altar.png"),
    "chest-and-arched-doorway.png",
    reel("interior-and-pond-entrance.png"),
    "glowing-trails-across-the-paintings.png",
    slide("lotus-pond-at-sunset.png"),
    reel("illuminated-sculpture-by-the-window.png"),
    "shrine-model-and-materials.png",
    "octagonal-room-blockout.png",
    "pond-view-through-the-arch.png",
    "early-room-layout-with-benches.png",
    "lighting-and-audio-sources.png",
    "floor-plan-and-central-carpet.png",
    reel("placing-the-landscape-paintings.png"),
    "exterior-and-entrance-preview.png",
    "flame-above-the-altar.png",
    "flame-texture-mask.png",
    "smoke-effect-test.png"
  ]);

  addCollection("grey-scout", "Grey Scout", [
    reel("hiding-in-tall-grass.png"),
    reel("treasure-chest-at-the-clearing.png"),
    slide("guard-reacting-to-the-scout.png"),
    "suspicious-guard-outside-the-building.png",
    "level-layout-in-unity.png",
    "forest-encounter.png",
    reel("perimeter-tree-placement.png"),
    "fenced-compound-from-above.png",
    reel("scout-between-two-guards.png"),
    "grass-cover-along-the-fence.png",
    reel("leaving-a-chest-as-a-guard-approaches.png")
  ]);

  addCollection("limited-space", "Limited Space", [
    reel("vertical-puzzle-tower.png"),
    reel("platforms-from-the-top-of-the-tower.png"),
    reel("lower-chambers.png"),
    slide("moving-a-cube-towards-the-beam.png"),
    reel("suspended-cube-above-the-test-floor.png"),
    reel("approaching-the-blaster.png"),
    reel("entering-the-machine-hall.png"),
    reel("cyan-blast-across-the-hall.png"),
    "pickup-prompt.png",
    reel("passage-through-a-hexagonal-opening.png")
  ]);

  addCollection("vr-platformer", "VR platformer", [
    reel("glowing-figure-in-a-dark-forest.png"),
    reel("vehicles-in-a-rocky-canyon.png"),
    reel("cliffside-platforms-and-wooden-walkway.png"),
    reel("mountaintop-at-sunset.png"),
    reel("night-path-among-pines.png")
  ], "Personal");

  addCollection("third-person-game-mechanics", "Third-Person Game Mechanics", [
    reel("snowy-village-encounter.png"),
    reel("shield-combat-on-the-bridge.png"),
    slide("running-through-the-snowy-forest.png"),
    slide("duel-beside-the-palisade.png"),
    slide("sword-and-shield-exchange.png"),
    reel("bridge-fight-through-the-bow-sight.png"),
    reel("opponent-leaping-across-the-bridge.png"),
    reel("village-attack-at-close-quarters.png")
  ]);

  addCollection("level-design", "Level Design", [
    slide("arena-towers-and-crossing-paths.png"),
    reel("upper-arena-blockout.png"),
    reel("arena-ramps-and-walkways.png"),
    reel("stone-bridge-in-profile.png"),
    reel("the-pit-plan-and-perspectives.png"),
    reel("the-pit-connected-rooms.png"),
    reel("the-pit-central-chamber.png"),
    "the-pit-floor-plan.png",
    reel("first-rpg-island-layout.png"),
    reel("first-rpg-forest-campsite.png"),
    reel("first-rpg-armoured-characters.png"),
    "first-rpg-pagoda-models.png",
    "first-rpg-town-buildings-and-props.png",
    "first-rpg-purple-tents-and-flags.png",
    "verticality-floor-heights.png",
    "verticality-courtyard-from-above.png"
  ]);

  addCollection("vr-shooter", "VR Shooter", [
    reel("station-office.jpg"),
    reel("central-beacon-in-the-plaza.jpg"),
    reel("space-station-above-a-blue-nebula.jpg"),
    "station-layout-in-the-editor.png",
    reel("enclosed-arena-from-above.jpg"),
    slide("weapon-in-a-glass-corridor.jpg"),
    slide("glowing-platform-from-above.jpg"),
    "passage-between-station-buildings.png",
    reel("courtyard-through-the-doorway.png"),
    reel("spacecraft-in-a-rocky-valley.jpg")
  ]);

  addCollection("real-time-strategy", "Real-time strategy", [
    reel("western-characters-at-the-station.png"),
    reel("aiming-down-the-main-street.png"),
    reel("selected-unit-by-the-tracks.png"),
    slide("turn-markers-on-the-street-grid.png"),
    slide("standoff-at-the-clock-tower.png"),
    reel("movement-tiles-around-a-unit.png")
  ]);

  addCollection("ar-adventure-book", "AR adventure book", [
    "illustration-library.jpg",
    reel("training-room-and-targets.png"),
    reel("crates-and-lit-workbench.png"),
    reel("treasure-chest-and-doorway.png"),
    "dungeon-cutaway.png",
    reel("armoured-characters-on-the-gallery.png"),
    reel("dragon-guarding-a-hoard.png"),
    reel("tablet-above-the-printed-page.jpg"),
    "storeroom-with-barrels-and-crates.png",
    "treasure-chamber-layout.png",
    "raised-corridor.png",
    "red-carpet-and-lit-table.png",
    "dragon-in-the-final-room.png"
  ], "Academic");

  addCollection("blender-studies", "Blender studies", [
    "tower-texture-layout.png",
    "untextured-robot-model.png",
    reel("character-colour-variations.png"),
    reel("procedural-blue-materials.png"),
    reel("stone-tower-in-a-rocky-landscape.png"),
    reel("robot-lighting-study.png")
  ], "Personal");

  addCollection("gcse-and-a-level-art", "GCSE and A-level art", [
    "geometric-logo-and-colour-tests.jpg",
    "green-armour-from-four-angles.jpg",
    "armoured-figure-studies.jpg",
    reel("fantasy-creature-sketches.jpg"),
    "seated-figure-in-warm-colours.jpg",
    "architectural-perspective.jpg",
    "robot-character-sketches.jpg",
    "fruit-bowl-colour-study.jpg",
    "character-construction-grid.jpg",
    "angry-expression-and-painted-study.jpg",
    "flower-character-turnarounds.jpg",
    "vegetable-character-designs.jpg",
    "still-life-with-bottles-bread-and-fish.jpg",
    reel("terraced-houses-in-ink.jpg"),
    "two-line-portraits.jpg",
    "character-expressions-and-proportions.jpg",
    "annotated-robot-mechanisms.jpg",
    "horse-movement-sequence.jpg",
    "bird-wings-in-flight.jpg",
    reel("animated-mouth-shapes.jpg"),
    "animal-walk-cycle.jpg",
    "colour-wheel-and-pinwheel-studies.jpg",
    "seated-figure-in-pencil.jpg",
    "bottle-and-fruit-in-pencil.jpg",
    "room-perspective-and-object-studies.jpg",
    "character-heads-and-expressions.jpg",
    "bird-animation-sequence.jpg",
    reel("pub-interior-illustration.jpg"),
    "figure-proportions-from-three-angles.png"
  ], "Academic");

  addCollection("super-chill", "Super-Chill", [
    reel("silhouettes-in-a-bright-office.png"),
    reel("blaster-controller-model.png"),
    slide("target-range-and-training-opponent.png")
  ]);

  addCollection("saime", "SAIME", [
    reel("warehouse-aisles-and-storage-bays.png"),
    slide("shop-floor-and-warehouse-from-above.png"),
    slide("staffed-checkout.png"),
    slide("product-displays-along-the-aisle.png"),
    reel("pallets-on-the-warehouse-grid.png"),
    "shop-and-storage-grid-comparison.png",
    reel("stocked-shelves.png"),
    reel("simulation-preview-at-the-control-desk.png"),
    reel("selecting-a-shelf-in-vr.png"),
    "simulation-architecture-diagram.png"
  ]);

  addCollection("beatbox-vr", "BeatBox VR", [
    reel("playing-a-song-in-the-studio.png"),
    "drum-kit-class-diagram.png",
    slide("drum-kit-with-illuminated-cymbals.png"),
    slide("studio-kit-from-the-side.png"),
    "early-drum-prototype.png",
    reel("drum-and-cymbal-collision-volumes.png"),
    reel("hi-hat-lighting-test.png"),
    "drum-object-pools-in-unity.png",
    "upsurge-mechanics-code.png",
    "three-menu-prototypes.png",
    "settings-in-the-prototype-studio.png",
    reel("floating-controls-from-the-side.png"),
    reel("pause-menu-above-the-cymbals.png"),
    reel("play-along-track-selection.png"),
    reel("tutorial-controls-above-the-kit.png"),
    "development-schedule-and-notes.png",
    "feature-planning-gantt-chart.png"
  ]);

  addCollection("world-chaos", "World Chaos", [
    reel("forest-clearing-on-generated-terrain.png"),
    slide("pine-trees-on-the-mountain-slopes.png"),
    slide("desert-boulders.png"),
    slide("snowy-canyon.png"),
    "four-biomes-and-terrain-settings.png",
    "terrain-generation-flowchart.png",
    "mountain-title-screen.png"
  ]);

  addCollection("influx", "Influx", [
    reel("ship-system-alarm.png"),
    reel("connected-compartments-among-the-stars.png"),
    slide("ship-panorama.png"),
    reel("ship-layout-from-above.png"),
    slide("view-from-the-far-end-of-the-station.png"),
    reel("rotating-the-overhead-camera.png"),
    "difficulty-selection.png",
    "easy-layout-with-three-rooms.png",
    "medium-layout-with-offset-rooms.png",
    "hard-layout-with-branching-corridors.png",
    "level-settings-in-unity.png",
    "medium-difficulty-selected.png",
    "ship-system-status-bars.png",
    "debug-controls-and-systems-display.png",
    reel("crew-approaching-a-repair-terminal.png"),
    reel("refining-rocks-on-board.png"),
    reel("alien-capture-among-the-machinery.png"),
    "star-field-backdrop.png",
    "green-title-banner.png",
    "title-over-gameplay.png",
    "title-against-the-stars.png",
    "cropped-space-title-banner.png"
  ]);

  addCollection("mim-asset-loading-system", "MiM Asset Loading System", [
    reel("cube-loaded-from-separate-streams.png"),
    "asset-file-and-substream-layout.png",
    "modular-asset-loading-flowchart.png",
    "scene-before-and-after-loading.png",
    "radial-menu-shader-in-unity.png",
    reel("radial-menu-icons.png")
  ]);

  addCollection("game-of-life", "Game of Life", [
    reel("patterns-on-the-simulation-board.png"),
    "key-to-nine-cell-patterns.png",
    reel("fading-trails-of-past-generations.png"),
    "block-of-four-green-cells.png",
    "beehive-of-six-green-cells.png",
    "loaf-still-life.png",
    "orange-blinker-oscillator.png",
    "toad-oscillator.png",
    "coral-beacon-oscillator.png",
    "purple-glider.png",
    "lightweight-spaceship.png",
    "middleweight-spaceship.png"
  ]);

  addCollection("aether-tag", "Aether Tag", [
    reel("three-elemental-wands.png"),
    reel("wand-models-in-unity.png"),
    reel("shield-model-and-settings.png")
  ]);

  addCollection("snake-ai", "Snake AI", [
    reel("game-board-and-profiler.png"),
    "behaviour-tree-for-the-next-move.png",
    "agent-performance-chart.png"
  ]);

  addCollection("persephone-l-system-renderer", "Persephone - L-System Renderer", [
    reel("asymmetric-tree-leaning-right.png"),
    reel("six-tree-variations.png"),
    "curved-blue-shoots.png",
    "segmented-stalks.png",
    "side-branch-at-night.png",
    reel("interwoven-coloured-branches.png"),
    "twisting-stem.png",
    "joints-between-segments.png",
    "horizontal-branches-in-the-editor.png",
    "first-branches-of-a-young-plant.png",
    "red-and-green-growth-nodes.png",
    reel("arching-branches-above-the-hills.png"),
    reel("renderer-controls-and-branch-fan.png"),
    "sparse-upright-branches.png",
    "thin-trunk-and-broad-canopy.png",
    reel("forked-crown.png"),
    reel("branching-silhouette-at-sunset.png")
  ]);

  addCollection("fps-level-design", "FPS with Procedurally Generated Environments", [
    reel("generated-city-skyline-at-night.jpg"),
    reel("generated-hills-under-a-night-sky.jpg"),
    slide("green-walkways-and-pink-pickups.png"),
    "stacked-floors-in-the-editor.png",
    reel("walkways-between-towers.png"),
    reel("sight-lines-across-the-lower-courtyard.png")
  ]);

  const selectImages = files => files.map(file => images.find(entry => entry.file === file));
  const track = document.querySelector(".reel-track");
  const pathFor = (file, folder) => "images/" + folder + "/" + file.replace(/\.\w+$/, ".webp");
  const previewFor = file => pathFor(file, /\.gif$/i.test(file) ? "preview" : "thumb");

  function thumbnail(entry) {
    const link = document.createElement("a");
    link.className = "gallery-image";
    link.href = "images/" + entry.file;
    link.dataset.lightbox = "gallery";
    const group = groups.get(entry.project);
    const label = [entry.title, ...(track ? entry.categories : []), entry.detail].join(" · ");
    link.dataset.title = label;
    if (group.study) link.dataset.study = group.study;
    const animated = /\.gif$/i.test(entry.file);
    if (animated) {
      link.dataset.animated = "true";
      link.dataset.motion = pathFor(entry.file, "motion");
    }
    const image = `<img src="${previewFor(entry.file)}" alt="${label}${animated ? " (GIF)" : ""}" loading="lazy" decoding="async">`;
    if (track) {
      link.innerHTML = `<div class="cover">${image}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>
        </div>
        <div class="reel-caption" aria-hidden="true">
          <div class="card-meta">${categoryTags(entry.categories)}</div>
          <strong>${entry.title}</strong>
          <small>${entry.detail}</small>
        </div>`;
    } else {
      link.innerHTML = `${image}<span aria-hidden="true">${entry.detail}</span>`;
    }
    if (!animated) return link;
    const tile = document.createElement("div");
    tile.append(link);
    return tile;
  }

  function categoryTags(categories) {
    return categories.map(tag => `<span class="category ${tag.toLowerCase()}">${tag}</span>`).join("");
  }

  if (track) {
    return {
      groups,
      slideFor: entry => ({ ...groups.get(entry.project).info, src: pathFor(entry.file, "preview") }),
      renderReel: entries => track.append(...entries.map(thumbnail))
    };
  }

  const highlights = [
    "grounded-xr-selecting-a-component.png",
    "eyeora-city-skyline-above-the-water.png",
    "beatbox-vr-playing-a-song-in-the-studio.png",
    "world-chaos-forest-clearing-on-generated-terrain.png",
    "pagoda-illuminated-sculpture-by-the-window.png",
    "saime-warehouse-aisles-and-storage-bays.png",
    "influx-ship-system-alarm.png",
    "limited-space-vertical-puzzle-tower.png",
    "vr-shooter-space-station-above-a-blue-nebula.jpg",
    "grey-scout-scout-between-two-guards.png",
    "blender-studies-tower-texture-layout.png",
    "beatbox-vr-drum-kit-class-diagram.png",
    "pagoda-lotus-pond-at-sunset.png"
  ];
  const featured = selectImages(highlights);
  const grid = document.querySelector(".gallery-grid");
  const collection = document.querySelector(".collection");
  const [byProject, allMedia] = document.querySelectorAll(".gallery-views a");
  const status = document.querySelector(".listing-count");
  const params = new URL(location.href).searchParams;
  // Old bookmarks still open the renamed or merged collection.
  const legacyProjects = new Map([
    ["third-person-rpg", "third-person-game-mechanics"],
    ["the-pit", "level-design"],
    ["my-first-rpg", "level-design"],
    ["arena-shooter-prototype", "level-design"],
    ["vr-blaster", "super-chill"],
    ["space-rail-shooter", "vr-shooter"]
  ]);
  const requested = params.get("project");
  const selected = groups.get(legacyProjects.get(requested) ?? requested);
  const mediaView = params.get("view") === "media";
  const countLabel = n => n + (n === 1 ? " image" : " images");
  const category = params.get("category");

  function setViewLinks(filter) {
    byProject.href = "gallery.html" + (filter ? "?category=" + filter : "");
    allMedia.href = "gallery.html?view=media" + (filter ? "&category=" + filter : "");
  }

  if (selected) {
    document.querySelector(".filter-bar").hidden = true;
    setViewLinks(selected.categories.some(tag => tag.toLowerCase() === category) ? category : "");
    byProject.hash = "project-" + selected.id;
    byProject.textContent = "← By project";
    collection.hidden = false;
    collection.querySelector("h2").textContent = selected.title;
    if (selected.description) {
      const description = collection.querySelector("p");
      description.hidden = false;
      description.textContent = selected.description;
    }
    if (selected.study) {
      const study = collection.querySelector("a");
      study.href = selected.study;
      study.hidden = false;
    }
    grid.append(...selected.entries.map(thumbnail));
    status.textContent = countLabel(selected.entries.length);
    return;
  }

  function projectCard(group) {
    const link = document.createElement("a");
    link.className = "project-cover";
    link.id = "project-" + group.id;
    const cover = featured.find(entry => entry.project === group.id) || group.entries[0];
    const tags = categoryTags(group.categories);
    link.innerHTML = `<div class="cover"><img src="${previewFor(cover.file)}" alt="" loading="lazy" decoding="async">
        <span class="media-total">${countLabel(group.entries.length)}</span></div>
      <div class="collection-copy"><div class="card-meta">${tags}</div><h2>${group.title}</h2></div>`;
    return link;
  }

  (mediaView ? allMedia : byProject).setAttribute("aria-current", "page");
  const orderedGroups = [...new Set([...featured.map(entry => groups.get(entry.project)), ...groups.values()])];
  const entries = mediaView
    ? [...featured, ...orderedGroups.flatMap(group => group.entries.filter(entry => !highlights.includes(entry.file)))]
    : orderedGroups;
  const tiles = entries.map(mediaView ? thumbnail : projectCard);
  if (!mediaView) grid.classList.add("project-index");
  grid.append(...tiles);

  // Keep each GIF's playback choice across category changes.
  setupFilters(entries, (visible, active) => {
    const chosen = new Set(visible);
    const filter = active === "All" ? "" : active.toLowerCase();
    setViewLinks(filter);
    tiles.forEach((tile, i) => {
      tile.hidden = !chosen.has(entries[i]);
      if (!mediaView) tile.href = "gallery.html?project=" + entries[i].id + (filter ? "&category=" + filter : "");
    });
    const total = visible.length;
    status.textContent = mediaView ? countLabel(total) :
      total + (total === 1 ? " project" : " projects") + " / " +
      countLabel(visible.reduce((sum, group) => sum + group.entries.length, 0));
  });
  const returning = document.getElementById(location.hash.slice(1));
  if (returning && grid.contains(returning) && !returning.hidden) {
    returning.focus({ preventScroll: true });
    returning.scrollIntoView({ block: "center", behavior: "instant" });
  }
})();
