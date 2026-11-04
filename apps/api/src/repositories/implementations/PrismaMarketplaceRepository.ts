import {
  PrismaClient,
  TaskStatus as PrismaTaskStatus,
  ApplicationStatus as PrismaApplicationStatus,
  AssignmentStatus as PrismaAssignmentStatus,
  SubmissionStatus as PrismaSubmissionStatus,
  TaskType as PrismaTaskType,
  Prisma,
} from '@prisma/client';
import {
  TaskDTO,
  TaskCategoryDTO,
  TaskQueryFilters,
  ApplicationDTO,
  TaskAssignmentDTO,
  WorkSubmissionDTO,
  ReviewSubmissionDTO,
  PaginatedResult,
  TaskStatus,
  ApplicationStatus,
  AssignmentStatus,
  SubmissionStatus,
  TaskType,
} from '@campusconnect/shared';
import prismaClient from '../../config/db';
import {
  IMarketplaceRepository,
  CreateTaskEntityData,
  UpdateTaskEntityData,
  CreateApplicationEntityData,
  CreateSubmissionEntityData,
} from '../contracts/IMarketplaceRepository';
import { AppError, NotFoundError, BadRequestError } from '../../errors/AppError';
import { logger } from '../../utils/logger';

export class PrismaMarketplaceRepository implements IMarketplaceRepository {
  private readonly db: PrismaClient;

  constructor(db: PrismaClient = prismaClient) {
    this.db = db;
  }

  private handleDbError(err: unknown): never {
    if (err instanceof AppError) {
      throw err;
    }
    const message = err instanceof Error ? err.message : String(err);
    logger.error('[PrismaMarketplaceRepository] Database operation failed', {
      error: message,
    });
    throw new AppError(
      503,
      'Database service is temporarily unavailable. Please try again later.',
      'DATABASE_UNAVAILABLE',
    );
  }

  /* eslint-disable @typescript-eslint/no-explicit-any */
  private mapTask(task: any): TaskDTO {
    return {
      id: task.id,
      providerId: task.providerId,
      provider: task.provider
        ? {
            id: task.provider.id,
            email: task.provider.email,
            firstName: task.provider.profile?.firstName || '',
            lastName: task.provider.profile?.lastName || '',
            avatarUrl: task.provider.profile?.avatarUrl || null,
            universityName: task.provider.profile?.universityName || null,
            isStudentVerified: task.provider.profile?.isStudentVerified || false,
          }
        : undefined,
      categoryId: task.categoryId,
      category: task.category
        ? {
            id: task.category.id,
            name: task.category.name,
            slug: task.category.slug,
            description: task.category.description,
            iconName: task.category.iconName,
            isActive: task.category.isActive,
          }
        : undefined,
      title: task.title,
      slug: task.slug,
      description: task.description,
      deliverablesDescription: task.deliverablesDescription,
      budget: Number(task.budget),
      taskType: task.taskType as TaskType,
      location: task.location,
      deadline: task.deadline.toISOString(),
      status: task.status as TaskStatus,
      maxRevisions: task.maxRevisions,
      maxApplicants: task.maxApplicants,
      isFeatured: task.isFeatured,
      skills: (task.skills || []).map((s: any) => s.skill?.name || s.skillId || ''),
      applicantCount:
        task._count?.applications ?? (task.applications ? task.applications.length : 0),
      assignment: task.assignment
        ? this.mapAssignment({ ...task.assignment, task: undefined })
        : undefined,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    };
  }

  private mapApplication(app: any): ApplicationDTO {
    return {
      id: app.id,
      taskId: app.taskId,
      task: app.task ? this.mapTask({ ...app.task, assignment: undefined }) : undefined,
      seekerId: app.seekerId,
      seeker: app.seeker
        ? {
            id: app.seeker.id,
            email: app.seeker.email,
            firstName: app.seeker.profile?.firstName || '',
            lastName: app.seeker.profile?.lastName || '',
            avatarUrl: app.seeker.profile?.avatarUrl || null,
            universityName: app.seeker.profile?.universityName || null,
            isStudentVerified: app.seeker.profile?.isStudentVerified || false,
            skills: (app.seeker.skills || []).map((s: any) => s.skill?.name || ''),
          }
        : undefined,
      coverNote: app.coverNote,
      proposedRate: app.proposedRate ? Number(app.proposedRate) : null,
      estimatedDays: app.estimatedDays,
      status: app.status as ApplicationStatus,
      createdAt: app.createdAt.toISOString(),
      updatedAt: app.updatedAt.toISOString(),
    };
  }

  private mapAssignment(asgn: any): TaskAssignmentDTO {
    return {
      id: asgn.id,
      taskId: asgn.taskId,
      task: asgn.task ? this.mapTask({ ...asgn.task, assignment: undefined }) : undefined,
      applicationId: asgn.applicationId,
      seekerId: asgn.seekerId,
      seeker: asgn.seeker
        ? {
            id: asgn.seeker.id,
            email: asgn.seeker.email,
            firstName: asgn.seeker.profile?.firstName || '',
            lastName: asgn.seeker.profile?.lastName || '',
            avatarUrl: asgn.seeker.profile?.avatarUrl || null,
            universityName: asgn.seeker.profile?.universityName || null,
            isStudentVerified: asgn.seeker.profile?.isStudentVerified || false,
          }
        : undefined,
      agreedAmount: Number(asgn.agreedAmount),
      assignedAt: asgn.assignedAt.toISOString(),
      dueDate: asgn.dueDate.toISOString(),
      completedAt: asgn.completedAt ? asgn.completedAt.toISOString() : null,
      status: asgn.status as AssignmentStatus,
      submissions: (asgn.submissions || []).map((s: any) => this.mapSubmission(s)),
    };
  }

  private mapSubmission(sub: any): WorkSubmissionDTO {
    return {
      id: sub.id,
      assignmentId: sub.assignmentId,
      revisionNumber: sub.revisionNumber,
      submissionNotes: sub.submissionNotes,
      externalLinks: Array.isArray(sub.externalLinks) ? (sub.externalLinks as string[]) : [],
      attachments: (sub.attachments || []).map((att: any) => ({
        id: att.id,
        fileName: att.fileName,
        fileUrl: att.fileUrl,
        fileSizeBytes: Number(att.fileSizeBytes),
        mimeType: att.mimeType,
      })),
      status: sub.status as SubmissionStatus,
      feedbackNotes: sub.feedbackNotes,
      submittedAt: sub.submittedAt.toISOString(),
      reviewedAt: sub.reviewedAt ? sub.reviewedAt.toISOString() : null,
    };
  }
  /* eslint-enable @typescript-eslint/no-explicit-any */

  // Categories
  async listCategories(): Promise<TaskCategoryDTO[]> {
    try {
      const categories = await this.db.taskCategory.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      });
      return categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        iconName: c.iconName,
        isActive: c.isActive,
      }));
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findCategoryByIdOrSlug(idOrSlug: string): Promise<TaskCategoryDTO | null> {
    try {
      const cat = await this.db.taskCategory.findFirst({
        where: {
          OR: [{ id: idOrSlug }, { slug: idOrSlug }],
        },
      });
      if (!cat) return null;
      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        iconName: cat.iconName,
        isActive: cat.isActive,
      };
    } catch (err) {
      this.handleDbError(err);
    }
  }

  // Tasks
  async createTask(data: CreateTaskEntityData): Promise<TaskDTO> {
    try {
      const created = await this.db.task.create({
        data: {
          providerId: data.providerId,
          categoryId: data.categoryId,
          title: data.title.trim(),
          slug: data.slug,
          description: data.description.trim(),
          deliverablesDescription: data.deliverablesDescription?.trim() || null,
          budget: new Prisma.Decimal(data.budget),
          taskType: (data.taskType as PrismaTaskType) || PrismaTaskType.REMOTE,
          location: data.location?.trim() || null,
          deadline: new Date(data.deadline),
          status: (data.status as PrismaTaskStatus) || PrismaTaskStatus.OPEN,
          maxRevisions: data.maxRevisions || 3,
          maxApplicants: data.maxApplicants || 25,
        },
        include: {
          category: true,
          provider: {
            include: { profile: true },
          },
          skills: {
            include: { skill: true },
          },
          _count: {
            select: { applications: true },
          },
        },
      });
      return this.mapTask(created);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findTaskById(id: string): Promise<TaskDTO | null> {
    try {
      const task = await this.db.task.findUnique({
        where: { id },
        include: {
          category: true,
          provider: {
            include: { profile: true },
          },
          skills: {
            include: { skill: true },
          },
          assignment: {
            include: {
              seeker: { include: { profile: true } },
              submissions: { include: { attachments: true } },
            },
          },
          _count: {
            select: { applications: true },
          },
        },
      });
      if (!task || task.deletedAt) return null;
      return this.mapTask(task);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findTaskBySlug(slug: string): Promise<TaskDTO | null> {
    try {
      const task = await this.db.task.findUnique({
        where: { slug },
        include: {
          category: true,
          provider: {
            include: { profile: true },
          },
          skills: {
            include: { skill: true },
          },
          assignment: true,
          _count: {
            select: { applications: true },
          },
        },
      });
      if (!task || task.deletedAt) return null;
      return this.mapTask(task);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async updateTask(id: string, data: UpdateTaskEntityData): Promise<TaskDTO> {
    try {
      const updateData: Prisma.TaskUpdateInput = {};
      if (data.title) updateData.title = data.title.trim();
      if (data.description) updateData.description = data.description.trim();
      if (data.deliverablesDescription !== undefined)
        updateData.deliverablesDescription = data.deliverablesDescription?.trim() || null;
      if (data.budget !== undefined) updateData.budget = new Prisma.Decimal(data.budget);
      if (data.taskType) updateData.taskType = data.taskType as PrismaTaskType;
      if (data.location !== undefined) updateData.location = data.location?.trim() || null;
      if (data.deadline) updateData.deadline = new Date(data.deadline);
      if (data.maxRevisions !== undefined) updateData.maxRevisions = data.maxRevisions;
      if (data.maxApplicants !== undefined) updateData.maxApplicants = data.maxApplicants;
      if (data.status) updateData.status = data.status as PrismaTaskStatus;
      if (data.categoryId) {
        updateData.category = { connect: { id: data.categoryId } };
      }

      const updated = await this.db.task.update({
        where: { id },
        data: updateData,
        include: {
          category: true,
          provider: {
            include: { profile: true },
          },
          skills: {
            include: { skill: true },
          },
          _count: {
            select: { applications: true },
          },
        },
      });
      return this.mapTask(updated);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async listTasks(filters: TaskQueryFilters): Promise<PaginatedResult<TaskDTO>> {
    try {
      const where: Prisma.TaskWhereInput = {
        deletedAt: null,
      };

      if (filters.status) {
        where.status = filters.status as PrismaTaskStatus;
      } else if (!filters.providerId) {
        where.status = PrismaTaskStatus.OPEN;
      }

      if (filters.providerId) {
        where.providerId = filters.providerId;
      }

      if (filters.categoryId) {
        where.OR = [{ categoryId: filters.categoryId }, { category: { slug: filters.categoryId } }];
      } else if (filters.categorySlug) {
        where.category = { slug: filters.categorySlug };
      }

      if (filters.taskType && filters.taskType !== 'ALL') {
        where.taskType = filters.taskType as PrismaTaskType;
      }

      if (filters.minBudget !== undefined || filters.maxBudget !== undefined) {
        where.budget = {};
        if (filters.minBudget !== undefined) {
          where.budget.gte = new Prisma.Decimal(filters.minBudget);
        }
        if (filters.maxBudget !== undefined) {
          where.budget.lte = new Prisma.Decimal(filters.maxBudget);
        }
      }

      if (filters.search) {
        const q = filters.search.trim();
        where.OR = [
          { title: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
        ];
      }

      const page = Math.max(1, Number(filters.page) || 1);
      const limit = Math.max(1, Math.min(100, Number(filters.limit) || 20));
      const skip = (page - 1) * limit;

      const orderBy: Prisma.TaskOrderByWithRelationInput = {};
      const sortBy = filters.sortBy || 'createdAt';
      const sortOrder = filters.sortOrder || 'desc';
      if (sortBy === 'deadline') {
        orderBy.deadline = sortOrder;
      } else if (sortBy === 'budget') {
        orderBy.budget = sortOrder;
      } else {
        orderBy.createdAt = sortOrder;
      }

      const [total, items] = await Promise.all([
        this.db.task.count({ where }),
        this.db.task.findMany({
          where,
          include: {
            category: true,
            provider: {
              include: { profile: true },
            },
            skills: {
              include: { skill: true },
            },
            _count: {
              select: { applications: true },
            },
          },
          orderBy,
          skip,
          take: limit,
        }),
      ]);

      const totalPages = Math.ceil(total / limit) || 1;

      return {
        items: items.map((t) => this.mapTask(t)),
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      };
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findTasksByProvider(providerId: string): Promise<TaskDTO[]> {
    try {
      const tasks = await this.db.task.findMany({
        where: { providerId, deletedAt: null },
        include: {
          category: true,
          provider: {
            include: { profile: true },
          },
          skills: {
            include: { skill: true },
          },
          assignment: {
            include: {
              seeker: { include: { profile: true } },
            },
          },
          _count: {
            select: { applications: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      return tasks.map((t) => this.mapTask(t));
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async updateTaskStatus(id: string, status: TaskStatus): Promise<TaskDTO> {
    try {
      const updated = await this.db.task.update({
        where: { id },
        data: { status: status as PrismaTaskStatus },
        include: {
          category: true,
          provider: {
            include: { profile: true },
          },
          skills: {
            include: { skill: true },
          },
          _count: {
            select: { applications: true },
          },
        },
      });
      return this.mapTask(updated);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  // Applications
  async createApplication(data: CreateApplicationEntityData): Promise<ApplicationDTO> {
    try {
      const created = await this.db.application.create({
        data: {
          taskId: data.taskId,
          seekerId: data.seekerId,
          coverNote: data.coverNote?.trim() || null,
          proposedRate: data.proposedRate ? new Prisma.Decimal(data.proposedRate) : null,
          estimatedDays: data.estimatedDays || null,
          status: PrismaApplicationStatus.PENDING,
        },
        include: {
          task: {
            include: {
              category: true,
              provider: { include: { profile: true } },
            },
          },
          seeker: {
            include: {
              profile: true,
              skills: { include: { skill: true } },
            },
          },
        },
      });
      return this.mapApplication(created);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findApplicationById(id: string): Promise<ApplicationDTO | null> {
    try {
      const app = await this.db.application.findUnique({
        where: { id },
        include: {
          task: {
            include: {
              category: true,
              provider: { include: { profile: true } },
            },
          },
          seeker: {
            include: {
              profile: true,
              skills: { include: { skill: true } },
            },
          },
        },
      });
      if (!app) return null;
      return this.mapApplication(app);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findApplicationByTaskAndSeeker(
    taskId: string,
    seekerId: string,
  ): Promise<ApplicationDTO | null> {
    try {
      const app = await this.db.application.findUnique({
        where: {
          taskId_seekerId: { taskId, seekerId },
        },
        include: {
          task: {
            include: {
              category: true,
              provider: { include: { profile: true } },
            },
          },
          seeker: {
            include: {
              profile: true,
              skills: { include: { skill: true } },
            },
          },
        },
      });
      if (!app) return null;
      return this.mapApplication(app);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findApplicationsByTask(taskId: string): Promise<ApplicationDTO[]> {
    try {
      const apps = await this.db.application.findMany({
        where: { taskId },
        include: {
          seeker: {
            include: {
              profile: true,
              skills: { include: { skill: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      return apps.map((a) => this.mapApplication(a));
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findApplicationsBySeeker(seekerId: string): Promise<ApplicationDTO[]> {
    try {
      const apps = await this.db.application.findMany({
        where: { seekerId },
        include: {
          task: {
            include: {
              category: true,
              provider: { include: { profile: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      return apps.map((a) => this.mapApplication(a));
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async updateApplicationStatus(id: string, status: ApplicationStatus): Promise<ApplicationDTO> {
    try {
      const updated = await this.db.application.update({
        where: { id },
        data: { status: status as PrismaApplicationStatus },
        include: {
          task: {
            include: {
              category: true,
              provider: { include: { profile: true } },
            },
          },
          seeker: {
            include: {
              profile: true,
              skills: { include: { skill: true } },
            },
          },
        },
      });
      return this.mapApplication(updated);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  // Atomic Application Acceptance & Assignment
  async acceptApplicationAndAssign(
    applicationId: string,
    taskId: string,
    seekerId: string,
    agreedAmount: number,
    dueDate: Date,
  ): Promise<TaskAssignmentDTO> {
    try {
      const assignment = await this.db.$transaction(async (tx) => {
        // 1. Accept application
        await tx.application.update({
          where: { id: applicationId },
          data: { status: PrismaApplicationStatus.ACCEPTED },
        });

        // 2. Reject other pending applications
        await tx.application.updateMany({
          where: {
            taskId,
            id: { not: applicationId },
            status: { in: [PrismaApplicationStatus.PENDING, PrismaApplicationStatus.SHORTLISTED] },
          },
          data: { status: PrismaApplicationStatus.REJECTED },
        });

        // 3. Create TaskAssignment
        const newAssignment = await tx.taskAssignment.create({
          data: {
            taskId,
            applicationId,
            seekerId,
            agreedAmount: new Prisma.Decimal(agreedAmount),
            dueDate,
            status: PrismaAssignmentStatus.ACTIVE,
          },
          include: {
            task: {
              include: {
                category: true,
                provider: { include: { profile: true } },
              },
            },
            seeker: {
              include: { profile: true },
            },
            submissions: true,
          },
        });

        // 4. Update task status to ASSIGNED
        await tx.task.update({
          where: { id: taskId },
          data: { status: PrismaTaskStatus.ASSIGNED },
        });

        return newAssignment;
      });

      return this.mapAssignment(assignment);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findAssignmentById(id: string): Promise<TaskAssignmentDTO | null> {
    try {
      const assignment = await this.db.taskAssignment.findUnique({
        where: { id },
        include: {
          task: {
            include: {
              category: true,
              provider: { include: { profile: true } },
            },
          },
          seeker: {
            include: { profile: true },
          },
          submissions: {
            include: { attachments: true },
            orderBy: { revisionNumber: 'desc' },
          },
        },
      });
      if (!assignment) return null;
      return this.mapAssignment(assignment);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findAssignmentByTaskId(taskId: string): Promise<TaskAssignmentDTO | null> {
    try {
      const assignment = await this.db.taskAssignment.findUnique({
        where: { taskId },
        include: {
          task: {
            include: {
              category: true,
              provider: { include: { profile: true } },
            },
          },
          seeker: {
            include: { profile: true },
          },
          submissions: {
            include: { attachments: true },
            orderBy: { revisionNumber: 'desc' },
          },
        },
      });
      if (!assignment) return null;
      return this.mapAssignment(assignment);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findAssignmentsBySeeker(seekerId: string): Promise<TaskAssignmentDTO[]> {
    try {
      const assignments = await this.db.taskAssignment.findMany({
        where: { seekerId },
        include: {
          task: {
            include: {
              category: true,
              provider: { include: { profile: true } },
            },
          },
          submissions: {
            include: { attachments: true },
            orderBy: { revisionNumber: 'desc' },
          },
        },
        orderBy: { assignedAt: 'desc' },
      });
      return assignments.map((a) => this.mapAssignment(a));
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async updateAssignmentStatus(
    id: string,
    status: AssignmentStatus,
    completedAt?: Date,
  ): Promise<TaskAssignmentDTO> {
    try {
      const updated = await this.db.taskAssignment.update({
        where: { id },
        data: {
          status: status as PrismaAssignmentStatus,
          completedAt: completedAt || undefined,
        },
        include: {
          task: {
            include: {
              category: true,
              provider: { include: { profile: true } },
            },
          },
          seeker: {
            include: { profile: true },
          },
          submissions: {
            include: { attachments: true },
          },
        },
      });
      return this.mapAssignment(updated);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  // Submissions & Atomic Review
  async submitWork(
    assignmentId: string,
    taskId: string,
    data: CreateSubmissionEntityData,
  ): Promise<WorkSubmissionDTO> {
    try {
      const task = await this.db.task.findUnique({ where: { id: taskId } });
      if (!task) throw new NotFoundError('Task not found');

      const existingCount = await this.db.workSubmission.count({
        where: { assignmentId },
      });
      const revisionNumber = existingCount + 1;

      if (revisionNumber > task.maxRevisions) {
        throw new BadRequestError(
          `Maximum revision limit of ${task.maxRevisions} has been reached for this task`,
          'MAX_REVISIONS_EXCEEDED',
        );
      }

      const submission = await this.db.$transaction(async (tx) => {
        // 1. Create submission
        const created = await tx.workSubmission.create({
          data: {
            assignmentId,
            revisionNumber,
            submissionNotes: data.submissionNotes.trim(),
            externalLinks: data.externalLinks || [],
            status: PrismaSubmissionStatus.SUBMITTED,
            attachments: {
              create: (data.attachments || []).map((att) => ({
                fileName: att.fileName,
                fileUrl: att.fileUrl,
                fileSizeBytes: BigInt(att.fileSizeBytes),
                mimeType: att.mimeType,
              })),
            },
          },
          include: {
            attachments: true,
          },
        });

        // 2. Update assignment status
        await tx.taskAssignment.update({
          where: { id: assignmentId },
          data: { status: PrismaAssignmentStatus.SUBMITTED },
        });

        // 3. Update task status
        await tx.task.update({
          where: { id: taskId },
          data: { status: PrismaTaskStatus.UNDER_REVIEW },
        });

        return created;
      });

      return this.mapSubmission(submission);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findSubmissionById(id: string): Promise<WorkSubmissionDTO | null> {
    try {
      const sub = await this.db.workSubmission.findUnique({
        where: { id },
        include: { attachments: true },
      });
      if (!sub) return null;
      return this.mapSubmission(sub);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findSubmissionsByAssignment(assignmentId: string): Promise<WorkSubmissionDTO[]> {
    try {
      const subs = await this.db.workSubmission.findMany({
        where: { assignmentId },
        include: { attachments: true },
        orderBy: { revisionNumber: 'desc' },
      });
      return subs.map((s) => this.mapSubmission(s));
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async reviewSubmission(
    submissionId: string,
    assignmentId: string,
    taskId: string,
    data: ReviewSubmissionDTO,
  ): Promise<{ submission: WorkSubmissionDTO; taskStatus: TaskStatus }> {
    try {
      const now = new Date();
      const targetSubStatus =
        data.action === 'APPROVE'
          ? PrismaSubmissionStatus.APPROVED
          : PrismaSubmissionStatus.REVISION_REQUESTED;
      const targetAsgnStatus =
        data.action === 'APPROVE'
          ? PrismaAssignmentStatus.COMPLETED
          : PrismaAssignmentStatus.REVISING;
      const targetTaskStatus =
        data.action === 'APPROVE'
          ? PrismaTaskStatus.PAYMENT_PENDING
          : PrismaTaskStatus.REVISION_REQUESTED;

      const updatedSub = await this.db.$transaction(async (tx) => {
        const sub = await tx.workSubmission.update({
          where: { id: submissionId },
          data: {
            status: targetSubStatus,
            reviewedAt: now,
            feedbackNotes: data.feedbackNotes?.trim() || null,
          },
          include: { attachments: true },
        });

        await tx.taskAssignment.update({
          where: { id: assignmentId },
          data: {
            status: targetAsgnStatus,
            completedAt: data.action === 'APPROVE' ? now : undefined,
          },
        });

        await tx.task.update({
          where: { id: taskId },
          data: { status: targetTaskStatus },
        });

        return sub;
      });

      return {
        submission: this.mapSubmission(updatedSub),
        taskStatus: targetTaskStatus as unknown as TaskStatus,
      };
    } catch (err) {
      this.handleDbError(err);
    }
  }
}
