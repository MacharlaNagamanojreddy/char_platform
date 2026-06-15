/**
 * Security Headers Middleware
 * 
 * Implements OWASP security headers to protect against common web vulnerabilities
 */

import type { Request, Response, NextFunction } from "express";

/**
 * Apply security headers to all responses
 * 
 * Headers include:
 * - X-Content-Type-Options: Prevent MIME type sniffing
 * - X-Frame-Options: Prevent clickjacking
 * - X-XSS-Protection: Enable XSS protection (legacy)
 * - Strict-Transport-Security: Force HTTPS
 * - Content-Security-Policy: Prevent XSS and injection attacks
 * - Referrer-Policy: Control referrer information
 */
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  // Prevent MIME type sniffing
  res.setHeader("X-Content-Type-Options", "nosniff");

  // Prevent clickjacking
  res.setHeader("X-Frame-Options", "DENY");

  // Enable XSS protection (legacy, modern browsers use CSP)
  res.setHeader("X-XSS-Protection", "1; mode=block");

  // Force HTTPS in production
  if (process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  // Content Security Policy
  // Restricts resource loading to prevent XSS and injection attacks
  const cspDirectives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Allow inline for Vite HMR in dev
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self' https: wss:",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];

  res.setHeader("Content-Security-Policy", cspDirectives.join("; "));

  // Referrer Policy
  // Control how much referrer information is shared
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  // Permissions Policy (formerly Feature Policy)
  // Restrict access to browser features
  const permissionsPolicy = [
    "accelerometer=()",
    "ambient-light-sensor=()",
    "autoplay=()",
    "camera=()",
    "geolocation=()",
    "gyroscope=()",
    "magnetometer=()",
    "microphone=()",
    "payment=()",
    "usb=()",
  ];

  res.setHeader("Permissions-Policy", permissionsPolicy.join(", "));

  next();
}

/**
 * Remove sensitive headers that might leak information
 */
export function removeSensitiveHeaders(req: Request, res: Response, next: NextFunction) {
  res.removeHeader("Server");
  res.removeHeader("X-Powered-By");
  next();
}

/**
 * Disable caching for sensitive pages
 */
export function noCacheHeaders(req: Request, res: Response, next: NextFunction) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
}
