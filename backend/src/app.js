
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import userRoutes from "./routes/user.routes.js";
import postRoutes from "./routes/post.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import { authMiddleware } from "./middlewares/auth.middleware.js";
import conversationRoutes from "./routes/conversation.routes.js";
import messageRoutes from "./routes/message.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mediaRoutes from "./routes/media.routes.js";
import highlightRoutes from "./routes/highlight.routes.js";
import storyRoutes from "./routes/story.routes.js";
import savedPostRoutes from "./routes/savedPost.routes.js";

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "https://social-media-app-rho-three.vercel.app",
  process.env.CLIENT_URL,
].filter(Boolean);

// CORS MUST be configured only once and before routes.
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Security headers
app.use(helmet());

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

// Parse requests
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// API rate limiter
app.use("/api", apiLimiter);

// Health routes
app.use("/api/chat", healthRoutes);

app.get("/api/chat", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Community Connect API is running",
  });
});

// API routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/highlights", highlightRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/comments", authMiddleware, commentRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/saved-posts", savedPostRoutes);

// Unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Error handler
app.use(errorMiddleware);

export default app;
