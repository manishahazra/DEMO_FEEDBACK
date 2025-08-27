import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { CheckCircle } from 'lucide-react';
import { dummyFeedbackForms, dummyFeedbackResponses } from '../../data/dummyData';
import { useAuth } from '../../context/AuthContext';
import { FeedbackResponse } from '../../types';

export const FeedbackSubmission: React.FC = () => {
  const { formId } = useParams<{ formId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [responses, setResponses] = useState<{ [questionId: string]: string | string[] }>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Find the feedback form
  const form = dummyFeedbackForms.find(f => f.id === formId);

  if (!form) {
    return (
      <div className="max-w-2xl mx-auto text-center py-8">
        <Card>
          <p className="text-red-600">Feedback form not found.</p>
          <Button onClick={() => navigate('/dashboard')} className="mt-4">
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  // Check if user already submitted this form
  const alreadySubmitted = dummyFeedbackResponses.some(
    response => response.formId === formId && response.userId === user?.id
  );

  if (alreadySubmitted) {
    return (
      <div className="max-w-2xl mx-auto text-center py-8">
        <Card>
          <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Already Submitted</h2>
          <p className="text-gray-600 mb-4">You have already submitted feedback for this form.</p>
          <Button onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  // Handle input changes
  const handleResponseChange = (questionId: string, value: string | string[]) => {
    setResponses(prev => ({ ...prev, [questionId]: value }));
    
    // Clear error when user provides response
    if (errors[questionId]) {
      setErrors(prev => ({ ...prev, [questionId]: '' }));
    }
  };

  // Handle checkbox changes (multiple selections)
  const handleCheckboxChange = (questionId: string, option: string, checked: boolean) => {
    const currentValues = (responses[questionId] as string[]) || [];
    let newValues: string[];
    
    if (checked) {
      newValues = [...currentValues, option];
    } else {
      newValues = currentValues.filter(val => val !== option);
    }
    
    handleResponseChange(questionId, newValues);
  };

  // Validate responses
  const validateResponses = () => {
    const newErrors: { [key: string]: string } = {};
    
    form.questions.forEach(question => {
      if (question.required) {
        const response = responses[question.id];
        
        if (!response || 
            (typeof response === 'string' && !response.trim()) ||
            (Array.isArray(response) && response.length === 0)) {
          newErrors[question.id] = 'This field is required';
        }
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateResponses()) return;
    
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newResponse: FeedbackResponse = {
      id: `response-${Date.now()}`,
      formId: form.id,
      userId: user?.id || '',
      userName: user?.name || '',
      responses,
      submittedAt: new Date().toISOString()
    };
    
    // Add to dummy data (in real app, this would be API call)
    dummyFeedbackResponses.push(newResponse);
    
    setIsLoading(false);
    setIsSubmitted(true);
  };

  // Render question based on type
  const renderQuestion = (question: any) => {
    const response = responses[question.id];
    const hasError = errors[question.id];

    switch (question.type) {
      case 'text':
        return (
          <textarea
            value={(response as string) || ''}
            onChange={(e) => handleResponseChange(question.id, e.target.value)}
            className={`block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
              hasError ? 'border-red-300' : 'border-gray-300'
            }`}
            rows={3}
            placeholder="Enter your response..."
          />
        );

      case 'radio':
        return (
          <div className="space-y-2">
            {question.options?.map((option: string, index: number) => (
              <label key={index} className="flex items-center space-x-2">
                <input
                  type="radio"
                  name={question.id}
                  value={option}
                  checked={response === option}
                  onChange={(e) => handleResponseChange(question.id, e.target.value)}
                  className="text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                />
                <span className="text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <div className="space-y-2">
            {question.options?.map((option: string, index: number) => (
              <label key={index} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={((response as string[]) || []).includes(option)}
                  onChange={(e) => handleCheckboxChange(question.id, option, e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                />
                <span className="text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        );

      case 'dropdown':
        return (
          <select
            value={(response as string) || ''}
            onChange={(e) => handleResponseChange(question.id, e.target.value)}
            className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              hasError ? 'border-red-300' : 'border-gray-300'
            }`}
          >
            <option value="">Select an option...</option>
            {question.options?.map((option: string, index: number) => (
              <option key={index} value={option}>{option}</option>
            ))}
          </select>
        );

      case 'rating':
        return (
          <div className="flex space-x-2">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                type="button"
                onClick={() => handleResponseChange(question.id, rating.toString())}
                className={`text-3xl transition-colors ${
                  parseInt(response as string) >= rating
                    ? 'text-yellow-400'
                    : 'text-gray-300 hover:text-yellow-200'
                }`}
              >
                ★
              </button>
            ))}
            {response && (
              <span className="ml-3 text-sm text-gray-600 self-center">
                ({response}/5)
              </span>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  // Show success message after submission
  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto text-center py-8">
        <Card>
          <CheckCircle className="h-16 w-16 mx-auto mb-6 text-green-500" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Thank You!</h2>
          <p className="text-gray-600 mb-6">
            Your feedback has been submitted successfully. We appreciate your time and input.
          </p>
          <div className="space-x-4">
            <Button onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
            <Button variant="secondary" onClick={() => navigate('/submit-feedback')}>
              Submit Another Form
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Form Header */}
      <Card>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{form.title}</h1>
          <p className="text-gray-600 mb-4">{form.description}</p>
          <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
            <span>{form.questions.length} questions</span>
            <span>•</span>
            <span className="capitalize">{form.targetAudience}</span>
            {form.expiresAt && (
              <>
                <span>•</span>
                <span>Expires: {new Date(form.expiresAt).toLocaleDateString()}</span>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Feedback Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {form.questions.map((question, index) => (
          <Card key={question.id}>
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  {index + 1}. {question.text}
                  {question.required && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </h3>
                <span className="text-sm text-gray-500 capitalize bg-gray-100 px-2 py-1 rounded">
                  {question.type === 'text' ? 'Text' :
                   question.type === 'radio' ? 'Single Choice' :
                   question.type === 'checkbox' ? 'Multiple Choice' :
                   question.type === 'dropdown' ? 'Dropdown' :
                   question.type === 'rating' ? 'Rating' : question.type}
                </span>
              </div>
              
              {renderQuestion(question)}
              
              {errors[question.id] && (
                <p className="text-sm text-red-600">{errors[question.id]}</p>
              )}
            </div>
          </Card>
        ))}

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/dashboard')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={isLoading}
            className="flex items-center space-x-2"
          >
            <CheckCircle className="h-4 w-4" />
            <span>Submit Feedback</span>
          </Button>
        </div>
      </form>
    </div>
  );
};