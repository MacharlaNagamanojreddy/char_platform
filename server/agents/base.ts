/**
 * CHAR Platform - Base Agent Class
 * 
 * Defines the common interface and base functionality for all specialized agents.
 * Each agent inherits from this class and implements specific reasoning capabilities.
 */

import { invokeLLM } from "../_core/llm";

export interface ToolConfig {
  name: string;
  enabled: boolean;
  config?: Record<string, any>;
}

export interface AgentInput {
  prompt: string;
  context?: string;
  previousMessages?: Array<{ role: "user" | "assistant" | "system"; content: string }>;
  tools?: ToolConfig[];
}

export interface AgentOutput {
  content: string;
  reasoning?: string;
  toolCalls?: Array<{
    name: string;
    arguments: Record<string, any>;
  }>;
  metadata?: Record<string, any>;
}

export interface AgentConfig {
  name: string;
  role: string;
  systemPrompt: string;
  model: string;
  tools: ToolConfig[];
}

/**
 * Base Agent Class
 * 
 * Provides common functionality for all agent types:
 * - LLM invocation with system prompts
 * - Message history management
 * - Tool calling support
 * - Error handling and logging
 */
export abstract class BaseAgent {
  protected name: string;
  protected role: string;
  protected systemPrompt: string;
  protected model: string;
  protected tools: ToolConfig[];
  protected messageHistory: Array<{ role: "user" | "assistant" | "system"; content: string }> = [];

  constructor(config: AgentConfig) {
    this.name = config.name;
    this.role = config.role;
    this.systemPrompt = config.systemPrompt;
    this.model = config.model;
    this.tools = config.tools;
  }

  /**
   * Execute the agent with given input
   * 
   * This is the main entry point for agent execution.
   * Subclasses can override this to implement specialized behavior.
   */
  async execute(input: AgentInput): Promise<AgentOutput> {
    try {
      // Validate input
      this.validateInput(input);

      // Build message array for LLM
      const messages = this.buildMessages(input);

      // Invoke LLM
      const response = await invokeLLM({
        model: this.model,
        messages,
        tools: this.buildToolDefinitions(),
      });

      // Parse response
      const output = this.parseResponse(response);

      // Update message history
      this.messageHistory.push({
        role: "user" as const,
        content: input.prompt,
      });
      this.messageHistory.push({
        role: "assistant" as const,
        content: output.content,
      });

      return output;
    } catch (error) {
      console.error(`[Agent ${this.name}] Execution failed:`, error);
      throw error;
    }
  }

  /**
   * Validate input before execution
   */
  protected validateInput(input: AgentInput): void {
    if (!input.prompt || input.prompt.trim().length === 0) {
      throw new Error("Agent input prompt cannot be empty");
    }
  }

  /**
   * Build message array for LLM invocation
   */
  protected buildMessages(input: AgentInput): Array<{ role: "user" | "assistant" | "system"; content: string }> {
    const messages: Array<{ role: "user" | "assistant" | "system"; content: string }> = [];

    // Add system prompt
    messages.push({
      role: "system" as const,
      content: this.systemPrompt,
    });

    // Add previous messages from history
    if (input.previousMessages && input.previousMessages.length > 0) {
      messages.push(...input.previousMessages);
    }

    // Add context if provided
    if (input.context) {
      messages.push({
        role: "system" as const,
        content: `Context: ${input.context}`,
      });
    }

    // Add current prompt
    messages.push({
      role: "user" as const,
      content: input.prompt,
    });

    return messages;
  }

  /**
   * Build tool definitions for LLM tool calling
   */
  protected buildToolDefinitions(): any[] {
    return this.tools
      .filter((tool) => tool.enabled)
      .map((tool) => ({
        type: "function",
        function: {
          name: tool.name,
          description: tool.config?.description || `Tool: ${tool.name}`,
          parameters: tool.config?.parameters || {
            type: "object",
            properties: {},
          },
        },
      }));
  }

  /**
   * Parse LLM response into AgentOutput
   */
  protected parseResponse(response: any): AgentOutput {
    const content = response.choices?.[0]?.message?.content || "";
    const toolCalls = response.choices?.[0]?.message?.tool_calls || [];

    return {
      content,
      toolCalls: toolCalls.map((call: any) => ({
        name: call.function.name,
        arguments: JSON.parse(call.function.arguments),
      })),
      metadata: {
        model: this.model,
        tokensUsed: response.usage?.total_tokens,
      },
    };
  }

  /**
   * Get agent metadata
   */
  getMetadata() {
    return {
      name: this.name,
      role: this.role,
      model: this.model,
      tools: this.tools.map((t) => t.name),
    };
  }

  /**
   * Clear message history
   */
  clearHistory(): void {
    this.messageHistory = [];
  }

  /**
   * Get message history
   */
  getHistory() {
    return [...this.messageHistory];
  }
}
