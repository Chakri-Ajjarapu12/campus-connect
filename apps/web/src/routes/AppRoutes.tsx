import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { UserRole } from '@campusconnect/shared';
import { PublicLayout } from '../layouts/PublicLayout';
import { AppLayout } from '../layouts/AppLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';

// Public Pages
import { HomePage } from '../pages/HomePage';
import { RegisterPage } from '../pages/RegisterPage';
import { LoginPage } from '../pages/LoginPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/ResetPasswordPage';
import { VerifyEmailPage } from '../pages/VerifyEmailPage';
import { AboutPage } from '../pages/AboutPage';
import { ContactPage } from '../pages/ContactPage';
import { HelpCenterPage } from '../pages/HelpCenterPage';
import { PrivacyPolicyPage, TermsOfServicePage, CookiePolicyPage } from '../pages/LegalPages';
import { NotFoundPage } from '../pages/NotFoundPage';

// Authenticated Workstation Pages
import { SeekerDashboardPage } from '../pages/SeekerDashboardPage';
import { ProviderDashboardPage } from '../pages/ProviderDashboardPage';
import { RoleSwitcherPage } from '../pages/RoleSwitcherPage';
import { UserProfilePage } from '../pages/UserProfilePage';
import { EditProfilePage } from '../pages/EditProfilePage';
import { NotificationsPage } from '../pages/NotificationsPage';

// Work Seeker Feature Pages
import { FindTasksPage } from '../pages/FindTasksPage';
import { TaskDetailsPage } from '../pages/TaskDetailsPage';
import { ApplyTaskPage } from '../pages/ApplyTaskPage';
import { MyApplicationsPage } from '../pages/MyApplicationsPage';
import { AssignedTasksPage } from '../pages/AssignedTasksPage';
import { SubmitWorkPage } from '../pages/SubmitWorkPage';
import { SeekerEarningsPage } from '../pages/SeekerEarningsPage';

// Task Provider Feature Pages
import { PostTaskPage } from '../pages/PostTaskPage';
import { ProviderTasksPage } from '../pages/ProviderTasksPage';
import { ProviderEscrowPage } from '../pages/ProviderEscrowPage';
import { TaskApplicantsPage } from '../pages/TaskApplicantsPage';
import { ApplicantProfilePage } from '../pages/ApplicantProfilePage';
import { ReviewSubmissionPage } from '../pages/ReviewSubmissionPage';
import { RateReviewPage } from '../pages/RateReviewPage';

// Admin Governance Pages
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { AdminUsersPage } from '../pages/AdminUsersPage';
import { AdminTasksPage } from '../pages/AdminTasksPage';
import { AdminDisputesPage } from '../pages/AdminDisputesPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* ==================================================================== */}
      {/* PUBLIC ROUTES (Screens 01 - 05 + Informational & Legal)               */}
      {/* ==================================================================== */}
      <Route element={<PublicLayout />}>
        {/* Screen 01: Home Page */}
        <Route path="/" element={<HomePage />} />

        {/* Screen 02: Registration Page */}
        <Route path="/register" element={<RegisterPage />} />

        {/* Screen 03: Login Page */}
        <Route path="/login" element={<LoginPage />} />

        {/* Screen 04: Password Recovery Page */}
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

        {/* Screen 05: Email Verification Page */}
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/verify-email/:token" element={<VerifyEmailPage />} />

        {/* Public Informational & Legal Pages */}
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/help" element={<HelpCenterPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsOfServicePage />} />
        <Route path="/cookies" element={<CookiePolicyPage />} />
      </Route>

      {/* ==================================================================== */}
      {/* AUTHENTICATED APP SHELL ROUTES (Screens 06 - 24)                     */}
      {/* ==================================================================== */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {/* Default Dashboard Redirection */}
        <Route path="/dashboard" element={<Navigate to="/dashboard/seeker" replace />} />

        {/* Screen 09: Work Seeker Dashboard */}
        <Route path="/dashboard/seeker" element={<SeekerDashboardPage />} />

        {/* Screen 10: Task Provider Dashboard */}
        <Route path="/dashboard/provider" element={<ProviderDashboardPage />} />

        {/* Screen 06: Role Selection Page */}
        <Route path="/select-role" element={<RoleSwitcherPage />} />

        {/* Screen 07: User Profile Page */}
        <Route path="/profile/me" element={<UserProfilePage />} />
        <Route path="/profile/:id" element={<UserProfilePage />} />

        {/* Screen 08: Edit Profile Page */}
        <Route path="/profile/edit" element={<EditProfilePage />} />

        {/* Screen 11: Find Tasks Page */}
        <Route path="/tasks" element={<FindTasksPage />} />

        {/* Screen 12: Task Details Page */}
        <Route path="/tasks/:id" element={<TaskDetailsPage />} />

        {/* Screen 13: Apply for Task Page */}
        <Route path="/tasks/:id/apply" element={<ApplyTaskPage />} />

        {/* Screen 14: My Applications Page */}
        <Route path="/seeker/applications" element={<MyApplicationsPage />} />

        {/* Screen 15: Assigned Tasks Page */}
        <Route path="/seeker/assigned" element={<AssignedTasksPage />} />

        {/* Screen 16: Submit Work Page */}
        <Route path="/tasks/:id/submit" element={<SubmitWorkPage />} />

        {/* Screen 17: Earnings & Payouts Page */}
        <Route path="/seeker/earnings" element={<SeekerEarningsPage />} />

        {/* Screen 18: Post a Task Page */}
        <Route path="/tasks/new" element={<PostTaskPage />} />
        <Route path="/tasks/:id/edit" element={<PostTaskPage />} />

        {/* Screen 19: My Posted Tasks Page */}
        <Route path="/provider/tasks" element={<ProviderTasksPage />} />

        {/* Provider Escrow Custody Page */}
        <Route path="/provider/escrow" element={<ProviderEscrowPage />} />

        {/* Screen 20: Applicants Page */}
        <Route path="/tasks/:id/applicants" element={<TaskApplicantsPage />} />

        {/* Screen 21: Applicant Profile Page */}
        <Route path="/applicants/:id" element={<ApplicantProfilePage />} />

        {/* Screen 22: Review Submission Page */}
        <Route path="/tasks/:id/review-submission" element={<ReviewSubmissionPage />} />

        {/* Screen 23: Notifications Page */}
        <Route path="/notifications" element={<NotificationsPage />} />

        {/* Screen 24: Ratings & Reviews Page */}
        <Route path="/tasks/:id/rate" element={<RateReviewPage />} />
      </Route>

      {/* ==================================================================== */}
      {/* ADMINISTRATIVE PORTAL ROUTES (Screens 25 - 28)                       */}
      {/* ==================================================================== */}
      <Route
        element={
          <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        {/* Screen 25: Admin Dashboard */}
        <Route path="/admin" element={<AdminDashboardPage />} />

        {/* Screen 26: User Management Page */}
        <Route path="/admin/users" element={<AdminUsersPage />} />

        {/* Screen 27: Task & Content Moderation Page */}
        <Route path="/admin/tasks" element={<AdminTasksPage />} />

        {/* Screen 28: Reports & Disputes Resolution Page */}
        <Route path="/admin/disputes" element={<AdminDisputesPage />} />
      </Route>

      {/* ==================================================================== */}
      {/* 404 NOT FOUND ROUTE                                                  */}
      {/* ==================================================================== */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};
