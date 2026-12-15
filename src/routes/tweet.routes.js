
import { Router } from "express";
import {
  createTweet,
  getAllTweets,
  getTweetById,
  updateTweet,
  deleteTweet,
} from "../controllers/tweet.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Create and get all tweets
router.route("/")
  .post(verifyJWT, createTweet)
  .get(getAllTweets);

// Get, update and delete a single tweet
router.route("/:tweetId")
  .get(getTweetById)
  .patch(verifyJWT, updateTweet)
  .delete(verifyJWT, deleteTweet);

export default router;
