
import mongoose from "mongoose";
import { asyncHandler } from "../utiles/asyncHandler.js";
import { ApiError } from "../utiles/ApiError.js";
import { ApiResponse } from "../utiles/ApiResponse.js";
import { Subscription } from "../models/subscription.model.js";
import { User } from "../models/user.model.js";

// Subscribe to a channel
const subscribeToChannel = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const subscriberId = req.user._id;

  if (!mongoose.isValidObjectId(channelId)) {
    throw new ApiError(400, "Invalid channel ID");
  }

  if (channelId === subscriberId.toString()) {
    throw new ApiError(400, "You cannot subscribe to your own channel");
  }

  const channelExists = await User.exists({ _id: channelId });

  if (!channelExists) {
    throw new ApiError(404, "Channel not found");
  }

  try {
    const subscription = await Subscription.create({
      subscriber: subscriberId,
      channel: channelId,
    });

    return res.status(201).json(
      new ApiResponse(
        201,
        subscription,
        "Channel subscribed successfully"
      )
    );
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "Already subscribed to this channel");
    }

    throw error;
  }
});

// Unsubscribe from a channel
const unsubscribeFromChannel = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  if (!mongoose.isValidObjectId(channelId)) {
    throw new ApiError(400, "Invalid channel ID");
  }

  const subscription = await Subscription.findOneAndDelete({
    subscriber: req.user._id,
    channel: channelId,
  });

  if (!subscription) {
    throw new ApiError(404, "Subscription not found");
  }

  return res.status(200).json(
    new ApiResponse(200, {}, "Unsubscribed successfully")
  );
});

// Get all subscribers of a channel
const getChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  if (!mongoose.isValidObjectId(channelId)) {
    throw new ApiError(400, "Invalid channel ID");
  }

  const channelExists = await User.exists({ _id: channelId });

  if (!channelExists) {
    throw new ApiError(404, "Channel not found");
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, parseInt(req.query.limit, 10) || 10)
  );

  const [subscriptions, totalSubscribers] = await Promise.all([
    Subscription.find({ channel: channelId })
      .populate("subscriber", "username fullName avatar")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Subscription.countDocuments({ channel: channelId }),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        subscribers: subscriptions.map((item) => item.subscriber),
        totalSubscribers,
        currentPage: page,
        totalPages: Math.ceil(totalSubscribers / limit),
        limit,
      },
      "Channel subscribers fetched successfully"
    )
  );
});

// Get all channels a user has subscribed to
const getSubscribedChannels = asyncHandler(async (req, res) => {
  const { subscriberId } = req.params;

  if (!mongoose.isValidObjectId(subscriberId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  const userExists = await User.exists({ _id: subscriberId });

  if (!userExists) {
    throw new ApiError(404, "User not found");
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, parseInt(req.query.limit, 10) || 10)
  );

  const [subscriptions, totalSubscriptions] = await Promise.all([
    Subscription.find({ subscriber: subscriberId })
      .populate("channel", "username fullName avatar")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Subscription.countDocuments({ subscriber: subscriberId }),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        subscribedChannels: subscriptions.map((item) => item.channel),
        totalSubscriptions,
        currentPage: page,
        totalPages: Math.ceil(totalSubscriptions / limit),
        limit,
      },
      "Subscribed channels fetched successfully"
    )
  );
});

// Check subscription status
const getSubscriptionStatus = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  if (!mongoose.isValidObjectId(channelId)) {
    throw new ApiError(400, "Invalid channel ID");
  }

  const channelExists = await User.exists({ _id: channelId });

  if (!channelExists) {
    throw new ApiError(404, "Channel not found");
  }

  const [subscription, totalSubscribers] = await Promise.all([
    Subscription.exists({
      subscriber: req.user._id,
      channel: channelId,
    }),

    Subscription.countDocuments({ channel: channelId }),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        channelId,
        isSubscribed: Boolean(subscription),
        totalSubscribers,
      },
      "Subscription status fetched successfully"
    )
  );
});

export {
  subscribeToChannel,
  unsubscribeFromChannel,
  getChannelSubscribers,
  getSubscribedChannels,
  getSubscriptionStatus,
};
