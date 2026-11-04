import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { AppLayout } from '../layouts/AppLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { HomePage } from '../pages/HomePage';
import { SeekerDashboardPage } from '../pages/SeekerDashboardPage';
import { ProviderDashboardPage } from '../pages/ProviderDashboardPage';
import { PlaceholderPage } from '../pages/PlaceholderPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* ==================================================================== */}
      {/* PUBLIC ROUTES (Screens 01 - 05)                                      */}
      {/* ==================================================================== */}
      <Route element={<PublicLayout />}>
        {/* Screen 01: Home Page */}
        <Route path="/" element={<HomePage />} />

        {/* Screen 02: Registration Page */}
        <Route
          path="/register"
          element={
            <PlaceholderPage
              screenId="SCREEN-02"
              title="User Registration"
              category="Public"
              targetPhase="Phase 3: Prompts 8–10"
              description="Register as a Work Seeker or Task Provider with university selection and email verification."
            />
          }
        />

        {/* Screen 03: Login Page */}
        <Route
          path="/login"
          element={
            <PlaceholderPage
              screenId="SCREEN-03"
              title="Account Login"
              category="Public"
              targetPhase="Phase 3: Prompts 8–10"
              description="Secure authentication with HTTP-only cookies and automatic role-based redirection."
            />
          }
        />

        {/* Screen 04: Password Recovery Page */}
        <Route
          path="/forgot-password"
          element={
            <PlaceholderPage
              screenId="SCREEN-04"
              title="Password Recovery"
              category="Public"
              targetPhase="Phase 3: Prompts 8–10"
              description="Request password reset token and update credentials with anti-enumeration protection."
            />
          }
        />

        {/* Screen 05: Email Verification Page */}
        <Route
          path="/verify-email/:token"
          element={
            <PlaceholderPage
              screenId="SCREEN-05"
              title="Email Verification"
              category="Public"
              targetPhase="Phase 3: Prompts 8–10"
              description="Validate email ownership using secure cryptographic token links."
            />
          }
        />
      </Route>

      {/* ==================================================================== */}
      {/* AUTHENTICATED APP SHELL ROUTES (Screens 06 - 24)                     */}
      {/* ==================================================================== */}
      <Route element={<AppLayout />}>
        {/* Default Dashboard Redirection */}
        <Route path="/dashboard" element={<Navigate to="/dashboard/seeker" replace />} />

        {/* Screen 09: Work Seeker Dashboard */}
        <Route path="/dashboard/seeker" element={<SeekerDashboardPage />} />

        {/* Screen 10: Task Provider Dashboard */}
        <Route path="/dashboard/provider" element={<ProviderDashboardPage />} />

        {/* Screen 06: Role Selection Page */}
        <Route
          path="/select-role"
          element={
            <PlaceholderPage
              screenId="SCREEN-06"
              title="Role Selection & Workspace Switcher"
              category="Account & Profile"
              targetPhase="Phase 3: Prompts 8–10"
              description="Toggle between student earning and employer task-provider operating contexts."
            />
          }
        />

        {/* Screen 07: User Profile Page */}
        <Route
          path="/profile/me"
          element={
            <PlaceholderPage
              screenId="SCREEN-07"
              title="My User Profile"
              category="Account & Profile"
              targetPhase="Phase 3: Prompts 8–10"
              description="View verified student badge, bio, skills, rating history, and completed task portfolio."
            />
          }
        />
        <Route
          path="/profile/:id"
          element={
            <PlaceholderPage
              screenId="SCREEN-07"
              title="User Profile Details"
              category="Account & Profile"
              targetPhase="Phase 3: Prompts 8–10"
              description="Inspect public user profile, campus affiliation, and verified marketplace reviews."
            />
          }
        />

        {/* Screen 08: Edit Profile Page */}
        <Route
          path="/profile/edit"
          element={
            <PlaceholderPage
              screenId="SCREEN-08"
              title="Edit Profile & Verification"
              category="Account & Profile"
              targetPhase="Phase 3: Prompts 8–10"
              description="Update personal bio, major, graduation year, portfolio links, and upload Student ID documentation."
            />
          }
        />

        {/* Screen 11: Find Tasks Page */}
        <Route
          path="/tasks"
          element={
            <PlaceholderPage
              screenId="SCREEN-11"
              title="Find Tasks Marketplace"
              category="Work Seeker"
              targetPhase="Phase 5: Prompts 14–17"
              description="Search, filter by category, budget sliders, remote/on-campus toggle, and urgent deadline filters."
            />
          }
        />

        {/* Screen 12: Task Details Page */}
        <Route
          path="/tasks/:id"
          element={
            <PlaceholderPage
              screenId="SCREEN-12"
              title="Task Briefing & Requirements"
              category="Work Seeker"
              targetPhase="Phase 5: Prompts 14–17"
              description="Full deliverable checklist, budget breakdown, provider reputation, and application entry point."
            />
          }
        />

        {/* Screen 13: Apply for Task Page */}
        <Route
          path="/tasks/:id/apply"
          element={
            <PlaceholderPage
              screenId="SCREEN-13"
              title="Submit Task Proposal"
              category="Work Seeker"
              targetPhase="Phase 5: Prompts 14–17"
              description="Submit custom pitch, proposed compensation, and delivery duration estimate."
            />
          }
        />

        {/* Screen 14: My Applications Page */}
        <Route
          path="/seeker/applications"
          element={
            <PlaceholderPage
              screenId="SCREEN-14"
              title="My Submitted Applications"
              category="Work Seeker"
              targetPhase="Phase 5: Prompts 14–17"
              description="Track proposal statuses: Pending Review, Shortlisted, Accepted, Declined, or Withdrawn."
            />
          }
        />

        {/* Screen 15: Assigned Tasks Page */}
        <Route
          path="/seeker/assigned"
          element={
            <PlaceholderPage
              screenId="SCREEN-15"
              title="Assigned Tasks & Contracts"
              category="Work Seeker"
              targetPhase="Phase 5: Prompts 14–17"
              description="Active contracts board grouped by deadline urgency with direct deliverable submission actions."
            />
          }
        />

        {/* Screen 16: Submit Work Page */}
        <Route
          path="/tasks/:id/submit"
          element={
            <PlaceholderPage
              screenId="SCREEN-16"
              title="Submit Completed Deliverables"
              category="Work Seeker"
              targetPhase="Phase 5: Prompts 14–17"
              description="Multi-file drag-and-drop uploader, external artifact links, revision changelog, and integrity verification."
            />
          }
        />

        {/* Screen 17: Earnings & Payouts Page */}
        <Route
          path="/seeker/earnings"
          element={
            <PlaceholderPage
              screenId="SCREEN-17"
              title="Student Earnings & Payouts"
              category="Work Seeker"
              targetPhase="Phase 5: Prompts 14–17"
              description="Double-entry ledger balances (Available, Pending Escrow, Lifetime) and withdrawal requests."
            />
          }
        />

        {/* Screen 18: Post a Task Page */}
        <Route
          path="/tasks/new"
          element={
            <PlaceholderPage
              screenId="SCREEN-18"
              title="Post a New Task Opportunity"
              category="Task Provider"
              targetPhase="Phase 6: Prompts 18–20"
              description="Multi-step wizard: Basic info, Scope & Skills, Budget & Escrow funding, Preview & Publish."
            />
          }
        />
        <Route
          path="/tasks/:id/edit"
          element={
            <PlaceholderPage
              screenId="SCREEN-18"
              title="Edit Task Listing"
              category="Task Provider"
              targetPhase="Phase 6: Prompts 18–20"
              description="Update unassigned task briefing, deliverables, budget, and deadline."
            />
          }
        />

        {/* Screen 19: My Posted Tasks Page */}
        <Route
          path="/provider/tasks"
          element={
            <PlaceholderPage
              screenId="SCREEN-19"
              title="My Posted Task Listings"
              category="Task Provider"
              targetPhase="Phase 6: Prompts 18–20"
              description="Manage created tasks, status filters (Draft, Open, Assigned, Completed), and candidate counts."
            />
          }
        />

        {/* Screen 20: Applicants Page */}
        <Route
          path="/tasks/:id/applicants"
          element={
            <PlaceholderPage
              screenId="SCREEN-20"
              title="Candidate Vetting Pipeline"
              category="Task Provider"
              targetPhase="Phase 6: Prompts 18–20"
              description="Review applicants, inspect proposal pitches, shortlist students, and accept with balance reservation."
            />
          }
        />

        {/* Screen 21: Applicant Profile Page */}
        <Route
          path="/applicants/:id"
          element={
            <PlaceholderPage
              screenId="SCREEN-21"
              title="Applicant Profile Dossier"
              category="Task Provider"
              targetPhase="Phase 6: Prompts 18–20"
              description="Detailed student credentials, verified campus status, past task ratings, and portfolio."
            />
          }
        />

        {/* Screen 22: Review Submission Page */}
        <Route
          path="/tasks/:id/review-submission"
          element={
            <PlaceholderPage
              screenId="SCREEN-22"
              title="Review Delivered Submission"
              category="Task Provider"
              targetPhase="Phase 6: Prompts 18–20"
              description="Inspect student work files, request structured revisions, or approve deliverables to disburse payment."
            />
          }
        />

        {/* Screen 23: Notifications Page */}
        <Route
          path="/notifications"
          element={
            <PlaceholderPage
              screenId="SCREEN-23"
              title="Platform Notifications Hub"
              category="Shared Features"
              targetPhase="Phase 8: Prompts 24–26"
              description="Real-time and chronological activity alerts for applications, assignments, and payments."
            />
          }
        />

        {/* Screen 24: Ratings & Reviews Page */}
        <Route
          path="/tasks/:id/rate"
          element={
            <PlaceholderPage
              screenId="SCREEN-24"
              title="Submit Mutual Rating & Review"
              category="Shared Features"
              targetPhase="Phase 8: Prompts 24–26"
              description="Double-blind 1–5 star rating evaluating communication, timeliness, and deliverable quality."
            />
          }
        />
      </Route>

      {/* ==================================================================== */}
      {/* ADMINISTRATIVE PORTAL ROUTES (Screens 25 - 28)                       */}
      {/* ==================================================================== */}
      <Route element={<AdminLayout />}>
        {/* Screen 25: Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <PlaceholderPage
              screenId="SCREEN-25"
              title="Platform Governance & Telemetry"
              category="Administration"
              targetPhase="Phase 7: Prompts 21–23"
              description="Overview metrics: Active users, GMV, escrow volume under management, and open disputes."
              returnRoute="/dashboard"
            />
          }
        />

        {/* Screen 26: User Management Page */}
        <Route
          path="/admin/users"
          element={
            <PlaceholderPage
              screenId="SCREEN-26"
              title="User Directory & Student ID Verification"
              category="Administration"
              targetPhase="Phase 7: Prompts 21–23"
              description="Inspect user accounts, approve/reject student ID verification uploads, and manage suspensions."
              returnRoute="/admin"
              returnLabel="Return to Admin Overview"
            />
          }
        />

        {/* Screen 27: Task & Content Moderation Page */}
        <Route
          path="/admin/tasks"
          element={
            <PlaceholderPage
              screenId="SCREEN-27"
              title="Task & Taxonomy Moderation"
              category="Administration"
              targetPhase="Phase 7: Prompts 21–23"
              description="Moderate flagged task listings, manage category and skill taxonomies, and configure university domains."
              returnRoute="/admin"
              returnLabel="Return to Admin Overview"
            />
          }
        />

        {/* Screen 28: Reports & Disputes Resolution Page */}
        <Route
          path="/admin/disputes"
          element={
            <PlaceholderPage
              screenId="SCREEN-28"
              title="Reports & Disputes Arbitration Chamber"
              category="Administration"
              targetPhase="Phase 7: Prompts 21–23"
              description="Arbitrate conflicted assignments with binding payouts, provider refunds, or split ledger disbursements."
              returnRoute="/admin"
              returnLabel="Return to Admin Overview"
            />
          }
        />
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
