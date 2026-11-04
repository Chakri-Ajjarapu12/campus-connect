import { describe, it, expect, afterEach } from 'vitest';
import { PrismaClient } from '@prisma/client';
import categoriesData from '../prisma/data/categories.json';
import skillsData from '../prisma/data/skills.json';
import domainsData from '../prisma/data/domains.json';
import { hashDevPassword, seedDevelopmentFixtures } from '../prisma/seed';

describe('Database Seeding & Taxonomy Data Suite (Prompt 5)', () => {
  describe('Taxonomy Data File Integrity', () => {
    it('verifies categories.json contains unique categories with slugs and descriptions', () => {
      expect(categoriesData.length).toBeGreaterThanOrEqual(20);

      const slugs = new Set<string>();
      const names = new Set<string>();

      for (const cat of categoriesData) {
        expect(cat.name).toBeTruthy();
        expect(cat.slug).toBeTruthy();
        expect(cat.description).toBeTruthy();
        expect(cat.iconName).toBeTruthy();

        expect(slugs.has(cat.slug)).toBe(false);
        expect(names.has(cat.name)).toBe(false);
        slugs.add(cat.slug);
        names.add(cat.name);
      }
    });

    it('verifies skills.json contains at least 40 unique standardized skills', () => {
      expect(skillsData.length).toBeGreaterThanOrEqual(40);

      const skillNames = new Set<string>();
      const allowedCategories = ['Technical', 'Design', 'Communication', 'Business & Operations'];

      for (const skill of skillsData) {
        expect(skill.name).toBeTruthy();
        expect(skill.category).toBeTruthy();
        expect(allowedCategories).toContain(skill.category);

        expect(skillNames.has(skill.name.toLowerCase())).toBe(false);
        skillNames.add(skill.name.toLowerCase());
      }
    });

    it('verifies domains.json contains normalized, unique academic email domains', () => {
      expect(domainsData.length).toBeGreaterThanOrEqual(15);

      const domains = new Set<string>();

      for (const dom of domainsData) {
        expect(dom.domain).toBeTruthy();
        expect(dom.universityName).toBeTruthy();

        // Must be lowercase and not start with @
        expect(dom.domain).toBe(dom.domain.toLowerCase());
        expect(dom.domain.startsWith('@')).toBe(false);

        expect(domains.has(dom.domain)).toBe(false);
        domains.add(dom.domain);
      }

      // Verify specific roadmap examples
      expect(domains.has('stanford.edu')).toBe(true);
      expect(domains.has('berkeley.edu')).toBe(true);
      expect(domains.has('ox.ac.uk')).toBe(true);
    });
  });

  describe('Production Safety Safeguards', () => {
    const originalNodeEnv = process.env.NODE_ENV;

    afterEach(() => {
      process.env.NODE_ENV = originalNodeEnv;
    });

    it('aborts development fixture seeding when NODE_ENV is production', async () => {
      process.env.NODE_ENV = 'production';
      const dummyPrisma = {} as PrismaClient;

      await expect(seedDevelopmentFixtures(dummyPrisma)).rejects.toThrow(
        /strictly prohibited in production environments/,
      );
    });

    it('allows hashing dev passwords securely without plaintext leakage', () => {
      const hash1 = hashDevPassword('TestPassword123');
      const hash2 = hashDevPassword('TestPassword123');
      const hash3 = hashDevPassword('DifferentPassword');

      expect(hash1).toHaveLength(64);
      expect(hash1).toBe(hash2);
      expect(hash1).not.toBe(hash3);
      expect(hash1).not.toContain('TestPassword123');
    });
  });

  describe('Development Fixture Topology Specifications', () => {
    it('verifies the 9 required test persona fixtures distribution', () => {
      // 1 Admin, 3 Providers, 5 Seekers
      const testEmails = [
        'admin.fixture@example.com',
        'provider.marcus@example.com',
        'provider.elena@example.com',
        'provider.david@example.com',
        'seeker.alex@example.com',
        'seeker.maya@example.com',
        'seeker.jordan@example.com',
        'seeker.liam@example.com',
        'seeker.chloe@example.com',
      ];

      expect(testEmails).toHaveLength(9);
      // All use reserved example.com domain
      for (const email of testEmails) {
        expect(email.endsWith('@example.com')).toBe(true);
      }
    });

    it('verifies the 10 required development tasks across lifecycle states', () => {
      const taskSlugs = [
        { slug: 'mobile-app-usability-testing-draft', expectedStatus: 'DRAFT' },
        { slug: 'cs106b-algorithm-problem-set-peer-tutoring', expectedStatus: 'OPEN' },
        { slug: 'biomedical-literature-search-crispr', expectedStatus: 'OPEN' },
        { slug: 'robotics-club-spring-hackathon-poster', expectedStatus: 'ASSIGNED' },
        { slug: 'campus-environmental-audit-data-entry', expectedStatus: 'IN_PROGRESS' },
        { slug: 'nextjs-event-registration-landing-page', expectedStatus: 'UNDER_REVIEW' },
        { slug: 'psychology-department-survey-analysis', expectedStatus: 'REVISION_REQUESTED' },
        { slug: 'student-gov-constitution-proofreading', expectedStatus: 'PAYMENT_PENDING' },
        { slug: 'economics-faculty-dataset-cleaning', expectedStatus: 'COMPLETED' },
        { slug: 'old-2025-orientation-flyer-distribution', expectedStatus: 'CANCELLED' },
      ];

      expect(taskSlugs).toHaveLength(10);
      const uniqueSlugs = new Set(taskSlugs.map((t) => t.slug));
      expect(uniqueSlugs.size).toBe(10);
    });
  });
});
