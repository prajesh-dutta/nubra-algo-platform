import React, { useState } from 'react';
import styled from 'styled-components';
import { TradingStrategy } from '../../../shared/types';
import { generateId } from '../../../shared/utils/helpers';
import { useAuth } from '../../hooks/useAuth';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 0.75rem;
  padding: 2rem;
  width: 500px;
  max-width: 90vw;
  max-height: 80vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  margin-bottom: 1.5rem;
`;

const ModalTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
`;

const ModalSubtitle = styled.p`
  color: #6b7280;
  margin: 0;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const FormLabel = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
`;

const FormInput = styled.input<{ hasError?: boolean }>`
  padding: 0.75rem;
  border: 1px solid ${props => props.hasError ? '#ef4444' : '#d1d5db'};
  border-radius: 0.375rem;
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: ${props => props.hasError ? '#ef4444' : '#3b82f6'};
    box-shadow: 0 0 0 3px ${props => props.hasError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'};
  }
`;

const FormTextarea = styled.textarea<{ hasError?: boolean }>`
  padding: 0.75rem;
  border: 1px solid ${props => props.hasError ? '#ef4444' : '#d1d5db'};
  border-radius: 0.375rem;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: ${props => props.hasError ? '#ef4444' : '#3b82f6'};
    box-shadow: 0 0 0 3px ${props => props.hasError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'};
  }
`;

const FormCheckbox = styled.input`
  margin-right: 0.5rem;
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  color: #374151;
  cursor: pointer;
`;

const ErrorMessage = styled.span`
  color: #ef4444;
  font-size: 0.875rem;
`;

const SuccessMessage = styled.div`
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #16a34a;
  padding: 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  margin-bottom: 1rem;
`;

const ModalActions = styled.div`
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary'; loading?: boolean }>`
  padding: 0.75rem 1.5rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: ${props => props.loading ? 'not-allowed' : 'pointer'};
  transition: background-color 0.2s;
  border: none;
  opacity: ${props => props.loading ? 0.7 : 1};

  ${props => props.variant === 'secondary' ? `
    background: #f3f4f6;
    color: #374151;
    &:hover { background: #e5e7eb; }
  ` : `
    background: #3b82f6;
    color: white;
    &:hover { background: #2563eb; }
  `}

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

interface SaveStrategyModalProps {
  strategy: Partial<TradingStrategy>;
  onSave: (strategy: TradingStrategy) => void;
  onCancel: () => void;
}

export const SaveStrategyModal: React.FC<SaveStrategyModalProps> = ({
  strategy,
  onSave,
  onCancel
}) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: strategy.name || '',
    description: strategy.description || '',
    isPublic: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Strategy name is required';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Strategy name must be at least 3 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Strategy description is required';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const strategyToSave: TradingStrategy = {
        strategyId: strategy.strategyId || generateId(),
        name: formData.name.trim(),
        description: formData.description.trim(),
        createdBy: user?.userId || '',
        isPublic: formData.isPublic,
        components: strategy.components || {
          indicators: [],
          conditions: [],
          actions: [],
          riskControls: []
        },
        backtestResults: strategy.backtestResults || [],
        livePerformance: strategy.livePerformance,
        status: 'draft',
        createdAt: strategy.createdAt || new Date(),
        updatedAt: new Date()
      };

      // Save strategy via API
      const response = await fetch('/api/strategies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify(strategyToSave)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save strategy');
      }

      const savedStrategy = await response.json();
      setSuccess(true);

      // Wait a moment to show success message, then call onSave
      setTimeout(() => {
        onSave(savedStrategy.data);
      }, 1500);

    } catch (error) {
      setErrors({
        general: error instanceof Error ? error.message : 'Failed to save strategy'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const value = e.target.type === 'checkbox' 
      ? (e.target as HTMLInputElement).checked 
      : e.target.value;

    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  if (success) {
    return (
      <ModalOverlay onClick={onCancel}>
        <ModalContent onClick={(e) => e.stopPropagation()}>
          <SuccessMessage>
            ✅ Strategy saved successfully! Redirecting...
          </SuccessMessage>
        </ModalContent>
      </ModalOverlay>
    );
  }

  return (
    <ModalOverlay onClick={onCancel}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Save Strategy</ModalTitle>
          <ModalSubtitle>
            Give your strategy a name and description to save it for future use.
          </ModalSubtitle>
        </ModalHeader>

        <Form onSubmit={handleSubmit}>
          {errors.general && (
            <ErrorMessage>{errors.general}</ErrorMessage>
          )}

          <FormGroup>
            <FormLabel htmlFor="strategyName">Strategy Name *</FormLabel>
            <FormInput
              id="strategyName"
              type="text"
              value={formData.name}
              onChange={handleInputChange('name')}
              hasError={!!errors.name}
              placeholder="e.g., RSI Mean Reversion Strategy"
              maxLength={100}
            />
            {errors.name && <ErrorMessage>{errors.name}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <FormLabel htmlFor="strategyDescription">Description *</FormLabel>
            <FormTextarea
              id="strategyDescription"
              value={formData.description}
              onChange={handleInputChange('description')}
              hasError={!!errors.description}
              placeholder="Describe how your strategy works, what conditions it uses, and when it trades..."
              maxLength={500}
            />
            {errors.description && <ErrorMessage>{errors.description}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <CheckboxLabel>
              <FormCheckbox
                type="checkbox"
                checked={formData.isPublic}
                onChange={handleInputChange('isPublic')}
              />
              Make this strategy public (others can view and copy it)
            </CheckboxLabel>
          </FormGroup>

          <ModalActions>
            <Button 
              type="button" 
              variant="secondary" 
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              loading={loading}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Strategy'}
            </Button>
          </ModalActions>
        </Form>
      </ModalContent>
    </ModalOverlay>
  );
};