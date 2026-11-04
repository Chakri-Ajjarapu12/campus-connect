import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, CheckCircle, Send, Shield } from 'lucide-react';
import {
  PageHeader,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '../components/ui';

export const RateReviewPage: React.FC = () => {
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="space-y-6 text-left max-w-2xl mx-auto">
      <PageHeader
        title="Submit Mutual Rating & Review"
        description="CampusConnect operates on double-blind peer feedback to maintain student marketplace integrity."
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Review & Rate', current: true },
        ]}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">Rate Your Experience</CardTitle>
          <CardDescription>
            Reviews remain hidden until both student and client submit, or 14 days elapse.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {submitted ? (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <CheckCircle className="h-10 w-10 text-emerald-600 mx-auto" />
              <h3 className="text-base font-bold text-emerald-900">
                Rating Submitted Successfully
              </h3>
              <p className="text-xs text-emerald-700">
                Thank you for your feedback! It will become visible on the counterparty's profile
                once mutual feedback is completed.
              </p>
              <div className="pt-2">
                <Link to="/dashboard">
                  <Button variant="outline" size="sm">
                    Return to Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Star Selection */}
              <div className="space-y-2 text-center sm:text-left">
                <label className="block text-xs font-semibold text-brand-navy uppercase tracking-wider">
                  Overall Score (1 to 5 Stars)
                </label>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`h-8 w-8 ${
                          star <= rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-200 fill-slate-100'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-sm font-bold text-brand-navy ml-3">{rating}.0 / 5.0</span>
                </div>
              </div>

              {/* Text Feedback */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-brand-navy">
                  Written Feedback / Testimonial
                </label>
                <textarea
                  rows={4}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Share details on promptness, technical quality, communication, and overall professionalism..."
                  className="w-full text-xs sm:text-sm rounded-xl border border-surface-border p-3 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-colors text-slate-800"
                  required
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-start space-x-2.5">
                <Shield className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
                <p>
                  Double-blind protection: The other party cannot read this review before submitting
                  theirs, eliminating retaliatory scoring.
                </p>
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                leftIcon={<Send className="h-4 w-4" />}
              >
                Submit Mutual Review
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
