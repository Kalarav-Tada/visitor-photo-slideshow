const newTab = document.getElementById("newTab");
const returnTab = document.getElementById("returnTab");

const newVisitorSection = document.getElementById("newVisitorSection");
const returnVisitorSection = document.getElementById("returnVisitorSection");

const registerForm = document.getElementById("registerForm");
const lookupForm = document.getElementById("lookupForm");

const visitorInfo = document.getElementById("visitorInfo");
const visitorCodeBox = document.getElementById("visitorCodeBox");
const uploadSection = document.getElementById("uploadSection");

const photoInput = document.getElementById("photoInput");
const dropZone = document.getElementById("dropZone");
const previewContainer = document.getElementById("previewContainer");
const previewGrid = document.getElementById("previewGrid");

const uploadBtn = document.getElementById("uploadBtn");
const consentCheckbox = document.getElementById("consentCheckbox");
const uploadStatus = document.getElementById("uploadStatus");

let currentVisitor = null;
let selectedFiles = [];
let previewUrls = [];

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_FILES = 10;

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

// Switch tabs
newTab.addEventListener("click", () => {
  newTab.classList.add("active");
  returnTab.classList.remove("active");

  newVisitorSection.classList.remove("hidden");
  returnVisitorSection.classList.add("hidden");
});

returnTab.addEventListener("click", () => {
  returnTab.classList.add("active");
  newTab.classList.remove("active");

  returnVisitorSection.classList.remove("hidden");
  newVisitorSection.classList.add("hidden");
});

// Register new visitor
registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("visitorName").value.trim();

  try {
    const response = await fetch("/api/visitors/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    currentVisitor = data.visitor;

    showVisitor(data.visitor, true);
  } catch (error) {
    alert(error.message || "Registration failed.");
  }
});

// Identify returning visitor
lookupForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const visitorCode = document.getElementById("visitorCode").value.trim();

  try {
    const response = await fetch("/api/visitors/lookup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ visitorCode }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    currentVisitor = data.visitor;

    showVisitor(data.visitor, false);
    showPreviousPhotos(data.previousPhotos);
  } catch (error) {
    alert(error.message || "Unable to find visitor.");
  }
});

// Display visitor information
function showVisitor(visitor, isNew) {
  visitorInfo.classList.remove("hidden");
  uploadSection.classList.remove("hidden");

  document.getElementById("welcomeName").textContent =
    `Welcome, ${visitor.name}!`;

  document.getElementById("displayVisitorCode").textContent =
    visitor.visitorCode;

  if (isNew) {
    visitorCodeBox.classList.remove("hidden");

    document.getElementById("generatedCode").textContent = visitor.visitorCode;

    document.getElementById("previousSection").classList.add("hidden");
  } else {
    visitorCodeBox.classList.add("hidden");
  }

  visitorInfo.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
}

// Copy visitor ID
document.getElementById("copyCodeBtn").addEventListener("click", async () => {
  const code = document.getElementById("generatedCode").textContent;

  try {
    await navigator.clipboard.writeText(code);

    document.getElementById("copyCodeBtn").textContent = "Copied!";
  } catch {
    alert("Please copy your Visitor ID manually: " + code);
  }
});

// Show previous photos
function showPreviousPhotos(photos) {
  const previousSection = document.getElementById("previousSection");
  const previousGrid = document.getElementById("previousPhotos");

  previousGrid.innerHTML = "";

  previousSection.classList.remove("hidden");

  if (!photos || photos.length === 0) {
    previousGrid.textContent = "No previous photos found.";
    return;
  }

  photos.forEach((photo) => {
    const item = document.createElement("div");
    item.className = "photo-item";

    const image = document.createElement("img");
    image.src = `/uploads/${encodeURIComponent(photo.filename)}`;
    image.alt = photo.original_name || "Previous visitor photo";
    image.loading = "lazy";

    item.appendChild(image);
    previousGrid.appendChild(item);
  });
}

// Clean old preview URLs
function clearPreviewUrls() {
  previewUrls.forEach((url) => URL.revokeObjectURL(url));
  previewUrls = [];
}

// Validate and select files
function handleFiles(files) {
  const incoming = Array.from(files);

  if (selectedFiles.length + incoming.length > MAX_FILES) {
    alert("You can upload a maximum of 10 photos.");
    return;
  }

  const validFiles = [];

  for (const file of incoming) {
    if (!allowedTypes.includes(file.type)) {
      alert(`${file.name}: Unsupported image format.`);
      continue;
    }

    if (file.size > MAX_FILE_SIZE) {
      alert(`${file.name}: Photo exceeds 8 MB.`);
      continue;
    }

    if (file.size === 0) {
      alert(`${file.name}: Empty files are not allowed.`);
      continue;
    }

    validFiles.push(file);
  }

  selectedFiles = [...selectedFiles, ...validFiles];

  renderPreviews();
}

// Display photo previews
function renderPreviews() {
  clearPreviewUrls();
  previewGrid.innerHTML = "";

  if (selectedFiles.length === 0) {
    previewContainer.classList.add("hidden");
  } else {
    previewContainer.classList.remove("hidden");
  }

  selectedFiles.forEach((file) => {
    const url = URL.createObjectURL(file);
    previewUrls.push(url);

    const item = document.createElement("div");
    item.className = "photo-item";

    const image = document.createElement("img");
    image.src = url;
    image.alt = file.name;

    const name = document.createElement("p");
    name.textContent = file.name;

    item.appendChild(image);
    item.appendChild(name);

    previewGrid.appendChild(item);
  });

  updateUploadButton();
  photoInput.value = "";
}

// File input
photoInput.addEventListener("change", (event) => {
  handleFiles(event.target.files);
});

// Clear selected photos
document.getElementById("clearPhotos").addEventListener("click", () => {
  selectedFiles = [];
  renderPreviews();
});

// Drag and drop
dropZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropZone.classList.add("dragging");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragging");
});

dropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropZone.classList.remove("dragging");

  handleFiles(event.dataTransfer.files);
});

// Consent
consentCheckbox.addEventListener("change", updateUploadButton);

function updateUploadButton() {
  uploadBtn.disabled =
    !consentCheckbox.checked || selectedFiles.length === 0 || !currentVisitor;
}

// Upload photographs
uploadBtn.addEventListener("click", async () => {
  if (!currentVisitor || selectedFiles.length === 0) {
    return;
  }

  if (!consentCheckbox.checked) {
    alert("Please provide consent before uploading.");
    return;
  }

  const formData = new FormData();

  selectedFiles.forEach((file) => {
    formData.append("photos", file);
  });

  uploadBtn.disabled = true;
  uploadBtn.textContent = "Uploading...";
  uploadStatus.textContent = "Please wait while your photos upload.";

  try {
    const response = await fetch(
      `/api/photos/${encodeURIComponent(currentVisitor.visitorCode)}`,
      {
        method: "POST",
        headers: {
          "x-photo-consent": "true",
        },
        body: formData,
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    uploadStatus.textContent = `${data.photos.length} photo(s) uploaded successfully!`;

    selectedFiles = [];
    renderPreviews();

    consentCheckbox.checked = false;
  } catch (error) {
    uploadStatus.textContent = error.message || "Photo upload failed.";
  } finally {
    uploadBtn.textContent = "Upload my memories →";
    updateUploadButton();
  }
});
