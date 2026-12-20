
import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Safely remove temporary files
const removeLocalFile = async (filePath) => {
  if (!filePath) return;

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Temporary file cleanup failed:", error.message);
    }
  }
};

// Upload file to Cloudinary
const uploadOnCloudinary = async (localFilePath) => {
  if (!localFilePath) return null;

  try {
    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
    });

    return response;
  } catch (error) {
    console.error("Cloudinary upload error:", error.message);
    return null;
  } finally {
    await removeLocalFile(localFilePath);
  }
};

// Extract Cloudinary public ID from URL
const getPublicIdFromUrl = (fileUrl) => {
  try {
    const pathname = new URL(fileUrl).pathname;
    const uploadIndex = pathname.indexOf("/upload/");

    if (uploadIndex === -1) return null;

    let publicId = pathname.slice(uploadIndex + 8);

    // Remove version segment
    publicId = publicId.replace(/^v\d+\//, "");

    // Remove file extension
    publicId = publicId.replace(/\.[^/.]+$/, "");

    return decodeURIComponent(publicId);
  } catch (error) {
    console.error("Invalid Cloudinary URL:", error.message);
    return null;
  }
};

// Delete Cloudinary asset
const deleteFromCloudinary = async (fileUrl, resourceType = "image") => {
  if (!fileUrl) return null;

  const publicId = getPublicIdFromUrl(fileUrl);

  if (!publicId) {
    console.error("Could not extract Cloudinary public ID");
    return null;
  }

  try {
    return await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    });
  } catch (error) {
    console.error("Cloudinary deletion error:", error.message);
    return null;
  }
};

export {
  uploadOnCloudinary,
  deleteFromCloudinary,
  removeLocalFile,
};
