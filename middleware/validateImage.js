const FileType = require("file-type");
const fs = require("fs/promises");

async function validateImages(req, res, next) {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Please select at least one photo.",
    });
  }

  const validTypes = ["image/jpeg", "image/png", "image/webp"];

  try {
    for (const file of req.files) {
      const detected = await FileType.fromFile(file.path);

      if (!detected || !validTypes.includes(detected.mime)) {
        throw new Error(
          `${file.originalname} is not a valid JPEG, PNG or WebP image.`,
        );
      }

      const expectedExtension = {
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
        "image/webp": [".webp"],
      };

      const extension = require("path")
        .extname(file.originalname)
        .toLowerCase();

      if (!expectedExtension[detected.mime].includes(extension)) {
        throw new Error(
          `${file.originalname} has an incorrect file extension.`,
        );
      }
    }

    next();
  } catch (error) {
    await Promise.all(
      req.files.map((file) => fs.unlink(file.path).catch(() => {})),
    );

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

module.exports = validateImages;
