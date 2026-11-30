import {
  createHighlight,
  getUserHighlights,
  deleteHighlight,
} from "../services/highlight.service.js";

// POST /api/highlights
export const createHighlightController = async (req, res, next) => {
  try {
    const highlight = await createHighlight(
      req.user.userId,
      req.files
    );

    return res.status(201).json({
      success: true,
      message: "Highlight created successfully",
      highlight: {
        ...highlight.toObject(),
        images: highlight.images.map((image) => ({
          ...image.toObject(),
          mediaUrl: `/api/media/highlight/${image.fileId}`,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/highlights/:username
export const getUserHighlightsController = async (req, res, next) => {
  try {
    const highlights = await getUserHighlights(
      req.params.username,
      req.user.userId
    );

    const formattedHighlights = highlights.map((highlight) => ({
      ...highlight,
      images: highlight.images.map((image) => ({
        ...image,
        mediaUrl: `/api/media/highlight/${image.fileId}`,
      })),
    }));

    return res.status(200).json({
      success: true,
      count: formattedHighlights.length,
      highlights: formattedHighlights,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/highlights/:highlightId
export const deleteHighlightController = async (req, res, next) => {
  try {
    await deleteHighlight(
      req.params.highlightId,
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      message: "Highlight deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};