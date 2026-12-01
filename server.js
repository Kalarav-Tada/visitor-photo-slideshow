require("dotenv").config();

const helmet = require("helmet");
const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const db = require("./database/database");

const visitorRoutes = require("./routes/visitors");
const photoRoutes = require("./routes/photos");
const adminRoutes = require("./routes/admin");

const app = express();
app.use(
  helmet({
    contentSecurityPolicy: false,
  }),
);
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Make Socket.IO available to routes
app.set("io", io);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Serve uploaded photographs
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    index: false,
    dotfiles: "deny",
  }),
);

// API routes
app.use("/api/visitors", visitorRoutes);
app.use("/api/photos", photoRoutes);
app.use("/api/admin", adminRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Visitor Photo Slideshow API is running.",
    database: "Connected",
    socket: "Enabled",
  });
});

// Socket.IO connection
io.on("connection", (socket) => {
  console.log("Slideshow client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Slideshow client disconnected:", socket.id);
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error("Server error:", err.message);

  if (err.name === "MulterError") {
    return res.status(400).json({
      success: false,
      message:
        err.code === "LIMIT_FILE_SIZE"
          ? "Photo exceeds the 8 MB size limit."
          : err.message,
    });
  }

  res.status(400).json({
    success: false,
    message: err.message || "Something went wrong.",
  });
});

// Start server
const PORT = process.env.PORT || 5001;

server.listen(PORT, "0.0.0.0", () => {
  console.log("------------------------------------");
  console.log("Visitor Photo Slideshow Server");
  console.log("------------------------------------");
  console.log(`Server running: http://localhost:${PORT}`);
  console.log(`Visitor page: http://localhost:${PORT}/index.html`);
  console.log(`Slideshow: http://localhost:${PORT}/slideshow.html`);
  console.log("Database: Connected");
  console.log("Socket.IO: Enabled");
  console.log("------------------------------------");
});

// Graceful shutdown
process.on("SIGINT", () => {
  db.close();
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});
