
import multer from "multer";
import crypto from "crypto";
import path from "path";
import fs from "fs";

const tempDirectory = path.resolve("public/temp");

// Create temporary directory if it doesn't exist
if (!fs.existsSync(tempDirectory)) {
  fs.mkdirSync(tempDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempDirectory);
  },

  filename: (req, file, cb) => {
    const uniqueName = `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`;
    cb(null, uniqueName);
  },
});

// Allowed file types
const imageMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
];

const videoMimeTypes = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-matroska",
];

const fileFilter = (req, file, cb) => {
  const mimeType = file.mimetype.toLowerCase();

  if (imageMimeTypes.includes(mimeType) || videoMimeTypes.includes(mimeType)) {
    return cb(null, true);
  }

  cb(new Error("Unsupported file type. Upload a valid image or video."));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024, // Maximum 500 MB per file
    files: 2,
  },
});
