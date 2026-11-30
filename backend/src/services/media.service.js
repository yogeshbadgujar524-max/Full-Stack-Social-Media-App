
import { Readable } from "stream";
import mongoose from "mongoose";
import { getGridFSBucket } from "../config/gridfs.js";

// Upload a file to GridFS
export const uploadMediaToGridFS = (file) => {
  return new Promise((resolve, reject) => {
    try {
      const bucket = getGridFSBucket();

      const filename = `${Date.now()}-${file.originalname}`;

      const uploadStream = bucket.openUploadStream(filename, {
        contentType: file.mimetype,
        metadata: {
          originalName: file.originalname,
          size: file.size,
        },
      });

      uploadStream.on("error", reject);

      uploadStream.on("finish", () => {
        resolve({
          fileId: uploadStream.id,
          filename: file.originalname,
          contentType: file.mimetype,
          size: file.size,
        });
      });

      Readable.from(file.buffer).pipe(uploadStream);
    } catch (error) {
      reject(error);
    }
  });
};

// Delete a GridFS file if a later operation fails
export const deleteMediaFromGridFS = async (fileId) => {
  try {
    const bucket = getGridFSBucket();

    await bucket.delete(
      new mongoose.Types.ObjectId(fileId)
    );
  } catch (error) {
    console.error("Failed to delete GridFS file:", error.message);
  }
};
