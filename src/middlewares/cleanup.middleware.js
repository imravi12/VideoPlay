import { removeLocalFile } from "../utiles/cloudinary.js";

export const cleanupTempFiles = (req, res, next) => {
  const files = [
    ...(req.file ? [req.file] : []),
    ...(Array.isArray(req.files)
      ? req.files
      : Object.values(req.files || {}).flat()),
  ];

  // Avoid attempting to delete the same file more than once.
  const filePaths = [...new Set(files.map((file) => file.path).filter(Boolean))];

  res.once("finish", () => {
    Promise.all(filePaths.map((filePath) => removeLocalFile(filePath)))
      .catch((error) => {
        console.error("Temporary file cleanup error:", error.message);
      });
  });

  next();
};