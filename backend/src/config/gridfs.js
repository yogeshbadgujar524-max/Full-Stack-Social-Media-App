
import mongoose from "mongoose";

let gridFSBucket = null;

// Initialize GridFS after MongoDB connection
export const initializeGridFS = () => {
  const db = mongoose.connection.db;

  if (!db) {
    throw new Error("MongoDB is not connected. Cannot initialize GridFS.");
  }

  gridFSBucket = new mongoose.mongo.GridFSBucket(db, {
    bucketName: "media",
  });

  console.log("GridFS initialized successfully");

  return gridFSBucket;
};

// Reusable access to GridFS bucket
export const getGridFSBucket = () => {
  if (!gridFSBucket) {
    throw new Error("GridFS has not been initialized");
  }

  return gridFSBucket;
};
