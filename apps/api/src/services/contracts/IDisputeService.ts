export interface OpenDisputeInput {
  taskId: string;
  initiatorId: string;
  reason: string;
  evidenceUrls?: string[];
}

export interface DisputeDTO {
  id: string;
  taskId: string;
  initiatorId: string;
  status:
    'OPEN' | 'UNDER_REVIEW' | 'RESOLVED_WORKER_FAVOR' | 'RESOLVED_PROVIDER_FAVOR' | 'SPLIT_SETTLED';
  reason: string;
  resolutionNotes?: string;
  openedAt: Date;
  resolvedAt?: Date;
}

export interface ResolveDisputeInput {
  disputeId: string;
  adminId: string;
  resolution: 'RESOLVED_WORKER_FAVOR' | 'RESOLVED_PROVIDER_FAVOR' | 'SPLIT_SETTLED';
  splitRatio?: { workerPercent: number; providerPercent: number };
  notes: string;
}

export interface IDisputeService {
  openDispute(input: OpenDisputeInput): Promise<DisputeDTO>;
  getDisputeByTaskId(taskId: string): Promise<DisputeDTO | null>;
  resolveDispute(input: ResolveDisputeInput): Promise<DisputeDTO>;
}
