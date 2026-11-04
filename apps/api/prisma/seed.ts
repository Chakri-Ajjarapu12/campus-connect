// ==============================================================================
// CAMPUSCONNECT — BASELINE TAXONOMY SEED SCRIPT (DEVELOPMENT OPT-IN ONLY)
// ==============================================================================
// Safely seeds platform roles, system chart of accounts, and base task categories.
// All operations use idempotent upserts with no fake production data.
// ==============================================================================

import { PrismaClient, AccountType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting idempotent baseline taxonomy seeding...');

  // 1. Roles
  const roles = [
    { name: 'WORK_SEEKER', description: 'Student discovering and completing tasks to earn money' },
    {
      name: 'TASK_PROVIDER',
      description: 'Individual, faculty, or club creating task opportunities',
    },
    {
      name: 'ADMIN',
      description: 'Platform administrator with moderation and dispute resolution privileges',
    },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
  }
  console.log('  ✔ Standard roles verified');

  // 2. Chart of Accounts (Double-Entry General Ledger)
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
  console.log('  ✔ Baseline Chart of Accounts verified');

  // 3. System Baseline Categories
  const categories = [
    {
      name: 'Academic & Tutoring',
      slug: 'academic-tutoring',
      description: 'Subject tutoring, study group assistance, and academic proofreading',
    },
    {
      name: 'Software & Technology',
      slug: 'software-technology',
      description: 'Web development, mobile apps, scripting, and QA testing',
    },
    {
      name: 'Creative & Design',
      slug: 'creative-design',
      description: 'Graphic design, video editing, poster design, and UI/UX prototyping',
    },
    {
      name: 'Campus Errands & Events',
      slug: 'campus-errands-events',
      description: 'Event setup, campus delivery, flyer distribution, and logistics',
    },
    {
      name: 'Research Assistance',
      slug: 'research-assistance',
      description: 'Data entry, survey administration, lab support, and literature review',
    },
  ];

  for (const cat of categories) {
    await prisma.taskCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
  }
  console.log('  ✔ Standard task categories verified');

  console.log('✅ Baseline taxonomy seeding complete.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
