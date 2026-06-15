/**
 * CHAR Platform - Specialized Agent Implementations
 * 
 * Implements specific agent types for different reasoning tasks:
 * - Planner: Task decomposition and planning
 * - Research: Information gathering and context retrieval
 * - Developer: Code generation and technical implementation
 * - Reviewer: Quality assurance and validation
 * - Critic: Problem identification and improvement suggestions
 */

import { BaseAgent, AgentInput, AgentOutput, AgentConfig } from "./base";

/**
 * Planner Agent
 * 
 * Responsible for breaking down complex tasks into manageable subtasks
 * and creating execution plans.
 */
export class PlannerAgent extends BaseAgent {
  async execute(input: AgentInput): Promise<AgentOutput> {
    // Add planning-specific context
    const enhancedInput: AgentInput = {
      ...input,
      context: `${input.context || ""}\n\nYour task is to break down the following task into clear, actionable subtasks. For each subtask, provide:\n1. Clear description\n2. Dependencies on other subtasks\n3. Expected output\n4. Estimated complexity (low/medium/high)`,
    };

    return super.execute(enhancedInput);
  }
}

/**
 * Research Agent
 * 
 * Responsible for gathering information, retrieving context,
 * and collecting relevant knowledge for reasoning.
 */
export class ResearchAgent extends BaseAgent {
  async execute(input: AgentInput): Promise<AgentOutput> {
    // Add research-specific context
    const enhancedInput: AgentInput = {
      ...input,
      context: `${input.context || ""}\n\nYour task is to research and gather relevant information. Provide:\n1. Key findings\n2. Relevant context and background\n3. Sources and references\n4. Gaps in knowledge that need addressing`,
    };

    return super.execute(enhancedInput);
  }
}

/**
 * Developer Agent
 * 
 * Responsible for code generation, technical implementation,
 * and solution development.
 */
export class DeveloperAgent extends BaseAgent {
  async execute(input: AgentInput): Promise<AgentOutput> {
    // Add developer-specific context
    const enhancedInput: AgentInput = {
      ...input,
      context: `${input.context || ""}\n\nYour task is to develop a technical solution. Provide:\n1. Complete, production-ready code\n2. Clear comments and documentation\n3. Error handling and edge cases\n4. Testing considerations`,
    };

    return super.execute(enhancedInput);
  }
}

/**
 * Reviewer Agent
 * 
 * Responsible for quality assurance, validation,
 * and constructive feedback.
 */
export class ReviewerAgent extends BaseAgent {
  async execute(input: AgentInput): Promise<AgentOutput> {
    // Add reviewer-specific context
    const enhancedInput: AgentInput = {
      ...input,
      context: `${input.context || ""}\n\nYour task is to review and validate the provided work. Provide:\n1. Quality assessment\n2. Compliance with requirements\n3. Potential issues or risks\n4. Recommendations for improvement`,
    };

    return super.execute(enhancedInput);
  }
}

/**
 * Critic Agent
 * 
 * Responsible for identifying problems, finding edge cases,
 * and suggesting improvements.
 */
export class CriticAgent extends BaseAgent {
  async execute(input: AgentInput): Promise<AgentOutput> {
    // Add critic-specific context
    const enhancedInput: AgentInput = {
      ...input,
      context: `${input.context || ""}\n\nYour task is to critically analyze and find problems. Provide:\n1. Identified issues and problems\n2. Edge cases and failure scenarios\n3. Performance or efficiency concerns\n4. Security or reliability risks`,
    };

    return super.execute(enhancedInput);
  }
}

/**
 * Memory Agent
 * 
 * Responsible for storing conversations, managing embeddings,
 * and retrieving relevant context.
 */
export class MemoryAgent extends BaseAgent {
  private memories: Map<string, any> = new Map();

  async execute(input: AgentInput): Promise<AgentOutput> {
    // Store current interaction in memory
    const memoryKey = `memory_${Date.now()}`;
    this.memories.set(memoryKey, {
      timestamp: new Date(),
      prompt: input.prompt,
      context: input.context,
    });

    const enhancedInput: AgentInput = {
      ...input,
      context: `${input.context || ""}\n\nYou have access to previous conversations and context. Use this information to provide consistent and informed responses.`,
    };

    return super.execute(enhancedInput);
  }

  /**
   * Retrieve memories matching a query
   */
  retrieveMemories(query: string, limit = 5): any[] {
    const results: any[] = [];
    this.memories.forEach((memory) => {
      if (memory.prompt.includes(query) || memory.context?.includes(query)) {
        results.push(memory);
      }
    });
    return results.slice(0, limit);
  }

  /**
   * Clear old memories
   */
  clearOldMemories(hoursOld = 24): void {
    const cutoffTime = new Date(Date.now() - hoursOld * 60 * 60 * 1000);
    const keysToDelete: string[] = [];
    this.memories.forEach((memory, key) => {
      if (memory.timestamp < cutoffTime) {
        keysToDelete.push(key);
      }
    });
    keysToDelete.forEach((key) => this.memories.delete(key));
  }
}

/**
 * Tool Agent
 * 
 * Responsible for executing tools, calling APIs,
 * and integrating with external services.
 */
export class ToolAgent extends BaseAgent {
  private registeredTools: Map<string, Function> = new Map();

  /**
   * Register a tool function
   */
  registerTool(name: string, fn: Function): void {
    this.registeredTools.set(name, fn);
  }

  async execute(input: AgentInput): Promise<AgentOutput> {
    const enhancedInput: AgentInput = {
      ...input,
      context: `${input.context || ""}\n\nYou have access to the following tools: ${Array.from(this.registeredTools.keys()).join(", ")}. Use them appropriately to solve the task.`,
    };

    const output = await super.execute(enhancedInput);

    // Execute any tool calls
    if (output.toolCalls && output.toolCalls.length > 0) {
      const toolResults: any[] = [];
      for (const toolCall of output.toolCalls) {
        const tool = this.registeredTools.get(toolCall.name);
        if (tool) {
          try {
            const result = await tool(toolCall.arguments);
            toolResults.push({
              toolName: toolCall.name,
              result,
              success: true,
            });
          } catch (error) {
            toolResults.push({
              toolName: toolCall.name,
              error: String(error),
              success: false,
            });
          }
        }
      }

      // Add tool results to output metadata
      output.metadata = {
        ...output.metadata,
        toolResults,
      };
    }

    return output;
  }
}

/**
 * Documentation Agent
 * 
 * Responsible for creating documentation, README files,
 * and API documentation.
 */
export class DocumentationAgent extends BaseAgent {
  async execute(input: AgentInput): Promise<AgentOutput> {
    const enhancedInput: AgentInput = {
      ...input,
      context: `${input.context || ""}\n\nYour task is to create comprehensive documentation. Provide:\n1. Clear, well-structured documentation\n2. Examples and usage patterns\n3. API documentation with parameters and responses\n4. Troubleshooting and FAQ sections`,
    };

    return super.execute(enhancedInput);
  }
}

/**
 * Factory function to create agent instances
 */
export function createAgent(config: AgentConfig): BaseAgent {
  const agentType = config.role.toLowerCase();

  switch (agentType) {
    case "planner":
      return new PlannerAgent(config);
    case "research":
      return new ResearchAgent(config);
    case "developer":
      return new DeveloperAgent(config);
    case "reviewer":
      return new ReviewerAgent(config);
    case "critic":
      return new CriticAgent(config);
    case "memory":
      return new MemoryAgent(config);
    case "tool":
      return new ToolAgent(config);
    case "documentation":
      return new DocumentationAgent(config);
    default:
      // Return planner agent as default for unknown types
      return new PlannerAgent(config);
  }
}
