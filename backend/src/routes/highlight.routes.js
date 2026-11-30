import express from "express";

import {
  createHighlightController,
  getUserHighlightsController,
  deleteHighlightController,
} from "../controllers/highlight.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";
import { uploadHighlightMedia } from "../middlewares/upload.middleware.js";

const router = express.Router();

// All Highlight routes require authentication.
router.use(authMiddleware);

// Create a Highlight with multiple images.
router.post(
  "/",
  uploadHighlightMedia,
  createHighlightController
);

// Get Highlights for a profile.
router.get(
  "/:username",
  getUserHighlightsController
);

// Delete your own Highlight.
router.delete(
  "/:highlightId",
  deleteHighlightController
);

export default router;