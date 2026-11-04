import { describe, it, expect } from 'vitest';
import {
  Prisma,
  UserStatus,
  StudentVerificationMethod,
  StudentVerificationStatus,
  TaskType,
  TaskStatus,
  ModerationStatus,
  ApplicationStatus,
  AssignmentStatus,
  SubmissionStatus,
  AccountType,
  JournalEventType,
  LedgerDirection,
  EscrowStatus,
  PayoutStatus,
  WebhookProcessingStatus,
  NotificationType,
  ReportStatus,
  DisputeStatus,
} from '@prisma/client';
import { prisma } from '../src/config/db';

describe('Prisma Schema & Model Inventory Suite (Prompt 4)', () => {
  it('instantiates Prisma Client with all 30 authoritative models and delegates', () => {
    // Identity & Roles
    expect(prisma.user).toBeDefined();
    expect(prisma.role).toBeDefined();
    expect(prisma.userRole).toBeDefined();
    expect(prisma.userProfile).toBeDefined();
    expect(prisma.universityDomain).toBeDefined();
    expect(prisma.skill).toBeDefined();
    expect(prisma.userSkill).toBeDefined();

    // Task Marketplace
    expect(prisma.taskCategory).toBeDefined();
    expect(prisma.task).toBeDefined();
    expect(prisma.taskSkill).toBeDefined();
    expect(prisma.taskAttachment).toBeDefined();

    // Applications & Deliverables
    expect(prisma.application).toBeDefined();
    expect(prisma.taskAssignment).toBeDefined();
    expect(prisma.workSubmission).toBeDefined();
    expect(prisma.submissionAttachment).toBeDefined();

    // Financial Architecture & Ledger
    expect(prisma.ledgerAccount).toBeDefined();
    expect(prisma.journalEntry).toBeDefined();
    expect(prisma.ledgerEntry).toBeDefined();
    expect(prisma.wallet).toBeDefined();
    expect(prisma.escrowHolding).toBeDefined();
    expect(prisma.payout).toBeDefined();
    expect(prisma.paymentWebhookEvent).toBeDefined();

    // Security & Sessions
    expect(prisma.refreshToken).toBeDefined();

    // Reviews, Comms & Moderation
    expect(prisma.review).toBeDefined();
    expect(prisma.conversation).toBeDefined();
    expect(prisma.message).toBeDefined();
    expect(prisma.notification).toBeDefined();
    expect(prisma.report).toBeDefined();
    expect(prisma.dispute).toBeDefined();
    expect(prisma.adminAction).toBeDefined();

    // System Settings
    expect(prisma.systemSetting).toBeDefined();
  });

  describe('Authoritative Prisma Enum Values', () => {
    it('verifies UserStatus enum values', () => {
      expect(Object.values(UserStatus)).toEqual(
        expect.arrayContaining(['PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DEACTIVATED']),
      );
    });

    it('verifies StudentVerificationMethod & Status enums', () => {
      expect(Object.values(StudentVerificationMethod)).toEqual(
        expect.arrayContaining([
          'INSTITUTIONAL_EMAIL',
          'DOCUMENT_UPLOAD',
          'ADMIN_OVERRIDE',
          'NONE',
        ]),
      );
      expect(Object.values(StudentVerificationStatus)).toEqual(
        expect.arrayContaining(['UNVERIFIED', 'PENDING_REVIEW', 'VERIFIED', 'REJECTED']),
      );
    });

    it('verifies complete TaskStatus enum matching Section 6.1 State Machine', () => {
      const expectedTaskStatuses = [
        'DRAFT',
        'OPEN',
        'ASSIGNED',
        'IN_PROGRESS',
        'UNDER_REVIEW',
        'REVISION_REQUESTED',
        'DISPUTED',
        'PAYMENT_PENDING',
        'COMPLETED',
        'CANCELLED',
        'CLOSED',
      ];
      expect(Object.values(TaskStatus)).toEqual(expect.arrayContaining(expectedTaskStatuses));
      expect(Object.values(TaskStatus).length).toBe(expectedTaskStatuses.length);
    });

    it('verifies ApplicationStatus and AssignmentStatus enums', () => {
      expect(Object.values(ApplicationStatus)).toEqual(
        expect.arrayContaining(['PENDING', 'SHORTLISTED', 'ACCEPTED', 'REJECTED', 'WITHDRAWN']),
      );
      expect(Object.values(AssignmentStatus)).toEqual(
        expect.arrayContaining(['ACTIVE', 'SUBMITTED', 'REVISING', 'COMPLETED', 'TERMINATED']),
      );
      expect(Object.values(SubmissionStatus)).toEqual(
        expect.arrayContaining(['SUBMITTED', 'APPROVED', 'REJECTED', 'REVISION_REQUESTED']),
      );
    });

    it('verifies TaskType, ModerationStatus, EscrowStatus, and PayoutStatus enums', () => {
      expect(Object.values(TaskType)).toEqual(
        expect.arrayContaining(['REMOTE', 'ON_CAMPUS', 'HYBRID']),
      );
      expect(Object.values(ModerationStatus)).toEqual(
        expect.arrayContaining(['APPROVED', 'FLAGGED', 'REJECTED']),
      );
      expect(Object.values(EscrowStatus)).toEqual(
        expect.arrayContaining(['RESERVED', 'RELEASED', 'REFUNDED', 'SPLIT_ARBITRATED']),
      );
      expect(Object.values(PayoutStatus)).toEqual(
        expect.arrayContaining(['REQUESTED', 'PROCESSING', 'COMPLETED', 'REJECTED', 'FAILED']),
      );
      expect(Object.values(WebhookProcessingStatus)).toEqual(
        expect.arrayContaining(['PENDING', 'PROCESSED', 'FAILED', 'IGNORED']),
      );
    });

    it('verifies Double-Entry Ledger Enums', () => {
      expect(Object.values(AccountType)).toEqual(
        expect.arrayContaining(['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE']),
      );
      expect(Object.values(JournalEventType)).toEqual(
        expect.arrayContaining([
          'BALANCE_RESERVATION',
          'PAYMENT_RELEASE',
          'PAYMENT_REFUND',
          'PLATFORM_FEE',
          'PAYOUT_DISBURSEMENT',
        ]),
      );
      expect(Object.values(LedgerDirection)).toEqual(expect.arrayContaining(['DEBIT', 'CREDIT']));
    });

    it('verifies Dispute, Report, and Notification enums', () => {
      expect(Object.values(DisputeStatus)).toEqual(
        expect.arrayContaining(['OPEN', 'EVIDENCE_SUBMISSION', 'UNDER_ADMIN_REVIEW', 'RESOLVED']),
      );
      expect(Object.values(ReportStatus)).toEqual(
        expect.arrayContaining(['PENDING', 'RESOLVED', 'DISMISSED']),
      );
      expect(Object.values(NotificationType)).toEqual(
        expect.arrayContaining([
          'APPLICATION_RECEIVED',
          'APPLICATION_ACCEPTED',
          'WORK_SUBMITTED',
          'REVISION_REQUESTED',
          'PAYMENT_RELEASED',
          'DISPUTE_OPENED',
          'SYSTEM_ALERT',
        ]),
      );
    });
  });

  describe('Double-Entry Accounting Invariant Logic', () => {
    it('validates balanced journal entries where sum(Debits) equals sum(Credits)', () => {
      interface MockLine {
        direction: LedgerDirection;
        amount: Prisma.Decimal;
      }

      function isJournalEntryBalanced(lines: MockLine[]): boolean {
        let debitTotal = new Prisma.Decimal(0);
        let creditTotal = new Prisma.Decimal(0);

        for (const line of lines) {
          if (line.direction === LedgerDirection.DEBIT) {
            debitTotal = debitTotal.add(line.amount);
          } else {
            creditTotal = creditTotal.add(line.amount);
          }
        }

        return debitTotal.equals(creditTotal);
      }

      // 1. Task Balance Reservation: $100 task
      const reservationLines: MockLine[] = [
        { direction: LedgerDirection.DEBIT, amount: new Prisma.Decimal('100.00') },
        { direction: LedgerDirection.CREDIT, amount: new Prisma.Decimal('100.00') },
      ];
      expect(isJournalEntryBalanced(reservationLines)).toBe(true);

      // 2. Work Approved: $100 task, $10 platform fee, $90 to student
      const completionLines: MockLine[] = [
        { direction: LedgerDirection.DEBIT, amount: new Prisma.Decimal('100.00') }, // Provider Reserved
        { direction: LedgerDirection.CREDIT, amount: new Prisma.Decimal('90.00') }, // Seeker Available
        { direction: LedgerDirection.CREDIT, amount: new Prisma.Decimal('10.00') }, // Platform Fee Revenue
      ];
      expect(isJournalEntryBalanced(completionLines)).toBe(true);

      // 3. Unbalanced entry fails
      const unbalancedLines: MockLine[] = [
        { direction: LedgerDirection.DEBIT, amount: new Prisma.Decimal('100.00') },
        { direction: LedgerDirection.CREDIT, amount: new Prisma.Decimal('95.00') },
      ];
      expect(isJournalEntryBalanced(unbalancedLines)).toBe(false);
    });
  });
});
