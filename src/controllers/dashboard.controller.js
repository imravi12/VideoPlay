
import { asyncHandler } from "../utiles/asyncHandler.js";
import { ApiResponse } from "../utiles/ApiResponse.js";
import { Video } from "../models/video.model.js";
import { Like } from "../models/like.model.js";
import { Subscription } from "../models/subscription.model.js";

// Get channel dashboard statistics
const getChannelStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [totalVideos, viewsResult, totalSubscribers, videoIds] =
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
      Video.find({ owner: userId }).distinct("_id"),
    ]);

  const totalLikes = await Like.countDocuments({
    video: { $in: videoIds },
  });

  const totalViews = viewsResult[0]?.totalViews || 0;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalVideos,
        totalViews,
        totalSubscribers,
        totalLikes,
      },
      "Channel statistics fetched successfully"
    )
  );
});

// Get videos uploaded by the logged-in user
const getChannelVideos = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

  const [videos, totalVideos] = await Promise.all([
    Video.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("title description thumbnail videoFile duration views isPublished createdAt"),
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
