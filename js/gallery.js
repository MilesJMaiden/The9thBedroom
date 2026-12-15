(() => {
  const images = [];
  function addSeries(title, category, prefix, count, extensions = {}, project = "") {
    for (let i = 1; i <= count; i++) {
      const file = prefix + i + "." + (extensions[i] || extensions.default || "png");
      images.push({ title, categories: [category], file, project });
    }
  }

  // Keep the headset captures and interface studies in the order a trainee encounters them.
  const training = [
    ["LaunchGuiGif.gif", "Starting the local assistant"],
    ["HighlightComponent.png", "Selecting a component"],
    ["S1Gif.gif", "Inspecting a part"],
    ["S4Gif.gif", "Adding a part to a question"],
    ["UIKeyboard.png", "Asking a question in VR"],
    ["UIMockedResponse.png", "Example question with selected parts"],
    ["UIResponseWaiting.png", "Waiting for a reply"],
    ["Screenshot 2026-11-11 131018.png", "Waiting for the assistant beside the model"],
    ["UICitation.png", "Training step and source page"],
    ["UICitation2.png", "Citation beside the highlighted part"],
    ["S2Gif.gif", "Opening a cited PDF"],
    ["S3Gif.gif", "Opening the caution for step seven"],
    ["S6Gif.gif", "Reviewing the caution for step twelve"],
    ["UIMenu.png", "Main menu"],
    ["UIDisclaimer.png", "Disclaimer panel"],
    ["UISelection.png", "Component selection controls"],
    ["UIHiddenComponents.png", "Restoring hidden parts"],
    ["UIUserQ.png", "Question panel"],
    ["Screenshot 2026-10-23 110731.png", "Thinking indicator"],
    ["UIResponse.png", "Step panel layout"],
    ["UIPDFViewer.png", "PDF reader controls"]
  ].map(([file, detail]) => ({
    title: "Local AI for XR Training", categories: ["Professional"], project: "grounded-xr", file, detail
  }));
  images.push(...training);

  addSeries("Eyeora", "Professional", "Eyeora", 22, { 1: "jpg", 2: "jpg", 5: "jpg", 12: "jpg" });
  addSeries("Midnight at the Pagoda", "Personal", "MPScene", 7, {}, "pagoda");
  addSeries("Grey Scout", "Academic", "GreyScoutDemake", 11, {}, "grey-scout");
  addSeries("Limited Space", "Academic", "LimitedSpaceLevel", 3, {}, "limited-space");
  addSeries("Limited Space", "Academic", "LimitedSpaceObjectMove", 2, {}, "limited-space");
  addSeries("VR platformer", "Personal", "3dplatformer", 5);
  addSeries("Third-person RPG", "Personal", "3rdPersonRpg", 8);
  addSeries("The Pit", "Personal", "ThePit", 4);
  addSeries("VR shooter", "Academic", "VRShooter", 9, { default: "jpg", 4: "png", 8: "png", 9: "png" });
  addSeries("Real-time strategy", "Personal", "RTSGame", 6);
  addSeries("AR adventure book", "Academic", "ARCYOA", 8, { 1: "jpg", 8: "jpg" });
  addSeries("Blender studies", "Personal", "blend", 6, { 1: "PNG" });
  addSeries("GCSE and A-level art", "Academic", "drawing", 29, { default: "jpg", 29: "png" });
  addSeries("My first RPG", "Personal", "RPG", 6);
  addSeries("VR blaster", "Personal", "VRBlaster", 2);
  images.push(
    { title: "Super Chill", categories: ["Personal"], file: "SuperChill1.png" },
    { title: "Space rail shooter", categories: ["Personal"], file: "spacerail1.jpg" },
    { title: "SAIME", categories: ["Professional", "Academic"], file: "Saime5.png" },
    { title: "BeatBox VR", categories: ["Academic", "Personal"], file: "PlayMode1.png" },
    { title: "World Chaos", categories: ["Academic"], file: "ForrestTerrain.png" },
    { title: "Influx", categories: ["Academic"], file: "InfluxAlarmRepair.png" },
    { title: "Midnight at the Pagoda", categories: ["Personal"], file: "MPLD7.png", project: "pagoda" },
    { title: "BeatBox VR class diagram", categories: ["Academic", "Personal"], file: "BeatboxVRClasses.png" }
  );

  function thumbnail(entry) {
    const link = document.createElement("a");
    link.className = "gallery-image";
    link.href = "images/" + entry.file;
    link.dataset.lightbox = "gallery";
    const animated = /\.gif$/i.test(entry.file);
    const label = entry.detail ? entry.title + " · " + entry.detail : entry.title;
    link.dataset.title = label;
    if (animated) link.dataset.animated = "true";
    if (entry.project === "grounded-xr") link.classList.add("training-image");
    const preview = animated || previews.has(entry.file)
      ? "images/preview/" + entry.file.replace(/\.\w+$/, ".webp")
      : link.href;
    link.innerHTML = `<img src="${preview}" alt="${label}${animated ? " (GIF)" : ""}" loading="lazy">
      <span aria-hidden="true">${entry.detail && !track ? entry.detail : entry.title}</span>`;
    if (!animated) return link;
    // Keep the playback button and image link in a single grid or reel cell.
    const tile = document.createElement("div");
    tile.append(link);
    return tile;
  }

  // Mix projects in the first rows while preserving the full series in each collection.
  const highlights = ["HighlightComponent.png", "Eyeora21.png", "PlayMode1.png", "ForrestTerrain.png", "MPLD7.png",
    "Saime5.png", "InfluxAlarmRepair.png", "LimitedSpaceLevel1.png", "VRShooter3.jpg",
    "GreyScoutDemake9.png", "blend1.PNG", "BeatboxVRClasses.png", "MPScene7.png"];
  const previews = new Set([...highlights, ...training.map(entry => entry.file)]);
  const featured = highlights.map(file => images.find(entry => entry.file === file));
  const track = document.querySelector(".reel-track");
  if (track) {
    track.append(...featured.map(thumbnail));
    return;
  }

  const grid = document.querySelector(".gallery-grid");
  const collection = document.querySelector(".collection");
  const filters = document.querySelector(".filter-bar");
  const ordered = [...featured, ...images.filter(entry => !highlights.includes(entry.file))];
  const project = new URL(location.href).searchParams.get("project");
  const series = project && images.filter(entry => entry.project === project);
  // Keep the same elements and each GIF's playback choice across category changes.
  const collectionImages = series?.length ? series : ordered;
  const tiles = collectionImages.map(thumbnail);
  grid.append(...tiles);
  function render(entries) {
    const selected = new Set(entries);
    tiles.forEach((tile, i) => { tile.hidden = !selected.has(collectionImages[i]); });
    document.querySelector('[role="status"]').textContent = entries.length + " images";
  }

  if (series?.length) {
    filters.hidden = true;
    collection.hidden = false;
    collection.querySelector("h2").textContent = series[0].title;
    render(series);
  } else {
    setupFilters(ordered, render);
  }
})();
