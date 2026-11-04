import { HealthCheckData, ReadinessCheckData } from '@campusconnect/shared';

export interface IHealthService {
  getHealth(): Promise<HealthCheckData>;
  getReadiness(): Promise<ReadinessCheckData>;
}
