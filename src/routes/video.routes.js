
import { Router } from "express";

import {
  uploadVideo,
  getAllVideos,
  getVideoById,
} from "../controllers/video.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Upload video (login required)
router.route("/").post(
  verifyJWT,
  upload.fields([
    { name: "videoFile", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 },
  ]),
  uploadVideo
);

// Get all published videos
router.route("/").get(getAllVideos);

// Get video by ID
router.route("/:videoId").get(getVideoById);

export default router;
