import { Request, Response, NextFunction } from "express";
import crypto from "crypto";

/**
 * CSRF Protection
 * 
 * Implements CSRF token validation for state-changing operations
 */

const CSRF_TOKEN_LENGTH = 32;
const CSRF_HEADER_NAME = "x-csrf-token";

/**
 * Generate a CSRF token
 */
export function generateCSRFToken(): string {
  return crypto.randomBytes(CSRF_TOKEN_LENGTH).toString("hex");
}

/**
 * Verify CSRF token from request
 */
export function verifyCSRFToken(req: Request, token: string): boolean {
  // Get token from header or body
  const headerToken = req.headers[CSRF_HEADER_NAME] as string;
  const bodyToken = (req.body as any)?.csrfToken;

  const providedToken = headerToken || bodyToken;

  if (!providedToken || !token) {
    return false;
  }

  // Use timing-safe comparison
  return crypto.timingSafeEqual(
    Buffer.from(providedToken),
    Buffer.from(token)
  );
}

/**
 * CSRF protection middleware
 * 
 * Validates CSRF tokens for POST, PUT, DELETE, PATCH requests
 */
export function csrfProtection(req: Request, res: Response, next: NextFunction) {
  // Skip CSRF check for GET, HEAD, OPTIONS
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  // Get CSRF token from session
  const sessionToken = (req as any).session?.csrfToken;

  if (!sessionToken) {
    return res.status(403).json({
      error: "CSRF token missing",
    });
  }

  // Verify token
  try {
    if (!verifyCSRFToken(req, sessionToken)) {
      return res.status(403).json({
        error: "CSRF token invalid",
      });
    }
  } catch (error) {
    return res.status(403).json({
      error: "CSRF token validation failed",
    });
  }

  next();
}

/**
 * Middleware to attach CSRF token to response
 */
export function attachCSRFToken(req: Request, res: Response, next: NextFunction) {
  // Generate token if not present
  if (!(req as any).session) {
    (req as any).session = {};
  }

  if (!(req as any).session.csrfToken) {
    (req as any).session.csrfToken = generateCSRFToken();
  }

  // Attach to response headers for client
  res.setHeader("X-CSRF-Token", (req as any).session.csrfToken);

  next();
}
