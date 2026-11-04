import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { defaultAuthRepository, defaultMarketplaceRepository } from '../src/repositories';
import { UserRole, TaskStatus, TaskType } from '@campusconnect/shared';

describe('Marketplace Core Workflows Suite (Prompt 9)', () => {
  const app = createApp();
  let providerToken: string;
  let seekerToken: string;
  let otherSeekerToken: string;
  let _providerId: string;
  let seekerId: string;
  let _otherSeekerId: string;

  beforeEach(async () => {
    defaultAuthRepository.clearMemory?.();
    defaultMarketplaceRepository.clearMemory?.();

    // 1. Register Task Provider
    const provReg = await request(app).post('/api/v1/auth/register').send({
      firstName: 'Dr. Jane',
      lastName: 'Foster',
      email: 'foster@stanford.edu',
      password: 'ProviderPass123!',
      confirmPassword: 'ProviderPass123!',
      universityName: 'Stanford University',
      role: UserRole.TASK_PROVIDER,
      termsAccepted: true,
    });
    providerToken = provReg.body.data.accessToken;
    _providerId = provReg.body.data.user.id;

    // 2. Register Work Seeker #1
    const seekerReg = await request(app).post('/api/v1/auth/register').send({
      firstName: 'Alex',
      lastName: 'Rivera',
      email: 'rivera@stanford.edu',
      password: 'SeekerPass123!',
      confirmPassword: 'SeekerPass123!',
      universityName: 'Stanford University',
      role: UserRole.WORK_SEEKER,
      termsAccepted: true,
    });
    seekerToken = seekerReg.body.data.accessToken;
    seekerId = seekerReg.body.data.user.id;

    // 3. Register Work Seeker #2
    const otherSeekerReg = await request(app).post('/api/v1/auth/register').send({
      firstName: 'Sam',
      lastName: 'Chen',
      email: 'sam.chen@stanford.edu',
      password: 'OtherSeekerPass123!',
      confirmPassword: 'OtherSeekerPass123!',
      universityName: 'Stanford University',
      role: UserRole.WORK_SEEKER,
      termsAccepted: true,
    });
    otherSeekerToken = otherSeekerReg.body.data.accessToken;
    _otherSeekerId = otherSeekerReg.body.data.user.id;
  });

  describe('1. Categories & Task Discovery', () => {
    it('Fetches active categories successfully', async () => {
      const res = await request(app).get('/api/v1/tasks/categories');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0]).toHaveProperty('slug');
    });

    it('Browses, searches, and filters tasks with pagination', async () => {
      // Create two tasks: one Web Dev ($150) and one Tutoring ($50)
      await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          title: 'Build React Component Library',
          categoryId: 'web-development',
          description:
            'Need a student to implement accessible Tailwind UI components for our lab project.',
          budget: 150,
          taskType: TaskType.REMOTE,
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          skills: ['React', 'TypeScript', 'Tailwind'],
        });

      await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          title: 'CS106B Data Structures Peer Tutoring',
          categoryId: 'academic-tutoring',
          description:
            'Weekly 2-hour tutoring sessions covering binary trees, heaps, and graph algorithms.',
          budget: 50,
          taskType: TaskType.ON_CAMPUS,
          deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          skills: ['C++', 'Data Structures'],
        });

      // Filter by search query
      const searchRes = await request(app).get('/api/v1/tasks?search=React');
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.data).toHaveLength(1);
      expect(searchRes.body.data[0].title).toBe('Build React Component Library');

      // Filter by budget min/max
      const budgetRes = await request(app).get('/api/v1/tasks?minBudget=100');
      expect(budgetRes.status).toBe(200);
      expect(budgetRes.body.data).toHaveLength(1);
      expect(budgetRes.body.data[0].budget).toBe(150);

      // Filter by category
      const catRes = await request(app).get('/api/v1/tasks?categorySlug=academic-tutoring');
      expect(catRes.status).toBe(200);
      expect(catRes.body.data).toHaveLength(1);
      expect(catRes.body.data[0].title).toContain('Peer Tutoring');
    });
  });

  describe('2. Task Creation, Ownership & Lifecycle Management', () => {
    it('Creates task successfully and enforces future deadline validation', async () => {
      const pastDeadline = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const failRes = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          title: 'Task with Past Deadline',
          categoryId: 'academic-tutoring',
          description: 'Valid description that has more than twenty characters.',
          budget: 50,
          taskType: TaskType.REMOTE,
          deadline: pastDeadline,
        });
      expect(failRes.status).toBe(400);

      const futureDeadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
      const successRes = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          title: 'Design Research Poster',
          categoryId: 'graphic-design',
          description:
            'Design a high-resolution academic conference poster for our symposium presentation.',
          budget: 80,
          taskType: TaskType.REMOTE,
          deadline: futureDeadline,
          skills: ['Figma', 'Illustrator'],
        });

      expect(successRes.status).toBe(201);
      expect(successRes.body.data.title).toBe('Design Research Poster');
      expect(successRes.body.data.status).toBe('OPEN');
    });

    it('Prevents non-owners from editing a task', async () => {
      const taskRes = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          title: 'Original Title for Ownership Test',
          categoryId: 'web-development',
          description: 'Detailed description with sufficient length for valid validation test.',
          budget: 100,
          taskType: TaskType.REMOTE,
          deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        });
      const taskId = taskRes.body.data.id;

      // Other user attempts to edit
      const editRes = await request(app)
        .put(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({ title: 'Hacked Title' });

      expect(editRes.status).toBe(403);
    });

    it('Allows provider to publish draft and close open tasks', async () => {
      const draftRes = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          title: 'Draft Task to be Published Later',
          categoryId: 'research-assistance',
          description: 'This task is saved as draft first and published afterwards by provider.',
          budget: 90,
          taskType: TaskType.REMOTE,
          deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          status: TaskStatus.DRAFT,
        });

      const taskId = draftRes.body.data.id;
      expect(draftRes.body.data.status).toBe('DRAFT');

      // Publish task
      const pubRes = await request(app)
        .post(`/api/v1/tasks/${taskId}/publish`)
        .set('Authorization', `Bearer ${providerToken}`);
      expect(pubRes.status).toBe(200);
      expect(pubRes.body.data.status).toBe('OPEN');

      // Close task
      const closeRes = await request(app)
        .post(`/api/v1/tasks/${taskId}/close`)
        .set('Authorization', `Bearer ${providerToken}`);
      expect(closeRes.status).toBe(200);
      expect(closeRes.body.data.status).toBe('CLOSED');
    });
  });

  describe('3. Application Submissions & Duplicate Prevention', () => {
    let taskId: string;

    beforeEach(async () => {
      const taskRes = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          title: 'Interactive Data Visualization Dashboard',
          categoryId: 'web-development',
          description:
            'Develop D3.js and React charts for campus energy consumption monitoring project.',
          budget: 200,
          taskType: TaskType.REMOTE,
          deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
          skills: ['React', 'D3.js', 'TypeScript'],
        });
      taskId = taskRes.body.data.id;
    });

    it('Allows seeker to apply and rejects duplicate applications with 409 Conflict', async () => {
      const appRes = await request(app)
        .post(`/api/v1/tasks/${taskId}/apply`)
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          coverNote: 'I have 2 years of experience building D3.js charts for university research.',
          proposedRate: 200,
          estimatedDays: 4,
          skills: ['React', 'D3.js'],
        });

      expect(appRes.status).toBe(201);
      expect(appRes.body.data.status).toBe('PENDING');

      // Duplicate application attempt
      const dupRes = await request(app)
        .post(`/api/v1/tasks/${taskId}/apply`)
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          coverNote: 'Attempting to re-apply with the same seeker credentials.',
        });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error.code).toBe('DUPLICATE_APPLICATION');
    });

    it('Prevents provider from applying to their own task (403 Forbidden)', async () => {
      // 1. Pure provider role blocked by role guard
      const selfAppRes = await request(app)
        .post(`/api/v1/tasks/${taskId}/apply`)
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          coverNote: 'Self application pitch should be immediately rejected.',
        });

      expect(selfAppRes.status).toBe(403);
      expect(['FORBIDDEN', 'CANNOT_APPLY_OWN_TASK']).toContain(selfAppRes.body.error.code);

      // 2. Seeker who is the task provider is blocked by service-level self-application guard
      const ownTask = await defaultMarketplaceRepository.createTask({
        title: 'Seeker Created Task for Self-Apply Test',
        categoryId: 'academic-tutoring',
        description: 'Task where providerId matches the seeker user id for validation.',
        budget: 60,
        taskType: TaskType.REMOTE,
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        providerId: seekerId,
        slug: 'seeker-created-task-test',
      });

      const ownApplyRes = await request(app)
        .post(`/api/v1/tasks/${ownTask.id}/apply`)
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          coverNote: 'Attempting to apply to my own task opportunity.',
        });

      expect(ownApplyRes.status).toBe(403);
      expect(ownApplyRes.body.error.code).toBe('CANNOT_APPLY_OWN_TASK');
    });

    it('Allows seeker to view their submitted applications', async () => {
      await request(app)
        .post(`/api/v1/tasks/${taskId}/apply`)
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          coverNote: 'Submitting a proposal for testing the seeker applications endpoint.',
        });

      const myAppsRes = await request(app)
        .get('/api/v1/applications/my-applications')
        .set('Authorization', `Bearer ${seekerToken}`);

      expect(myAppsRes.status).toBe(200);
      expect(myAppsRes.body.data).toHaveLength(1);
      expect(myAppsRes.body.data[0].taskId).toBe(taskId);
    });
  });

  describe('4. Complete End-to-End Lifecycle: Apply -> Accept -> Submit -> Revision -> Approve', () => {
    it('Executes entire task lifecycle through work submission, revision, and approval', async () => {
      // 1. Provider creates an open task
      const taskRes = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          title: 'Mobile App Wireframes and User Research',
          categoryId: 'graphic-design',
          description:
            'Conduct 5 student usability interviews and produce high-fidelity mobile wireframes in Figma.',
          budget: 120,
          taskType: TaskType.REMOTE,
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          maxRevisions: 3,
        });
      const taskId = taskRes.body.data.id;

      // 2. Seeker 1 applies
      const appRes1 = await request(app)
        .post(`/api/v1/tasks/${taskId}/apply`)
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          coverNote: 'I am a HCI major who has designed 3 campus apps previously in Figma.',
          proposedRate: 120,
          estimatedDays: 3,
        });
      const app1Id = appRes1.body.data.id;

      // 3. Seeker 2 applies
      const appRes2 = await request(app)
        .post(`/api/v1/tasks/${taskId}/apply`)
        .set('Authorization', `Bearer ${otherSeekerToken}`)
        .send({
          coverNote:
            'Another candidate application to verify automatic rejection of competing applicants.',
          proposedRate: 130,
        });
      const app2Id = appRes2.body.data.id;

      // 4. Provider reviews applicants list
      const applicantsRes = await request(app)
        .get(`/api/v1/tasks/${taskId}/applicants`)
        .set('Authorization', `Bearer ${providerToken}`);
      expect(applicantsRes.status).toBe(200);
      expect(applicantsRes.body.data).toHaveLength(2);

      // 5. Provider accepts Seeker 1 -> creates TaskAssignment and transitions Task to ASSIGNED
      const acceptRes = await request(app)
        .post(`/api/v1/applications/${app1Id}/accept`)
        .set('Authorization', `Bearer ${providerToken}`);
      expect(acceptRes.status).toBe(200);
      const assignmentId = acceptRes.body.data.id;
      expect(acceptRes.body.data.status).toBe('ACTIVE');

      // Verify task status updated to ASSIGNED
      const updatedTaskRes = await request(app).get(`/api/v1/tasks/${taskId}`);
      expect(updatedTaskRes.body.data.status).toBe('ASSIGNED');

      // Verify competing application was rejected
      const competingAppRes = await request(app)
        .get(`/api/v1/applications/${app2Id}`)
        .set('Authorization', `Bearer ${otherSeekerToken}`);
      expect(competingAppRes.body.data.status).toBe('REJECTED');

      // 6. Seeker views assigned tasks
      const myAssignmentsRes = await request(app)
        .get('/api/v1/assignments/my-assignments')
        .set('Authorization', `Bearer ${seekerToken}`);
      expect(myAssignmentsRes.status).toBe(200);
      expect(myAssignmentsRes.body.data).toHaveLength(1);
      expect(myAssignmentsRes.body.data[0].id).toBe(assignmentId);

      // 7. Seeker submits deliverable 1 -> task transitions to UNDER_REVIEW
      const submit1Res = await request(app)
        .post(`/api/v1/assignments/${assignmentId}/submit`)
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          submissionNotes: 'Completed wireframes and initial interview summaries.',
          externalLinks: ['https://figma.com/file/example-wireframes'],
          attachments: [
            {
              fileName: 'user_research_summary.pdf',
              fileUrl: 'https://cdn.campusconnect.internal/uploads/user_research_summary.pdf',
              fileSizeBytes: 204800,
              mimeType: 'application/pdf',
            },
          ],
        });
      expect(submit1Res.status).toBe(201);
      const submission1Id = submit1Res.body.data.id;
      expect(submit1Res.body.data.revisionNumber).toBe(1);

      // Verify task status is now UNDER_REVIEW
      const underReviewTask = await request(app).get(`/api/v1/tasks/${taskId}`);
      expect(underReviewTask.body.data.status).toBe('UNDER_REVIEW');

      // 8. Provider requests revision with clear explanation
      const revReqRes = await request(app)
        .post(`/api/v1/submissions/${submission1Id}/review`)
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          action: 'REQUEST_REVISION',
          feedbackNotes: 'Great start! Please add dark mode variants for the primary screens.',
        });
      expect(revReqRes.status).toBe(200);
      expect(revReqRes.body.data.submission.status).toBe('REVISION_REQUESTED');
      expect(revReqRes.body.data.taskStatus).toBe('REVISION_REQUESTED');

      // 9. Seeker resubmits revised work -> revision 2
      const submit2Res = await request(app)
        .post(`/api/v1/assignments/${assignmentId}/submit`)
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          submissionNotes: 'Added dark mode screens to Figma file as requested in revision 1.',
          externalLinks: ['https://figma.com/file/example-wireframes-v2'],
        });
      expect(submit2Res.status).toBe(201);
      const submission2Id = submit2Res.body.data.id;
      expect(submit2Res.body.data.revisionNumber).toBe(2);

      // 10. Provider approves work deliverable
      const approveRes = await request(app)
        .post(`/api/v1/submissions/${submission2Id}/review`)
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          action: 'APPROVE',
          feedbackNotes: 'Outstanding work! All requirements met with high quality.',
        });
      expect(approveRes.status).toBe(200);
      expect(approveRes.body.data.submission.status).toBe('APPROVED');
      // Task transitions to PAYMENT_PENDING ready for subsequent payment release phase
      expect(approveRes.body.data.taskStatus).toBe('PAYMENT_PENDING');

      // Verify task terminal review state
      const finalTask = await request(app).get(`/api/v1/tasks/${taskId}`);
      expect(finalTask.body.data.status).toBe('PAYMENT_PENDING');
    });
  });
});
