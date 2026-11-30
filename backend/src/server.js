
import dotenv from "dotenv";
import dns from "node:dns";
dotenv.config();

import http from "http";

import app from "./app.js";
import connectDB from "./config/database.js";

import { initializeSocket } from "./sockets/index.js";

import { initializeGridFS } from "./config/gridfs.js";

import { startStoryCleanup } from "./utils/storyCleanup.js";

console.log("MongoDB URI loaded:", Boolean(process.env.MONGO_URI));

const PORT = process.env.PORT || 5000;

// Create HTTP server using Express application
const server = http.createServer(app);


initializeSocket(server);


// Use public DNS servers for MongoDB SRV resolution
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Start application
const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Initialize GridFS after MongoDB connects
        initializeGridFS();

        // Start automatic expired Story cleanup
        startStoryCleanup();

        // Start HTTP server
        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};



startServer();
