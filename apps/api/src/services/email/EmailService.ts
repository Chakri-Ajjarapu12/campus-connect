import { logger } from '../../utils/logger';

export interface SentEmailRecord {
  to: string;
  type: 'VERIFICATION' | 'PASSWORD_RESET';
  subject: string;
  link: string;
  token: string;
  sentAt: Date;
}

export interface IEmailService {
  sendVerificationEmail(to: string, token: string): Promise<void>;
  sendPasswordResetEmail(to: string, token: string): Promise<void>;
  getSentEmails(): SentEmailRecord[];
  clearSentEmails(): void;
}

export class DevelopmentEmailAdapter implements IEmailService {
  private readonly sentEmails: SentEmailRecord[] = [];
  private readonly webBaseUrl: string;

  constructor(webBaseUrl = 'http://localhost:5173') {
    this.webBaseUrl = webBaseUrl;
  }

  async sendVerificationEmail(to: string, token: string): Promise<void> {
    const isProduction = process.env.NODE_ENV === 'production';
    const link = `${this.webBaseUrl}/verify-email/${token}`;
    const record: SentEmailRecord = {
      to,
      type: 'VERIFICATION',
      subject: 'Verify your CampusConnect email address',
      link,
      token,
      sentAt: new Date(),
    };

    this.sentEmails.push(record);

    // Security fix: never log tokens or complete links in production
    if (isProduction) {
      logger.info(`[EmailService] Verification email queued for ${to}`, {
        recipient: to,
        type: 'VERIFICATION',
      });
    } else {
      logger.info(
        `[DEV-EMAIL-ADAPTER] Verification email queued for ${to}. Activation link: ${link}`,
        { recipient: to, token: '[REDACTED]' },
      );
    }
  }

  async sendPasswordResetEmail(to: string, token: string): Promise<void> {
    const isProduction = process.env.NODE_ENV === 'production';
    const link = `${this.webBaseUrl}/reset-password/${token}`;
    const record: SentEmailRecord = {
      to,
      type: 'PASSWORD_RESET',
      subject: 'Reset your CampusConnect account password',
      link,
      token,
      sentAt: new Date(),
    };

    this.sentEmails.push(record);

    // Security fix: never log tokens or complete links in production
    if (isProduction) {
      logger.info(`[EmailService] Password reset email queued for ${to}`, {
        recipient: to,
        type: 'PASSWORD_RESET',
      });
    } else {
      logger.info(
        `[DEV-EMAIL-ADAPTER] Password reset email queued for ${to}. Reset link: ${link}`,
        { recipient: to, token: '[REDACTED]' },
      );
    }
  }

  getSentEmails(): SentEmailRecord[] {
    return [...this.sentEmails];
  }

  clearSentEmails(): void {
    this.sentEmails.length = 0;
  }
}

export const defaultEmailService = new DevelopmentEmailAdapter();
