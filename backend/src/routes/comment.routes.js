import express from "express";

import {
  updateCommentController,
  deleteCommentController,
} from "../controllers/comment.controller.js";

import { validate } from "../middlewares/validate.middleware.js";
import { updateCommentSchema } from "../validators/comment.validator.js";

const router = express.Router();

router.patch(
  "/:commentId",
  validate(updateCommentSchema),
  updateCommentController
);

router.delete("/:commentId", deleteCommentController);

export default router;