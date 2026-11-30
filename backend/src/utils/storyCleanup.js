
import { cleanupExpiredStories } from "../services/story.service.js";

const CLEANUP_INTERVAL = 15 * 60 * 1000; // 15 minutes

export const startStoryCleanup = () => {
    const runCleanup = async () => {
        try {
            const deletedCount = await cleanupExpiredStories();

            if (deletedCount > 0) {
                console.log(
                    `Story cleanup completed: ${deletedCount} expired Stories removed.`
                );
            }
        } catch (error) {
            console.error("Story cleanup failed:", error.message);
        }
    };

    // Run once when the server starts.
    runCleanup();

    // Then run every 15 minutes.
    const interval = setInterval(runCleanup, CLEANUP_INTERVAL);

    // Allow Node.js to exit naturally if this is the only pending handle.
    interval.unref?.();

    console.log("Story cleanup scheduler started.");
};
