const socket = io();

const mainImage = document.getElementById("mainImage");
const emptyState = document.getElementById("emptyState");
const photoOverlay = document.getElementById("photoOverlay");

const visitorName = document.getElementById("visitorName");
const photoStatus = document.getElementById("photoStatus");
const photoCounter = document.getElementById("photoCounter");

const pauseBtn = document.getElementById("pauseBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const newPhotoAlert = document.getElementById("newPhotoAlert");

const SLIDE_DURATION = 8000;

let playlist = [];
let priorityQueue = [];
let currentIndex = -1;
let currentPhoto = null;
let paused = false;
let slideTimer = null;
let alertTimer = null;

const seenPhotos = new Set();

// Add a photo without creating duplicates
function addPhoto(photo, priority = false) {
  if (!photo || !photo.filename || seenPhotos.has(photo.filename)) {
    return;
  }

  seenPhotos.add(photo.filename);

  const photoData = {
    ...photo,
    url: photo.url || `/uploads/${encodeURIComponent(photo.filename)}`,
  };

  if (priority) {
    priorityQueue.push(photoData);
  } else {
    playlist.push(photoData);
  }

  if (!currentPhoto && !paused) {
    showNextPhoto();
  }

  updateCounter();
}

// Update the photo counter
function updateCounter() {
  photoCounter.textContent = `${seenPhotos.size} memories shared`;
}

// Select the next photograph
function getNextPhoto() {
  if (priorityQueue.length > 0) {
    return priorityQueue.shift();
  }

  if (playlist.length === 0) {
    return null;
  }

  currentIndex = (currentIndex + 1) % playlist.length;

  return playlist[currentIndex];
}

// Display the next photograph
function showNextPhoto() {
  if (paused) return;

  const nextPhoto = getNextPhoto();

  if (!nextPhoto) {
    if (!currentPhoto) {
      showEmptyState();
    }
    return;
  }

  const imageUrl = nextPhoto.url;

  const imageLoader = new Image();

  imageLoader.onload = () => {
    if (paused) {
      priorityQueue.unshift(nextPhoto);
      return;
    }

    mainImage.classList.remove("visible");

    setTimeout(() => {
      mainImage.src = imageUrl;

      visitorName.textContent = nextPhoto.visitorName || "A Special Visitor";

      photoStatus.textContent = "Thank you for sharing your memory with us.";

      mainImage.classList.add("visible");

      emptyState.classList.add("hidden");
      photoOverlay.classList.remove("hidden");

      currentPhoto = nextPhoto;

      updateCounter();
    }, 400);
  };

  imageLoader.onerror = () => {
    console.error("Unable to load photograph:", imageUrl);

    setTimeout(showNextPhoto, 300);
  };

  imageLoader.src = imageUrl;
}

// Display waiting screen
function showEmptyState() {
  mainImage.classList.remove("visible");

  photoOverlay.classList.add("hidden");

  emptyState.classList.remove("hidden");
}

// Start automatic slideshow
function startSlideshow() {
  clearInterval(slideTimer);

  if (!paused) {
    slideTimer = setInterval(() => {
      showNextPhoto();
    }, SLIDE_DURATION);
  }
}

// Load previously uploaded photos
async function loadExistingPhotos() {
  try {
    const response = await fetch("/api/photos");
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    data.photos.forEach((photo) => {
      addPhoto(photo);
    });

    updateCounter();

    if (!currentPhoto && playlist.length === 0) {
      showEmptyState();
    }
  } catch (error) {
    console.error("Unable to load existing photos:", error);

    emptyState.querySelector("p").textContent =
      "Unable to connect. Please check the server.";
  }
}

// Show new photo notification
function showNewPhotoNotification(name) {
  newPhotoAlert.textContent = `New memories from ${name}!`;

  newPhotoAlert.classList.add("show");

  clearTimeout(alertTimer);

  alertTimer = setTimeout(() => {
    newPhotoAlert.classList.remove("show");
  }, 3000);
}

// Listen for real-time photo uploads
socket.on("new-photos", (data) => {
  console.log("New photographs received:", data);

  data.photos.forEach((photo) => {
    addPhoto(
      {
        ...photo,
        visitorName: data.visitorName,
      },
      true,
    );
  });

  showNewPhotoNotification(data.visitorName);
});


// Remove a photograph from the slideshow
function removePhotoFromSlideshow(filename) {

    playlist = playlist.filter(
        photo => photo.filename !== filename
    );

    priorityQueue = priorityQueue.filter(
        photo => photo.filename !== filename
    );

    seenPhotos.delete(filename);

    if (currentPhoto && currentPhoto.filename === filename) {

        currentPhoto = null;

        mainImage.classList.remove("visible");
        photoOverlay.classList.add("hidden");

        if (!paused) {
            showNextPhoto();
        }
    }

    currentIndex = -1;

    updateCounter();

    if (
        !currentPhoto &&
        playlist.length === 0 &&
        priorityQueue.length === 0
    ) {
        showEmptyState();
    }
}

// Listen for activation and deactivation
socket.on("photo-status-changed", (photo) => {

    if (photo.is_active === 0) {

        removePhotoFromSlideshow(photo.filename);

        console.log("Photograph deactivated:", photo.filename);

    } else {

        addPhoto(photo);

        console.log("Photograph activated:", photo.filename);
    }
});


// Remove a photograph from the slideshow
function removePhotoFromSlideshow(filename) {

    playlist = playlist.filter(
        photo => photo.filename !== filename
    );

    priorityQueue = priorityQueue.filter(
        photo => photo.filename !== filename
    );

    seenPhotos.delete(filename);

    if (currentPhoto && currentPhoto.filename === filename) {

        currentPhoto = null;

        mainImage.classList.remove("visible");
        photoOverlay.classList.add("hidden");

        if (!paused) {
            showNextPhoto();
        }
    }

    currentIndex = -1;

    updateCounter();

    if (
        !currentPhoto &&
        playlist.length === 0 &&
        priorityQueue.length === 0
    ) {
        showEmptyState();
    }
}

// Listen for activation and deactivation
socket.on("photo-status-changed", (photo) => {

    if (photo.is_active === 0) {

        removePhotoFromSlideshow(photo.filename);

        console.log("Photograph deactivated:", photo.filename);

    } else {

        addPhoto(photo);

        console.log("Photograph activated:", photo.filename);
    }
});


// Remove a photograph from the slideshow
function removePhotoFromSlideshow(filename) {

    playlist = playlist.filter(
        photo => photo.filename !== filename
    );

    priorityQueue = priorityQueue.filter(
        photo => photo.filename !== filename
    );

    seenPhotos.delete(filename);

    if (currentPhoto && currentPhoto.filename === filename) {

        currentPhoto = null;

        mainImage.classList.remove("visible");
        photoOverlay.classList.add("hidden");

        if (!paused) {
            showNextPhoto();
        }
    }

    currentIndex = -1;

    updateCounter();

    if (
        !currentPhoto &&
        playlist.length === 0 &&
        priorityQueue.length === 0
    ) {
        showEmptyState();
    }
}

// Listen for activation and deactivation
socket.on("photo-status-changed", (photo) => {

    if (photo.is_active === 0) {

        removePhotoFromSlideshow(photo.filename);

        console.log("Photograph deactivated:", photo.filename);

    } else {

        addPhoto(photo);

        console.log("Photograph activated:", photo.filename);
    }
});

// Listen for permanent photo deletion
socket.on("photo-deleted", (data) => {

    removePhotoFromSlideshow(data.filename);

    console.log("Photograph deleted:", data.filename);
});



// Handle connection
socket.on("connect", () => {
  console.log("Connected to live slideshow:", socket.id);
});

socket.on("disconnect", () => {
  console.log("Slideshow connection lost.");
});

// Pause and resume
pauseBtn.addEventListener("click", () => {
  paused = !paused;

  if (paused) {
    clearInterval(slideTimer);
    pauseBtn.textContent = "Resume";
  } else {
    pauseBtn.textContent = "Pause";

    showNextPhoto();
    startSlideshow();
  }
});

// Full screen
fullscreenBtn.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error("Fullscreen error:", error);
  }
});

// Start application
async function initializeSlideshow() {
  await loadExistingPhotos();

  startSlideshow();
}

initializeSlideshow();
