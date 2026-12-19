const starterVideos = [
  {
    id: "trees",
    title: "The secret life of a city tree",
    author: "Moss & Memory",
    category: "Science",
    duration: "12:48",
    views: "284K views · 3 days ago",
    description: "A tiny ecosystem is happening right above your head. Take a closer look at the quiet, generous world of an old city tree.",
    image: "photo-1441974231531-c6227db76b6e",
    imagePosition: "center 55%",
  },
  {
    id: "pottery",
    title: "Making a bowl, slowly",
    author: "Studio Sunday",
    category: "DIY",
    duration: "18:06",
    views: "91K views · 1 week ago",
    description: "Clay, water, and the lovely reminder that some things are better when you don't rush them.",
    image: "photo-1565193566173-7a0ee3dbe261",
    imagePosition: "center 50%",
  },
  {
    id: "ocean",
    title: "A small film about the big blue",
    author: "Open Water",
    category: "Nature",
    duration: "09:32",
    views: "1.2M views · 2 weeks ago",
    description: "Drift beneath the surface for a little while. No destination, no agenda, just the ocean doing its thing.",
    image: "photo-1518837695005-2083093ee35b",
    imagePosition: "center 50%",
  },
  {
    id: "architecture",
    title: "The houses that grow with you",
    author: "Soft Geometry",
    category: "Architecture",
    duration: "14:21",
    views: "438K views · 5 days ago",
    description: "An architect reimagines what home can be when it adapts to the people and seasons inside it.",
    image: "photo-1600210492486-724fe5c67fb0",
    imagePosition: "center 50%",
  },
  {
    id: "mushrooms",
    title: "Everything is connected underground",
    author: "Field Notes",
    category: "Science",
    duration: "22:15",
    views: "2.1M views · 1 month ago",
    description: "Follow the fungal threads that link forests together, and rethink what it means to be an individual.",
    image: "photo-1504545102780-26774c1bb073",
    imagePosition: "center 50%",
  },
  {
    id: "train",
    title: "Taking the scenic route, always",
    author: "Window Seat",
    category: "Travel",
    duration: "11:03",
    views: "673K views · 6 days ago",
    description: "A window-seat meditation on slow travel, unfamiliar stations, and the beauty in getting there.",
    image: "photo-1474487548417-781cb71495f3",
    imagePosition: "center 50%",
  },
  {
    id: "music",
    title: "A live session from the little room",
    author: "Room Tone",
    category: "Music",
    duration: "24:16",
    views: "356K views · 2 days ago",
    description: "An intimate live set, recorded in one take with the windows open and nowhere else to be.",
    image: "photo-1516280440614-37939bbacd81",
    imagePosition: "center 50%",
  },
  {
    id: "gaming",
    title: "Building a world one block at a time",
    author: "Crafted Worlds",
    category: "Gaming",
    duration: "16:42",
    views: "912K views · 1 week ago",
    description: "A relaxing tour through a tiny, carefully built world and the ideas that brought it to life.",
    image: "photo-1542751371-adc38448a05e",
    imagePosition: "center 50%",
  },
  {
    id: "comedy",
    title: "The joy of making ordinary things funny",
    author: "Good Company",
    category: "Comedy",
    duration: "08:57",
    views: "1.8M views · 4 days ago",
    description: "A quick set about the small absurdities we all recognize and laugh about together.",
    image: "photo-1527224857830-43a7acc85260",
    imagePosition: "center 50%",
  },
  {
    id: "live",
    title: "Sunrise from a quiet mountain cabin",
    author: "Outside, Live",
    category: "Live",
    duration: "LIVE",
    views: "4.2K watching",
    description: "A peaceful live view as the morning light moves over the mountains.",
    image: "photo-1464822759023-fed622ff2c3b",
    imagePosition: "center 50%",
  },
];

const videos = [
  ...starterVideos,
  ...JSON.parse(localStorage.getItem("elsewhere-created") || "[]"),
];
const channelProfile = JSON.parse(localStorage.getItem("ituer-channel-profile") || '{"name":"Jamie Parker","image":""}');
let pendingChannelImage = channelProfile.image;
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

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
})[character]);

function videoImage(video, width = 720) {
  if (video.youtubeId) return `https://i.ytimg.com/vi/${encodeURIComponent(video.youtubeId)}/hqdefault.jpg`;
  return imageUrl(video.image, width);
}

function visibleVideos() {
  const query = searchInput.value.trim().toLowerCase();
  const recentOnly = selectedCategory === "Recently uploaded";
  return videos.filter((video) => {
    const isChannelVideo = Boolean(video.youtubeId || video.localVideo);
    const matchesView = currentView === "discover"
      || (currentView === "saved" && saved.has(video.id))
      || (currentView === "history" && history.has(video.id))
      || ((currentView === "my-videos" || currentView === "channel") && isChannelVideo);
    const matchesCategory = selectedCategory === "All" || recentOnly || video.category === selectedCategory;
    const matchesQuery = !query || `${video.title} ${video.author} ${video.category}`.toLowerCase().includes(query);
    return matchesView && matchesCategory && matchesQuery;
  }).sort((a, b) => recentOnly ? Number(Boolean(b.youtubeId)) - Number(Boolean(a.youtubeId)) : 0);
}

function renderVideos() {
  const items = visibleVideos();
  grid.innerHTML = items.map((video) => {
    const isChannelVideo = Boolean(video.youtubeId || video.localVideo);
    const author = isChannelVideo ? channelProfile.name : video.author;
    const initials = author.split(/\s+/).map((part) => part[0]).join("").slice(0, 2);
    const avatar = isChannelVideo && channelProfile.image
      ? `<img src="${escapeHtml(channelProfile.image)}" alt="" />`
      : escapeHtml(initials);
    const thumbnail = video.localVideo
      ? `<div class="local-video-thumbnail"><span>▶</span><small>YOUR VIDEO</small></div>`
      : `<img class="thumbnail" src="${videoImage(video)}" alt="" loading="lazy" style="object-position:${escapeHtml(video.imagePosition || "center")}" />`;
    return `
      <article class="video-card" data-id="${escapeHtml(video.id)}">
        <div class="thumbnail-wrap" data-watch="${escapeHtml(video.id)}" role="button" tabindex="0" aria-label="Watch ${escapeHtml(video.title)}">
          ${thumbnail}
          <div class="thumbnail-overlay"><span class="play-button">▶</span></div>
          <span class="duration">${escapeHtml(video.duration)}</span>
          <button class="save-button ${saved.has(video.id) ? "saved" : ""}" data-save="${escapeHtml(video.id)}" aria-label="${saved.has(video.id) ? "Remove from" : "Save to"} your shelf">${saved.has(video.id) ? "♥" : "♡"}</button>
        </div>
        <div class="video-info">
          <span class="channel-avatar">${avatar}</span>
          <div class="video-copy">
            <h3 class="card-title">${escapeHtml(video.title)}</h3>
            <p class="card-author">${escapeHtml(author)}</p>
            <p class="card-stats">${escapeHtml(video.views)}</p>
          </div>
          <button class="card-more" aria-label="More options">⋮</button>
        </div>
      </article>
    `;
  }).join("");
  grid.hidden = items.length === 0;
  emptyState.hidden = items.length !== 0;
  document.querySelector("#channel-page").hidden = currentView !== "channel";
  document.querySelector("#video-count").textContent = `${String(items.length).padStart(2, "0")} ${items.length === 1 ? "VIDEO" : "VIDEOS"}`;
  document.querySelector("#saved-count").textContent = saved.size;
  document.querySelector("#empty-state").querySelector("p").textContent = currentView === "history"
    ? "Videos you watch will show up here."
    : currentView === "saved"
      ? "Save a video and it will be waiting here."
      : currentView === "my-videos"
        ? "Videos you add will show up here."
        : currentView === "channel"
          ? "Post your first video to your channel."
        : currentView === "shorts" || currentView === "subscriptions"
          ? "This section is waiting for more videos."
        : "Try another search or category.";
}

function setCategory(category) {
  selectedCategory = category;
  document.querySelectorAll(".mood-chip").forEach((chip) => {
    chip.classList.toggle("selected", chip.dataset.filter.toLowerCase() === category.toLowerCase());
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
  document.querySelector("#modal-player").innerHTML = video.localVideo
    ? `<video src="${escapeHtml(video.localUrl)}" controls autoplay playsinline></video>`
    : video.youtubeId
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1" title="${escapeHtml(video.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
    : `
      <img src="${videoImage(video, 1200)}" alt="" />
      <div class="modal-play-message">
        <div>
          <span>▶</span>
          <p>This video is a sample recommendation.</p>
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
  document.querySelector("#modal-player").replaceChildren();
  document.body.style.overflow = "";
  activeVideoId = null;
}

function closeNavigation() {
  document.querySelector("#sidebar").classList.remove("open");
  document.querySelector("#app-shell").classList.remove("sidebar-expanded");
}

document.querySelector("#mood-chips").addEventListener("click", (event) => {
  const chip = event.target.closest("[data-filter]");
  if (chip) {
    currentView = "discover";
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.view === "discover"));
    document.querySelector("#feed-title").textContent = chip.dataset.filter === "All" ? "Recommended" : chip.dataset.filter;
    setCategory(chip.dataset.filter);
  }
});
document.querySelectorAll(".mood-link").forEach((button) => {
  button.addEventListener("click", () => {
    currentView = "discover";
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.remove("active"));
    document.querySelector('[data-view="discover"]').classList.add("active");
    const category = button.dataset.category === "Trending" ? "All" : button.dataset.category;
    document.querySelector("#feed-title").textContent = button.dataset.category === "Trending" ? "Trending" : `${category} videos`;
    setCategory(category);
    closeNavigation();
  });
});
document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => {
  if (button.classList.contains("mood-link") || button.dataset.action === "edit-channel") return;
    currentView = button.dataset.view;
    selectedCategory = "All";
    searchInput.value = "";
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link === button));
    document.querySelectorAll(".mood-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "All"));
    const labels = {
      discover: "Recommended",
      saved: "Watch later",
      history: "History",
      "my-videos": "Your videos",
      channel: "My channel",
      shorts: "Shorts",
      subscriptions: "Subscriptions",
    };
    document.querySelector("#feed-title").textContent = labels[currentView];
    renderVideos();
    closeNavigation();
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
document.querySelector("#clear-filters").addEventListener("click", () => {
  searchInput.value = "";
  currentView = "discover";
  document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.view === "discover"));
  setCategory("All");
  document.querySelector("#feed-title").textContent = "Recommended";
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
    closeNavigation();
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});
document.querySelector("#mobile-menu").addEventListener("click", () => {
  const appShell = document.querySelector("#app-shell");
  const sidebar = document.querySelector("#sidebar");
  if (window.matchMedia("(max-width: 650px)").matches) {
    sidebar.classList.toggle("open");
  } else if (window.matchMedia("(max-width: 1050px)").matches) {
    appShell.classList.toggle("sidebar-expanded");
  } else {
    appShell.classList.toggle("sidebar-collapsed");
  }
});
document.querySelector("#sidebar-scrim").addEventListener("click", () => {
  closeNavigation();
});
document.querySelector("#search-submit").addEventListener("click", renderVideos);
document.querySelector("#voice-search").addEventListener("click", () => showToast("Voice search isn't available in this demo."));

const channelModal = document.querySelector("#channel-modal");
const channelForm = document.querySelector("#channel-form");
const channelNameInput = document.querySelector("#channel-name");
const channelImageFile = document.querySelector("#channel-image-file");
const channelError = document.querySelector("#channel-error");

function initialsFor(name) {
  return name.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "?";
}

function setAvatarPreview(initialsId, imageId, image, initials) {
  const initialsElement = document.querySelector(initialsId);
  const imageElement = document.querySelector(imageId);
  initialsElement.textContent = initials;
  imageElement.hidden = !image;
  if (image) imageElement.src = image;
  else imageElement.removeAttribute("src");
}

function updateChannelPreview() {
  setAvatarPreview("#channel-preview-initials", "#channel-preview-image", pendingChannelImage, initialsFor(channelNameInput.value || channelProfile.name));
}

function updateChannelAvatar() {
  setAvatarPreview("#channel-avatar-initials", "#channel-avatar-image", channelProfile.image, initialsFor(channelProfile.name));
  setAvatarPreview("#channel-hero-initials", "#channel-hero-image", channelProfile.image, initialsFor(channelProfile.name));
  document.querySelector("#channel-display-name").textContent = channelProfile.name;
  const handle = channelProfile.name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 24) || "channel";
  const videoCount = videos.filter((video) => video.youtubeId || video.localVideo).length;
  document.querySelector("#channel-handle").textContent = `@${handle} · ${videoCount} ${videoCount === 1 ? "video" : "videos"}`;
}

function openChannelPage() {
  currentView = "channel";
  selectedCategory = "All";
  searchInput.value = "";
  document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.view === "channel"));
  document.querySelectorAll(".mood-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "All"));
  document.querySelector("#feed-title").textContent = "Videos";
  updateChannelAvatar();
  renderVideos();
  closeNavigation();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openChannelEditor() {
  channelError.textContent = "";
  channelForm.reset();
  channelNameInput.value = channelProfile.name;
  channelImageFile.value = "";
  pendingChannelImage = channelProfile.image;
  updateChannelPreview();
  channelModal.classList.add("open");
  channelModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  channelNameInput.focus();
}

function closeChannelEditor() {
  channelModal.classList.remove("open");
  channelModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  document.querySelector("#channel-button").focus();
}

document.querySelector("#channel-button").addEventListener("click", openChannelEditor);
document.querySelector("#edit-channel-button").addEventListener("click", openChannelEditor);
document.querySelector("#channel-page-edit").addEventListener("click", openChannelEditor);
document.querySelector("#channel-close").addEventListener("click", closeChannelEditor);
channelModal.addEventListener("click", (event) => {
  if (event.target === channelModal) closeChannelEditor();
});
channelNameInput.addEventListener("input", updateChannelPreview);
document.querySelector("#clear-channel-image").addEventListener("click", () => {
  pendingChannelImage = "";
  channelImageFile.value = "";
  channelError.textContent = "";
  updateChannelPreview();
});
channelImageFile.addEventListener("change", () => {
  const file = channelImageFile.files[0];
  if (!file) return;
  const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type) || file.size > 1024 * 1024) {
    channelError.textContent = "Choose a PNG, JPG, WEBP, or GIF image under 1 MB.";
    channelImageFile.value = "";
    return;
  }
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    if (typeof reader.result !== "string") {
      channelError.textContent = "Couldn't read that image. Choose another file.";
      return;
    }
    pendingChannelImage = reader.result;
    channelError.textContent = "";
    updateChannelPreview();
  });
  reader.addEventListener("error", () => {
    channelError.textContent = "Couldn't read that image. Choose another file.";
  });
  reader.readAsDataURL(file);
});
channelForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = channelNameInput.value.trim();
  if (!name) {
    channelError.textContent = "Enter a channel name.";
    channelNameInput.focus();
    return;
  }
  try {
    localStorage.setItem("ituer-channel-profile", JSON.stringify({ name, image: pendingChannelImage }));
  } catch (error) {
    console.error("Could not save channel profile", error);
    channelError.textContent = "Couldn't save your channel. Try a smaller picture or free up browser storage.";
    return;
  }
  channelProfile.name = name;
  channelProfile.image = pendingChannelImage;
  updateChannelAvatar();
  closeChannelEditor();
  openChannelPage();
  showToast("Channel updated");
});

const createModal = document.querySelector("#create-modal");
const createForm = document.querySelector("#create-form");
const createButton = document.querySelector("#create-button");
const createError = document.querySelector("#create-error");
const videoFileInput = document.querySelector("#video-file");
let videoDatabasePromise;

function closeCreateModal() {
  createModal.classList.remove("open");
  createModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  createButton.focus();
}

function extractYoutubeId(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;

  const host = url.hostname.toLowerCase();
  const allowedHosts = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"];
  if (!allowedHosts.includes(host)) return null;

  const id = host === "youtu.be"
    ? url.pathname.split("/").filter(Boolean)[0]
    : url.pathname === "/watch"
      ? url.searchParams.get("v")
      : url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

function openVideoDatabase() {
  if (!("indexedDB" in window)) {
    return Promise.reject(new Error("This browser does not support local video storage."));
  }
  if (!videoDatabasePromise) {
    videoDatabasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open("samarveer-iyuer-video-library", 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("videos", { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open video storage."));
    }).catch((error) => {
      videoDatabasePromise = null;
      throw error;
    });
  }
  return videoDatabasePromise;
}

async function saveLocalVideo(video) {
  const database = await openVideoDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction("videos", "readwrite");
    transaction.objectStore("videos").put(video);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("Could not save this video."));
    transaction.onabort = () => reject(transaction.error || new Error("Saving this video was cancelled."));
  });
}

async function loadLocalVideos() {
  const database = await openVideoDatabase();
  const records = await new Promise((resolve, reject) => {
    const transaction = database.transaction("videos", "readonly");
    const request = transaction.objectStore("videos").getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not load saved videos."));
  });
  for (const record of records) {
    if (!record.localVideo || !(record.blob instanceof Blob)) continue;
    videos.push({ ...record, localUrl: URL.createObjectURL(record.blob) });
  }
}

createButton.addEventListener("click", () => {
  createError.textContent = "";
  createModal.classList.add("open");
  createModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  createForm.elements.title.focus();
});
document.querySelector("#create-close").addEventListener("click", closeCreateModal);
createModal.addEventListener("click", (event) => {
  if (event.target === createModal) closeCreateModal();
});
createForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(createForm);
  const file = formData.get("file");
  const hasFile = file instanceof File && file.size > 0;
  const url = formData.get("url").trim();
  const youtubeId = url ? extractYoutubeId(url) : null;
  if (!hasFile && !youtubeId) {
    createError.textContent = url
      ? "Enter a valid HTTPS link to a YouTube video, or choose a video file."
      : "Choose a video file or add a YouTube link.";
    if (url) createForm.elements.url.focus();
    else videoFileInput.focus();
    return;
  }
  if (hasFile && file.type && !file.type.startsWith("video/")) {
    createError.textContent = "Choose a video file.";
    videoFileInput.focus();
    return;
  }

  const videoId = `created-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const videoDetails = {
    id: videoId,
    title: formData.get("title").trim(),
    author: channelProfile.name,
    category: formData.get("category"),
    duration: hasFile ? "LOCAL" : "YouTube",
    views: "Just added",
    description: formData.get("description").trim(),
    imagePosition: "center",
  };
  let video;
  if (hasFile) {
    const record = { ...videoDetails, localVideo: true, blob: file };
    try {
      await saveLocalVideo(record);
    } catch (error) {
      console.error("Could not save uploaded video", error);
      createError.textContent = "Couldn't save this video in your browser. Try a smaller file or check available storage.";
      return;
    }
    video = { ...videoDetails, localVideo: true, localUrl: URL.createObjectURL(file) };
  } else {
    video = { ...videoDetails, youtubeId };
  }

  videos.unshift(video);
  if (!hasFile) {
    try {
      localStorage.setItem("elsewhere-created", JSON.stringify(videos.filter((item) => item.youtubeId)));
    } catch (error) {
      videos.shift();
      console.error("Could not save the video listing", error);
      createError.textContent = "Couldn't save this video in your browser. Check available storage and try again.";
      return;
    }
  }

  currentView = "channel";
  selectedCategory = "All";
  searchInput.value = "";
  document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.view === "channel"));
  document.querySelectorAll(".mood-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "All"));
  document.querySelector("#feed-title").textContent = "Videos";
  updateChannelAvatar();
  renderVideos();
  createForm.reset();
  closeCreateModal();
  showToast("Video added to your channel");
  window.scrollTo({ top: 0, behavior: "smooth" });
  grid.querySelector(`[data-id="${video.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && createModal.classList.contains("open")) closeCreateModal();
  if (event.key === "Escape" && channelModal.classList.contains("open")) closeChannelEditor();
});

updateChannelAvatar();
renderVideos();
loadLocalVideos()
  .then(() => {
    updateChannelAvatar();
    renderVideos();
  })
  .catch((error) => {
    console.error("Could not load saved local videos", error);
    showToast("Couldn't load saved videos from this browser");
  });
