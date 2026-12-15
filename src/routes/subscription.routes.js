
import { Router } from "express";
import {
  subscribeToChannel,
  unsubscribeFromChannel,
  getChannelSubscribers,
  getSubscribedChannels,
  getSubscriptionStatus,
} from "../controllers/subscription.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Subscribe or unsubscribe
router.route("/channel/:channelId")
  .post(verifyJWT, subscribeToChannel)
  .delete(verifyJWT, unsubscribeFromChannel);

// Get channel subscribers
router.route("/channel/:channelId/subscribers")
  .get(getChannelSubscribers);

// Get channels subscribed to by a user
router.route("/user/:subscriberId/channels")
  .get(getSubscribedChannels);

// Check subscription status
router.route("/channel/:channelId/status")
  .get(verifyJWT, getSubscriptionStatus);

export default router;
