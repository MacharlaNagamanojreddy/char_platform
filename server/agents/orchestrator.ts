/**
 * CHAR Platform - LangGraph Workflow Orchestrator
 * 
 * Orchestrates multi-agent workflows using a state machine approach.
 * Manages agent execution, message passing, and workflow state transitions.
 */

import { BaseAgent, AgentInput, AgentOutput, AgentConfig } from "./base";
import { createAgent } from "./specialized";

export interface WorkflowState {
  workflowId: string;
  executionId: string;
  currentAgent: string;
  messages: Array<{
    agentName: string;
    role: string;
    content: string;
    timestamp: Date;
  }>;
  context: string;
  status: "pending" | "running" | "completed" | "failed";
  error?: string;
  metadata: Record<string, any>;
}

export interface WorkflowDefinition {
  agents: AgentConfig[];
  flow: Array<{
    agentId: string;
    nextAgents: string[];
    condition?: (state: WorkflowState) => boolean;
  }>;
  startAgent: string;
  maxSteps?: number;
}

/**
 * LangGraph Workflow Orchestrator
 * 
 * Manages the execution of multi-agent workflows with:
 * - State machine-based execution
 * - Agent-to-agent message passing
 * - Conditional routing
 * - Error handling and recovery
 * - Execution tracing and logging
 */
export class WorkflowOrchestrator {
  private agents: Map<string, BaseAgent> = new Map();
  private workflow: WorkflowDefinition;
  private state: WorkflowState;
  private executionHistory: Array<{
    step: number;
    agent: string;
    input: AgentInput;
    output: AgentOutput;
    timestamp: Date;
    duration: number;
  }> = [];

  constructor(
    workflowId: string,
    executionId: string,
    workflow: WorkflowDefinition,
    initialContext: string = ""
  ) {
    this.workflow = workflow;
    this.state = {
      workflowId,
      executionId,
      currentAgent: workflow.startAgent,
      messages: [],
      context: initialContext,
      status: "pending",
      metadata: {},
    };

    // Initialize agents
    for (const agentConfig of workflow.agents) {
      const agent = createAgent(agentConfig);
      this.agents.set(agentConfig.name, agent);
    }
  }

  /**
   * Execute the workflow
   */
  async execute(userPrompt: string): Promise<WorkflowState> {
    try {
      this.state.status = "running";
      const maxSteps = this.workflow.maxSteps || 10;
      let step = 0;

      // Start with user prompt
      let currentPrompt = userPrompt;
      let currentAgent = this.workflow.startAgent;

      while (step < maxSteps && this.state.status === "running") {
        const agent = this.agents.get(currentAgent);
        if (!agent) {
          throw new Error(`Agent "${currentAgent}" not found in workflow`);
        }

        // Execute agent
        const startTime = Date.now();
        const output = await agent.execute({
          prompt: currentPrompt,
          context: this.state.context,
          previousMessages: this.state.messages.map((m) => ({
            role: m.role as "user" | "assistant" | "system",
            content: m.content,
          })),
        });
        const duration = Date.now() - startTime;

        // Record execution
        this.executionHistory.push({
          step,
          agent: currentAgent,
          input: {
            prompt: currentPrompt,
            context: this.state.context,
          },
          output,
          timestamp: new Date(),
          duration,
        });

        // Update state
        this.state.messages.push({
          agentName: currentAgent,
          role: "assistant",
          content: output.content,
          timestamp: new Date(),
        });

        // Update context with agent output
        this.state.context += `\n\n[${currentAgent}]: ${output.content}`;

        // Determine next agent
        const flowNode = this.workflow.flow.find((f) => f.agentId === currentAgent);
        if (!flowNode || flowNode.nextAgents.length === 0) {
          // Workflow complete
          break;
        }

        // Select next agent (use first by default, can be extended for dynamic routing)
        const nextAgent = flowNode.nextAgents[0];
        currentAgent = nextAgent;
        currentPrompt = output.content; // Pass agent output as next prompt

        step++;
      }

      this.state.status = "completed";
      return this.state;
    } catch (error) {
      this.state.status = "failed";
      this.state.error = String(error);
      console.error(`[Orchestrator] Workflow execution failed:`, error);
      throw error;
    }
  }

  /**
   * Get current workflow state
   */
  getState(): WorkflowState {
    return { ...this.state };
  }

  /**
   * Get execution history
   */
  getExecutionHistory() {
    return [...this.executionHistory];
  }

  /**
   * Get final result
   */
  getFinalResult(): string {
    if (this.executionHistory.length === 0) {
      return "";
    }
    const lastExecution = this.executionHistory[this.executionHistory.length - 1];
    return lastExecution.output.content;
  }

  /**
   * Get execution summary
   */
  getSummary() {
    return {
      workflowId: this.state.workflowId,
      executionId: this.state.executionId,
      status: this.state.status,
      totalSteps: this.executionHistory.length,
      totalDuration: this.executionHistory.reduce((sum, h) => sum + h.duration, 0),
      agents: Array.from(new Set(this.executionHistory.map((h) => h.agent))),
      messageCount: this.state.messages.length,
      error: this.state.error,
    };
  }

  /**
   * Export execution trace for debugging
   */
  exportTrace() {
    return {
      workflow: this.workflow,
      state: this.state,
      executionHistory: this.executionHistory,
      summary: this.getSummary(),
    };
  }
}

/**
 * Factory function to create workflow orchestrator
 */
export function createWorkflowOrchestrator(
  workflowId: string,
  executionId: string,
  workflow: WorkflowDefinition,
  initialContext?: string
): WorkflowOrchestrator {
  return new WorkflowOrchestrator(workflowId, executionId, workflow, initialContext);
}
