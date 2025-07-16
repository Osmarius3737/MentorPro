import React from 'react';
import { useLocation } from 'wouter';
import VoicePracticeAssistant from '../components/VoicePracticeAssistant';

const VoicePractice: React.FC = () => {
  const [, setLocation] = useLocation();

  const handleClose = () => {
    setLocation('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <VoicePracticeAssistant onClose={handleClose} />
    </div>
  );
};

export default VoicePractice;