
import { asyncHandler } from "../utiles/asyncHandler.js";
import { ApiResponse } from "../utiles/ApiResponse.js";
import { Video } from "../models/video.model.js";
import { Like } from "../models/like.model.js";
import { Subscription } from "../models/subscription.model.js";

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

// Get channel dashboard statistics
const getChannelStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [totalVideos, viewsResult, totalSubscribers, likesResult] =
    await Promise.all([
      Video.countDocuments({ owner: userId }),

      Video.aggregate([
        { $match: { owner: userId } },
        {
          $group: {
            _id: null,
            totalViews: { $sum: "$views" },
          },
        },
      ]),

      Subscription.countDocuments({ channel: userId }),

      Like.aggregate([
        {
          $lookup: {
            from: "videos",
            localField: "video",
            foreignField: "_id",
            as: "videoData",
          },
        },
        { $unwind: "$videoData" },
        {
          $match: {
            "videoData.owner": userId,
          },
        },
        { $count: "totalLikes" },
      ]),
    ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalVideos,
        totalViews: viewsResult[0]?.totalViews || 0,
        totalSubscribers,
        totalLikes: likesResult[0]?.totalLikes || 0,
      },
      "Channel statistics fetched successfully"
    )
  );
});

// Get videos uploaded by logged-in user
const getChannelVideos = asyncHandler(async (req, res) => {
  const { page, limit } = getPagination(req.query);

  const [videos, totalVideos] = await Promise.all([
    Video.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select(
        "title description thumbnail videoFile duration views isPublished createdAt"
      ),

    Video.countDocuments({ owner: req.user._id }),
  ]);

  const totalPages = Math.ceil(totalVideos / limit);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videos,
        pagination: {
          currentPage: page,
          limit,
          totalVideos,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
      "Channel videos fetched successfully"
    )
  );
});

export {
  getChannelStats,
  getChannelVideos,
};
