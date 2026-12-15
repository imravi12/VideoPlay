
import { Router } from "express";
import {
  likeVideo,
  unlikeVideo,
  getLikedUsers,
  getVideoLikeStatus,
} from "../controllers/like.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Like and unlike
router.route("/videos/:videoId")
  .post(verifyJWT, likeVideo)
  .delete(verifyJWT, unlikeVideo);

// Get users who liked a video
router.route("/videos/:videoId/users")
  .get(getLikedUsers);

// Get current user's like status
router.route("/videos/:videoId/status")
  .get(verifyJWT, getVideoLikeStatus);

export default router;
