import { DependencyStatus } from '@campusconnect/shared';

export interface IHealthRepository {
  checkDatabaseConnection(timeoutMs?: number): Promise<DependencyStatus>;
}
