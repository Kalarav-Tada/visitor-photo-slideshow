const {
  registrationLimiter,
  lookupLimiter,
} = require("../middleware/rateLimiter");
const express = require("express");
const crypto = require("crypto");
const db = require("../database/database");

const router = express.Router();

// Register a new visitor
router.post("/register", registrationLimiter, (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Visitor name is required.",
      });
    }

    if (name.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name cannot exceed 100 characters.",
      });
    }

    const visitorCode = crypto.randomBytes(24).toString("hex").toUpperCase();

    const result = db
      .prepare(
        `
            INSERT INTO visitors (name, visitor_code)
            VALUES (?, ?)
        `,
      )
      .run(name.trim(), visitorCode);

    res.status(201).json({
      success: true,
      message: "Visitor registered successfully.",
      visitor: {
        id: result.lastInsertRowid,
        name: name.trim(),
        visitorCode,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to register visitor.",
    });
  }
});

// Identify a returning visitor
router.post("/lookup", lookupLimiter, (req, res) => {
  try {
    const { visitorCode } = req.body;

    if (!visitorCode || typeof visitorCode !== "string") {
      return res.status(400).json({
        success: false,
        message: "Visitor ID is required.",
      });
    }

    const visitor = db
      .prepare(
        `
            SELECT id, name, visitor_code, created_at
            FROM visitors
            WHERE visitor_code = ?
        `,
      )
      .get(visitorCode.trim().toUpperCase());

    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: "Visitor not found.",
      });
    }

    const previousPhotos = db
      .prepare(
        `
            SELECT id, filename, original_name, created_at
            FROM photos
            WHERE visitor_id = ? AND is_active = 1
        `,
      )
      .all(visitor.id);

    res.json({
      success: true,
      message: "Returning visitor identified.",
      visitor: {
        id: visitor.id,
        name: visitor.name,
        visitorCode: visitor.visitor_code,
      },
      previousPhotos,
    });
  } catch (error) {
    console.error("Visitor lookup error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to identify visitor.",
    });
  }
});

module.exports = router;
