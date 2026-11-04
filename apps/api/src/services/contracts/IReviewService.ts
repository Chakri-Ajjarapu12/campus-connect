import { PaginationParams, PaginatedResult } from '@campusconnect/shared';

export interface SubmitReviewInput {
  taskId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number; // 1 to 5 integer
  comment?: string;
}

export interface ReviewDTO {
  id: string;
  taskId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment?: string;
  createdAt: Date;
}

export interface UserRatingStats {
  averageRating: number;
  totalReviews: number;
  breakdown: Record<number, number>;
}

export interface IReviewService {
  submitReview(input: SubmitReviewInput): Promise<ReviewDTO>;
  getReviewsForUser(
    userId: string,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<ReviewDTO>>;
  getUserRatingStats(userId: string): Promise<UserRatingStats>;
}
