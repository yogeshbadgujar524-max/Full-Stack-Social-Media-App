
import {
  createStory,
  getUserStories,
  markStoryAsViewed,
  deleteStory,
} from "../services/story.service.js";

const API_BASE = "/api/media/story";

// Upload a new Story
export const createStoryController = async (req, res, next) => {
  try {
    const story = await createStory(req.user.userId, req.files);

    return res.status(201).json({
      success: true,
      message: "Story uploaded successfully",
      story: {
        ...story.toObject(),
        media: story.media.map((item) => ({
          ...item.toObject(),
          mediaUrl: `${API_BASE}/${item.fileId}`,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};


// Get active Stories for a profile
export const getUserStoriesController = async (req, res, next) => {
  try {
    const stories = await getUserStories(
      req.params.username,
      req.user.userId
    );

    const currentUserId = req.user.userId.toString();

    const formattedStories = stories.map((story) => {
      const viewedByMe = story.viewers.some(
        (viewerId) => viewerId.toString() === currentUserId
      );

      return {
        ...story,
        viewedByMe,
        media: story.media.map((item) => ({
          ...item,
          mediaUrl: `${API_BASE}/${item.fileId}`,
        })),
      };
    });

    const isOwner = stories.length > 0 &&
      stories[0].owner.toString() === currentUserId;

    return res.status(200).json({
      success: true,
      stories: formattedStories,
      hasActiveStory: stories.length > 0,
      hasUnseenStory: isOwner
        ? false
        : formattedStories.some((story) => !story.viewedByMe),
    });
  } catch (error) {
    next(error);
  }
};


// Mark a Story as viewed
export const markStoryAsViewedController = async (req, res, next) => {
  try {
    const story = await markStoryAsViewed(
      req.params.storyId,
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      message: "Story marked as viewed",
      storyId: story._id,
    });
  } catch (error) {
    next(error);
  }
};


// Delete a Story
export const deleteStoryController = async (req, res, next) => {
  try {
    await deleteStory(req.params.storyId, req.user.userId);

    return res.status(200).json({
      success: true,
      message: "Story deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
