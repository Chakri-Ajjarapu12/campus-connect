import { IBaseRepository } from './IBaseRepository';

export interface EscrowHoldEntity {
  id: string;
  taskId: string;
  payerId: string;
  amountCoins: number;
  status: 'HELD' | 'RELEASED' | 'REFUNDED' | 'DISPUTED';
  createdAt: Date;
  updatedAt: Date;
}

export interface IEscrowRepository extends IBaseRepository<EscrowHoldEntity> {
  findByTaskId(taskId: string): Promise<EscrowHoldEntity | null>;
  releaseEscrow(holdId: string, recipientId: string): Promise<EscrowHoldEntity>;
  refundEscrow(holdId: string, reason: string): Promise<EscrowHoldEntity>;
}
