import React from 'react';
import styled, { keyframes } from 'styled-components';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const SpinnerContainer = styled.div<{ size: 'small' | 'medium' | 'large' }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 2rem;
  
  ${props => {
    switch (props.size) {
      case 'small':
        return 'min-height: 100px;';
      case 'large':
        return 'min-height: 300px;';
      default:
        return 'min-height: 200px;';
    }
  }}
`;

const Spinner = styled.div<{ size: 'small' | 'medium' | 'large' }>`
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
  
  ${props => {
    switch (props.size) {
      case 'small':
        return 'width: 24px; height: 24px; border-width: 2px;';
      case 'large':
        return 'width: 48px; height: 48px; border-width: 4px;';
      default:
        return 'width: 32px; height: 32px; border-width: 3px;';
    }
  }}
`;

const Message = styled.div<{ size: 'small' | 'medium' | 'large' }>`
  color: #6b7280;
  text-align: center;
  
  ${props => {
    switch (props.size) {
      case 'small':
        return 'font-size: 0.875rem;';
      case 'large':
        return 'font-size: 1.125rem;';
      default:
        return 'font-size: 1rem;';
    }
  }}
`;

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'medium', 
  message = 'Loading...' 
}) => {
  return (
    <SpinnerContainer size={size}>
      <Spinner size={size} />
      {message && <Message size={size}>{message}</Message>}
    </SpinnerContainer>
  );
};