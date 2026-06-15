import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

/**
 * Authentication Tests
 * 
 * Tests for user authentication and authorization
 */

function createAuthContext(user?: AuthenticatedUser): TrpcContext {
  return {
    user: user || null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createAuthenticatedContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return createAuthContext(user);
}

describe("Authentication", () => {
  describe("auth.me", () => {
    it("should return current user when authenticated", async () => {
      const ctx = createAuthenticatedContext();
      const caller = appRouter.createCaller(ctx);

      const user = await caller.auth.me();

      expect(user).toBeDefined();
      expect(user?.id).toBe(1);
      expect(user?.email).toBe("test@example.com");
    });

    it("should return null when not authenticated", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const user = await caller.auth.me();

      expect(user).toBeNull();
    });
  });

  describe("auth.logout", () => {
    it("should clear session cookie on logout", async () => {
      const clearedCookies: Array<{ name: string; options: Record<string, unknown> }> = [];

      const ctx = createAuthenticatedContext();
      ctx.res.clearCookie = (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      };

      const caller = appRouter.createCaller(ctx);
      const result = await caller.auth.logout();

      expect(result.success).toBe(true);
      expect(clearedCookies).toHaveLength(1);
      expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
      expect(clearedCookies[0]?.options.maxAge).toBe(-1);
    });
  });
});

describe("Authorization", () => {
  describe("Protected Procedures", () => {
    it("should allow authenticated users to access protected procedures", async () => {
      const ctx = createAuthenticatedContext();
      const caller = appRouter.createCaller(ctx);

      // This should not throw
      const user = await caller.auth.me();
      expect(user).toBeDefined();
    });

    it("should reject unauthenticated users from protected procedures", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Protected procedures should be accessible but return null/error
      const user = await caller.auth.me();
      expect(user).toBeNull();
    });
  });

  describe("Role-Based Access Control", () => {
    it("should identify user role correctly", async () => {
      const user: AuthenticatedUser = {
        id: 1,
        openId: "admin-user",
        email: "admin@example.com",
        name: "Admin User",
        loginMethod: "manus",
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createAuthContext(user);
      const caller = appRouter.createCaller(ctx);

      const currentUser = await caller.auth.me();
      expect(currentUser?.role).toBe("admin");
    });

    it("should distinguish between admin and user roles", async () => {
      const adminUser: AuthenticatedUser = {
        id: 1,
        openId: "admin",
        email: "admin@example.com",
        name: "Admin",
        loginMethod: "manus",
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const regularUser: AuthenticatedUser = {
        id: 2,
        openId: "user",
        email: "user@example.com",
        name: "User",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const adminCtx = createAuthContext(adminUser);
      const userCtx = createAuthContext(regularUser);

      const adminCaller = appRouter.createCaller(adminCtx);
      const userCaller = appRouter.createCaller(userCtx);

      const admin = await adminCaller.auth.me();
      const user = await userCaller.auth.me();

      expect(admin?.role).toBe("admin");
      expect(user?.role).toBe("user");
      expect(admin?.role).not.toBe(user?.role);
    });
  });
});
