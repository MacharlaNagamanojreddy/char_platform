import { Router, Request, Response } from "express";
import multer from "multer";
import { getFileService } from "../services/fileService";

const router = Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 52428800, // 50MB
  },
  fileFilter: (req: any, file: any, cb: any) => {
    const allowedMimes = [
      "application/pdf",
      "text/plain",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/markdown",
      "text/csv",
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("File type not supported"));
    }
  },
});

/**
 * POST /api/files/upload
 * Upload a file for RAG processing
 */
router.post("/upload", upload.single("file"), async (req: any, res: Response) => {
  try {
    // Verify authentication
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const fileService = getFileService();
    const result = await fileService.uploadFile(userId, {
      buffer: req.file.buffer,
      name: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });

    res.json(result);
  } catch (error) {
    console.error("[Files] Upload error:", error);
    res.status(500).json({ error: "Upload failed" });
  }
});

/**
 * DELETE /api/files/:fileId
 * Delete a file
 */
router.delete("/:fileId", async (req: any, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const fileId = parseInt(req.params.fileId);
    const fileService = getFileService();

    await fileService.deleteFile(fileId, userId);
    res.json({ success: true });
  } catch (error) {
    console.error("[Files] Delete error:", error);
    res.status(500).json({ error: "Delete failed" });
  }
});

export default router;
