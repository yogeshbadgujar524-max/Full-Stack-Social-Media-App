import express from "express";

import {
  createPostController,
  getFeedController,
  getUserPostsController,
  updatePostController,
  deletePostController,
  getRandomPostsController,
  getPostByIdController,
} from "../controllers/post.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  likePostController,
  unlikePostController,
} from "../controllers/like.controller.js";

import {
  createCommentController,
  getPostCommentsController,
} from "../controllers/comment.controller.js";

import { createCommentSchema } from "../validators/comment.validator.js";


import {
  createPostSchema,
  updatePostSchema,
} from "../validators/post.validator.js";

import { uploadPostMedia } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/feed", getFeedController);
router.post("/", validate(createPostSchema), uploadPostMedia, createPostController);

router.get("/user/:userId", getUserPostsController);


router.get("/random", getRandomPostsController);

router.get("/:postId", getPostByIdController);

router.post("/:postId/like", likePostController);
router.delete("/:postId/like", unlikePostController);

router.get("/:postId/comments", getPostCommentsController);

router.post(
  "/:postId/comments",
  validate(createCommentSchema),
  createCommentController
);

router.patch("/:postId", validate(updatePostSchema), updatePostController);
router.delete("/:postId", deletePostController);

export default router;