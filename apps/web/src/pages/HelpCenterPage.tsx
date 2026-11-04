import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PageHeader, Card, SearchInput, Button } from '../components/ui';

interface FaqItem {
  q: string;
  a: string;
  category: string;
}

export const HelpCenterPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FaqItem[] = [
    {
      category: 'Escrow & Payments',
      q: 'How does double-entry escrow work on CampusConnect?',
      a: 'When a Task Provider approves an application, the agreed task budget is locked immediately into an escrow holding liability account. The money is held securely until deliverables are submitted and approved, guaranteeing that student workers are paid upon satisfactory completion.',
    },
    {
      category: 'Academic Integrity',
      q: 'What tasks violate the Academic Honor Code?',
      a: 'CampusConnect strictly forbids contract cheating, writing or completing graded assignments, exams, essays, or coursework intended for institutional grading. Allowed tasks include peer tutoring, lab programming, research data collection, web design, resume review, and extracurricular student projects.',
    },
    {
      category: 'Verification',
      q: 'Why do I need a verified .edu email address?',
      a: 'To maintain a secure, trusted campus marketplace, work seeker accounts require verification with an active institutional .edu email address. Students may also optionally upload an institutional student ID to earn the Verified Student badge.',
    },
    {
      category: 'Deliverables & Revisions',
      q: 'How many revisions can a client request?',
      a: 'By default, clients may request up to 2 rounds of structured revisions within 5 days of submission. If revisions exceed the agreed initial scope, either party may escalate to platform arbitration.',
    },
    {
      category: 'Payouts',
      q: 'How quickly can students withdraw earned funds?',
      a: 'Once a deliverable is approved and escrow settles to your available balance, withdrawal payouts can be requested directly to your connected bank account or ACH transfer, typically processing within 1–2 business days.',
    },
  ];

  const filtered = faqs.filter(
    (f) =>
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase()) ||
      f.category.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-8 text-left py-6 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <PageHeader
        title="CampusConnect Help Center & Knowledge Base"
        description="Answers to common questions regarding escrow custody, verification standards, and task workflows."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Help Center', current: true },
        ]}
      />

      <div className="max-w-xl">
        <SearchInput
          placeholder="Search questions, policies, escrow terms..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
        />
      </div>

      <div className="space-y-3">
        {filtered.map((item, index) => {
          const isOpen = openIndex === index;
          return (
            <Card key={item.q} className="overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="space-y-1 pr-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-blue">
                    {item.category}
                  </span>
                  <h3 className="text-sm font-bold text-brand-navy">{item.q}</h3>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                )}
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 border-t border-surface-border bg-slate-50/50 leading-relaxed">
                  {item.a}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <div className="p-6 rounded-2xl bg-brand-ice border border-blue-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-brand-navy">Still have questions?</h4>
          <p className="text-xs text-slate-600 mt-0.5">
            Our student marketplace support team is here to assist with any dispute or ledger
            inquiry.
          </p>
        </div>
        <Link to="/contact">
          <Button variant="primary" size="sm">
            Contact Support Desk
          </Button>
        </Link>
      </div>
    </div>
  );
};
