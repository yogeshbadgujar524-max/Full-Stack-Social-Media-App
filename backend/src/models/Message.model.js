
import mongoose from "mongoose";

// Attachment structure
const attachmentSchema = new mongoose.Schema(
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

    size: {
      type: Number,
      required: true,
    },

    type: {
      type: String,
      enum: ["image", "video", "file"],
      required: true,
    },
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    content: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    // Text or media message
    messageType: {
      type: String,
      enum: ["text", "media"],
      default: "text",
    },

    // Files attached to this message
    attachments: {
      type: [attachmentSchema],
      default: [],
    },

    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    editedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// A message must contain text or at least one attachment.
messageSchema.pre("validate", function () {
  if (!this.content?.trim() && !this.attachments?.length) {
    this.invalidate(
      "content",
      "A message must contain text or an attachment."
    );
  }
});

messageSchema.index({ conversation: 1, createdAt: -1 });

const Message = mongoose.model("Message", messageSchema);

export default Message;
