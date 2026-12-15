
import { Router } from "express";
import {
  addComment,
  getVideoComments,
  updateComment,
  deleteComment,
} from "../controllers/comment.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Update and delete a comment
router.route("/c/:commentId")
  .patch(verifyJWT, updateComment)
  .delete(verifyJWT, deleteComment);

// Add a comment or get comments for a video
router.route("/:videoId")
  .post(verifyJWT, addComment)
  .get(getVideoComments);

export default router;
