import React from 'react';
import { PageHeader, Card, CardContent } from '../components/ui';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="space-y-6 text-left py-6 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <PageHeader
        title="Privacy Policy"
        description="Last updated: November 2026. How CampusConnect protects student records and marketplace data."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Privacy Policy', current: true },
        ]}
      />

      <Card>
        <CardContent className="p-6 sm:p-8 space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-navy">
              1. Educational Data & FERPA Alignment
            </h2>
            <p>
              CampusConnect values the privacy of university students. We collect institutional
              email addresses (.edu domains) and voluntary student ID verification documents
              strictly for the purpose of establishing trusted marketplace identity and fraud
              prevention. We never sell student data or academic identity records to third-party
              advertisers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-navy">
              2. Double-Entry Financial Records
            </h2>
            <p>
              All payment transactions, escrow holdings, balance reservations, and payout records
              are recorded permanently in an immutable double-entry ledger. Financial transaction
              logs are retained to comply with legal banking regulations and dispute arbitration
              requirements.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-navy">3. Double-Blind Review Privacy</h2>
            <p>
              Ratings and qualitative review feedback submitted between students and task providers
              remain confidential and unreadable by the counterparty until both parties have
              submitted their evaluations or 14 calendar days have elapsed.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-navy">
              4. Account Deletion and Data Retention
            </h2>
            <p>
              Users may request account deactivation at any time. Active escrow liabilities must be
              resolved prior to account closure. Historical financial ledger entries are preserved
              to maintain institutional tax and regulatory compliance.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
};

export const TermsOfServicePage: React.FC = () => {
  return (
    <div className="space-y-6 text-left py-6 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <PageHeader
        title="Terms of Service"
        description="Last updated: November 2026. User agreement and marketplace standards."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Terms of Service', current: true },
        ]}
      />

      <Card>
        <CardContent className="p-6 sm:p-8 space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-navy">1. Acceptance of Terms</h2>
            <p>
              By accessing or creating an account on CampusConnect, you agree to comply with these
              Terms of Service, all applicable university codes of student conduct, and state and
              federal laws.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-navy">2. Strict Academic Honor Code</h2>
            <p>
              Users agree never to request, offer, or accept tasks that involve contract cheating,
              ghostwriting essays or graded assignments, taking exams on behalf of other
              individuals, or circumventing university academic integrity policies. Violation of
              this clause results in immediate permanent account suspension and forfeiture of escrow
              funds.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-navy">3. Escrow & Milestone Funding</h2>
            <p>
              Task Providers must fund 100% of the agreed contract amount into platform escrow prior
              to student work commencement. Funds are released automatically upon deliverable
              acceptance or administrative arbitration ruling.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-navy">4. Dispute Arbitration</h2>
            <p>
              In the event of an unresolvable disagreement regarding delivered scope, either party
              may initiate formal platform arbitration. The administrative arbitration ruling is
              final and binding on escrow disbursement.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
};

export const CookiePolicyPage: React.FC = () => {
  return (
    <div className="space-y-6 text-left py-6 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <PageHeader
        title="Cookie Policy"
        description="How CampusConnect uses essential cookies and local storage tokens."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Cookie Policy', current: true },
        ]}
      />

      <Card>
        <CardContent className="p-6 sm:p-8 space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-navy">
              1. Essential Authentication Cookies
            </h2>
            <p>
              CampusConnect utilizes secure, HTTP-only session cookies solely to authenticate your
              identity, protect against Cross-Site Request Forgery (CSRF), and maintain your active
              workspace state across requests.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-navy">
              2. No Cross-Site Behavioral Tracking
            </h2>
            <p>
              We do not deploy third-party advertising tracking cookies, retargeting pixels, or
              behavioral fingerprinting mechanisms across the web.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-navy">3. Managing Preferences</h2>
            <p>
              You may manage or disable cookies via your browser settings; however, disabling
              essential authentication cookies will prevent you from signing in to your
              CampusConnect account.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
};
