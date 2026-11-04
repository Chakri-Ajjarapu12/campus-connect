import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { Button, ErrorState } from '../components/ui';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <ErrorState
          title="404 — Page Not Found"
          message="The screen or resource you requested could not be found. Please check the URL or return to the marketplace."
          action={
            <div className="flex space-x-2">
              <Link to="/">
                <Button variant="outline" size="sm" leftIcon={<Home className="h-4 w-4" />}>
                  Home
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="primary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Dashboard
                </Button>
              </Link>
            </div>
          }
        />
      </div>
    </div>
  );
};
