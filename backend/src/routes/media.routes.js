import express from "express";

import {
  getMediaController,
  getChatMediaController,
  getHighlightMediaController,
} from "../controllers/media.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";

import { getStoryMediaController } from "../controllers/media.controller.js";

const router = express.Router();

// Private Highlight images.
router.get(
  "/highlight/:fileId",
  authMiddleware,
  getHighlightMediaController
);

// Private chat attachments.
router.get(
  "/chat/:fileId",
  authMiddleware,
  getChatMediaController
);

// Existing post media route.
router.get("/:fileId", getMediaController);

router.get(
  "/story/:fileId",
  authMiddleware,
  getStoryMediaController
);

export default router;