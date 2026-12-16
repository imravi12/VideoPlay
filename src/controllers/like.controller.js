
import mongoose from "mongoose";
import { asyncHandler } from "../utiles/asyncHandler.js";
import { ApiError } from "../utiles/ApiError.js";
import { ApiResponse } from "../utiles/ApiResponse.js";
import { Like } from "../models/like.model.js";
import { Video } from "../models/video.model.js";

// Like a video

const likeVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const userId = req.user._id;

  if (!mongoose.isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  const video = await Video.findOne({
    _id: videoId,
    isPublished: true,
  });

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  try {
    // Check whether the user already liked this video
    const existingLike = await Like.findOne({
      video: videoId,
      likedBy: userId,
    });

    if (existingLike) {
      await existingLike.deleteOne();

      return res.status(200).json(
        new ApiResponse(
          200,
          {
            isLiked: false,
            totalLikes: await Like.countDocuments({ video: videoId }),
          },
          "Video unliked successfully"
        )
      );
    }

    // Create a new like
    await Like.create({
      video: videoId,
      likedBy: userId,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          isLiked: true,
          totalLikes: await Like.countDocuments({ video: videoId }),
        },
        "Video liked successfully"
      )
    );
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(
        409,
        "Like state changed concurrently. Please try again."
      );
    }

    throw error;
  }
});


// Unlike a video
const unlikeVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const userId = req.user._id;

  if (!mongoose.isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  const like = await Like.findOneAndDelete({
    video: videoId,
    likedBy: userId,
  });

  if (!like) {
    throw new ApiError(404, "You have not liked this video");
  }

  return res.status(200).json(
    new ApiResponse(200, {}, "Video unliked successfully")
  );
});

// Get users who liked a video
const getLikedUsers = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!mongoose.isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  const video = await Video.findOne({
    _id: videoId,
    isPublished: true,
  });

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, parseInt(req.query.limit, 10) || 10)
  );

  const filter = { video: videoId };

  const [likes, totalLikes] = await Promise.all([
    Like.find(filter)
      .populate("likedBy", "username fullName avatar")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Like.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        likes,
        totalLikes,
        currentPage: page,
        totalPages: Math.ceil(totalLikes / limit),
        limit,
      },
      "Video likes fetched successfully"
    )
  );
});

// Get like status and count for a video
const getVideoLikeStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!mongoose.isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  const video = await Video.findOne({
    _id: videoId,
    isPublished: true,
  });

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  const [totalLikes, userLike] = await Promise.all([
    Like.countDocuments({ video: videoId }),
    Like.exists({
      video: videoId,
      likedBy: req.user._id,
    }),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videoId,
        totalLikes,
        isLiked: Boolean(userLike),
      },
      "Video like status fetched successfully"
    )
  );
});

export {
  likeVideo,
  unlikeVideo,
  getLikedUsers,
  getVideoLikeStatus,
};
