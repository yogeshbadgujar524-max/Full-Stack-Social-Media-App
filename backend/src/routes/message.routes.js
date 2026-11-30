import express from "express";

import {
  sendMessageController,
  sendMediaMessageController,
  getMessagesController,
  updateMessageController,
  deleteMessageController,
  markMessagesAsReadController,
} from "../controllers/message.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { sendMessageSchema, updateMessageSchema } from "../validators/message.validator.js";
import { uploadChatAttachments } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.use(authMiddleware);

router.post(
  "/:conversationId",
  validate(sendMessageSchema),
  sendMessageController
);

router.get("/:conversationId", getMessagesController);

router.patch(
  "/:messageId/edit",
  validate(updateMessageSchema),
  updateMessageController
);

router.delete("/:messageId", deleteMessageController);

router.patch(
  "/:conversationId/read",
  markMessagesAsReadController
);

// Send message with attachments
router.post(
  "/:conversationId/media",
  uploadChatAttachments,
  sendMediaMessageController
);

export default router;