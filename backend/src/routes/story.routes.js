
import express from "express";

import {
  createStoryController,
  getUserStoriesController,
  markStoryAsViewedController,
  deleteStoryController,
} from "../controllers/story.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";
import { uploadStoryMedia } from "../middlewares/upload.middleware.js";

const router = express.Router();

// All Story routes require authentication.
router.use(authMiddleware);

// Upload image/video Stories.
router.post("/", uploadStoryMedia, createStoryController);

// Get active Stories for a username.
router.get("/:username", getUserStoriesController);

// Mark a Story as viewed.
router.patch("/:storyId/view", markStoryAsViewedController);

// Delete a Story.
router.delete("/:storyId", deleteStoryController);

export default router;
