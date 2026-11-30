
import express from "express";

import {
  getMyProfile,
  getProfile,
  updateProfile,
  updateSettings,
  searchUsersController,
  uploadMyAvatarController,
} from "../controllers/user.controller.js";

import {
  follow,
  unfollow,
  getFollowers,
  getFollowing,
} from "../controllers/follow.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

import { uploadProfileAvatar } from "../middlewares/upload.middleware.js";

import { updateProfileSchema, updateSettingsSchema } from "../validators/user.validator.js";

const router = express.Router();

// All user routes require login
router.use(authMiddleware);

// Current user
router.get("/me", getMyProfile);
router.patch("/me", validate(updateProfileSchema), updateProfile);

router.get("/me", getMyProfile);
router.patch("/me", validate(updateProfileSchema), updateProfile);

// Upload profile picture
router.post(
  "/me/avatar",
  uploadProfileAvatar,
  uploadMyAvatarController
);

router.patch(
  "/me/settings",
  validate(updateSettingsSchema),
  updateSettings
);

// Search users
router.get("/search", searchUsersController);

// Follow / unfollow
router.post("/:userId/follow", follow);
router.delete("/:userId/follow", unfollow);


// Followers and following lists
router.get("/:username/followers", getFollowers);
router.get("/:username/following", getFollowing);

// View another user's public profile
router.get("/:username", getProfile);

export default router;
