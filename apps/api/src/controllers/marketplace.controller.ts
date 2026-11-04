import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  TaskType,
  TaskStatus,
  TaskQueryFilters,
  ApiResponse,
  ApiMeta,
} from '@campusconnect/shared';
import { IMarketplaceService, defaultMarketplaceService } from '../services';
import { UnauthorizedError } from '../errors/AppError';

// -----------------------------------------------------------------------------
// VALIDATION SCHEMAS
// -----------------------------------------------------------------------------

export const createTaskSchema = z.object({
  title: z
    .string()
    .min(5, 'Task title must be at least 5 characters')
    .max(200, 'Task title cannot exceed 200 characters'),
  categoryId: z.string().min(1, 'Category is required'),
  description: z
    .string()
    .min(20, 'Task description must be at least 20 characters')
    .max(5000, 'Task description cannot exceed 5000 characters'),
  deliverablesDescription: z.string().max(3000).optional(),
  budget: z
    .number()
    .positive('Budget must be greater than 0')
    .max(100000, 'Budget exceeds maximum limit'),
  taskType: z.nativeEnum(TaskType).default(TaskType.REMOTE),
  location: z.string().max(255).optional(),
  deadline: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Task deadline must be a valid ISO date',
  }),
  skills: z.array(z.string().min(1)).max(15).optional(),
  maxRevisions: z.number().int().min(1).max(10).optional(),
  maxApplicants: z.number().int().min(1).max(100).optional(),
  status: z.nativeEnum(TaskStatus).optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const taskQuerySchema = z.object({
  search: z.string().optional(),
  categoryId: z.string().optional(),
  categorySlug: z.string().optional(),
  taskType: z.string().optional(),
  status: z.nativeEnum(TaskStatus).optional(),
  minBudget: z
    .string()
    .regex(/^\d+(\.\d+)?$/)
    .transform(Number)
    .optional(),
  maxBudget: z
    .string()
    .regex(/^\d+(\.\d+)?$/)
    .transform(Number)
    .optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  sortBy: z.enum(['deadline', 'budget', 'createdAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export const createApplicationSchema = z.object({
  coverNote: z
    .string()
    .min(10, 'Application proposal must be at least 10 characters')
    .max(2000, 'Proposal cannot exceed 2000 characters'),
  proposedRate: z.number().positive('Proposed rate must be positive').optional(),
  estimatedDays: z.number().int().positive('Estimated days must be a positive number').optional(),
  skills: z.array(z.string()).max(10).optional(),
});

export const createSubmissionSchema = z.object({
  submissionNotes: z
    .string()
    .min(10, 'Submission notes must be at least 10 characters')
    .max(5000, 'Submission notes cannot exceed 5000 characters'),
  externalLinks: z.array(z.string().url('Invalid external URL')).max(10).optional(),
  attachments: z
    .array(
      z.object({
        fileName: z.string().min(1).max(255),
        fileUrl: z.string().min(1).max(500),
        fileSizeBytes: z.number().max(26214400, 'File cannot exceed 25MB'),
        mimeType: z.string().min(1).max(100),
      }),
    )
    .max(5)
    .optional(),
});

export const reviewSubmissionSchema = z.object({
  action: z.enum(['APPROVE', 'REQUEST_REVISION']),
  feedbackNotes: z.string().max(2000).optional(),
});

// -----------------------------------------------------------------------------
// CONTROLLER IMPLEMENTATION
// -----------------------------------------------------------------------------

export class MarketplaceController {
  private readonly service: IMarketplaceService;

  constructor(service: IMarketplaceService = defaultMarketplaceService) {
    this.service = service;
  }

  // Categories
  getCategories = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await this.service.listCategories();
      const response: ApiResponse<typeof categories> = {
        success: true,
        message: 'Categories fetched successfully',
        data: categories,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  // Tasks
  listTasks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters: TaskQueryFilters = {
        search: req.query.search as string | undefined,
        categoryId: req.query.categoryId as string | undefined,
        categorySlug: req.query.categorySlug as string | undefined,
        taskType: req.query.taskType as TaskType | 'ALL' | undefined,
        status: req.query.status as TaskStatus | undefined,
        minBudget: req.query.minBudget ? Number(req.query.minBudget) : undefined,
        maxBudget: req.query.maxBudget ? Number(req.query.maxBudget) : undefined,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 20,
        sortBy: req.query.sortBy as 'deadline' | 'budget' | 'createdAt' | undefined,
        sortOrder: req.query.sortOrder as 'asc' | 'desc' | undefined,
      };

      const result = await this.service.listMarketplaceTasks(filters);

      const meta: ApiMeta = {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
        hasNextPage: result.hasNextPage,
        hasPrevPage: result.hasPrevPage,
      };

      const response: ApiResponse<typeof result.items> = {
        success: true,
        data: result.items,
        error: null,
        meta,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  getTaskById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const task = await this.service.getTaskDetails(id);
      const response: ApiResponse<typeof task> = {
        success: true,
        data: task,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  createTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const task = await this.service.createTask(req.user.id, req.body);
      const response: ApiResponse<typeof task> = {
        success: true,
        message: 'Task created successfully',
        data: task,
        error: null,
      };
      res.status(201).json(response);
    } catch (err) {
      next(err);
    }
  };

  updateTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const id = req.params.id as string;
      const task = await this.service.updateTask(id, req.user.id, req.body);
      const response: ApiResponse<typeof task> = {
        success: true,
        message: 'Task updated successfully',
        data: task,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  publishTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const id = req.params.id as string;
      const task = await this.service.publishTask(id, req.user.id);
      const response: ApiResponse<typeof task> = {
        success: true,
        message: 'Task published successfully',
        data: task,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  closeTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const id = req.params.id as string;
      const task = await this.service.closeTask(id, req.user.id);
      const response: ApiResponse<typeof task> = {
        success: true,
        message: 'Task closed successfully',
        data: task,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  getMyPostedTasks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const tasks = await this.service.getProviderTasks(req.user.id);
      const response: ApiResponse<typeof tasks> = {
        success: true,
        data: tasks,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  // Applications
  applyForTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const taskId = req.params.id as string;
      const application = await this.service.applyForTask(taskId, req.user.id, req.body);
      const response: ApiResponse<typeof application> = {
        success: true,
        message: 'Application submitted successfully',
        data: application,
        error: null,
      };
      res.status(201).json(response);
    } catch (err) {
      next(err);
    }
  };

  getTaskApplicants = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const taskId = req.params.id as string;
      const applicants = await this.service.getTaskApplicants(taskId, req.user.id);
      const response: ApiResponse<typeof applicants> = {
        success: true,
        data: applicants,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  getMyApplications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const applications = await this.service.getMyApplications(req.user.id);
      const response: ApiResponse<typeof applications> = {
        success: true,
        data: applications,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  getApplicationDetails = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const id = req.params.id as string;
      const application = await this.service.getApplicationDetails(id, req.user.id);
      const response: ApiResponse<typeof application> = {
        success: true,
        data: application,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  acceptApplication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const id = req.params.id as string;
      const assignment = await this.service.acceptApplication(id, req.user.id);
      const response: ApiResponse<typeof assignment> = {
        success: true,
        message: 'Application accepted and assignment created successfully',
        data: assignment,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  rejectApplication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const id = req.params.id as string;
      const application = await this.service.rejectApplication(id, req.user.id);
      const response: ApiResponse<typeof application> = {
        success: true,
        message: 'Application rejected',
        data: application,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  // Assignments & Deliverables
  getMyAssignments = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const assignments = await this.service.getMyAssignments(req.user.id);
      const response: ApiResponse<typeof assignments> = {
        success: true,
        data: assignments,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  getAssignmentDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const id = req.params.id as string;
      const assignment = await this.service.getAssignmentDetails(id, req.user.id);
      const response: ApiResponse<typeof assignment> = {
        success: true,
        data: assignment,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  submitWork = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const assignmentId = req.params.id as string;
      const submission = await this.service.submitWork(assignmentId, req.user.id, req.body);
      const response: ApiResponse<typeof submission> = {
        success: true,
        message: 'Work deliverable submitted successfully',
        data: submission,
        error: null,
      };
      res.status(201).json(response);
    } catch (err) {
      next(err);
    }
  };

  reviewSubmission = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const submissionId = req.params.id as string;
      const result = await this.service.reviewSubmission(submissionId, req.user.id, req.body);
      const response: ApiResponse<typeof result> = {
        success: true,
        message:
          req.body.action === 'APPROVE'
            ? 'Submission approved and marked ready for payment settlement'
            : 'Revision requested with feedback',
        data: result,
        error: null,
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };
}

export const defaultMarketplaceController = new MarketplaceController();
