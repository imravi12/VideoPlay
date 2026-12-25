
import { Router } from "express";

import {
  uploadVideo,
  getAllVideos,
  getVideoById,
  updateVideo,
  deleteVideo,
  incrementVideoViews,
} from "../controllers/video.controller.js";

import {
  verifyJWT,
  optionalVerifyJWT,
} from "../middlewares/auth.middleware.js";

import { upload } from "../middlewares/multer.middleware.js";
import { cleanupTempFiles } from "../middlewares/cleanup.middleware.js";

const router = Router();

// Upload video and get all videos
router
  .route("/")
  .post(
    verifyJWT,
    upload.fields([
      { name: "videoFile", maxCount: 1 },
      { name: "thumbnail", maxCount: 1 },
    ]),
    cleanupTempFiles,
    uploadVideo
  )
  .get(getAllVideos);

// Increment views and save watch history
router
  .route("/:videoId/views")
  .patch(optionalVerifyJWT, incrementVideoViews);

// Get, update and delete video by ID
router
  .route("/:videoId")
  .get(getVideoById)
  .patch(
    verifyJWT,
    upload.fields([
      { name: "videoFile", maxCount: 1 },
      { name: "thumbnail", maxCount: 1 },
    ]),
    cleanupTempFiles,
    updateVideo
  )
  .delete(verifyJWT, deleteVideo);

export default router;
