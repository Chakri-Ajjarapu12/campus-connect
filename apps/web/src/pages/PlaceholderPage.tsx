import React from 'react';
import { Layers, Calendar, ArrowRight } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Badge,
  Button,
  PageHeader,
} from '../components/ui';
import { Link } from 'react-router-dom';

export interface PlaceholderPageProps {
  screenId: string;
  title: string;
  category: string;
  targetPhase: string;
  description: string;
  returnRoute?: string;
  returnLabel?: string;
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  screenId,
  title,
  category,
  targetPhase,
  description,
  returnRoute = '/dashboard',
  returnLabel = 'Return to Dashboard',
}) => {
  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto">
      <PageHeader
        title={title}
        description={description}
        badge={
          <Badge variant="brand" size="md">
            {screenId}
          </Badge>
        }
      />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Layers className="h-5 w-5 text-brand-blue" />
              <CardTitle>Screen Architecture Placeholder</CardTitle>
            </div>
            <Badge variant="neutral" size="sm">
              {category}
            </Badge>
          </div>
          <CardDescription>
            This screen shell is wired into the application routing structure and ready for backend
            API integration.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-xl border border-surface-border bg-slate-50 p-4 space-y-2 text-sm">
            <div className="flex items-center space-x-2 text-slate-700">
              <Calendar className="h-4 w-4 text-brand-royal" />
              <span className="font-semibold text-brand-navy">Scheduled Implementation:</span>
              <span>{targetPhase}</span>
            </div>
            <p className="text-xs text-slate-500">
              Per the CampusConnect Master Specification and 30-Prompt Implementation Roadmap, full
              business functionality, forms, and database integrations for this screen will be
              developed in its designated prompt.
            </p>
          </div>
        </CardContent>

        <CardFooter>
          <Link to={returnRoute}>
            <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
              {returnLabel}
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
};
