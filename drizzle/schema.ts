import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  json,
  decimal,
  longtext,
  mediumtext,
  boolean,
  index,
  foreignKey,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Projects table: User-owned containers for organizing workflows
 */
export const projects = mysqlTable(
  "projects",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("projects_userId_idx").on(table.userId),
    userIdFk: foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "projects_userId_fk",
    }),
  })
);

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

/**
 * Workflows table: Multi-agent workflow definitions
 */
export const workflows = mysqlTable(
  "workflows",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("projectId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    definition: json("definition").notNull(), // Agent pipeline configuration
    status: mysqlEnum("status", ["draft", "active", "archived"]).default("draft").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    projectIdIdx: index("workflows_projectId_idx").on(table.projectId),
    projectIdFk: foreignKey({
      columns: [table.projectId],
      foreignColumns: [projects.id],
      name: "workflows_projectId_fk",
    }),
  })
);

export type Workflow = typeof workflows.$inferSelect;
export type InsertWorkflow = typeof workflows.$inferInsert;

/**
 * Agents table: Specialized AI agent configurations
 */
export const agents = mysqlTable(
  "agents",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("projectId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    role: varchar("role", { length: 100 }).notNull(), // planner, research, developer, etc.
    systemPrompt: longtext("systemPrompt").notNull(),
    model: varchar("model", { length: 100 }).notNull(), // LLM model ID
    tools: json("tools").notNull(), // Tool configurations
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    projectIdIdx: index("agents_projectId_idx").on(table.projectId),
    projectIdFk: foreignKey({
      columns: [table.projectId],
      foreignColumns: [projects.id],
      name: "agents_projectId_fk",
    }),
  })
);

export type Agent = typeof agents.$inferSelect;
export type InsertAgent = typeof agents.$inferInsert;

/**
 * Messages table: Chat messages and agent communications
 */
export const messages = mysqlTable(
  "messages",
  {
    id: int("id").autoincrement().primaryKey(),
    workflowId: int("workflowId").notNull(),
    agentId: int("agentId"), // Nullable for user messages
    content: longtext("content").notNull(),
    role: mysqlEnum("role", ["user", "assistant", "system"]).notNull(),
    metadata: json("metadata"), // Additional context like tokens, model, etc.
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    workflowIdIdx: index("messages_workflowId_idx").on(table.workflowId),
    agentIdIdx: index("messages_agentId_idx").on(table.agentId),
    workflowIdFk: foreignKey({
      columns: [table.workflowId],
      foreignColumns: [workflows.id],
      name: "messages_workflowId_fk",
    }),
    agentIdFk: foreignKey({
      columns: [table.agentId],
      foreignColumns: [agents.id],
      name: "messages_agentId_fk",
    }),
  })
);

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * Files table: Uploaded documents for RAG
 */
export const files = mysqlTable(
  "files",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    fileKey: varchar("fileKey", { length: 512 }).notNull(), // S3 storage key
    mimeType: varchar("mimeType", { length: 100 }).notNull(),
    size: int("size").notNull(), // File size in bytes
    uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("files_userId_idx").on(table.userId),
    userIdFk: foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "files_userId_fk",
    }),
  })
);

export type File = typeof files.$inferSelect;
export type InsertFile = typeof files.$inferInsert;

/**
 * Embeddings table: Vector embeddings for RAG semantic search
 */
export const embeddings = mysqlTable(
  "embeddings",
  {
    id: int("id").autoincrement().primaryKey(),
    fileId: int("fileId").notNull(),
    content: mediumtext("content").notNull(), // Text chunk
    embedding: json("embedding").notNull(), // Vector array (stored as JSON)
    chunkIndex: int("chunkIndex").notNull(), // Position in document
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    fileIdIdx: index("embeddings_fileId_idx").on(table.fileId),
    fileIdFk: foreignKey({
      columns: [table.fileId],
      foreignColumns: [files.id],
      name: "embeddings_fileId_fk",
    }),
  })
);

export type Embedding = typeof embeddings.$inferSelect;
export type InsertEmbedding = typeof embeddings.$inferInsert;

/**
 * Workflow executions table: Individual workflow run instances
 */
export const workflowExecutions = mysqlTable(
  "workflow_executions",
  {
    id: int("id").autoincrement().primaryKey(),
    workflowId: int("workflowId").notNull(),
    userId: int("userId").notNull(),
    status: mysqlEnum("status", ["pending", "running", "completed", "failed"]).default("pending").notNull(),
    input: json("input"), // Execution parameters
    output: json("output"), // Execution result
    error: text("error"), // Error message if failed
    startedAt: timestamp("startedAt"),
    completedAt: timestamp("completedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    workflowIdIdx: index("workflowExecutions_workflowId_idx").on(table.workflowId),
    userIdIdx: index("workflowExecutions_userId_idx").on(table.userId),
    workflowIdFk: foreignKey({
      columns: [table.workflowId],
      foreignColumns: [workflows.id],
      name: "workflowExecutions_workflowId_fk",
    }),
    userIdFk: foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "workflowExecutions_userId_fk",
    }),
  })
);

export type WorkflowExecution = typeof workflowExecutions.$inferSelect;
export type InsertWorkflowExecution = typeof workflowExecutions.$inferInsert;

/**
 * Execution steps table: Step-by-step execution traces
 */
export const executionSteps = mysqlTable(
  "execution_steps",
  {
    id: int("id").autoincrement().primaryKey(),
    executionId: int("executionId").notNull(),
    agentId: int("agentId").notNull(),
    stepIndex: int("stepIndex").notNull(),
    input: json("input").notNull(),
    output: json("output"),
    status: mysqlEnum("status", ["pending", "running", "completed", "failed"]).default("pending").notNull(),
    error: text("error"),
    duration: int("duration"), // Execution time in milliseconds
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    executionIdIdx: index("executionSteps_executionId_idx").on(table.executionId),
    agentIdIdx: index("executionSteps_agentId_idx").on(table.agentId),
    executionIdFk: foreignKey({
      columns: [table.executionId],
      foreignColumns: [workflowExecutions.id],
      name: "executionSteps_executionId_fk",
    }),
    agentIdFk: foreignKey({
      columns: [table.agentId],
      foreignColumns: [agents.id],
      name: "executionSteps_agentId_fk",
    }),
  })
);

export type ExecutionStep = typeof executionSteps.$inferSelect;
export type InsertExecutionStep = typeof executionSteps.$inferInsert;

/**
 * Audit logs table: Track all system actions for security and compliance
 */
export const auditLogs = mysqlTable(
  "audit_logs",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId"),
    action: varchar("action", { length: 100 }).notNull(), // create, update, delete, execute, etc.
    resource: varchar("resource", { length: 100 }).notNull(), // project, workflow, agent, file, etc.
    resourceId: int("resourceId"),
    details: json("details"), // Additional context
    ipAddress: varchar("ipAddress", { length: 45 }),
    userAgent: varchar("userAgent", { length: 500 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("auditLogs_userId_idx").on(table.userId),
    actionIdx: index("auditLogs_action_idx").on(table.action),
    resourceIdx: index("auditLogs_resource_idx").on(table.resource),
    userIdFk: foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "auditLogs_userId_fk",
    }),
  })
);

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

/**
 * Relations for Drizzle ORM
 */
export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
  files: many(files),
  workflowExecutions: many(workflowExecutions),
  auditLogs: many(auditLogs),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
  workflows: many(workflows),
  agents: many(agents),
}));

export const workflowsRelations = relations(workflows, ({ one, many }) => ({
  project: one(projects, {
    fields: [workflows.projectId],
    references: [projects.id],
  }),
  messages: many(messages),
  executions: many(workflowExecutions),
}));

export const agentsRelations = relations(agents, ({ one, many }) => ({
  project: one(projects, {
    fields: [agents.projectId],
    references: [projects.id],
  }),
  messages: many(messages),
  executionSteps: many(executionSteps),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  workflow: one(workflows, {
    fields: [messages.workflowId],
    references: [workflows.id],
  }),
  agent: one(agents, {
    fields: [messages.agentId],
    references: [agents.id],
  }),
}));

export const filesRelations = relations(files, ({ one, many }) => ({
  user: one(users, {
    fields: [files.userId],
    references: [users.id],
  }),
  embeddings: many(embeddings),
}));

export const embeddingsRelations = relations(embeddings, ({ one }) => ({
  file: one(files, {
    fields: [embeddings.fileId],
    references: [files.id],
  }),
}));

export const workflowExecutionsRelations = relations(workflowExecutions, ({ one, many }) => ({
  workflow: one(workflows, {
    fields: [workflowExecutions.workflowId],
    references: [workflows.id],
  }),
  user: one(users, {
    fields: [workflowExecutions.userId],
    references: [users.id],
  }),
  steps: many(executionSteps),
}));

export const executionStepsRelations = relations(executionSteps, ({ one }) => ({
  execution: one(workflowExecutions, {
    fields: [executionSteps.executionId],
    references: [workflowExecutions.id],
  }),
  agent: one(agents, {
    fields: [executionSteps.agentId],
    references: [agents.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));
