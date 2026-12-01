const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const filename = crypto.randomUUID() + extension;

    cb(null, filename);
  },
});

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: storage,

  limits: {
    fileSize: 8 * 1024 * 1024,
    files: 10,
  },

  fileFilter: (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WebP images are allowed."));
    }
  },
});

module.exports = upload;
