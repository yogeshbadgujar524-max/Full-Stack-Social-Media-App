import mongoose from "mongoose";

const storySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    media: [
      {
        fileId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
        },
        filename: {
          type: String,
          required: true,
        },
        contentType: {
          type: String,
          required: true,
        },
      },
    ],

    expiresAt: {
      type: Date,
      required: true,
    },

    viewers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

// Find active stories belonging to a profile.
storySchema.index({ owner: 1, expiresAt: 1 });

// MongoDB automatically removes expired Story documents.
storySchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const Story = mongoose.model("Story", storySchema);

export default Story;