import mongoose from "mongoose";

const highlightSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    images: [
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
  },
  {
    timestamps: true,
  }
);

// Efficiently retrieve a user's highlights, newest first.
highlightSchema.index({ owner: 1, createdAt: -1 });

const Highlight = mongoose.model("Highlight", highlightSchema);

export default Highlight;