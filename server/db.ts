import { eq, and, desc, asc, like, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  projects,
  workflows,
  agents,
  messages,
  files,
  embeddings,
  workflowExecutions,
  executionSteps,
  auditLogs,
  InsertProject,
  InsertWorkflow,
  InsertAgent,
  InsertMessage,
  InsertFile,
  InsertEmbedding,
  InsertWorkflowExecution,
  InsertExecutionStep,
  InsertAuditLog,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

/**
 * Lazily create the drizzle instance so local tooling can run without a DB.
 */
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============================================================================
// User Operations
// ============================================================================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// Project Operations
// ============================================================================

export async function createProject(project: InsertProject) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(projects).values(project);
  return result;
}

export async function getProjectById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserProjects(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(desc(projects.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateProject(id: number, updates: Partial<typeof projects.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(projects).set({ ...updates, updatedAt: new Date() }).where(eq(projects.id, id));
}

export async function deleteProject(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(projects).where(eq(projects.id, id));
}

// ============================================================================
// Workflow Operations
// ============================================================================

export async function createWorkflow(workflow: InsertWorkflow) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(workflows).values(workflow);
}

export async function getWorkflowById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(workflows).where(eq(workflows.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProjectWorkflows(projectId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(workflows)
    .where(eq(workflows.projectId, projectId))
    .orderBy(desc(workflows.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateWorkflow(id: number, updates: Partial<typeof workflows.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(workflows).set({ ...updates, updatedAt: new Date() }).where(eq(workflows.id, id));
}

export async function deleteWorkflow(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(workflows).where(eq(workflows.id, id));
}

// ============================================================================
// Agent Operations
// ============================================================================

export async function createAgent(agent: InsertAgent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(agents).values(agent);
}

export async function getAgentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProjectAgents(projectId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(agents)
    .where(eq(agents.projectId, projectId))
    .orderBy(desc(agents.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateAgent(id: number, updates: Partial<typeof agents.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(agents).set({ ...updates, updatedAt: new Date() }).where(eq(agents.id, id));
}

export async function deleteAgent(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(agents).where(eq(agents.id, id));
}

// ============================================================================
// Message Operations
// ============================================================================

export async function createMessage(message: InsertMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(messages).values(message);
}

export async function getWorkflowMessages(workflowId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(messages)
    .where(eq(messages.workflowId, workflowId))
    .orderBy(asc(messages.createdAt))
    .limit(limit)
    .offset(offset);
}

// ============================================================================
// File Operations
// ============================================================================

export async function createFile(file: InsertFile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(files).values(file);
}

export async function getFileById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(files).where(eq(files.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserFiles(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(files)
    .where(eq(files.userId, userId))
    .orderBy(desc(files.uploadedAt))
    .limit(limit)
    .offset(offset);
}

export async function deleteFile(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(files).where(eq(files.id, id));
}

// ============================================================================
// Embedding Operations
// ============================================================================

export async function createEmbedding(embedding: InsertEmbedding) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(embeddings).values(embedding);
}

export async function getFileEmbeddings(fileId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(embeddings)
    .where(eq(embeddings.fileId, fileId))
    .orderBy(asc(embeddings.chunkIndex));
}

export async function deleteFileEmbeddings(fileId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(embeddings).where(eq(embeddings.fileId, fileId));
}

// ============================================================================
// Workflow Execution Operations
// ============================================================================

export async function createWorkflowExecution(execution: InsertWorkflowExecution) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(workflowExecutions).values(execution);
}

export async function getExecutionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(workflowExecutions).where(eq(workflowExecutions.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getWorkflowExecutions(workflowId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(workflowExecutions)
    .where(eq(workflowExecutions.workflowId, workflowId))
    .orderBy(desc(workflowExecutions.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateExecution(id: number, updates: Partial<typeof workflowExecutions.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(workflowExecutions).set(updates).where(eq(workflowExecutions.id, id));
}

// ============================================================================
// Execution Step Operations
// ============================================================================

export async function createExecutionStep(step: InsertExecutionStep) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(executionSteps).values(step);
}

export async function getExecutionSteps(executionId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(executionSteps)
    .where(eq(executionSteps.executionId, executionId))
    .orderBy(asc(executionSteps.stepIndex));
}

export async function updateExecutionStep(id: number, updates: Partial<typeof executionSteps.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(executionSteps).set({ ...updates, updatedAt: new Date() }).where(eq(executionSteps.id, id));
}

// ============================================================================
// Audit Log Operations
// ============================================================================

export async function createAuditLog(log: InsertAuditLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(auditLogs).values(log);
}

export async function getAuditLogs(filters: { userId?: number; action?: string; resource?: string }, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];
  if (filters.userId) conditions.push(eq(auditLogs.userId, filters.userId));
  if (filters.action) conditions.push(eq(auditLogs.action, filters.action));
  if (filters.resource) conditions.push(eq(auditLogs.resource, filters.resource));

  if (conditions.length > 0) {
    return db
      .select()
      .from(auditLogs)
      .where(and(...conditions))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit)
      .offset(offset);
  }

  return db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(limit).offset(offset);
}

// ============================================================================
// Analytics & Reporting
// ============================================================================

export async function getProjectStats(projectId: number) {
  const db = await getDb();
  if (!db) return null;

  const workflowCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(workflows)
    .where(eq(workflows.projectId, projectId));

  const agentCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(agents)
    .where(eq(agents.projectId, projectId));

  const executionCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(workflowExecutions)
    .where(eq(workflowExecutions.workflowId, sql`(SELECT id FROM workflows WHERE projectId = ${projectId})`));

  return {
    workflowCount: workflowCount[0]?.count || 0,
    agentCount: agentCount[0]?.count || 0,
    executionCount: executionCount[0]?.count || 0,
  };
}

export async function getUserStats(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const projectCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(projects)
    .where(eq(projects.userId, userId));

  const fileCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(files)
    .where(eq(files.userId, userId));

  return {
    projectCount: projectCount[0]?.count || 0,
    fileCount: fileCount[0]?.count || 0,
  };
}
