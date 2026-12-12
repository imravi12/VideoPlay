
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadOnCloudinary = async (localFilePath) => {
  if (!localFilePath) return null;

  try {
    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
    });

    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }

    return response;
  } catch (error) {
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }

    console.error("Cloudinary upload error:", error.message);
    return null;
  }
};

// Extract Cloudinary public ID from its URL
const getPublicIdFromUrl = (fileUrl) => {
  try {
    const pathname = new URL(fileUrl).pathname;
    const uploadIndex = pathname.indexOf("/upload/");

    if (uploadIndex === -1) return null;

    let publicId = pathname.slice(uploadIndex + 8);

    // Remove the version segment, if present
    publicId = publicId.replace(/^v\d+\//, "");

    // Remove the file extension
    publicId = publicId.replace(/\.[^/.]+$/, "");

    return decodeURIComponent(publicId);
  } catch (error) {
    console.error("Invalid Cloudinary URL:", error.message);
    return null;
  }
};

// Delete an asset from Cloudinary
const deleteFromCloudinary = async (fileUrl, resourceType = "image") => {
  if (!fileUrl) return null;

  const publicId = getPublicIdFromUrl(fileUrl);

  if (!publicId) {
    console.error("Could not extract Cloudinary public ID");
    return null;
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    return result;
  } catch (error) {
    console.error("Cloudinary deletion error:", error.message);
    return null;
  }
};

export {
  uploadOnCloudinary,
  deleteFromCloudinary,
};
