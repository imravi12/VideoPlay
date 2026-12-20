
import mongoose from "mongoose";

import { asyncHandler } from "../utiles/asyncHandler.js";
import { ApiError } from "../utiles/ApiError.js";
import { ApiResponse } from "../utiles/ApiResponse.js";
import { Comment } from "../models/comment.model.js";
import { Video } from "../models/video.model.js";

// Validate MongoDB ObjectId
const validateId = (id, message) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, message);
  }
};

// Validate comment text
const validateCommentText = (comment) => {
  if (typeof comment !== "string" || !comment.trim()) {
    throw new ApiError(400, "Comment is required");
  }

  return comment.trim();
};

// Safely validate pagination
const getPagination = (query) => {
  const parsedPage = Number.parseInt(query.page, 10);
  const parsedLimit = Number.parseInt(query.limit, 10);

  return {
    page:
      Number.isSafeInteger(parsedPage) && parsedPage > 0
        ? Math.min(parsedPage, 1000000)
        : 1,

    limit:
      Number.isSafeInteger(parsedLimit) && parsedLimit > 0
        ? Math.min(parsedLimit, 50)
        : 10,
  };
};

// Add a comment
const addComment = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  validateId(videoId, "Invalid video ID");

  const commentText = validateCommentText(req.body?.comment);

  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  const newComment = await Comment.create({
    comment: commentText,
    video: videoId,
    owner: req.user._id,
  });

  const createdComment = await Comment.findById(newComment._id)
    .populate("owner", "username fullName avatar");

  return res.status(201).json(
    new ApiResponse(201, createdComment, "Comment added successfully")
  );
});

// Get all comments for a video
const getVideoComments = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  validateId(videoId, "Invalid video ID");

  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  const { page, limit } = getPagination(req.query);

  const aggregate = Comment.aggregate([
    {
      $match: {
        video: new mongoose.Types.ObjectId(videoId),
      },
    },
    {
      $sort: {
        createdAt: -1,
        _id: -1,
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "owner",
      },
    },
    {
      $unwind: "$owner",
    },
    {
      $project: {
        comment: 1,
        video: 1,
        createdAt: 1,
        updatedAt: 1,
        owner: {
          _id: "$owner._id",
          username: "$owner.username",
          fullName: "$owner.fullName",
          avatar: "$owner.avatar",
        },
      },
    },
  ]);

  const comments = await Comment.aggregatePaginate(aggregate, {
    page,
    limit,
  });

  return res.status(200).json(
    new ApiResponse(200, comments, "Comments fetched successfully")
  );
});

// Update your own comment
const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  validateId(commentId, "Invalid comment ID");

  const commentText = validateCommentText(req.body?.comment);

  const existingComment = await Comment.findById(commentId);

  if (!existingComment) {
    throw new ApiError(404, "Comment not found");
  }

  if (existingComment.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to update this comment");
  }

  existingComment.comment = commentText;

  await existingComment.save();

  const updatedComment = await Comment.findById(commentId)
    .populate("owner", "username fullName avatar");

  return res.status(200).json(
    new ApiResponse(200, updatedComment, "Comment updated successfully")
  );
});

// Delete your own comment
const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  validateId(commentId, "Invalid comment ID");

  const existingComment = await Comment.findById(commentId);

  if (!existingComment) {
    throw new ApiError(404, "Comment not found");
  }

  if (existingComment.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to delete this comment");
  }

  const deletedComment = await Comment.findOneAndDelete({
    _id: commentId,
    owner: req.user._id,
  });

  if (!deletedComment) {
    throw new ApiError(404, "Comment not found or already deleted");
  }

  return res.status(200).json(
    new ApiResponse(200, {}, "Comment deleted successfully")
  );
});

export {
  addComment,
  getVideoComments,
  updateComment,
  deleteComment,
};
