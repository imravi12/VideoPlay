
import mongoose, { Schema } from "mongoose";

const subscriptionSchema = new Schema(
  {
    subscriber: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    channel: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// One user can subscribe to a channel only once
subscriptionSchema.index(
  { subscriber: 1, channel: 1 },
  { unique: true }
);

// Improve channel subscriber queries
subscriptionSchema.index({ channel: 1, createdAt: -1 });

// Improve subscribed-channel queries
subscriptionSchema.index({ subscriber: 1, createdAt: -1 });

export const Subscription = mongoose.model(
  "Subscription",
  subscriptionSchema
);
