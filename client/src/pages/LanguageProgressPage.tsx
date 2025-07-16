import React from 'react';
import { useAuth } from '@/components/AuthProvider';
import LanguageProgressDashboard from '@/components/LanguageProgressDashboard';

const LanguageProgressPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="text-gray-600">Please log in to access your language progress dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <LanguageProgressDashboard userId={user.id} />
    </div>
  );
};

export default LanguageProgressPage;