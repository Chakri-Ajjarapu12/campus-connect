export interface RequestPayoutInput {
  userId: string;
  amountCoins: number;
  destinationAccount: string;
  notes?: string;
}

export interface PayoutDTO {
  id: string;
  userId: string;
  amountCoins: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REJECTED';
  destinationAccount: string;
  requestedAt: Date;
  processedAt?: Date;
}

export interface IPayoutService {
  requestPayout(input: RequestPayoutInput): Promise<PayoutDTO>;
  getPayoutStatus(payoutId: string): Promise<PayoutDTO>;
  listUserPayouts(userId: string): Promise<PayoutDTO[]>;
}
