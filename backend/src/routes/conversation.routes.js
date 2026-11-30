import express from "express";

import {
  createConversationController,
  getMyConversationsController,
} from "../controllers/conversation.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", createConversationController);
router.get("/", getMyConversationsController);

export default router;