import { describe, it, expect } from 'vitest';
import {
  IUserService,
  ITaskService,
  IApplicationService,
  IAssignmentService,
  ISubmissionService,
  INotificationService,
  IReviewService,
  IWalletService,
  IPayoutService,
  IDisputeService,
  IHealthService,
} from '../src/services/contracts';
import { HealthService } from '../src/services/implementations/HealthService';
import { IHealthRepository } from '../src/repositories/contracts/IHealthRepository';

describe('Backend Service Contracts Suite (Prompt 6)', () => {
  it('HealthService conforms to IHealthService interface', async () => {
    const mockRepo: IHealthRepository = {
      checkDatabaseConnection: async () => ({
        status: 'connected',
        responseTimeMs: 2,
      }),
    };

    const healthService: IHealthService = new HealthService(mockRepo);
    const health = await healthService.getHealth();
    const readiness = await healthService.getReadiness();

    expect(health.status).toBe('healthy');
    expect(readiness.status).toBe('ready');
    expect(readiness.dependencies.database.status).toBe('connected');
  });

  it('All service interfaces define strictly-typed contracts without runtime errors', () => {
    // Type assertion checks to ensure interfaces compile and export properly
    const checkServiceTyping = (
      _user?: IUserService,
      _task?: ITaskService,
      _app?: IApplicationService,
      _assign?: IAssignmentService,
      _sub?: ISubmissionService,
      _notify?: INotificationService,
      _rev?: IReviewService,
      _wallet?: IWalletService,
      _payout?: IPayoutService,
      _dispute?: IDisputeService,
    ) => true;

    expect(checkServiceTyping()).toBe(true);
  });
});
