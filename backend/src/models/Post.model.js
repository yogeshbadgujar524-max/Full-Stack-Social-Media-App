
import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    content: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    media: [
      {
        fileId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
        },

        type: {
          type: String,
          enum: ["image", "video"],
          required: true,
        },

        contentType: {
          type: String,
          required: true,
        },

        filename: {
          type: String,
          required: true,
        },
      },
    ],

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

const Post = mongoose.model("Post", postSchema);

export default Post;
