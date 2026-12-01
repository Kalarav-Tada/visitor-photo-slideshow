const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs/promises");
const path = require("path");

const db = require("../database/database");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

// Admin login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (
      !username ||
      typeof username !== "string" ||
      !password ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    if (
      !process.env.ADMIN_USERNAME ||
      !process.env.ADMIN_PASSWORD_HASH ||
      !process.env.JWT_SECRET
    ) {
      return res.status(500).json({
        success: false,
        message: "Admin credentials are not configured.",
      });
    }

    const usernameValid = username === process.env.ADMIN_USERNAME;

    const passwordValid = await bcrypt.compare(
      password,
      process.env.ADMIN_PASSWORD_HASH,
    );

    if (!usernameValid || !passwordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const token = jwt.sign(
      {
        username,
        role: "admin",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h",
      },
    );

    res.json({
      success: true,
      message: "Admin login successful.",
      token,
    });
  } catch (error) {
    console.error("Admin login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to process admin login.",
    });
  }
});

// All routes below require admin authentication
router.use(adminAuth);

// Dashboard statistics
router.get("/dashboard", (req, res) => {
  try {
    const totalVisitors = db
      .prepare(
        `
            SELECT COUNT(*) AS total FROM visitors
        `,
      )
      .get().total;

    const totalPhotos = db
      .prepare(
        `
            SELECT COUNT(*) AS total FROM photos
        `,
      )
      .get().total;

    const activePhotos = db
      .prepare(
        `
            SELECT COUNT(*) AS total
            FROM photos
            WHERE is_active = 1 AND consent_given = 1
        `,
      )
      .get().total;

    const inactivePhotos = db
      .prepare(
        `
            SELECT COUNT(*) AS total
            FROM photos
            WHERE is_active = 0
        `,
      )
      .get().total;

    res.json({
      success: true,
      statistics: {
        totalVisitors,
        totalPhotos,
        activePhotos,
        inactivePhotos,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load dashboard.",
    });
  }
});

// Get all photographs
router.get("/photos", (req, res) => {
  try {
    const photos = db
      .prepare(
        `
            SELECT
                photos.id,
                photos.filename,
                photos.original_name,
                photos.file_size,
                photos.mime_type,
                photos.is_active,
                photos.consent_given,
                photos.created_at,
                visitors.name AS visitorName,
                visitors.visitor_code AS visitorCode
            FROM photos
            JOIN visitors
                ON photos.visitor_id = visitors.id
            ORDER BY photos.created_at DESC
        `,
      )
      .all();

    res.json({
      success: true,
      photos: photos.map((photo) => ({
        ...photo,
        url: `/uploads/${encodeURIComponent(photo.filename)}`,
      })),
    });
  } catch (error) {
    console.error("Photo management error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve photographs.",
    });
  }
});


// Activate or deactivate a photograph
router.patch("/photos/:id/status", (req, res) => {
    try {
        const photoId = Number(req.params.id);
        const { isActive } = req.body;

        if (
            !Number.isSafeInteger(photoId) ||
            photoId <= 0 ||
            typeof isActive !== "boolean"
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid photo ID and status are required."
            });
        }

        const photo = db.prepare(`
            SELECT
                photos.id,
                photos.filename,
                photos.original_name,
                photos.is_active,
                visitors.name AS visitorName
            FROM photos
            JOIN visitors ON photos.visitor_id = visitors.id
            WHERE photos.id = ? AND photos.consent_given = 1
        `).get(photoId);

        if (!photo) {
            return res.status(404).json({
                success: false,
                message: "Photograph not found."
            });
        }

        db.prepare(`
            UPDATE photos
            SET is_active = ?
            WHERE id = ?
        `).run(isActive ? 1 : 0, photoId);

        // Notify all connected slideshow screens
        const io = req.app.get("io");

        io.emit("photo-status-changed", {
            id: photo.id,
            filename: photo.filename,
            original_name: photo.original_name,
            visitorName: photo.visitorName,
            is_active: isActive ? 1 : 0,
            url: `/uploads/${encodeURIComponent(photo.filename)}`
        });

        res.json({
            success: true,
            message: isActive
                ? "Photograph activated."
                : "Photograph deactivated."
        });

    } catch (error) {
        console.error("Photo status error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update photograph."
        });
    }
});



// Permanently delete a photograph
router.delete("/photos/:id", async (req, res) => {
    try {
        const photoId = Number(req.params.id);

        if (!Number.isSafeInteger(photoId) || photoId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid photograph ID."
            });
        }

        const photo = db.prepare(`
            SELECT filename
            FROM photos
            WHERE id = ?
        `).get(photoId);

        if (!photo) {
            return res.status(404).json({
                success: false,
                message: "Photograph not found."
            });
        }

        // Delete database record
        db.prepare(`
            DELETE FROM photos WHERE id = ?
        `).run(photoId);

        // Remove physical image file
        const filePath = path.join(
            __dirname,
            "../uploads",
            path.basename(photo.filename)
        );

        await fs.unlink(filePath).catch(error => {
            if (error.code !== "ENOENT") {
                throw error;
            }
        });

        // Notify all connected slideshow screens
        const io = req.app.get("io");

        io.emit("photo-deleted", {
            id: photoId,
            filename: photo.filename
        });

        res.json({
            success: true,
            message: "Photograph deleted successfully."
        });

    } catch (error) {
        console.error("Photo deletion error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete photograph."
        });
    }
});


// View registered visitors
router.get("/visitors", (req, res) => {
  try {
    const visitors = db
      .prepare(
        `
            SELECT
                visitors.id,
                visitors.name,
                visitors.visitor_code,
                visitors.created_at,
                COUNT(photos.id) AS photoCount
            FROM visitors
            LEFT JOIN photos
                ON visitors.id = photos.visitor_id
            GROUP BY visitors.id
            ORDER BY visitors.created_at DESC
        `,
      )
      .all();

    res.json({
      success: true,
      visitors,
    });
  } catch (error) {
    console.error("Visitor management error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve visitors.",
    });
  }
});

module.exports = router;
