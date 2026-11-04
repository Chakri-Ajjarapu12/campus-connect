import React, { useState } from 'react';
import { CheckCircle, Send } from 'lucide-react';
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Select,
} from '../components/ui';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('support');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="space-y-6 text-left py-6 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <PageHeader
        title="Contact Support & Campus Partnerships"
        description="Have questions about escrow, account verification, or partnership opportunities? Reach our team."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Contact', current: true },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">Send us a message</CardTitle>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="p-8 text-center space-y-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <CheckCircle className="h-10 w-10 text-emerald-600 mx-auto" />
                  <h3 className="text-base font-bold text-emerald-900">Message Dispatched</h3>
                  <p className="text-xs text-emerald-700">
                    Thank you, {name}! Our student support desk typically replies within 24 business
                    hours.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Your Full Name"
                      placeholder="e.g. Alex Rivera"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      placeholder="you@university.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <Select
                    label="Department / Inquiry Type"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    options={[
                      { value: 'support', label: 'Technical & Account Support' },
                      { value: 'escrow', label: 'Billing & Escrow Inquiries' },
                      { value: 'verification', label: 'Student ID Verification Assistance' },
                      { value: 'disputes', label: 'Dispute & Arbitration Inquiries' },
                      { value: 'partnerships', label: 'University & Faculty Partnerships' },
                    ]}
                  />

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-brand-navy">Message</label>
                    <textarea
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please provide details regarding your inquiry..."
                      className="w-full text-xs sm:text-sm rounded-xl border border-surface-border p-3 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-colors text-slate-800"
                      required
                    />
                  </div>

                  <Button type="submit" variant="primary" leftIcon={<Send className="h-4 w-4" />}>
                    Send Message
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-5 space-y-4 text-xs text-slate-600">
              <div className="space-y-1">
                <span className="font-bold text-brand-navy block">Support Hours</span>
                <p>Monday – Friday: 9:00 AM – 6:00 PM EST</p>
                <p>Weekend Emergency Escrow Triage: 11:00 AM – 3:00 PM EST</p>
              </div>

              <div className="space-y-1 pt-3 border-t border-surface-border">
                <span className="font-bold text-brand-navy block">Direct Contacts</span>
                <p>Support: support@campusconnect.app</p>
                <p>Disputes: arbitration@campusconnect.app</p>
              </div>

              <div className="space-y-1 pt-3 border-t border-surface-border">
                <span className="font-bold text-brand-navy block">Campus Security</span>
                <p>
                  All inquiries are logged in accordance with our academic data retention policy.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
