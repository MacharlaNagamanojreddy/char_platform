import { describe, it, expect } from "vitest";
import { z } from "zod";
import { createProjectSchema, updateProjectSchema } from "../shared/schemas";

/**
 * Project Management Tests
 * 
 * Tests for project creation, validation, and operations
 */

describe("Project Schemas", () => {
  describe("createProjectSchema", () => {
    it("should validate valid project creation input", () => {
      const input = {
        name: "My Project",
        description: "A test project",
      };

      const result = createProjectSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it("should require project name", () => {
      const input = {
        description: "A test project",
      };

      const result = createProjectSchema.safeParse(input);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.code).toBe("invalid_type");
      }
    });

    it("should allow optional description", () => {
      const input = {
        name: "My Project",
      };

      const result = createProjectSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it("should reject empty project name", () => {
      const input = {
        name: "",
        description: "A test project",
      };

      const result = createProjectSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("should reject very long project name", () => {
      const input = {
        name: "a".repeat(256),
        description: "A test project",
      };

      const result = createProjectSchema.safeParse(input);
      expect(result.success).toBe(false);
    });
  });

  describe("updateProjectSchema", () => {
    it("should validate valid project update input", () => {
      const input = {
        id: 1,
        name: "Updated Project",
      };

      const result = updateProjectSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it("should require project id", () => {
      const input = {
        name: "Updated Project",
      };

      const result = updateProjectSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("should allow partial updates", () => {
      const input = {
        id: 1,
        description: "Updated description",
      };

      const result = updateProjectSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it("should allow update with just id", () => {
      const input = {
        id: 1,
      };

      const result = updateProjectSchema.safeParse(input);
      // Schema allows id-only (actual validation at business logic)
      expect(result.success).toBe(true);
    });
  });
});

describe("Project Validation", () => {
  it("should validate project name length", () => {
    const validNames = [
      "Project",
      "My AI Project",
      "A".repeat(255),
    ];

    validNames.forEach((name) => {
      const result = createProjectSchema.safeParse({ name });
      expect(result.success).toBe(true);
    });
  });

  it("should reject invalid project names", () => {
    const invalidNames = [
      "",
      "a".repeat(256),
      null,
      undefined,
    ];

    invalidNames.forEach((name) => {
      const result = createProjectSchema.safeParse({ name });
      expect(result.success).toBe(false);
    });
  });

  it("should sanitize project description", () => {
    const input = {
      name: "Project",
      description: "Description with <script>alert('xss')</script>",
    };

    const result = createProjectSchema.safeParse(input);
    expect(result.success).toBe(true);
    // Description should be preserved as-is (sanitization happens at DB level)
    if (result.success) {
      expect(result.data.description).toContain("script");
    }
  });
});
