/**
 * CHAR Platform - File Service
 * 
 * Handles file uploads, validation, storage, and retrieval.
 * Supports PDF, TXT, DOCX, Markdown, and CSV files.
 */

import * as db from "../db";
import { storagePut, storageGet } from "../storage";
import { getRagService } from "./rag";

export interface FileUploadRequest {
  name: string;
  mimeType: string;
  size: number;
  buffer: Buffer;
}

export interface FileMetadata {
  id: number;
  name: string;
  fileKey: string;
  mimeType: string;
  size: number;
  uploadedAt: Date;
}

// Allowed MIME types
const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/markdown",
  "text/csv",
];

// Maximum file size: 50MB
const MAX_FILE_SIZE = 52428800;

/**
 * File Service
 * 
 * Provides functionality for:
 * - File upload and validation
 * - Secure storage in S3
 * - File metadata management
 * - RAG document processing
 * - Signed URL generation
 */
export class FileService {
  /**
   * Validate file upload
   */
  validateFile(file: FileUploadRequest): { valid: boolean; error?: string } {
    // Check MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.mimeType)) {
      return {
        valid: false,
        error: `File type ${file.mimeType} is not allowed. Allowed types: ${ALLOWED_MIME_TYPES.join(", ")}`,
      };
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return {
        valid: false,
        error: `File size ${file.size} bytes exceeds maximum of ${MAX_FILE_SIZE} bytes`,
      };
    }

    // Check file name
    if (!file.name || file.name.trim().length === 0) {
      return {
        valid: false,
        error: "File name is required",
      };
    }

    if (file.name.length > 255) {
      return {
        valid: false,
        error: "File name is too long (max 255 characters)",
      };
    }

    return { valid: true };
  }

  /**
   * Extract text from file
   */
  async extractText(file: FileUploadRequest): Promise<string> {
    try {
      switch (file.mimeType) {
        case "text/plain":
        case "text/markdown":
        case "text/csv":
          return file.buffer.toString("utf-8");

        case "application/pdf":
          // TODO: Implement PDF text extraction
          // For now, return placeholder
          return "[PDF content extraction not yet implemented]";

        case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
          // TODO: Implement DOCX text extraction
          // For now, return placeholder
          return "[DOCX content extraction not yet implemented]";

        default:
          throw new Error(`Unsupported file type: ${file.mimeType}`);
      }
    } catch (error) {
      console.error("[FileService] Text extraction failed:", error);
      throw error;
    }
  }

  /**
   * Upload file to storage
   */
  async uploadFile(userId: number, file: FileUploadRequest): Promise<FileMetadata> {
    try {
      // Validate file
      const validation = this.validateFile(file);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      // Upload to storage
      const fileKey = `users/${userId}/files/${Date.now()}_${file.name}`;
      const { url, key } = await storagePut(fileKey, file.buffer, file.mimeType);

      // Save file metadata to database
      await db.createFile({
        userId,
        name: file.name,
        fileKey: key,
        mimeType: file.mimeType,
        size: file.size,
      });

      // Get the created file to get its ID
      const createdFile = await db.getUserFiles(userId, 1, 0);
      const fileId = createdFile[0]?.id || 0;

      // Extract and process text for RAG
      const text = await this.extractText(file);
      const ragService = getRagService();
      await ragService.processDocument(fileId, text);

      return {
        id: fileId,
        name: file.name,
        fileKey: key,
        mimeType: file.mimeType,
        size: file.size,
        uploadedAt: new Date(),
      };
    } catch (error) {
      console.error("[FileService] Upload failed:", error);
      throw error;
    }
  }

  /**
   * Get file metadata
   */
  async getFile(fileId: number): Promise<FileMetadata | null> {
    try {
      const file = await db.getFileById(fileId);
      if (!file) {
        return null;
      }

      return {
        id: file.id,
        name: file.name,
        fileKey: file.fileKey,
        mimeType: file.mimeType,
        size: file.size,
        uploadedAt: file.uploadedAt,
      };
    } catch (error) {
      console.error("[FileService] Failed to get file:", error);
      throw error;
    }
  }

  /**
   * Get signed URL for file download
   */
  async getSignedUrl(fileKey: string): Promise<string> {
    try {
      const url = await storageGet(fileKey);
      return url.url;
    } catch (error) {
      console.error("[FileService] Failed to get signed URL:", error);
      throw error;
    }
  }

  /**
   * Delete file
   */
  async deleteFile(fileId: number, userId: number): Promise<void> {
    try {
      const file = await db.getFileById(fileId);
      if (!file) {
        throw new Error("File not found");
      }

      if (file.userId !== userId) {
        throw new Error("Unauthorized: You do not have access to this file");
      }

      // Delete embeddings
      const ragService = getRagService();
      await ragService.deleteFileEmbeddings(fileId);

      // Delete file from database
      await db.deleteFile(fileId);

      // TODO: Delete file from S3 storage
      // await storageDelete(file.fileKey);
    } catch (error) {
      console.error("[FileService] Failed to delete file:", error);
      throw error;
    }
  }

  /**
   * Get user files
   */
  async getUserFiles(userId: number, limit?: number, offset?: number): Promise<FileMetadata[]> {
    try {
      const files = await db.getUserFiles(userId, limit || 50, offset || 0);
      return files.map((f) => ({
        id: f.id,
        name: f.name,
        fileKey: f.fileKey,
        mimeType: f.mimeType,
        size: f.size,
        uploadedAt: f.uploadedAt,
      }));
    } catch (error) {
      console.error("[FileService] Failed to get user files:", error);
      throw error;
    }
  }
}

// Singleton instance
let fileServiceInstance: FileService | null = null;

/**
 * Get file service instance
 */
export function getFileService(): FileService {
  if (!fileServiceInstance) {
    fileServiceInstance = new FileService();
  }
  return fileServiceInstance;
}
