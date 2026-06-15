import { describe, it, expect } from "vitest";
import {
  createProjectSchema,
  createWorkflowSchema,
  createAgentSchema,
  sendMessageSchema,
} from "../shared/schemas";

/**
 * Integration Tests
 * 
 * Tests for API route integration and data flow
 */

describe("API Integration", () => {
  describe("Project Workflow", () => {
    it("should validate complete project creation workflow", () => {
      const projectInput = {
        name: "Integration Test Project",
        description: "Testing complete workflow",
      };

      const projectValidation = createProjectSchema.safeParse(projectInput);
      expect(projectValidation.success).toBe(true);

      if (projectValidation.success) {
        const project = projectValidation.data;
        expect(project.name).toBe("Integration Test Project");
        expect(project.description).toBe("Testing complete workflow");
      }
    });

    it("should validate workflow creation with agents", () => {
      const workflowInput = {
        projectId: 1,
        name: "Test Workflow",
        description: "Test workflow",
        definition: {
          agents: [
            { id: "1", name: "Agent 1", role: "planner" },
            { id: "2", name: "Agent 2", role: "developer" },
          ],
          startAgent: "1",
        },
      };

      const workflowValidation = createWorkflowSchema.safeParse(workflowInput);
      expect(workflowValidation.success).toBe(true);

      if (workflowValidation.success) {
        const workflow = workflowValidation.data;
        expect(workflow.name).toBe("Test Workflow");
        expect(workflow.definition.agents.length).toBe(2);
        expect(workflow.definition.startAgent).toBe("1");
      }
    });

    it("should validate agent creation with tools", () => {
      const agentInput = {
        projectId: 1,
        name: "Test Agent",
        role: "developer",
        systemPrompt: "You are a developer expert",
        model: "gpt-4",
        tools: [
          { name: "web_search", enabled: true },
          { name: "code_execution", enabled: true },
        ],
      };

      const agentValidation = createAgentSchema.safeParse(agentInput);
      expect(agentValidation.success).toBe(true);

      if (agentValidation.success) {
        const agent = agentValidation.data;
        expect(agent.name).toBe("Test Agent");
        expect(agent.role).toBe("developer");
      }
    });
  });

  describe("Chat Integration", () => {
    it("should validate message sending with context", () => {
      const messageInput = {
        workflowId: 1,
        content: "Test message",
        context: {
          fileIds: [1, 2],
        },
      };

      const messageValidation = sendMessageSchema.safeParse(messageInput);
      expect(messageValidation.success).toBe(true);

      if (messageValidation.success) {
        const message = messageValidation.data;
        expect(message.content).toBe("Test message");
      }
    });

    it("should validate message without context", () => {
      const messageInput = {
        workflowId: 1,
        content: "Simple message",
      };

      const messageValidation = sendMessageSchema.safeParse(messageInput);
      expect(messageValidation.success).toBe(true);

      if (messageValidation.success) {
        const message = messageValidation.data;
        expect(message.content).toBe("Simple message");
      }
    });
  });

  describe("Data Validation Chain", () => {
    it("should validate complete workflow execution chain", () => {
      const project = {
        name: "Chain Test",
        description: "Testing data chain",
      };

      const workflow = {
        projectId: 1,
        name: "Chain Workflow",
        description: "Test",
        definition: {
          agents: [{ id: "1", name: "Agent", role: "planner" }],
          startAgent: "1",
        },
      };

      const message = {
        workflowId: 1,
        content: "Execute workflow",
      };

      const projectValid = createProjectSchema.safeParse(project).success;
      const workflowValid = createWorkflowSchema.safeParse(workflow).success;
      const messageValid = sendMessageSchema.safeParse(message).success;

      expect(projectValid && workflowValid && messageValid).toBe(true);
    });

    it("should reject invalid data in chain", () => {
      const invalidProject = {
        name: "",
      };

      const invalidWorkflow = {
        projectId: "invalid",
        name: "Invalid",
        definition: {},
      };

      const invalidMessage = {
        workflowId: "invalid",
        content: "",
      };

      const projectValid = createProjectSchema.safeParse(invalidProject).success;
      const workflowValid = createWorkflowSchema.safeParse(invalidWorkflow).success;
      const messageValid = sendMessageSchema.safeParse(invalidMessage).success;

      expect(projectValid || workflowValid || messageValid).toBe(false);
    });
  });

  describe("Schema Composition", () => {
    it("should support nested schema validation", () => {
      const complexWorkflow = {
        projectId: 1,
        name: "Complex Workflow",
        description: "Complex",
        definition: {
          agents: [
            { id: "1", name: "Agent 1", role: "planner", nextAgents: ["2"] },
            { id: "2", name: "Agent 2", role: "developer", nextAgents: ["3"] },
            { id: "3", name: "Agent 3", role: "reviewer" },
          ],
          startAgent: "1",
        },
      };

      const validation = createWorkflowSchema.safeParse(complexWorkflow);
      expect(validation.success).toBe(true);

      if (validation.success) {
        expect(validation.data.definition.agents.length).toBe(3);
      }
    });

    it("should handle optional fields in schemas", () => {
      const minimalAgent = {
        projectId: 1,
        name: "Minimal Agent",
        role: "general",
        systemPrompt: "You are helpful and general",
        model: "gpt-4",
      };

      const validation = createAgentSchema.safeParse(minimalAgent);
      expect(validation.success).toBe(true);
    });
  });

  describe("Error Handling", () => {
    it("should provide meaningful validation errors", () => {
      const invalidProject = {
        name: "a".repeat(256),
      };

      const validation = createProjectSchema.safeParse(invalidProject);
      expect(validation.success).toBe(false);

      if (!validation.success) {
        expect(validation.error.issues.length).toBeGreaterThan(0);
      }
    });

    it("should validate type mismatches", () => {
      const typeError = {
        projectId: "not-a-number",
        name: "Test",
        role: "developer",
      };

      const validation = createAgentSchema.safeParse(typeError);
      expect(validation.success).toBe(false);
    });

    it("should handle missing required fields", () => {
      const missingFields = {
        projectId: 1,
      };

      const validation = createAgentSchema.safeParse(missingFields);
      expect(validation.success).toBe(false);
    });
  });
});
