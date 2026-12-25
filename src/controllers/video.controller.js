
import mongoose from "mongoose";

import { asyncHandler } from "../utiles/asyncHandler.js";
import { ApiError } from "../utiles/ApiError.js";
import { ApiResponse } from "../utiles/ApiResponse.js";
import { Video } from "../models/video.model.js";
import { User } from "../models/user.model.js";
import {
  uploadOnCloudinary,
  deleteFromCloudinary,
} from "../utiles/cloudinary.js";

// Validate MongoDB video ID
const validateVideoId = (videoId) => {
  if (!mongoose.isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }
};

// Find video and verify ownership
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

// Safely clean up Cloudinary assets without hiding the original error
const safeCloudinaryDelete = async (fileUrl, resourceType) => {
  if (!fileUrl) {
    return "not_required";
  }

  try {
    const result = await deleteFromCloudinary(fileUrl, resourceType);
    return result?.result || "cleanup_failed";
  } catch (error) {
    console.error("Cloudinary cleanup failed:", error.message);
    return "cleanup_failed";
  }
};

// Upload video
const uploadVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body || {};

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof description !== "string" ||
    !description.trim()
  ) {
    throw new ApiError(400, "Valid video title and description are required");
  }

  const videoLocalPath = req.files?.videoFile?.[0]?.path;
  const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;

  if (!videoLocalPath || !thumbnailLocalPath) {
    throw new ApiError(400, "Video file and thumbnail are required");
  }

  let uploadedVideo;
  let uploadedThumbnail;

  try {
    uploadedVideo = await uploadOnCloudinary(videoLocalPath);

    if (!uploadedVideo?.secure_url) {
      throw new ApiError(500, "Video upload to Cloudinary failed");
    }

    uploadedThumbnail = await uploadOnCloudinary(thumbnailLocalPath);

    if (!uploadedThumbnail?.secure_url) {
      throw new ApiError(500, "Thumbnail upload to Cloudinary failed");
    }
  } catch (error) {
    await Promise.all([
      safeCloudinaryDelete(uploadedVideo?.secure_url, "video"),
      safeCloudinaryDelete(uploadedThumbnail?.secure_url, "image"),
    ]);

    throw error;
  }

  let video;

  try {
    video = await Video.create({
      videoFile: uploadedVideo.secure_url,
      thumbnail: uploadedThumbnail.secure_url,
      title: title.trim(),
      description: description.trim(),
      duration: uploadedVideo.duration || 0,
      owner: req.user._id,
    });
  } catch (error) {
    await Promise.all([
      safeCloudinaryDelete(uploadedVideo.secure_url, "video"),
      safeCloudinaryDelete(uploadedThumbnail.secure_url, "image"),
    ]);

    throw error;
  }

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
    ownerId,
  } = req.query;

  const parsedPage = Number.parseInt(page, 10);
  const parsedLimit = Number.parseInt(limit, 10);

  const pageNumber =
    Number.isSafeInteger(parsedPage) && parsedPage > 0
      ? Math.min(parsedPage, 1000000)
      : 1;

  const limitNumber =
    Number.isSafeInteger(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 50)
      : 10;

  const allowedSortFields = ["createdAt", "views", "duration", "title"];

  const safeSortBy =
    typeof sortBy === "string" && allowedSortFields.includes(sortBy)
      ? sortBy
      : "createdAt";

  const safeSortType = sortType === "asc" ? 1 : -1;

  const filter = { isPublished: true };

  // Filter videos by channel owner
  if (ownerId) {
    if (!mongoose.isValidObjectId(ownerId)) {
      throw new ApiError(400, "Invalid channel owner ID");
    }

  filter.owner = new mongoose.Types.ObjectId(ownerId);
  }

  if (typeof search === "string" && search.trim()) {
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


// Update video details, video file and thumbnail (owner only)
const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const body = req.body || {};

  const allowedFields = ["title", "description"];

  const unsupportedFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field)
  );

  if (unsupportedFields.length > 0) {
    throw new ApiError(
      400,
      `Unsupported update fields: ${unsupportedFields.join(", ")}`
    );
  }

  const video = await getOwnedVideo(videoId, req.user._id);

  const { title, description } = body;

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

  // Get uploaded files from Multer
  const videoLocalPath = req.files?.videoFile?.[0]?.path;
  const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;

  if (
    title === undefined &&
    description === undefined &&
    !videoLocalPath &&
    !thumbnailLocalPath
  ) {
    throw new ApiError(400, "At least one field is required to update");
  }

  let uploadedVideo;
  let uploadedThumbnail;

  const oldVideoUrl = video.videoFile;
  const oldThumbnailUrl = video.thumbnail;

  try {
    // Upload replacement video
    if (videoLocalPath) {
      uploadedVideo = await uploadOnCloudinary(videoLocalPath);

      if (!uploadedVideo?.secure_url) {
        throw new ApiError(500, "Video upload failed");
      }

      video.videoFile = uploadedVideo.secure_url;
      video.duration = uploadedVideo.duration || 0;
    }
    console.log("Replacement video upload:", {
      resource_type: uploadedVideo?.resource_type,
      format: uploadedVideo?.format,
      secure_url: uploadedVideo?.secure_url,
      duration: uploadedVideo?.duration,
    });

    // Upload replacement thumbnail
    if (thumbnailLocalPath) {
      uploadedThumbnail = await uploadOnCloudinary(
        thumbnailLocalPath
      );

      if (!uploadedThumbnail?.secure_url) {
        throw new ApiError(500, "Thumbnail upload failed");
      }

      video.thumbnail = uploadedThumbnail.secure_url;
    }

    // Save updated video
    await video.save();
  } catch (error) {
    // Clean up newly uploaded files if database update fails
    await safeCloudinaryDelete(
      uploadedVideo?.secure_url,
      "video"
    );

    await safeCloudinaryDelete(
      uploadedThumbnail?.secure_url,
      "image"
    );

    throw error;
  }

  // Clean up old Cloudinary files only after successful save
  const videoCleanup = uploadedVideo
    ? await safeCloudinaryDelete(oldVideoUrl, "video")
    : "not_required";

  const thumbnailCleanup = uploadedThumbnail
    ? await safeCloudinaryDelete(oldThumbnailUrl, "image")
    : "not_required";

  const updatedVideo = await Video.findById(video._id).populate(
    "owner",
    "username fullName avatar"
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        video: updatedVideo,
        videoCleanup,
        thumbnailCleanup,
      },
      "Video updated successfully"
    )
  );
});


// Delete video (owner only)
const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  const video = await getOwnedVideo(videoId, req.user._id);

  // Delete database record
  await video.deleteOne();

  // Clean up Cloudinary assets
  const [videoCleanup, thumbnailCleanup] = await Promise.all([
    safeCloudinaryDelete(video.videoFile, "video"),
    safeCloudinaryDelete(video.thumbnail, "image"),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        deletedVideoId: videoId,
        cloudinaryCleanup: {
          video: videoCleanup,
          thumbnail: thumbnailCleanup,
        },
      },
      "Video deleted successfully"
    )
  );
});

// Increment video views
// Increment video views and update logged-in user's watch history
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

  // Save watch history only for authenticated users
  if (req.user?._id) {
    const user = await User.findById(req.user._id);

    if (user) {
      const previousHistory = user.watchHistory || [];

      // Move the current video to the beginning without duplicates
      user.watchHistory = [
        video._id,
        ...previousHistory.filter(
          (id) => id.toString() !== video._id.toString()
        ),
      ].slice(0, 100);

      await user.save();
    }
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
