
import { asyncHandler } from "../utiles/asyncHandler.js";
import { ApiError } from "../utiles/ApiError.js";
import { ApiResponse } from "../utiles/ApiResponse.js";
import { Video } from "../models/video.model.js";
import { uploadOnCloudinary } from "../utiles/cloudinary.js";

const uploadVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;

  if (!title?.trim() || !description?.trim()) {
    throw new ApiError(400, "Video title and description are required");
  }

  const videoLocalPath = req.files?.videoFile?.[0]?.path;
  const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;

  if (!videoLocalPath) {
    throw new ApiError(400, "Video file is required");
  }

  if (!thumbnailLocalPath) {
    throw new ApiError(400, "Video thumbnail is required");
  }

  const uploadedVideo = await uploadOnCloudinary(videoLocalPath);

  if (!uploadedVideo?.secure_url) {
    throw new ApiError(500, "Video upload to Cloudinary failed");
  }

  const uploadedThumbnail = await uploadOnCloudinary(thumbnailLocalPath);

  if (!uploadedThumbnail?.secure_url) {
    throw new ApiError(500, "Thumbnail upload to Cloudinary failed");
  }

  const video = await Video.create({
    videoFile: uploadedVideo.secure_url,
    thumbnail: uploadedThumbnail.secure_url,
    title: title.trim(),
    description: description.trim(),
    duration: uploadedVideo.duration || 0,
    owner: req.user._id,
  });

  const createdVideo = await Video.findById(video._id).populate(
    "owner",
    "username fullName avatar"
  );

  return res.status(201).json(
    new ApiResponse(201, createdVideo, "Video uploaded successfully")
  );
});

export { uploadVideo };
