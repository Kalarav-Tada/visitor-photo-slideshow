const express = require("express");
const fs = require("fs/promises");

const db = require("../database/database");
const upload = require("../middleware/upload");
const validateImages = require("../middleware/validateImage");
const { uploadLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

// Upload visitor photos
router.post(
  "/:visitorCode",
  uploadLimiter,
  async (req, res, next) => {
    try {
      const visitorCode = req.params.visitorCode.toUpperCase();

      // Verify visitor
      const visitor = db
        .prepare(
          `
            SELECT id, name
            FROM visitors
            WHERE visitor_code = ?
        `,
        )
        .get(visitorCode);

      if (!visitor) {
        return res.status(404).json({
          success: false,
          message: "Visitor not found.",
        });
      }

      // Verify photo display consent
      if (req.headers["x-photo-consent"] !== "true") {
        return res.status(400).json({
          success: false,
          message: "Photo display consent is required.",
        });
      }

      req.visitor = visitor;

      next();
    } catch (error) {
      console.error("Visitor verification error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to verify visitor.",
      });
    }
  },
  upload.array("photos", 10),
  validateImages,
  (req, res) => {
    try {
      const visitor = req.visitor;

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please select at least one photo.",
        });
      }

      // Prepare database insertion
      const insertPhoto = db.prepare(`
            INSERT INTO photos (
                visitor_id,
                filename,
                original_name,
                mime_type,
                file_size,
                consent_given
            )
            VALUES (?, ?, ?, ?, ?, 1)
        `);

      // Save all photos in one database transaction
      const insertMany = db.transaction((files) => {
        return files.map((file) => {
          const result = insertPhoto.run(
            visitor.id,
            file.filename,
            file.originalname,
            file.mimetype,
            file.size,
          );

          return {
            id: result.lastInsertRowid,
            filename: file.filename,
            url: `/uploads/${encodeURIComponent(file.filename)}`,
            visitorName: visitor.name,
          };
        });
      });

      const savedPhotos = insertMany(req.files);

      // Notify connected slideshow screens
      const io = req.app.get("io");

      io.emit("new-photos", {
        visitorName: visitor.name,
        photos: savedPhotos,
      });

      res.status(201).json({
        success: true,
        message: "Photos uploaded successfully.",
        photos: savedPhotos,
      });
    } catch (error) {
      console.error("Photo upload error:", error);

      // Remove uploaded files if database insertion fails
      if (req.files) {
        Promise.all(
          req.files.map((file) => fs.unlink(file.path).catch(() => {})),
        );
      }

      res.status(500).json({
        success: false,
        message: "Unable to save photos.",
      });
    }
  },
);

// Retrieve active slideshow photos
router.get("/", (req, res) => {
  try {
    const photos = db
      .prepare(
        `
            SELECT
                photos.id,
                photos.filename,
                photos.original_name,
                visitors.name AS visitorName,
                photos.created_at
            FROM photos
            JOIN visitors
                ON photos.visitor_id = visitors.id
            WHERE photos.is_active = 1
              AND photos.consent_given = 1
            ORDER BY photos.created_at ASC, photos.id ASC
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
    console.error("Photo retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve photos.",
    });
  }
});

module.exports = router;
