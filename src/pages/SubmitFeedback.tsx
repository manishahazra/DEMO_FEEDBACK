import React from 'react';
import { useParams } from 'react-router-dom';
import { FeedbackSubmission } from '../components/feedback/FeedbackSubmission';

export const SubmitFeedback: React.FC = () => {
  const { formId } = useParams<{ formId: string }>();
  
  if (formId) {
    return <FeedbackSubmission />;
  }
  
  // If no formId, show available forms list
  return (
    <div className="text-center py-8">
      <p className="text-gray-500">Please select a feedback form to submit.</p>
    </div>
  );
};