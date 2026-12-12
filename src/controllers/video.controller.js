
import mongoose from "mongoose";

import { asyncHandler } from "../utiles/asyncHandler.js";
import { ApiError } from "../utiles/ApiError.js";
import { ApiResponse } from "../utiles/ApiResponse.js";
import { Video } from "../models/video.model.js";
import {
  uploadOnCloudinary,
  deleteFromCloudinary,
} from "../utiles/cloudinary.js";

// Helper: validate video ID
const validateVideoId = (videoId) => {
  if (!mongoose.isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }
};

// Helper: find video and verify ownership
const getOwnedVideo = async (videoId, userId) => {
  validateVideoId(videoId);

  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  if (video.owner.toString() !== userId.toString()) {
    throw new ApiError(403, "You are not authorized to modify this video");
  }

  return video;
};

// Upload video
const uploadVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;

  if (!title?.trim() || !description?.trim()) {
    throw new ApiError(400, "Video title and description are required");
  }

  const videoLocalPath = req.files?.videoFile?.[0]?.path;
  const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;

  if (!videoLocalPath || !thumbnailLocalPath) {
    throw new ApiError(400, "Video file and thumbnail are required");
  }

  const uploadedVideo = await uploadOnCloudinary(videoLocalPath);

  if (!uploadedVideo?.secure_url) {
    throw new ApiError(500, "Video upload to Cloudinary failed");
  }

  const uploadedThumbnail = await uploadOnCloudinary(thumbnailLocalPath);

  if (!uploadedThumbnail?.secure_url) {
    await deleteFromCloudinary(uploadedVideo.secure_url, "video");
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

// Get all published videos
const getAllVideos = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search = "",
    sortBy = "createdAt",
    sortType = "desc",
  } = req.query;

  const pageNumber = Math.max(Number.parseInt(page, 10) || 1, 1);
  const limitNumber = Math.min(
    Math.max(Number.parseInt(limit, 10) || 10, 1),
    50
  );

  const allowedSortFields = ["createdAt", "views", "duration", "title"];
  const safeSortBy = allowedSortFields.includes(sortBy)
    ? sortBy
    : "createdAt";

  const safeSortType = sortType === "asc" ? 1 : -1;

  const filter = { isPublished: true };

  if (search.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { description: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const [videos, totalVideos] = await Promise.all([
    Video.find(filter)
      .populate("owner", "username fullName avatar")
      .sort({ [safeSortBy]: safeSortType })
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber),

    Video.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalVideos / limitNumber);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videos,
        pagination: {
          currentPage: pageNumber,
          limit: limitNumber,
          totalVideos,
          totalPages,
          hasNextPage: pageNumber < totalPages,
          hasPreviousPage: pageNumber > 1,
        },
      },
      "Videos fetched successfully"
    )
  );
});

// Get video by ID
const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  validateVideoId(videoId);

  const video = await Video.findOne({
    _id: videoId,
    isPublished: true,
  }).populate("owner", "username fullName avatar");

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  return res.status(200).json(
    new ApiResponse(200, video, "Video fetched successfully")
  );
});



// Update video details and thumbnail (owner only)
const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { title, description } = req.body;

  const video = await getOwnedVideo(videoId, req.user._id);

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      throw new ApiError(400, "Video title cannot be empty");
    }
    video.title = title.trim();
  }

  if (description !== undefined) {
    if (typeof description !== "string" || !description.trim()) {
      throw new ApiError(400, "Video description cannot be empty");
    }
    video.description = description.trim();
  }

  const thumbnailLocalPath = req.file?.path;

  if (
    title === undefined &&
    description === undefined &&
    !thumbnailLocalPath
  ) {
    throw new ApiError(400, "At least one field is required to update");
  }

  let newThumbnailUrl;

  if (thumbnailLocalPath) {
    const uploadedThumbnail = await uploadOnCloudinary(thumbnailLocalPath);

    if (!uploadedThumbnail?.secure_url) {
      throw new ApiError(500, "Thumbnail upload failed");
    }

    newThumbnailUrl = uploadedThumbnail.secure_url;
  }

  const oldThumbnailUrl = video.thumbnail;

  if (newThumbnailUrl) {
    video.thumbnail = newThumbnailUrl;
  }

  await video.save();

  // Delete old thumbnail after successful database update
  if (newThumbnailUrl && oldThumbnailUrl) {
    await deleteFromCloudinary(oldThumbnailUrl, "image");
  }

  const updatedVideo = await Video.findById(video._id).populate(
    "owner",
    "username fullName avatar"
  );

  return res.status(200).json(
    new ApiResponse(200, updatedVideo, "Video updated successfully")
  );
});

// Delete video (owner only)
const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  const video = await getOwnedVideo(videoId, req.user._id);

  // Delete database record
  await video.deleteOne();

  // Clean up Cloudinary assets
  const [videoDeletion, thumbnailDeletion] = await Promise.all([
    deleteFromCloudinary(video.videoFile, "video"),
    deleteFromCloudinary(video.thumbnail, "image"),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        deletedVideoId: videoId,
        cloudinaryCleanup: {
          video: videoDeletion?.result || "cleanup_failed",
          thumbnail: thumbnailDeletion?.result || "cleanup_failed",
        },
      },
      "Video deleted successfully"
    )
  );
});

// Increment video views
const incrementVideoViews = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  validateVideoId(videoId);

  const video = await Video.findOneAndUpdate(
    {
      _id: videoId,
      isPublished: true,
    },
    {
      $inc: { views: 1 },
    },
    {
      new: true,
    }
  ).select("title views");

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videoId: video._id,
        title: video.title,
        views: video.views,
      },
      "Video view counted successfully"
    )
  );
});

export {
  uploadVideo,
  getAllVideos,
  getVideoById,
  updateVideo,
  deleteVideo,
  incrementVideoViews,
};
