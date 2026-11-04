// ==============================================================================
// CAMPUSCONNECT — AUTHORITATIVE DATABASE SEEDER (PROMPT 5)
// ==============================================================================
// Implements two distinct seeding tiers:
// 1. Baseline Taxonomy (Safe for all environments):
//    - Roles, Chart of Accounts, Categories, Standardized Skills, University Domains
// 2. Development Fixtures (Development/Staging ONLY):
//    - 9 Fictional Personas (1 Admin, 3 Providers, 5 Seekers)
//    - 10 Realistic Lifecycle Tasks (Obeying state machine & relational invariants)
//
// Strict Production Safeguard: Fixtures refuse to execute if NODE_ENV === 'production'
// ==============================================================================

import {
  PrismaClient,
  AccountType,
  UserStatus,
  StudentVerificationMethod,
  StudentVerificationStatus,
  TaskType,
  TaskStatus,
  ApplicationStatus,
  AssignmentStatus,
  SubmissionStatus,
} from '@prisma/client';
import crypto from 'crypto';
import domainsData from './data/domains.json';
import categoriesData from './data/categories.json';
import skillsData from './data/skills.json';

// Deterministic password hash helper for development fixtures (Dev only, never plaintext)
export function hashDevPassword(password: string): string {
  const salt = 'campusconnect_dev_salt_2026';
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

/**
 * Tier 1: Baseline Taxonomy Seeding (Idempotent, Safe for Production/Staging)
 */
export async function seedBaselineTaxonomy(prisma: PrismaClient) {
  console.log('📦 [1/5] Seeding Baseline Roles...');
  const roles = [
    { name: 'WORK_SEEKER', description: 'Student discovering and completing tasks to earn money' },
    {
      name: 'TASK_PROVIDER',
      description: 'Individual, faculty, or club creating task opportunities',
    },
    { name: 'ADMIN', description: 'Platform administrator with governance and dispute privileges' },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
  }

  console.log('💳 [2/5] Seeding Chart of Accounts...');
  const chartOfAccounts = [
    {
      accountCode: '1010',
      accountName: 'ASSET_CASH_HOLDING',
      type: AccountType.ASSET,
      isSystem: true,
    },
    {
      accountCode: '2010',
      accountName: 'LIABILITY_PROVIDER_RESERVED',
      type: AccountType.LIABILITY,
      isSystem: true,
    },
    {
      accountCode: '2020',
      accountName: 'LIABILITY_SEEKER_AVAILABLE',
      type: AccountType.LIABILITY,
      isSystem: true,
    },
    {
      accountCode: '2030',
      accountName: 'LIABILITY_PAYOUT_CLEARING',
      type: AccountType.LIABILITY,
      isSystem: true,
    },
    {
      accountCode: '4010',
      accountName: 'REVENUE_PLATFORM_FEES',
      type: AccountType.REVENUE,
      isSystem: true,
    },
  ];

  for (const account of chartOfAccounts) {
    await prisma.ledgerAccount.upsert({
      where: { accountCode: account.accountCode },
      update: { accountName: account.accountName, type: account.type },
      create: account,
    });
  }

  console.log('🏷️  [3/5] Seeding Task Categories...');
  for (const category of categoriesData) {
    await prisma.taskCategory.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        iconName: category.iconName,
      },
      create: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        iconName: category.iconName,
        isActive: true,
      },
    });
  }

  console.log('⚡ [4/5] Seeding Standardized Skills...');
  for (const skill of skillsData) {
    await prisma.skill.upsert({
      where: { name: skill.name },
      update: { category: skill.category },
      create: {
        name: skill.name,
        category: skill.category,
      },
    });
  }

  console.log('🎓 [5/5] Seeding University Domains...');
  for (const domain of domainsData) {
    const normalizedDomain = domain.domain.toLowerCase().replace(/^@/, '');
    await prisma.universityDomain.upsert({
      where: { domain: normalizedDomain },
      update: { universityName: domain.universityName, isActive: true },
      create: {
        domain: normalizedDomain,
        universityName: domain.universityName,
        isActive: true,
      },
    });
  }

  console.log('✅ Baseline Taxonomy Seeded Successfully.');
}

/**
 * Tier 2: Development Persona & Task Fixtures (DEVELOPMENT / TEST ONLY)
 */
export async function seedDevelopmentFixtures(prisma: PrismaClient) {
  // CRITICAL PRODUCTION SAFEGUARD
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      '🚨 [SECURITY ERROR] Development fixture seeding is strictly prohibited in production environments (NODE_ENV=production).',
    );
  }

  console.log('🎭 Seeding 9 Fictional Development Personas...');

  // Fetch Roles for linking
  const roleSeeker = await prisma.role.findUniqueOrThrow({ where: { name: 'WORK_SEEKER' } });
  const roleProvider = await prisma.role.findUniqueOrThrow({ where: { name: 'TASK_PROVIDER' } });
  const roleAdmin = await prisma.role.findUniqueOrThrow({ where: { name: 'ADMIN' } });

  // Fictional Dev Password
  const devPasswordHash = hashDevPassword('DevTestPassword123!');

  // 1. Admin Persona (1)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin.fixture@example.com' },
    update: { status: UserStatus.ACTIVE },
    create: {
      email: 'admin.fixture@example.com',
      passwordHash: devPasswordHash,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      profile: {
        create: {
          firstName: 'Sarah',
          lastName: 'Chen',
          bio: 'CampusConnect Senior Platform Administrator and Trust & Safety Officer.',
          universityName: 'Stanford University',
          isStudentVerified: false,
        },
      },
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: roleAdmin.id } },
    update: {},
    create: { userId: adminUser.id, roleId: roleAdmin.id },
  });

  // 2. Task Provider Personas (3)
  const providersData = [
    {
      email: 'provider.marcus@example.com',
      firstName: 'Marcus',
      lastName: 'Vance',
      bio: 'Faculty Lead at the Stanford Robotics Lab. Regularly hiring students for CAD design, software testing, and lab support.',
      university: 'Stanford University',
    },
    {
      email: 'provider.elena@example.com',
      firstName: 'Elena',
      lastName: 'Rostova',
      bio: 'President of the Graduate Student Council. Sourcing student designers and writers for campus events and outreach.',
      university: 'University of California, Berkeley',
    },
    {
      email: 'provider.david@example.com',
      firstName: 'David',
      lastName: 'Kim',
      bio: 'Department Coordinator for Economics Research. Need data cleaning, Excel analysis, and survey coordination.',
      university: 'University of Oxford',
    },
  ];

  const providers = [];
  for (const prov of providersData) {
    const user = await prisma.user.upsert({
      where: { email: prov.email },
      update: { status: UserStatus.ACTIVE },
      create: {
        email: prov.email,
        passwordHash: devPasswordHash,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        profile: {
          create: {
            firstName: prov.firstName,
            lastName: prov.lastName,
            bio: prov.bio,
            universityName: prov.university,
          },
        },
        wallet: {
          create: {
            availableBalance: 250.0,
            pendingBalance: 100.0,
          },
        },
      },
    });

    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: roleProvider.id } },
      update: {},
      create: { userId: user.id, roleId: roleProvider.id },
    });

    providers.push(user);
  }

  // 3. Work Seeker Personas (5)
  const seekersData = [
    {
      email: 'seeker.alex@example.com',
      firstName: 'Alex',
      lastName: 'Rivera',
      bio: 'Junior CS major passionate about React, TypeScript, and accessible UI engineering.',
      university: 'Stanford University',
      major: 'Computer Science',
      year: 2026,
      skills: ['TypeScript', 'React', 'Node.js', 'Figma'],
    },
    {
      email: 'seeker.maya@example.com',
      firstName: 'Maya',
      lastName: 'Patel',
      bio: 'Biomedical engineering student with extensive experience in statistical analysis and literature research.',
      university: 'University of California, Berkeley',
      major: 'Bioengineering',
      year: 2025,
      skills: ['Python', 'Data Analysis', 'R Programming', 'Academic Writing'],
    },
    {
      email: 'seeker.jordan@example.com',
      firstName: 'Jordan',
      lastName: 'Lee',
      bio: 'Design student specializing in branding, posters, illustration, and social media campaigns.',
      university: 'Stanford University',
      major: 'Product Design',
      year: 2027,
      skills: ['Figma', 'UI Design', 'Adobe Illustrator', 'Graphic Design'],
    },
    {
      email: 'seeker.liam@example.com',
      firstName: 'Liam',
      lastName: 'O’Connor',
      bio: 'English literature & philosophy student providing expert proofreading and technical writing.',
      university: 'University of Oxford',
      major: 'English Literature',
      year: 2025,
      skills: ['Academic Writing', 'Technical Writing', 'Proofreading & Copyediting'],
    },
    {
      email: 'seeker.chloe@example.com',
      firstName: 'Chloe',
      lastName: 'Dubois',
      bio: 'Business & economics sophomore offering data entry, Excel financial modeling, and bilingual French translation.',
      university: 'University of California, Berkeley',
      major: 'Economics',
      year: 2026,
      skills: ['Microsoft Excel & Sheets', 'Data Entry', 'Financial Modeling'],
    },
  ];

  const seekers = [];
  for (const seek of seekersData) {
    const user = await prisma.user.upsert({
      where: { email: seek.email },
      update: { status: UserStatus.ACTIVE },
      create: {
        email: seek.email,
        passwordHash: devPasswordHash,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        profile: {
          create: {
            firstName: seek.firstName,
            lastName: seek.lastName,
            bio: seek.bio,
            universityName: seek.university,
            major: seek.major,
            graduationYear: seek.year,
            isStudentVerified: true,
            studentVerificationStatus: StudentVerificationStatus.VERIFIED,
            studentVerificationMethod: StudentVerificationMethod.INSTITUTIONAL_EMAIL,
          },
        },
        wallet: {
          create: {
            availableBalance: 120.0,
            pendingBalance: 50.0,
            lifetimeEarnings: 450.0,
          },
        },
      },
    });

    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: roleSeeker.id } },
      update: {},
      create: { userId: user.id, roleId: roleSeeker.id },
    });

    // Attach skills
    for (const skillName of seek.skills) {
      const skillRecord = await prisma.skill.findUnique({ where: { name: skillName } });
      if (skillRecord) {
        await prisma.userSkill.upsert({
          where: { userId_skillId: { userId: user.id, skillId: skillRecord.id } },
          update: {},
          create: { userId: user.id, skillId: skillRecord.id, yearsExperience: 2 },
        });
      }
    }

    seekers.push(user);
  }

  console.log('🚀 Seeding 10 Lifecycle Development Tasks...');

  // Fetch Categories for tasks
  const catWeb = await prisma.taskCategory.findUniqueOrThrow({
    where: { slug: 'web-development' },
  });
  const catTutor = await prisma.taskCategory.findUniqueOrThrow({
    where: { slug: 'academic-tutoring' },
  });
  const catResearch = await prisma.taskCategory.findUniqueOrThrow({
    where: { slug: 'research-assistance' },
  });
  const catDesign = await prisma.taskCategory.findUniqueOrThrow({
    where: { slug: 'graphic-design' },
  });
  const catData = await prisma.taskCategory.findUniqueOrThrow({ where: { slug: 'data-entry' } });
  const catProof = await prisma.taskCategory.findUniqueOrThrow({ where: { slug: 'proofreading' } });
  const catErrand = await prisma.taskCategory.findUniqueOrThrow({
    where: { slug: 'campus-errands' },
  });

  const p1 = providers[0]!;
  const p2 = providers[1]!;
  const p3 = providers[2]!;

  const s1 = seekers[0]!;
  const s2 = seekers[1]!;
  const s3 = seekers[2]!;
  const s4 = seekers[3]!;
  const s5 = seekers[4]!;

  // 1. Task 1: DRAFT (Provider 1)
  await prisma.task.upsert({
    where: { slug: 'mobile-app-usability-testing-draft' },
    update: {},
    create: {
      providerId: p1.id,
      categoryId: catWeb.id,
      title: 'Mobile App Usability Testing for Campus Dining',
      slug: 'mobile-app-usability-testing-draft',
      description:
        'Need students to test our dining hall mobile ordering prototype on iOS and report interface friction.',
      budget: 45.0,
      taskType: TaskType.REMOTE,
      status: TaskStatus.DRAFT,
      deadline: new Date(Date.now() + 10 * 86400000),
    },
  });

  // 2. Task 2: OPEN (Provider 1) - has pending applications
  const task2 = await prisma.task.upsert({
    where: { slug: 'cs106b-algorithm-problem-set-peer-tutoring' },
    update: {},
    create: {
      providerId: p1.id,
      categoryId: catTutor.id,
      title: 'CS106B Algorithm Problem Set Peer Tutoring',
      slug: 'cs106b-algorithm-problem-set-peer-tutoring',
      description:
        'Looking for a peer tutor to review recursive backtracking and pointer algorithms for upcoming midterm.',
      budget: 60.0,
      taskType: TaskType.HYBRID,
      location: 'Gates Computer Science Building, Room 204',
      status: TaskStatus.OPEN,
      deadline: new Date(Date.now() + 7 * 86400000),
    },
  });

  // Pending applications for Task 2
  await prisma.application.upsert({
    where: { taskId_seekerId: { taskId: task2.id, seekerId: s1.id } },
    update: {},
    create: {
      taskId: task2.id,
      seekerId: s1.id,
      coverNote:
        'I TA’d recursion concepts last term and have a strong understanding of Stanford CS core coursework.',
      proposedRate: 60.0,
      estimatedDays: 2,
      status: ApplicationStatus.PENDING,
    },
  });

  await prisma.application.upsert({
    where: { taskId_seekerId: { taskId: task2.id, seekerId: s2.id } },
    update: {},
    create: {
      taskId: task2.id,
      seekerId: s2.id,
      coverNote: 'Comfortable reviewing recursive data structures and practice exam questions.',
      proposedRate: 55.0,
      estimatedDays: 3,
      status: ApplicationStatus.PENDING,
    },
  });

  // 3. Task 3: OPEN (Provider 2) - has shortlisted application
  const task3 = await prisma.task.upsert({
    where: { slug: 'biomedical-literature-search-crispr' },
    update: {},
    create: {
      providerId: p2.id,
      categoryId: catResearch.id,
      title: 'Biomedical Literature Search on CRISPR Variants',
      slug: 'biomedical-literature-search-crispr',
      description:
        'Compile an annotated bibliography of recent peer-reviewed articles regarding prime editing safety profiles.',
      budget: 150.0,
      taskType: TaskType.REMOTE,
      status: TaskStatus.OPEN,
      deadline: new Date(Date.now() + 14 * 86400000),
    },
  });

  await prisma.application.upsert({
    where: { taskId_seekerId: { taskId: task3.id, seekerId: s2.id } },
    update: {},
    create: {
      taskId: task3.id,
      seekerId: s2.id,
      coverNote:
        'Bioengineering junior with access to PubMed and extensive literature synthesis experience.',
      proposedRate: 150.0,
      estimatedDays: 5,
      status: ApplicationStatus.SHORTLISTED,
    },
  });

  // 4. Task 4: ASSIGNED (Provider 2) - assigned to Seeker 3
  const task4 = await prisma.task.upsert({
    where: { slug: 'robotics-club-spring-hackathon-poster' },
    update: {},
    create: {
      providerId: p2.id,
      categoryId: catDesign.id,
      title: 'Robotics Club Spring Hackathon Poster Design',
      slug: 'robotics-club-spring-hackathon-poster',
      description:
        'Create an engaging high-resolution flyer and 16:9 digital display graphic for our upcoming campus hackathon.',
      budget: 80.0,
      taskType: TaskType.REMOTE,
      status: TaskStatus.ASSIGNED,
      deadline: new Date(Date.now() + 5 * 86400000),
    },
  });

  const app4 = await prisma.application.upsert({
    where: { taskId_seekerId: { taskId: task4.id, seekerId: s3.id } },
    update: {},
    create: {
      taskId: task4.id,
      seekerId: s3.id,
      coverNote:
        'Graphic design portfolio ready in Figma. Can deliver print and digital vector assets.',
      proposedRate: 80.0,
      estimatedDays: 3,
      status: ApplicationStatus.ACCEPTED,
    },
  });

  await prisma.taskAssignment.upsert({
    where: { taskId: task4.id },
    update: {},
    create: {
      taskId: task4.id,
      applicationId: app4.id,
      seekerId: s3.id,
      agreedAmount: 80.0,
      dueDate: new Date(Date.now() + 5 * 86400000),
      status: AssignmentStatus.ACTIVE,
    },
  });

  // 5. Task 5: IN_PROGRESS (Provider 3) - assigned to Seeker 1
  const task5 = await prisma.task.upsert({
    where: { slug: 'campus-environmental-audit-data-entry' },
    update: {},
    create: {
      providerId: p3.id,
      categoryId: catData.id,
      title: 'Campus Environmental Audit Data Entry',
      slug: 'campus-environmental-audit-data-entry',
      description:
        'Digitize building energy consumption paper logs into structured Google Sheets spreadsheet.',
      budget: 70.0,
      taskType: TaskType.ON_CAMPUS,
      location: 'Green Hall Sustainability Office',
      status: TaskStatus.IN_PROGRESS,
      deadline: new Date(Date.now() + 4 * 86400000),
    },
  });

  const app5 = await prisma.application.upsert({
    where: { taskId_seekerId: { taskId: task5.id, seekerId: s1.id } },
    update: {},
    create: {
      taskId: task5.id,
      seekerId: s1.id,
      coverNote: 'Fast data entry, high accuracy, and immediately available on campus.',
      proposedRate: 70.0,
      estimatedDays: 2,
      status: ApplicationStatus.ACCEPTED,
    },
  });

  await prisma.taskAssignment.upsert({
    where: { taskId: task5.id },
    update: {},
    create: {
      taskId: task5.id,
      applicationId: app5.id,
      seekerId: s1.id,
      agreedAmount: 70.0,
      dueDate: new Date(Date.now() + 4 * 86400000),
      status: AssignmentStatus.ACTIVE,
    },
  });

  // 6. Task 6: UNDER_REVIEW (Provider 1) - assigned to Seeker 1 with submission
  const task6 = await prisma.task.upsert({
    where: { slug: 'nextjs-event-registration-landing-page' },
    update: {},
    create: {
      providerId: p1.id,
      categoryId: catWeb.id,
      title: 'Next.js Event Registration Landing Page',
      slug: 'nextjs-event-registration-landing-page',
      description:
        'Build a responsive single-page event RSVP interface using Tailwind CSS and React.',
      budget: 180.0,
      taskType: TaskType.REMOTE,
      status: TaskStatus.UNDER_REVIEW,
      deadline: new Date(Date.now() + 2 * 86400000),
    },
  });

  const app6 = await prisma.application.upsert({
    where: { taskId_seekerId: { taskId: task6.id, seekerId: s1.id } },
    update: {},
    create: {
      taskId: task6.id,
      seekerId: s1.id,
      coverNote: 'Built multiple Next.js event landing pages with clean responsive Tailwind UI.',
      proposedRate: 180.0,
      estimatedDays: 3,
      status: ApplicationStatus.ACCEPTED,
    },
  });

  const assign6 = await prisma.taskAssignment.upsert({
    where: { taskId: task6.id },
    update: {},
    create: {
      taskId: task6.id,
      applicationId: app6.id,
      seekerId: s1.id,
      agreedAmount: 180.0,
      dueDate: new Date(Date.now() + 2 * 86400000),
      status: AssignmentStatus.SUBMITTED,
    },
  });

  await prisma.workSubmission.upsert({
    where: { id: '60000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '60000000-0000-0000-0000-000000000001',
      assignmentId: assign6.id,
      revisionNumber: 1,
      submissionNotes:
        'All components implemented with full mobile responsiveness. Vercel deployment preview link attached.',
      externalLinks: {
        previewUrl: 'https://campus-demo-event.vercel.app',
        repo: 'https://github.com/example/event-rsvp',
      },
      status: SubmissionStatus.SUBMITTED,
    },
  });

  // 7. Task 7: REVISION_REQUESTED (Provider 3) - assigned to Seeker 2
  const task7 = await prisma.task.upsert({
    where: { slug: 'psychology-department-survey-analysis' },
    update: {},
    create: {
      providerId: p3.id,
      categoryId: catResearch.id,
      title: 'Psychology Department Survey Statistical Analysis',
      slug: 'psychology-department-survey-analysis',
      description:
        'Perform ANOVA and descriptive statistical analysis on survey responses from 350 student participants.',
      budget: 110.0,
      taskType: TaskType.REMOTE,
      status: TaskStatus.REVISION_REQUESTED,
      deadline: new Date(Date.now() + 3 * 86400000),
    },
  });

  const app7 = await prisma.application.upsert({
    where: { taskId_seekerId: { taskId: task7.id, seekerId: s2.id } },
    update: {},
    create: {
      taskId: task7.id,
      seekerId: s2.id,
      coverNote: 'Experienced in Python pandas and scipy.stats ANOVA calculations.',
      proposedRate: 110.0,
      estimatedDays: 3,
      status: ApplicationStatus.ACCEPTED,
    },
  });

  const assign7 = await prisma.taskAssignment.upsert({
    where: { taskId: task7.id },
    update: {},
    create: {
      taskId: task7.id,
      applicationId: app7.id,
      seekerId: s2.id,
      agreedAmount: 110.0,
      dueDate: new Date(Date.now() + 3 * 86400000),
      status: AssignmentStatus.REVISING,
    },
  });

  await prisma.workSubmission.upsert({
    where: { id: '70000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '70000000-0000-0000-0000-000000000001',
      assignmentId: assign7.id,
      revisionNumber: 1,
      submissionNotes: 'Initial Jupyter notebook with statistical summary output.',
      feedbackNotes:
        'Please include p-value confidence interval charts and annotate outliers in Figure 3.',
      status: SubmissionStatus.REVISION_REQUESTED,
    },
  });

  // 8. Task 8: PAYMENT_PENDING (Provider 2) - assigned to Seeker 4
  const task8 = await prisma.task.upsert({
    where: { slug: 'student-gov-constitution-proofreading' },
    update: {},
    create: {
      providerId: p2.id,
      categoryId: catProof.id,
      title: 'Student Government Constitution Proofreading & Formatting',
      slug: 'student-gov-constitution-proofreading',
      description:
        'Comprehensive review of bylaw amendments for clarity, spelling, and consistent parliamentary terminology.',
      budget: 95.0,
      taskType: TaskType.REMOTE,
      status: TaskStatus.PAYMENT_PENDING,
      deadline: new Date(Date.now() - 1 * 86400000),
    },
  });

  const app8 = await prisma.application.upsert({
    where: { taskId_seekerId: { taskId: task8.id, seekerId: s4.id } },
    update: {},
    create: {
      taskId: task8.id,
      seekerId: s4.id,
      coverNote:
        'Former student senator and experienced English editor with precise attention to legislative text.',
      proposedRate: 95.0,
      estimatedDays: 2,
      status: ApplicationStatus.ACCEPTED,
    },
  });

  await prisma.taskAssignment.upsert({
    where: { taskId: task8.id },
    update: {},
    create: {
      taskId: task8.id,
      applicationId: app8.id,
      seekerId: s4.id,
      agreedAmount: 95.0,
      dueDate: new Date(Date.now() - 1 * 86400000),
      status: AssignmentStatus.SUBMITTED,
    },
  });

  // 9. Task 9: COMPLETED (Provider 3) - assigned to Seeker 5 with mutual reviews
  const task9 = await prisma.task.upsert({
    where: { slug: 'economics-faculty-dataset-cleaning' },
    update: {},
    create: {
      providerId: p3.id,
      categoryId: catData.id,
      title: 'Economics Faculty Research Dataset Cleaning',
      slug: 'economics-faculty-dataset-cleaning',
      description:
        'Clean and reconcile 2,000 Excel row entries of historical county tax assessment records.',
      budget: 130.0,
      taskType: TaskType.REMOTE,
      status: TaskStatus.COMPLETED,
      deadline: new Date(Date.now() - 5 * 86400000),
    },
  });

  const app9 = await prisma.application.upsert({
    where: { taskId_seekerId: { taskId: task9.id, seekerId: s5.id } },
    update: {},
    create: {
      taskId: task9.id,
      seekerId: s5.id,
      coverNote: 'Proficient in Excel macros and financial row validation.',
      proposedRate: 130.0,
      estimatedDays: 3,
      status: ApplicationStatus.ACCEPTED,
    },
  });

  await prisma.taskAssignment.upsert({
    where: { taskId: task9.id },
    update: {},
    create: {
      taskId: task9.id,
      applicationId: app9.id,
      seekerId: s5.id,
      agreedAmount: 130.0,
      dueDate: new Date(Date.now() - 5 * 86400000),
      completedAt: new Date(Date.now() - 2 * 86400000),
      status: AssignmentStatus.COMPLETED,
    },
  });

  // Post mutual reviews
  await prisma.review.upsert({
    where: { taskId_authorId: { taskId: task9.id, authorId: p3.id } },
    update: {},
    create: {
      taskId: task9.id,
      authorId: p3.id,
      recipientId: s5.id,
      rating: 5,
      comment: 'Excellent speed, flawless accuracy, and great communication throughout.',
    },
  });

  await prisma.review.upsert({
    where: { taskId_authorId: { taskId: task9.id, authorId: s5.id } },
    update: {},
    create: {
      taskId: task9.id,
      authorId: s5.id,
      recipientId: p3.id,
      rating: 5,
      comment: 'Clear instructions and immediate approval. Highly recommended provider!',
    },
  });

  // 10. Task 10: CANCELLED (Provider 1)
  await prisma.task.upsert({
    where: { slug: 'old-2025-orientation-flyer-distribution' },
    update: {},
    create: {
      providerId: p1.id,
      categoryId: catErrand.id,
      title: 'Old 2025 Orientation Flyer Distribution',
      slug: 'old-2025-orientation-flyer-distribution',
      description: 'Event dates changed; task cancelled prior to assigning any applicants.',
      budget: 35.0,
      taskType: TaskType.ON_CAMPUS,
      status: TaskStatus.CANCELLED,
      deadline: new Date(Date.now() - 30 * 86400000),
    },
  });

  console.log('✅ Development Fixtures Seeded Successfully.');
}

/**
 * Main Execution Entrypoint
 */
async function main() {
  const prisma = new PrismaClient();

  try {
    console.log('================================================================');
    console.log('🌱 CAMPUSCONNECT DATABASE SEEDER (PROMPT 5)');
    console.log('================================================================');
    console.log(`Node Environment : ${process.env.NODE_ENV || 'development'}`);
    console.log(`Seed Fixtures    : ${process.env.SEED_FIXTURES ?? 'true'}`);

    // Tier 1: Baseline Taxonomy (Always safe)
    await seedBaselineTaxonomy(prisma);

    // Tier 2: Development Fixtures (Opt-in or default in development)
    const shouldSeedFixtures =
      process.env.NODE_ENV !== 'production' &&
      (process.env.SEED_FIXTURES === undefined || process.env.SEED_FIXTURES === 'true');

    if (shouldSeedFixtures) {
      await seedDevelopmentFixtures(prisma);
    } else {
      console.log('ℹ️  Skipping development fixtures (Production mode or SEED_FIXTURES=false).');
    }

    console.log('================================================================');
    console.log('🎉 Database seeding complete!');
    console.log('================================================================');
  } finally {
    await prisma.$disconnect();
  }
}

// Execute when called directly from CLI
if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Seeding failure:', err);
    process.exit(1);
  });
}
