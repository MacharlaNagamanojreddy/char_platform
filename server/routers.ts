import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as schemas from "@shared/schemas";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { notifyOwner } from "./_core/notification";

/**
 * CHAR Platform - tRPC Routers
 * 
 * All API procedures are defined here with type-safe inputs and outputs.
 * Procedures are organized by feature domain.
 */

// ============================================================================
// Auth Router
// ============================================================================

const authRouter = router({
  me: publicProcedure.query((opts) => opts.ctx.user),
  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    return { success: true } as const;
  }),
});

// ============================================================================
// Projects Router
// ============================================================================

const projectsRouter = router({
  create: protectedProcedure.input(schemas.createProjectSchema).mutation(async ({ ctx, input }) => {
    try {
      const result = await db.createProject({
        userId: ctx.user.id,
        name: input.name,
        description: input.description,
      });

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "create",
        resource: "project",
        details: { name: input.name },
      });

      return { success: true, message: "Project created successfully" };
    } catch (error) {
      console.error("Failed to create project:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create project" });
    }
  }),

  list: protectedProcedure.input(schemas.listProjectsSchema).query(async ({ ctx, input }) => {
    try {
      const projects = await db.getUserProjects(ctx.user.id, input.limit, input.offset);
      return { projects, total: projects.length };
    } catch (error) {
      console.error("Failed to list projects:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to list projects" });
    }
  }),

  get: protectedProcedure.input(schemas.getProjectSchema).query(async ({ ctx, input }) => {
    try {
      const project = await db.getProjectById(input.id);
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }
      if (project.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this project" });
      }
      return project;
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to get project:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get project" });
    }
  }),

  update: protectedProcedure.input(schemas.updateProjectSchema).mutation(async ({ ctx, input }) => {
    try {
      const project = await db.getProjectById(input.id);
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }
      if (project.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this project" });
      }

      await db.updateProject(input.id, {
        name: input.name,
        description: input.description,
      });

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "update",
        resource: "project",
        resourceId: input.id,
        details: { changes: input },
      });

      return { success: true, message: "Project updated successfully" };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to update project:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to update project" });
    }
  }),

  delete: protectedProcedure.input(schemas.deleteProjectSchema).mutation(async ({ ctx, input }) => {
    try {
      const project = await db.getProjectById(input.id);
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }
      if (project.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this project" });
      }

      await db.deleteProject(input.id);

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "delete",
        resource: "project",
        resourceId: input.id,
      });

      return { success: true, message: "Project deleted successfully" };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to delete project:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to delete project" });
    }
  }),
});

// ============================================================================
// Workflows Router
// ============================================================================

const workflowsRouter = router({
  create: protectedProcedure.input(schemas.createWorkflowSchema).mutation(async ({ ctx, input }) => {
    try {
      const project = await db.getProjectById(input.projectId);
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }
      if (project.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this project" });
      }

      await db.createWorkflow({
        projectId: input.projectId,
        name: input.name,
        description: input.description,
        definition: input.definition as any,
      });

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "create",
        resource: "workflow",
        resourceId: input.projectId,
        details: { name: input.name },
      });

      return { success: true, message: "Workflow created successfully" };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to create workflow:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create workflow" });
    }
  }),

  list: protectedProcedure.input(schemas.listWorkflowsSchema).query(async ({ ctx, input }) => {
    try {
      if (!input.projectId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Project ID is required" });
      }

      const project = await db.getProjectById(input.projectId);
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }
      if (project.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this project" });
      }

      const workflows = await db.getProjectWorkflows(input.projectId, input.limit, input.offset);
      return { workflows, total: workflows.length };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to list workflows:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to list workflows" });
    }
  }),

  get: protectedProcedure.input(schemas.getWorkflowSchema).query(async ({ ctx, input }) => {
    try {
      const workflow = await db.getWorkflowById(input.id);
      if (!workflow) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Workflow not found" });
      }

      const project = await db.getProjectById(workflow.projectId);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this workflow" });
      }

      return workflow;
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to get workflow:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get workflow" });
    }
  }),

  update: protectedProcedure.input(schemas.updateWorkflowSchema).mutation(async ({ ctx, input }) => {
    try {
      const workflow = await db.getWorkflowById(input.id);
      if (!workflow) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Workflow not found" });
      }

      const project = await db.getProjectById(workflow.projectId);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this workflow" });
      }

      await db.updateWorkflow(input.id, {
        name: input.name,
        description: input.description,
        definition: input.definition as any,
        status: input.status,
      });

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "update",
        resource: "workflow",
        resourceId: input.id,
        details: { changes: input },
      });

      return { success: true, message: "Workflow updated successfully" };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to update workflow:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to update workflow" });
    }
  }),

  delete: protectedProcedure.input(schemas.deleteWorkflowSchema).mutation(async ({ ctx, input }) => {
    try {
      const workflow = await db.getWorkflowById(input.id);
      if (!workflow) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Workflow not found" });
      }

      const project = await db.getProjectById(workflow.projectId);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this workflow" });
      }

      await db.deleteWorkflow(input.id);

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "delete",
        resource: "workflow",
        resourceId: input.id,
      });

      return { success: true, message: "Workflow deleted successfully" };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to delete workflow:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to delete workflow" });
    }
  }),

  execute: protectedProcedure.input(schemas.executeWorkflowSchema).mutation(async ({ ctx, input }) => {
    try {
      const workflow = await db.getWorkflowById(input.workflowId);
      if (!workflow) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Workflow not found" });
      }

      const project = await db.getProjectById(workflow.projectId);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this workflow" });
      }

      // Create workflow execution record
      const execution = await db.createWorkflowExecution({
        workflowId: input.workflowId,
        userId: ctx.user.id,
        status: "pending",
        input: input.input as any,
      });

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "execute",
        resource: "workflow",
        resourceId: input.workflowId,
        details: { input: input.input },
      });

      // TODO: Trigger workflow execution engine
      // This will be implemented in the workflow execution service

      return { success: true, message: "Workflow execution started" };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to execute workflow:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to execute workflow" });
    }
  }),

  getExecutions: protectedProcedure.input(schemas.getWorkflowSchema).query(async ({ ctx, input }) => {
    try {
      const workflow = await db.getWorkflowById(input.id);
      if (!workflow) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Workflow not found" });
      }

      const project = await db.getProjectById(workflow.projectId);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this workflow" });
      }

      const executions = await db.getWorkflowExecutions(input.id);
      return { executions };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to get workflow executions:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get workflow executions" });
    }
  }),
});

// ============================================================================
// Agents Router
// ============================================================================

const agentsRouter = router({
  create: protectedProcedure.input(schemas.createAgentSchema).mutation(async ({ ctx, input }) => {
    try {
      const project = await db.getProjectById(input.projectId);
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }
      if (project.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this project" });
      }

      await db.createAgent({
        projectId: input.projectId,
        name: input.name,
        role: input.role,
        systemPrompt: input.systemPrompt,
        model: input.model,
        tools: input.tools as any,
      });

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "create",
        resource: "agent",
        resourceId: input.projectId,
        details: { name: input.name, role: input.role },
      });

      return { success: true, message: "Agent created successfully" };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to create agent:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create agent" });
    }
  }),

  list: protectedProcedure.input(schemas.listAgentsSchema).query(async ({ ctx, input }) => {
    try {
      if (!input.projectId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Project ID is required" });
      }

      const project = await db.getProjectById(input.projectId);
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }
      if (project.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this project" });
      }

      const agents = await db.getProjectAgents(input.projectId, input.limit, input.offset);
      return { agents, total: agents.length };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to list agents:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to list agents" });
    }
  }),

  get: protectedProcedure.input(schemas.getAgentSchema).query(async ({ ctx, input }) => {
    try {
      const agent = await db.getAgentById(input.id);
      if (!agent) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Agent not found" });
      }

      const project = await db.getProjectById(agent.projectId);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this agent" });
      }

      return agent;
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to get agent:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get agent" });
    }
  }),

  update: protectedProcedure.input(schemas.updateAgentSchema).mutation(async ({ ctx, input }) => {
    try {
      const agent = await db.getAgentById(input.id);
      if (!agent) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Agent not found" });
      }

      const project = await db.getProjectById(agent.projectId);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this agent" });
      }

      await db.updateAgent(input.id, {
        name: input.name,
        role: input.role,
        systemPrompt: input.systemPrompt,
        model: input.model,
        tools: input.tools as any,
      });

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "update",
        resource: "agent",
        resourceId: input.id,
        details: { changes: input },
      });

      return { success: true, message: "Agent updated successfully" };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to update agent:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to update agent" });
    }
  }),

  delete: protectedProcedure.input(schemas.deleteAgentSchema).mutation(async ({ ctx, input }) => {
    try {
      const agent = await db.getAgentById(input.id);
      if (!agent) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Agent not found" });
      }

      const project = await db.getProjectById(agent.projectId);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this agent" });
      }

      await db.deleteAgent(input.id);

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "delete",
        resource: "agent",
        resourceId: input.id,
      });

      return { success: true, message: "Agent deleted successfully" };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to delete agent:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to delete agent" });
    }
  }),
});

// ============================================================================
// Chat Router
// ============================================================================

const chatRouter = router({
  send: protectedProcedure.input(schemas.sendMessageSchema).mutation(async ({ ctx, input }) => {
    try {
      const workflow = await db.getWorkflowById(input.workflowId);
      if (!workflow) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Workflow not found" });
      }

      const project = await db.getProjectById(workflow.projectId);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this workflow" });
      }

      // Store user message
      await db.createMessage({
        workflowId: input.workflowId,
        content: input.content,
        role: "user",
        metadata: input.metadata as any,
      });

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "create",
        resource: "message",
        resourceId: input.workflowId,
        details: { contentLength: input.content.length },
      });

      // TODO: Trigger LLM response generation and streaming
      // This will be implemented with WebSocket support

      return { success: true, message: "Message sent successfully" };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to send message:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to send message" });
    }
  }),

  getHistory: protectedProcedure.input(schemas.getMessageHistorySchema).query(async ({ ctx, input }) => {
    try {
      const workflow = await db.getWorkflowById(input.workflowId);
      if (!workflow) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Workflow not found" });
      }

      const project = await db.getProjectById(workflow.projectId);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this workflow" });
      }

      const messages = await db.getWorkflowMessages(input.workflowId, input.limit, input.offset);
      return { messages };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to get message history:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get message history" });
    }
  }),
});

// ============================================================================
// Files Router
// ============================================================================

const filesRouter = router({
  list: protectedProcedure.input(schemas.listFilesSchema).query(async ({ ctx, input }) => {
    try {
      const files = await db.getUserFiles(ctx.user.id, input.limit, input.offset);
      return { files, total: files.length };
    } catch (error) {
      console.error("Failed to list files:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to list files" });
    }
  }),

  delete: protectedProcedure.input(schemas.deleteFileSchema).mutation(async ({ ctx, input }) => {
    try {
      const file = await db.getFileById(input.id);
      if (!file) {
        throw new TRPCError({ code: "NOT_FOUND", message: "File not found" });
      }
      if (file.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this file" });
      }

      // Delete embeddings
      await db.deleteFileEmbeddings(input.id);

      // Delete file
      await db.deleteFile(input.id);

      // TODO: Delete file from S3 storage

      await db.createAuditLog({
        userId: ctx.user.id,
        action: "delete",
        resource: "file",
        resourceId: input.id,
      });

      return { success: true, message: "File deleted successfully" };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      console.error("Failed to delete file:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to delete file" });
    }
  }),
});

// ============================================================================
// Audit Router
// ============================================================================

const auditRouter = router({
  getLogs: protectedProcedure.input(schemas.getAuditLogsSchema).query(async ({ ctx, input }) => {
    try {
      // Only admins can view all logs, users can only view their own
      const filters: any = {};
      if (ctx.user.role !== "admin") {
        filters.userId = ctx.user.id;
      } else if (input.userId) {
        filters.userId = input.userId;
      }

      if (input.action) filters.action = input.action;
      if (input.resource) filters.resource = input.resource;

      const logs = await db.getAuditLogs(filters, input.limit, input.offset);
      return { logs };
    } catch (error) {
      console.error("Failed to get audit logs:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get audit logs" });
    }
  }),
});

// ============================================================================
// Main App Router
// ============================================================================

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  projects: projectsRouter,
  workflows: workflowsRouter,
  agents: agentsRouter,
  chat: chatRouter,
  files: filesRouter,
  audit: auditRouter,
});

export type AppRouter = typeof appRouter;
