const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

const API = "/api/admin";

let adminToken = sessionStorage.getItem("memorywall_admin_token");

async function adminRequest(endpoint, options = {}) {
  const response = await fetch(`${API}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (response.status === 401) {
    logout();
    throw new Error("Your admin session has expired. Please log in again.");
  }

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

// Admin login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  loginMessage.textContent = "Signing in...";

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  try {
    const response = await fetch(`${API}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    adminToken = data.token;

    sessionStorage.setItem("memorywall_admin_token", adminToken);

    loginMessage.textContent = "";

    showDashboard();
  } catch (error) {
    loginMessage.textContent = error.message;
  }
});

// Show dashboard
function showDashboard() {
  loginSection.classList.add("hidden");
  dashboardSection.classList.remove("hidden");

  loadDashboard();
}

// Logout
function logout() {
  adminToken = null;

  sessionStorage.removeItem("memorywall_admin_token");

  dashboardSection.classList.add("hidden");
  loginSection.classList.remove("hidden");

  loginForm.reset();
}

document.getElementById("logoutBtn").addEventListener("click", logout);

// Navigation
document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    const section = button.dataset.section;

    document.querySelectorAll(".content-section").forEach((item) => {
      item.classList.add("hidden");
    });

    document.getElementById(`${section}Section`).classList.remove("hidden");

    const titles = {
      overview: "Dashboard Overview",
      photos: "Photo Management",
      visitors: "Registered Visitors",
    };

    document.getElementById("pageTitle").textContent = titles[section];

    if (section === "photos") loadPhotos();
    if (section === "visitors") loadVisitors();
    if (section === "overview") loadDashboard();
  });
});

// Dashboard statistics
async function loadDashboard() {
  try {
    const data = await adminRequest("/dashboard");

    document.getElementById("totalVisitors").textContent =
      data.statistics.totalVisitors;

    document.getElementById("totalPhotos").textContent =
      data.statistics.totalPhotos;

    document.getElementById("activePhotos").textContent =
      data.statistics.activePhotos;

    document.getElementById("inactivePhotos").textContent =
      data.statistics.inactivePhotos;

    await loadRecentPhotos();
  } catch (error) {
    console.error(error);
  }
}

// Create photo card safely
function createPhotoCard(photo) {
  const card = document.createElement("article");
  card.className = "photo-card";

  const image = document.createElement("img");
  image.src = photo.url;
  image.alt = photo.original_name || "Visitor photograph";
  image.loading = "lazy";

  const details = document.createElement("div");
  details.className = "photo-details";

  const name = document.createElement("strong");
  name.textContent = photo.visitorName;

  const filename = document.createElement("p");
  filename.textContent = photo.original_name;

  const status = document.createElement("p");
  status.textContent = photo.is_active ? "Active" : "Inactive";
  status.className = photo.is_active ? "status-active" : "status-inactive";

  const actions = document.createElement("div");
  actions.className = "photo-actions";

  const toggleButton = document.createElement("button");
  toggleButton.textContent = photo.is_active ? "Deactivate" : "Activate";

  toggleButton.addEventListener("click", async () => {
    try {
      await adminRequest(`/photos/${photo.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive: !Boolean(photo.is_active),
        }),
      });

      await loadPhotos();
    } catch (error) {
      alert(error.message);
    }
  });

  const deleteButton = document.createElement("button");
  deleteButton.textContent = "Delete";
  deleteButton.className = "delete-btn";

  deleteButton.addEventListener("click", async () => {
    if (!confirm("Permanently delete this photograph?")) {
      return;
    }

    try {
      await adminRequest(`/photos/${photo.id}`, {
        method: "DELETE",
      });

      await loadPhotos();
    } catch (error) {
      alert(error.message);
    }
  });

  actions.append(toggleButton, deleteButton);

  details.append(name, filename, status, actions);
  card.append(image, details);

  return card;
}

// Load all photographs
async function loadPhotos() {
  const container = document.getElementById("allPhotos");
  container.replaceChildren();

  try {
    const data = await adminRequest("/photos");

    if (data.photos.length === 0) {
      container.textContent = "No photographs found.";
      return;
    }

    data.photos.forEach((photo) => {
      container.appendChild(createPhotoCard(photo));
    });
  } catch (error) {
    container.textContent = error.message;
  }
}

// Recent photographs
async function loadRecentPhotos() {
  const container = document.getElementById("recentPhotos");
  container.replaceChildren();

  try {
    const data = await adminRequest("/photos");

    const recent = data.photos.slice(0, 6);

    if (recent.length === 0) {
      container.textContent = "No photographs uploaded yet.";
      return;
    }

    recent.forEach((photo) => {
      const image = document.createElement("img");

      image.src = photo.url;
      image.alt = photo.original_name || "Recent photo";
      image.loading = "lazy";
      image.style.width = "100%";
      image.style.height = "150px";
      image.style.objectFit = "cover";
      image.style.borderRadius = "10px";

      container.appendChild(image);
    });
  } catch (error) {
    console.error(error);
  }
}

// Load registered visitors
async function loadVisitors() {
  const table = document.getElementById("visitorsTable");
  table.replaceChildren();

  try {
    const data = await adminRequest("/visitors");

    if (data.visitors.length === 0) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");

      cell.colSpan = 4;
      cell.textContent = "No visitors registered.";

      row.appendChild(cell);
      table.appendChild(row);
      return;
    }

    data.visitors.forEach((visitor) => {
      const row = document.createElement("tr");

      [
        visitor.name,
        visitor.visitor_code,
        visitor.photoCount,
        new Date(visitor.created_at).toLocaleString(),
      ].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });

      table.appendChild(row);
    });
  } catch (error) {
    console.error(error);
  }
}

// Refresh photo gallery
document.getElementById("refreshPhotos").addEventListener("click", loadPhotos);

// Restore dashboard after page refresh
if (adminToken) {
  showDashboard();
}
