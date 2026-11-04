import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ApiResponse, UserRole } from '@campusconnect/shared';
import { IFinancialService } from '../services/contracts/IFinancialService';
import { defaultFinancialService } from '../services/implementations/FinancialService';
import { UnauthorizedError, BadRequestError } from '../errors/AppError';

export const reserveEscrowSchema = z.object({
  taskId: z.string().min(1, 'Task ID is required'),
  amount: z.number().positive('Amount must be positive'),
  currency: z.string().length(3).optional(),
});

export const releaseEscrowSchema = z.object({
  taskId: z.string().min(1, 'Task ID is required'),
  seekerId: z.string().optional(),
  grossAmount: z.number().positive().optional(),
});

export const refundEscrowSchema = z.object({
  taskId: z.string().min(1, 'Task ID is required'),
  reason: z.string().min(1, 'Refund reason is required'),
});

export const requestPayoutSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  payoutMethod: z.enum(['DIRECT_DEPOSIT', 'VENMO', 'ZELLE']),
  destinationDetails: z.object({
    method: z.enum(['DIRECT_DEPOSIT', 'VENMO', 'ZELLE']),
    bankName: z.string().optional(),
    accountLast4: z.string().optional(),
    handleOrEmail: z.string().optional(),
    routingNumberMasked: z.string().optional(),
  }),
  idempotencyKey: z.string().max(100).optional(),
});

export const createPaymentIntentSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  taskId: z.string().min(1, 'Task ID is required'),
  currency: z.string().length(3).optional(),
  metadata: z.record(z.string()).optional(),
});

export class FinancialController {
  constructor(private readonly service: IFinancialService = defaultFinancialService) {}

  getSeekerEarnings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const earnings = await this.service.getSeekerEarnings(req.user.id);
      const response: ApiResponse<typeof earnings> = {
        success: true,
        data: earnings,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  getProviderEscrow = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const escrow = await this.service.getProviderEscrow(req.user.id);
      const response: ApiResponse<typeof escrow> = {
        success: true,
        data: escrow,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  getUserTransactions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const transactions = await this.service.getUserTransactions(req.user.id);
      const response: ApiResponse<typeof transactions> = {
        success: true,
        data: transactions,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  reserveEscrow = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const validated = reserveEscrowSchema.parse(req.body);
      const holding = await this.service.reserveEscrowFunds({
        taskId: validated.taskId,
        providerId: req.user.id,
        amount: validated.amount,
        currency: validated.currency,
      });
      const response: ApiResponse<typeof holding> = {
        success: true,
        data: holding,
        error: null,
      };
      res.status(201).json(response);
    } catch (err) {
      next(err);
    }
  };

  releaseEscrow = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const validated = releaseEscrowSchema.parse(req.body);
      const result = await this.service.releaseEscrowFunds({
        taskId: validated.taskId,
        seekerId: validated.seekerId,
        grossAmount: validated.grossAmount,
        callerId: req.user.id,
        isAdmin: req.user.roles?.includes(UserRole.ADMIN),
      });
      const response: ApiResponse<typeof result> = {
        success: true,
        data: result,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  refundEscrow = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const validated = refundEscrowSchema.parse(req.body);
      const result = await this.service.refundEscrowFunds({
        taskId: validated.taskId,
        providerId: req.user.id,
        reason: validated.reason,
        isAdmin: req.user.roles?.includes(UserRole.ADMIN),
      });
      const response: ApiResponse<typeof result> = {
        success: true,
        data: result,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  requestPayout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const validated = requestPayoutSchema.parse(req.body);
      const payout = await this.service.requestPayout(req.user.id, validated);
      const response: ApiResponse<typeof payout> = {
        success: true,
        data: payout,
        error: null,
        message:
          'Payment integration is in preparation mode. Simulated payout recorded; real banking disbursement is disabled.',
      };
      res.status(201).json(response);
    } catch (err) {
      next(err);
    }
  };

  listPayouts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const payouts = await this.service.listUserPayouts(req.user.id);
      const response: ApiResponse<typeof payouts> = {
        success: true,
        data: payouts,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  createPaymentIntent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const validated = createPaymentIntentSchema.parse(req.body);
      const intent = await this.service.createPaymentIntent({
        amount: validated.amount,
        currency: validated.currency,
        taskId: validated.taskId,
        providerId: req.user.id,
        metadata: validated.metadata,
      });
      const response: ApiResponse<typeof intent> = {
        success: true,
        data: intent,
        error: null,
      };
      res.status(201).json(response);
    } catch (err) {
      next(err);
    }
  };

  handleWebhook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const provider = (req.params.provider as string) || 'mock';
      const signature =
        (req.headers['x-signature'] as string) || (req.headers['stripe-signature'] as string) || '';

      if (!signature) {
        throw new BadRequestError('Webhook signature header missing', 'SIGNATURE_MISSING');
      }

      const payload =
        typeof req.body === 'string' || Buffer.isBuffer(req.body)
          ? req.body
          : JSON.stringify(req.body);

      const result = await this.service.handlePaymentWebhook(provider, payload, signature);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  getReconciliation = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const report = await this.service.getReconciliationReport();
      const response: ApiResponse<typeof report> = {
        success: true,
        data: report,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };
}

export const defaultFinancialController = new FinancialController();
