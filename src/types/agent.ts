export type AgentId =
  | "disaster-monitoring"
  | "disaster-assessment"
  | "inventory-management"
  | "route-optimization"
  | "mission-planning"
  | "mission-coordinator"
  | "delivery-tracking"
  | "impact-analysis";

export type AgentExecutionStatus =
  | "Idle"
  | "Thinking"
  | "Working"
  | "Completed"
  | "Failed";

export interface AgentMetadata {
  id: AgentId;
  name: string;
  role: string;
  stepOrder: number;
  description: string;
  status: AgentExecutionStatus;
  currentTask: string;
  lastExecution: string | null;
  taskCount: number;
  successCount: number;
  failureCount: number;
  successRate: number;
  modelUsed: string;
  latestOutput: Record<string, unknown> | null;
}

export interface AgentRunRecord {
  id: string;
  workflow_run_id: string;
  agent_id: AgentId;
  agent_name: string;
  status: AgentExecutionStatus;
  model_used: string;
  duration_ms: number;
  input_summary: Record<string, unknown>;
  output_summary: Record<string, unknown>;
  error_message?: string | null;
  created_at: string;
}

export interface AgentLog {
  id: string;
  agent_id: AgentId;
  agent_name: string;
  level: "info" | "warning" | "critical" | "success";
  message: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface OrchestrationResult {
  workflowRunId: string;
  startedAt: string;
  completedAt: string;
  aiMode: "gemini" | "deterministic-fallback";
  steps: AgentRunRecord[];
  createdMissionsCount: number;
  summary: string;
  recommendations: string[];
}
