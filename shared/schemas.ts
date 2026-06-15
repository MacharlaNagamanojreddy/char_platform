import { z } from "zod";

/**
 * CHAR Platform - Zod Validation Schemas
 * 
 * All API inputs are validated using these schemas at the tRPC boundary.
 * This ensures type safety, security, and consistent error handling.
 */

// ============================================================================
// Authentication Schemas
// ============================================================================

export const loginSchema = z.object({
  code: z.string().min(1, "OAuth code is required"),
  state: z.string().min(1, "OAuth state is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// ============================================================================
// Project Schemas
// ============================================================================

export const createProjectSchema = z.object({
  name: z.string().min(1, "Project name is required").max(255, "Project name too long"),
  description: z.string().max(2000, "Description too long").optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = z.object({
  id: z.number().int().positive("Invalid project ID"),
  name: z.string().min(1, "Project name is required").max(255, "Project name too long").optional(),
  description: z.string().max(2000, "Description too long").optional(),
});

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export const getProjectSchema = z.object({
  id: z.number().int().positive("Invalid project ID"),
});

export type GetProjectInput = z.infer<typeof getProjectSchema>;

export const deleteProjectSchema = z.object({
  id: z.number().int().positive("Invalid project ID"),
});

export type DeleteProjectInput = z.infer<typeof deleteProjectSchema>;

// ============================================================================
// Workflow Schemas
// ============================================================================

export const workflowDefinitionSchema = z.object({
  agents: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      role: z.string(),
      nextAgents: z.array(z.string()).optional(),
    })
  ),
  startAgent: z.string(),
  description: z.string().optional(),
});

export type WorkflowDefinition = z.infer<typeof workflowDefinitionSchema>;

export const createWorkflowSchema = z.object({
  projectId: z.number().int().positive("Invalid project ID"),
  name: z.string().min(1, "Workflow name is required").max(255, "Workflow name too long"),
  description: z.string().max(2000, "Description too long").optional(),
  definition: workflowDefinitionSchema,
});

export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;

export const updateWorkflowSchema = z.object({
  id: z.number().int().positive("Invalid workflow ID"),
  name: z.string().min(1, "Workflow name is required").max(255, "Workflow name too long").optional(),
  description: z.string().max(2000, "Description too long").optional(),
  definition: workflowDefinitionSchema.optional(),
  status: z.enum(["draft", "active", "archived"] as const).optional(),
});

export type UpdateWorkflowInput = z.infer<typeof updateWorkflowSchema>;

export const getWorkflowSchema = z.object({
  id: z.number().int().positive("Invalid workflow ID"),
});

export type GetWorkflowInput = z.infer<typeof getWorkflowSchema>;

export const deleteWorkflowSchema = z.object({
  id: z.number().int().positive("Invalid workflow ID"),
});

export type DeleteWorkflowInput = z.infer<typeof deleteWorkflowSchema>;

export const executeWorkflowSchema = z.object({
  workflowId: z.number().int().positive("Invalid workflow ID"),
  input: z.record(z.string(), z.any()).optional(),
});

export type ExecuteWorkflowInput = z.infer<typeof executeWorkflowSchema>;

// ============================================================================
// Agent Schemas
// ============================================================================

export const toolConfigSchema = z.object({
  name: z.string(),
  enabled: z.boolean().default(true),
  config: z.record(z.string(), z.any()).optional(),
});

export type ToolConfig = z.infer<typeof toolConfigSchema>;

export const createAgentSchema = z.object({
  projectId: z.number().int().positive("Invalid project ID"),
  name: z.string().min(1, "Agent name is required").max(255, "Agent name too long"),
  role: z.string().min(1, "Agent role is required").max(100, "Agent role too long"),
  systemPrompt: z.string().min(10, "System prompt too short").max(10000, "System prompt too long"),
  model: z.string().min(1, "Model is required").max(100, "Model name too long"),
  tools: z.array(toolConfigSchema).default([]),
});

export type CreateAgentInput = z.infer<typeof createAgentSchema>;

export const updateAgentSchema = z.object({
  id: z.number().int().positive("Invalid agent ID"),
  name: z.string().min(1, "Agent name is required").max(255, "Agent name too long").optional(),
  role: z.string().min(1, "Agent role is required").max(100, "Agent role too long").optional(),
  systemPrompt: z.string().min(10, "System prompt too short").max(10000, "System prompt too long").optional(),
  model: z.string().min(1, "Model is required").max(100, "Model name too long").optional(),
  tools: z.array(toolConfigSchema).optional(),
});

export type UpdateAgentInput = z.infer<typeof updateAgentSchema>;

export const getAgentSchema = z.object({
  id: z.number().int().positive("Invalid agent ID"),
});

export type GetAgentInput = z.infer<typeof getAgentSchema>;

export const deleteAgentSchema = z.object({
  id: z.number().int().positive("Invalid agent ID"),
});

export type DeleteAgentInput = z.infer<typeof deleteAgentSchema>;

// ============================================================================
// Chat Schemas
// ============================================================================

export const sendMessageSchema = z.object({
  workflowId: z.number().int().positive("Invalid workflow ID"),
  content: z.string().min(1, "Message content is required").max(10000, "Message too long"),
  metadata: z.record(z.string(), z.any()).optional(),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;

export const getMessageHistorySchema = z.object({
  workflowId: z.number().int().positive("Invalid workflow ID"),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
});

export type GetMessageHistoryInput = z.infer<typeof getMessageHistorySchema>;

// ============================================================================
// File Schemas
// ============================================================================

export const fileUploadSchema = z.object({
  name: z.string().min(1, "File name is required").max(255, "File name too long"),
  mimeType: z.enum(["application/pdf", "text/plain", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/markdown", "text/csv"] as const),
  size: z.number().int().min(1, "File size must be positive").max(52428800, "File size exceeds 50MB limit"),
});

export type FileUploadInput = z.infer<typeof fileUploadSchema>;

export const deleteFileSchema = z.object({
  id: z.number().int().positive("Invalid file ID"),
});

export type DeleteFileInput = z.infer<typeof deleteFileSchema>;

export const getSignedUrlSchema = z.object({
  fileKey: z.string().min(1, "File key is required"),
  expiresIn: z.number().int().min(60, "Minimum expiry is 60 seconds").max(604800, "Maximum expiry is 7 days").default(3600), // 1 hour default, max 7 days
});

export type GetSignedUrlInput = z.infer<typeof getSignedUrlSchema>;

// ============================================================================
// RAG Schemas
// ============================================================================

export const ragSearchSchema = z.object({
  query: z.string().min(1, "Search query is required").max(1000, "Query too long"),
  limit: z.number().int().min(1).max(50).default(10),
  projectId: z.number().int().positive("Invalid project ID").optional(),
});

export type RAGSearchInput = z.infer<typeof ragSearchSchema>;

export const ragContextSchema = z.object({
  workflowId: z.number().int().positive("Invalid workflow ID"),
  query: z.string().min(1, "Query is required").max(1000, "Query too long"),
  limit: z.number().int().min(1, "Limit must be at least 1").max(50, "Limit cannot exceed 50").default(5),
});

export type RAGContextInput = z.infer<typeof ragContextSchema>;

// ============================================================================
// Audit Schemas
// ============================================================================

export const getAuditLogsSchema = z.object({
  userId: z.number().int().positive("Invalid user ID").optional(),
  action: z.string().optional(),
  resource: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
});

export type GetAuditLogsInput = z.infer<typeof getAuditLogsSchema>;

export const getActivityFeedSchema = z.object({
  projectId: z.number().int().positive("Invalid project ID").optional(),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
});

export type GetActivityFeedInput = z.infer<typeof getActivityFeedSchema>;

// ============================================================================
// Pagination Schemas
// ============================================================================

export const paginationSchema = z.object({
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
});

export type PaginationInput = z.infer<typeof paginationSchema>;

// ============================================================================
// List Schemas
// ============================================================================

export const listProjectsSchema = paginationSchema;
export type ListProjectsInput = z.infer<typeof listProjectsSchema>;

export const listWorkflowsSchema = paginationSchema.extend({
  projectId: z.number().int().positive("Invalid project ID").optional(),
});
export type ListWorkflowsInput = z.infer<typeof listWorkflowsSchema>;

export const listAgentsSchema = paginationSchema.extend({
  projectId: z.number().int().positive("Invalid project ID").optional(),
});
export type ListAgentsInput = z.infer<typeof listAgentsSchema>;

export const listFilesSchema = paginationSchema;
export type ListFilesInput = z.infer<typeof listFilesSchema>;
