
import express from "express";

import { authMiddleware } from "../middlewares/auth.middleware.js";

import {
  savePostController,
  unsavePostController,
  getSavedPostsController,
} from "../controllers/savedPost.controller.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getSavedPostsController);

router.post("/:postId", savePostController);

router.delete("/:postId", unsavePostController);

export default router;
