
import mongoose from "mongoose";
import { asyncHandler } from "../utiles/asyncHandler.js";
import { ApiError } from "../utiles/ApiError.js";
import { ApiResponse } from "../utiles/ApiResponse.js";
import { Tweet } from "../models/tweet.model.js";

// Create a tweet
const createTweet = asyncHandler(async (req, res) => {
  const { content } = req.body;

  if (typeof content !== "string" || !content.trim()) {
    throw new ApiError(400, "Tweet content is required");
  }

  const tweet = await Tweet.create({
    content: content.trim(),
    owner: req.user._id,
  });

  const createdTweet = await Tweet.findById(tweet._id)
    .populate("owner", "username fullName avatar");

  return res.status(201).json(
    new ApiResponse(201, createdTweet, "Tweet created successfully")
  );
});

// Get all tweets with pagination
const getAllTweets = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, parseInt(req.query.limit, 10) || 10)
  );

  const [tweets, totalTweets] = await Promise.all([
    Tweet.find()
      .populate("owner", "username fullName avatar")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Tweet.countDocuments(),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        tweets,
        pagination: {
          currentPage: page,
          limit,
          totalTweets,
          totalPages: Math.ceil(totalTweets / limit),
          hasNextPage: page < Math.ceil(totalTweets / limit),
          hasPreviousPage: page > 1,
        },
      },
      "Tweets fetched successfully"
    )
  );
});

// Get a single tweet
const getTweetById = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;

  if (!mongoose.isValidObjectId(tweetId)) {
    throw new ApiError(400, "Invalid tweet ID");
  }

  const tweet = await Tweet.findById(tweetId)
    .populate("owner", "username fullName avatar");

  if (!tweet) {
    throw new ApiError(404, "Tweet not found");
  }

  return res.status(200).json(
    new ApiResponse(200, tweet, "Tweet fetched successfully")
  );
});

// Update your own tweet
const updateTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  const { content } = req.body;

  if (!mongoose.isValidObjectId(tweetId)) {
    throw new ApiError(400, "Invalid tweet ID");
  }

  if (typeof content !== "string" || !content.trim()) {
    throw new ApiError(400, "Tweet content is required");
  }

  const tweet = await Tweet.findById(tweetId);

  if (!tweet) {
    throw new ApiError(404, "Tweet not found");
  }

  if (tweet.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to update this tweet");
  }

  tweet.content = content.trim();
  await tweet.save();

  const updatedTweet = await Tweet.findById(tweetId)
    .populate("owner", "username fullName avatar");

  return res.status(200).json(
    new ApiResponse(200, updatedTweet, "Tweet updated successfully")
  );
});

// Delete your own tweet
const deleteTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;

  if (!mongoose.isValidObjectId(tweetId)) {
    throw new ApiError(400, "Invalid tweet ID");
  }

  const tweet = await Tweet.findById(tweetId);

  if (!tweet) {
    throw new ApiError(404, "Tweet not found");
  }

  if (tweet.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to delete this tweet");
  }

  await tweet.deleteOne();

  return res.status(200).json(
    new ApiResponse(200, {}, "Tweet deleted successfully")
  );
});

export {
  createTweet,
  getAllTweets,
  getTweetById,
  updateTweet,
  deleteTweet,
};
