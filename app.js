const videos = [
  {
    id: "trees",
    title: "The secret life of a city tree",
    author: "Moss & Memory",
    category: "Curious",
    duration: "12:48",
    views: "8 min read",
    description: "A tiny ecosystem is happening right above your head. Take a closer look at the quiet, generous world of an old city tree.",
    image: "photo-1441974231531-c6227db76b6e",
    imagePosition: "center 55%",
  },
  {
    id: "pottery",
    title: "Making a bowl, slowly",
    author: "Studio Sunday",
    category: "Unwind",
    duration: "18:06",
    views: "18 min",
    description: "Clay, water, and the lovely reminder that some things are better when you don't rush them.",
    image: "photo-1565193566173-7a0ee3dbe261",
    imagePosition: "center 50%",
  },
  {
    id: "ocean",
    title: "A small film about the big blue",
    author: "Open Water",
    category: "Unwind",
    duration: "09:32",
    views: "9 min",
    description: "Drift beneath the surface for a little while. No destination, no agenda, just the ocean doing its thing.",
    image: "photo-1518837695005-2083093ee35b",
    imagePosition: "center 50%",
  },
  {
    id: "architecture",
    title: "The houses that grow with you",
    author: "Soft Geometry",
    category: "Get inspired",
    duration: "14:21",
    views: "14 min",
    description: "An architect reimagines what home can be when it adapts to the people and seasons inside it.",
    image: "photo-1600210492486-724fe5c67fb0",
    imagePosition: "center 50%",
  },
  {
    id: "mushrooms",
    title: "Everything is connected underground",
    author: "Field Notes",
    category: "Go deep",
    duration: "22:15",
    views: "22 min",
    description: "Follow the fungal threads that link forests together, and rethink what it means to be an individual.",
    image: "photo-1504545102780-26774c1bb073",
    imagePosition: "center 50%",
  },
  {
    id: "train",
    title: "Taking the scenic route, always",
    author: "Window Seat",
    category: "Get inspired",
    duration: "11:03",
    views: "11 min",
    description: "A window-seat meditation on slow travel, unfamiliar stations, and the beauty in getting there.",
    image: "photo-1474487548417-781cb71495f3",
    imagePosition: "center 50%",
  },
];

const grid = document.querySelector("#video-grid");
const searchInput = document.querySelector("#search-input");
const emptyState = document.querySelector("#empty-state");
const modal = document.querySelector("#watch-modal");
const saved = new Set(JSON.parse(localStorage.getItem("elsewhere-saved") || "[]"));
const history = new Set(JSON.parse(localStorage.getItem("elsewhere-history") || "[]"));
let selectedCategory = "All";
let currentView = "discover";
let activeVideoId = null;
let toastTimer;

const imageUrl = (image, width = 720) =>
  `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=80`;

function visibleVideos() {
  const query = searchInput.value.trim().toLowerCase();
  return videos.filter((video) => {
    const matchesView = currentView === "saved" ? saved.has(video.id) : currentView !== "history" || history.has(video.id);
    const matchesCategory = selectedCategory === "All" || video.category === selectedCategory;
    const matchesQuery = !query || `${video.title} ${video.author} ${video.category}`.toLowerCase().includes(query);
    return matchesView && matchesCategory && matchesQuery;
  });
}

function renderVideos() {
  const items = visibleVideos();
  grid.innerHTML = items.map((video) => `
    <article class="video-card" data-id="${video.id}">
      <div class="thumbnail-wrap" data-watch="${video.id}" role="button" tabindex="0" aria-label="Watch ${video.title}">
        <img class="thumbnail" src="${imageUrl(video.image)}" alt="" loading="lazy" style="object-position:${video.imagePosition}" />
        <div class="thumbnail-overlay"><span class="play-button">▶</span></div>
        <span class="duration">${video.duration}</span>
        <button class="save-button ${saved.has(video.id) ? "saved" : ""}" data-save="${video.id}" aria-label="${saved.has(video.id) ? "Remove from" : "Save to"} your shelf">${saved.has(video.id) ? "♥" : "♡"}</button>
      </div>
      <div class="card-meta"><span>${video.category}</span><span class="meta-dot">·</span><span>${video.views}</span></div>
      <h3 class="card-title">${video.title}</h3>
      <p class="card-author">By ${video.author}</p>
    </article>
  `).join("");
  grid.hidden = items.length === 0;
  emptyState.hidden = items.length !== 0;
  document.querySelector("#video-count").textContent = `${String(items.length).padStart(2, "0")} ${items.length === 1 ? "STORY" : "STORIES"}`;
  document.querySelector("#saved-count").textContent = saved.size;
}

function setCategory(category) {
  selectedCategory = category;
  document.querySelectorAll(".mood-chip").forEach((chip) => {
    chip.classList.toggle("selected", chip.dataset.filter === category);
  });
  renderVideos();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2100);
}

function toggleSaved(id) {
  const video = videos.find((item) => item.id === id);
  if (!video) return;
  if (saved.has(id)) {
    saved.delete(id);
    showToast("Removed from your shelf");
  } else {
    saved.add(id);
    showToast("Tucked away for later");
  }
  localStorage.setItem("elsewhere-saved", JSON.stringify([...saved]));
  renderVideos();
  if (activeVideoId === id) updateModalSave();
}

function updateModalSave() {
  const button = document.querySelector("#modal-save");
  const isSaved = saved.has(activeVideoId);
  button.classList.toggle("saved", isSaved);
  button.innerHTML = `${isSaved ? "♥" : "♡"} <span>${isSaved ? "Saved to shelf" : "Save for later"}</span>`;
}

function openVideo(id) {
  const video = videos.find((item) => item.id === id);
  if (!video) return;
  activeVideoId = id;
  history.delete(id);
  history.add(id);
  localStorage.setItem("elsewhere-history", JSON.stringify([...history]));
  document.querySelector("#modal-category").textContent = `${video.category} · ${video.duration}`;
  document.querySelector("#modal-title").textContent = video.title;
  document.querySelector("#modal-description").textContent = video.description;
  document.querySelector("#modal-player").innerHTML = `
    <img src="${imageUrl(video.image, 1200)}" alt="" />
    <div class="modal-play-message">
      <div>
        <span>✳</span>
        <p>A little preview of your next detour.</p>
        <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(video.title)}" target="_blank" rel="noopener noreferrer">Find it on YouTube ↗</a>
      </div>
    </div>
  `;
  updateModalSave();
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.querySelector("#modal-close").focus();
}

function closeVideo() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  activeVideoId = null;
}

document.querySelector("#mood-chips").addEventListener("click", (event) => {
  const chip = event.target.closest("[data-filter]");
  if (chip) setCategory(chip.dataset.filter);
});
document.querySelectorAll(".mood-link").forEach((button) => {
  button.addEventListener("click", () => {
    currentView = "discover";
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.view === "discover"));
    document.querySelector("#current-page").textContent = "Discover";
    document.querySelector("#page-title").innerHTML = "Find your next<br /><em>rabbit hole.</em>";
    document.querySelector("#feed-title").textContent = `A little ${button.dataset.category.toLowerCase()}`;
    setCategory(button.dataset.category);
    document.querySelector("#sidebar").classList.remove("open");
  });
});
document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => {
    currentView = button.dataset.view;
    selectedCategory = "All";
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link === button));
    document.querySelectorAll(".mood-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "All"));
    const labels = { discover: "Discover", saved: "Your shelf", history: "Watch history" };
    document.querySelector("#current-page").textContent = labels[currentView];
    document.querySelector("#page-title").innerHTML = currentView === "saved" ? "Keep the good<br /><em>ones close.</em>" : currentView === "history" ? "Every detour<br /><em>leaves a trace.</em>" : "Find your next<br /><em>rabbit hole.</em>";
    document.querySelector("#feed-title").textContent = currentView === "saved" ? "Saved for a slower moment" : currentView === "history" ? "Your recent wanderings" : "Little things, big worlds";
    renderVideos();
    document.querySelector("#sidebar").classList.remove("open");
  });
});
searchInput.addEventListener("input", renderVideos);
grid.addEventListener("click", (event) => {
  const saveButton = event.target.closest("[data-save]");
  if (saveButton) {
    event.stopPropagation();
    toggleSaved(saveButton.dataset.save);
    return;
  }
  const watchTarget = event.target.closest("[data-watch]");
  if (watchTarget) openVideo(watchTarget.dataset.watch);
});
grid.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-watch]")) {
    event.preventDefault();
    openVideo(event.target.dataset.watch);
  }
});
document.querySelector("#surprise-button").addEventListener("click", () => {
  const pool = visibleVideos();
  const video = pool[Math.floor(Math.random() * pool.length)];
  if (video) openVideo(video.id);
  else showToast("Try clearing your search first");
});
document.querySelector("#explore-feature").addEventListener("click", () => {
  setCategory("Get inspired");
  document.querySelector("#feed-title").textContent = "The art of getting lost";
  document.querySelector("#feed-overline").textContent = "THIS WEEK'S DETOUR";
  document.querySelector(".video-section").scrollIntoView({ behavior: "smooth", block: "start" });
});
document.querySelector("#clear-filters").addEventListener("click", () => {
  searchInput.value = "";
  currentView = "discover";
  setCategory("All");
  document.querySelector("#feed-title").textContent = "Little things, big worlds";
  document.querySelector("#current-page").textContent = "Discover";
  renderVideos();
});
document.querySelector("#modal-close").addEventListener("click", closeVideo);
document.querySelector("#modal-save").addEventListener("click", () => activeVideoId && toggleSaved(activeVideoId));
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeVideo();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeVideo();
    document.querySelector("#sidebar").classList.remove("open");
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});
document.querySelector("#mobile-menu").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("open");
});

renderVideos();
