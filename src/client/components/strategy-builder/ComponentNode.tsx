import React, { useState } from 'react';
import styled from 'styled-components';

const NodeContainer = styled.div<{ isSelected: boolean }>`
  background: white;
  border: 2px solid ${props => props.isSelected ? '#3b82f6' : '#e5e7eb'};
  border-radius: 0.5rem;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;

  &:hover {
    border-color: #3b82f6;
    box-shadow: 0 4px 6px rgba(59, 130, 246, 0.1);
  }
`;

const NodeHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
`;

const NodeTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const NodeIcon = styled.span`
  font-size: 1.25rem;
`;

const NodeName = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
`;

const NodeActions = styled.div`
  display: flex;
  gap: 0.25rem;
`;

const ActionButton = styled.button`
  width: 24px;
  height: 24px;
  border: none;
  background: #f3f4f6;
  border-radius: 0.25rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  transition: background-color 0.2s;

  &:hover {
    background: #e5e7eb;
  }

  &.edit:hover {
    background: #dbeafe;
    color: #1e40af;
  }

  &.delete:hover {
    background: #fee2e2;
    color: #dc2626;
  }
`;

const ParametersList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const ParameterItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.75rem;
`;

const ParameterLabel = styled.span`
  color: #6b7280;
  text-transform: capitalize;
`;

const ParameterValue = styled.span`
  color: #1f2937;
  font-weight: 500;
`;

const EditModal = styled.div`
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

const EditForm = styled.div`
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  width: 400px;
  max-width: 90vw;
  max-height: 80vh;
  overflow-y: auto;
`;

const FormTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1rem 0;
`;

const FormGroup = styled.div`
  margin-bottom: 1rem;
`;

const FormLabel = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.25rem;
`;

const FormInput = styled.input`
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const FormSelect = styled.select`
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: white;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const FormActions = styled.div`
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
`;

const FormButton = styled.button<{ variant?: 'primary' | 'secondary' }>`
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  border: none;

  ${props => props.variant === 'secondary' ? `
    background: #f3f4f6;
    color: #374151;
    &:hover { background: #e5e7eb; }
  ` : `
    background: #3b82f6;
    color: white;
    &:hover { background: #2563eb; }
  `}
`;

interface ComponentNodeProps {
  component: any;
  type: 'indicator' | 'condition' | 'action' | 'riskControl';
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: any) => void;
  onRemove: () => void;
}

export const ComponentNode: React.FC<ComponentNodeProps> = ({
  component,
  type,
  isSelected,
  onSelect,
  onUpdate,
  onRemove
}) => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editValues, setEditValues] = useState(component.parameters || {});

  const getComponentIcon = (componentType: string): string => {
    const iconMap: Record<string, string> = {
      // Indicators
      sma: '📈',
      ema: '📊',
      rsi: '⚡',
      macd: '🌊',
      bollinger: '📏',
      stochastic: '🎯',
      // Conditions
      price_above: '⬆️',
      price_below: '⬇️',
      indicator_cross: '✂️',
      volume_threshold: '📊',
      time_condition: '⏰',
      pattern_recognition: '🔍',
      // Actions
      buy: '🟢',
      sell: '🔴',
      stop_loss: '🛑',
      take_profit: '🎯',
      scale_in: '📈',
      scale_out: '📉',
      // Risk Controls
      max_position_size: '📏',
      daily_loss_limit: '🚫',
      correlation_limit: '🔗',
      volatility_filter: '🌪️',
      drawdown_protection: '🛡️'
    };
    return iconMap[componentType] || '⚙️';
  };

  const formatParameterValue = (key: string, value: any): string => {
    if (typeof value === 'number') {
      if (key.includes('percentage') || key.includes('percent')) {
        return `${value}%`;
      }
      if (key.includes('price') || key.includes('value') || key.includes('threshold')) {
        return `$${value}`;
      }
      return value.toString();
    }
    return String(value);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditValues(component.parameters || {});
    setShowEditModal(true);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to remove this component?')) {
      onRemove();
    }
  };

  const handleSaveEdit = () => {
    onUpdate({ parameters: editValues });
    setShowEditModal(false);
  };

  const handleCancelEdit = () => {
    setEditValues(component.parameters || {});
    setShowEditModal(false);
  };

  const renderParameterInput = (key: string, value: any) => {
    if (typeof value === 'boolean') {
      return (
        <FormSelect
          value={value.toString()}
          onChange={(e) => setEditValues(prev => ({ ...prev, [key]: e.target.value === 'true' }))}
        >
          <option value="true">True</option>
          <option value="false">False</option>
        </FormSelect>
      );
    }

    if (typeof value === 'number') {
      return (
        <FormInput
          type="number"
          value={value}
          onChange={(e) => setEditValues(prev => ({ ...prev, [key]: parseFloat(e.target.value) || 0 }))}
        />
      );
    }

    // Special cases for select inputs
    if (key === 'orderType') {
      return (
        <FormSelect
          value={value}
          onChange={(e) => setEditValues(prev => ({ ...prev, [key]: e.target.value }))}
        >
          <option value="market">Market</option>
          <option value="limit">Limit</option>
          <option value="stop">Stop</option>
        </FormSelect>
      );
    }

    if (key === 'direction') {
      return (
        <FormSelect
          value={value}
          onChange={(e) => setEditValues(prev => ({ ...prev, [key]: e.target.value }))}
        >
          <option value="above">Above</option>
          <option value="below">Below</option>
        </FormSelect>
      );
    }

    return (
      <FormInput
        type="text"
        value={value}
        onChange={(e) => setEditValues(prev => ({ ...prev, [key]: e.target.value }))}
      />
    );
  };

  return (
    <>
      <NodeContainer isSelected={isSelected} onClick={onSelect}>
        <NodeHeader>
          <NodeTitle>
            <NodeIcon>{getComponentIcon(component.type)}</NodeIcon>
            <NodeName>{component.name}</NodeName>
          </NodeTitle>
          <NodeActions>
            <ActionButton className="edit" onClick={handleEdit} title="Edit">
              ✏️
            </ActionButton>
            <ActionButton className="delete" onClick={handleDelete} title="Delete">
              🗑️
            </ActionButton>
          </NodeActions>
        </NodeHeader>

        <ParametersList>
          {Object.entries(component.parameters || {}).map(([key, value]) => (
            <ParameterItem key={key}>
              <ParameterLabel>{key.replace(/_/g, ' ')}</ParameterLabel>
              <ParameterValue>{formatParameterValue(key, value)}</ParameterValue>
            </ParameterItem>
          ))}
        </ParametersList>
      </NodeContainer>

      {showEditModal && (
        <EditModal onClick={handleCancelEdit}>
          <EditForm onClick={(e) => e.stopPropagation()}>
            <FormTitle>Edit {component.name}</FormTitle>
            
            {Object.entries(editValues).map(([key, value]) => (
              <FormGroup key={key}>
                <FormLabel>{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</FormLabel>
                {renderParameterInput(key, value)}
              </FormGroup>
            ))}

            <FormActions>
              <FormButton variant="secondary" onClick={handleCancelEdit}>
                Cancel
              </FormButton>
              <FormButton onClick={handleSaveEdit}>
                Save Changes
              </FormButton>
            </FormActions>
          </EditForm>
        </EditModal>
      )}
    </>
  );
};