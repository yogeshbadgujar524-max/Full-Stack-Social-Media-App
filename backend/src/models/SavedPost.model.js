
import mongoose from "mongoose";

const savedPostSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
  },
  { timestamps: true }
);

// One user cannot save the same post more than once.
savedPostSchema.index(
  { user: 1, post: 1 },
  { unique: true }
);

// Efficiently retrieve a user's saved posts, newest first.
savedPostSchema.index({ user: 1, createdAt: -1 });

const SavedPost = mongoose.model("SavedPost", savedPostSchema);

export default SavedPost;
