import { describe, it, expect } from "vitest";
import { BaseAgent } from "./agents/base";

/**
 * Agent System Tests
 * 
 * Tests for agent creation, configuration, and execution
 */

describe("BaseAgent", () => {
  describe("Agent Initialization", () => {
    it("should create an agent with required configuration", () => {
      const config = {
        name: "Test Agent",
        role: "general",
        systemPrompt: "You are a helpful assistant",
        model: "gpt-4",
        tools: [],
      };

      const agent = new (class extends BaseAgent {})(config);
      expect(agent).toBeDefined();
    });

    it("should accept agent configuration object", () => {
      const config = {
        name: "Research Agent",
        role: "research",
        systemPrompt: "You are a research expert",
        model: "gpt-4",
        tools: [],
      };

      expect(() => {
        new (class extends BaseAgent {})(config);
      }).not.toThrow();
    });

    it("should handle empty tools array", () => {
      const config = {
        name: "Test Agent",
        role: "general",
        systemPrompt: "You are helpful",
        model: "gpt-4",
        tools: [],
      };

      const agent = new (class extends BaseAgent {})(config);
      expect(agent).toBeDefined();
    });

    it("should handle complex tool configurations", () => {
      const config = {
        name: "Tool Agent",
        role: "developer",
        systemPrompt: "You are a developer",
        model: "gpt-4",
        tools: [
          { name: "web_search", enabled: true },
          { name: "code_execution", enabled: true, config: { timeout: 5000 } },
        ],
      };

      const agent = new (class extends BaseAgent {})(config);
      expect(agent).toBeDefined();
    });
  });

  describe("Agent Configuration", () => {
    it("should support different agent roles", () => {
      const roles = [
        "planner",
        "research",
        "developer",
        "reviewer",
        "critic",
        "memory",
        "tool",
        "documentation",
      ];

      roles.forEach((role) => {
        const config = {
          name: `${role} Agent`,
          role,
          systemPrompt: "Test prompt",
          model: "gpt-4",
          tools: [],
        };

        expect(() => {
          new (class extends BaseAgent {})(config);
        }).not.toThrow();
      });
    });

    it("should support different models", () => {
      const models = ["gpt-4", "gpt-3.5-turbo", "claude-3", "gemini-pro"];

      models.forEach((model) => {
        const config = {
          name: "Test Agent",
          role: "general",
          systemPrompt: "Test prompt",
          model,
          tools: [],
        };

        expect(() => {
          new (class extends BaseAgent {})(config);
        }).not.toThrow();
      });
    });

    it("should allow custom system prompts", () => {
      const customPrompt = "You are an expert in quantum physics";
      const config = {
        name: "Physics Agent",
        role: "research",
        systemPrompt: customPrompt,
        model: "gpt-4",
        tools: [],
      };

      const agent = new (class extends BaseAgent {})(config);
      expect(agent).toBeDefined();
    });
  });

  describe("Agent Tools", () => {
    it("should accept tool configurations", () => {
      const config = {
        name: "Test Agent",
        role: "general",
        systemPrompt: "Test prompt",
        model: "gpt-4",
        tools: [{ name: "web_search", enabled: true }],
      };

      const agent = new (class extends BaseAgent {})(config);
      expect(agent).toBeDefined();
    });

    it("should support multiple tools", () => {
      const config = {
        name: "Multi-Tool Agent",
        role: "developer",
        systemPrompt: "Test prompt",
        model: "gpt-4",
        tools: [
          { name: "web_search", enabled: true },
          { name: "code_execution", enabled: true },
          { name: "file_operations", enabled: true },
          { name: "database_query", enabled: true },
        ],
      };

      const agent = new (class extends BaseAgent {})(config);
      expect(agent).toBeDefined();
    });

    it("should handle empty tools array", () => {
      const config = {
        name: "No-Tool Agent",
        role: "general",
        systemPrompt: "Test prompt",
        model: "gpt-4",
        tools: [],
      };

      const agent = new (class extends BaseAgent {})(config);
      expect(agent).toBeDefined();
    });

    it("should support disabled tools", () => {
      const config = {
        name: "Selective Agent",
        role: "general",
        systemPrompt: "Test prompt",
        model: "gpt-4",
        tools: [
          { name: "web_search", enabled: false },
          { name: "code_execution", enabled: true },
        ],
      };

      const agent = new (class extends BaseAgent {})(config);
      expect(agent).toBeDefined();
    });
  });

  describe("Agent Validation", () => {
    it("should accept agent with minimal configuration", () => {
      const config = {
        name: "Minimal Agent",
        role: "general",
        systemPrompt: "Test",
        model: "gpt-4",
        tools: [],
      };

      const agent = new (class extends BaseAgent {})(config);
      expect(agent).toBeDefined();
    });

    it("should handle special characters in agent name", () => {
      const specialNames = [
        "Agent-1",
        "Agent_2",
        "Agent (v3)",
        "Agent/Test",
      ];

      specialNames.forEach((name) => {
        const config = {
          name,
          role: "general",
          systemPrompt: "Test",
          model: "gpt-4",
          tools: [],
        };

        const agent = new (class extends BaseAgent {})(config);
        expect(agent).toBeDefined();
      });
    });

    it("should handle long system prompts", () => {
      const longPrompt = "You are helpful. ".repeat(100);
      const config = {
        name: "Test Agent",
        role: "general",
        systemPrompt: longPrompt,
        model: "gpt-4",
        tools: [],
      };

      const agent = new (class extends BaseAgent {})(config);
      expect(agent).toBeDefined();
    });

    it("should handle tool configurations with metadata", () => {
      const config = {
        name: "Advanced Agent",
        role: "developer",
        systemPrompt: "Test",
        model: "gpt-4",
        tools: [
          {
            name: "code_execution",
            enabled: true,
            config: {
              timeout: 5000,
              environment: "node",
              version: "22",
            },
          },
        ],
      };

      const agent = new (class extends BaseAgent {})(config);
      expect(agent).toBeDefined();
    });
  });
});
