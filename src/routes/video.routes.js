import { Router } from "express";

import {
  uploadVideo,
  getAllVideos,
  getVideoById,
  updateVideo,
  deleteVideo,
  incrementVideoViews,
} from "../controllers/video.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { cleanupTempFiles } from "../middlewares/cleanup.middleware.js";

const router = Router();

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

router.route("/:videoId/views").patch(incrementVideoViews);

router
  .route("/:videoId")
  .get(getVideoById)
  .patch(
    verifyJWT,
    upload.single("thumbnail"),
    cleanupTempFiles,
    updateVideo
  )
  .delete(verifyJWT, deleteVideo);

export default router;