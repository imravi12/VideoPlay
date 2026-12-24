import { Router } from "express";

import {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  changeCurrentPassword,
  getCurrentUser,
  updateAccountDetails,
  updateUserAVatar,
  updateUserCoverImage,
  getUserChannelProfile,
  getWatchHistory,
} from "../controllers/user.controller.js";

import { upload } from "../middlewares/multer.middleware.js";
import {
  verifyJWT,
  optionalVerifyJWT,
} from "../middlewares/auth.middleware.js";
import {
  authLimiter,
  passwordResetLimiter,
} from "../middlewares/rateLimit.middleware.js";
import { cleanupTempFiles } from "../middlewares/cleanup.middleware.js";

const router = Router();

router.route("/register").post(
  authLimiter,
  upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  cleanupTempFiles,
  registerUser
);

router.route("/login").post(authLimiter, loginUser);

router.route("/refresh-token").post(authLimiter, refreshAccessToken);

router.route("/logout").post(verifyJWT, logoutUser);

router
  .route("/change-password")
  .post(verifyJWT, passwordResetLimiter, changeCurrentPassword);

router.route("/current-user").get(verifyJWT, getCurrentUser);

router.route("/update-account").put(verifyJWT, updateAccountDetails);

router.route("/avatar").patch(
  verifyJWT,
  upload.single("avatar"),
  cleanupTempFiles,
  updateUserAVatar
);

router.route("/cover-image").patch(
  verifyJWT,
  upload.single("coverImage"),
  cleanupTempFiles,
  updateUserCoverImage
);

router.route("/c/:username").get(optionalVerifyJWT, getUserChannelProfile);

router.route("/watch-history").get(verifyJWT, getWatchHistory);

export default router;