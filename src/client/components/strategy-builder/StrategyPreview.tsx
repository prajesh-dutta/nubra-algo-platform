import React, { useState } from 'react';
import styled from 'styled-components';
import { TradingStrategy } from '../../../shared/types';

const PreviewContainer = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
`;

const PreviewHeader = styled.div`
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
`;

const PreviewTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
`;

const TabContainer = styled.div`
  display: flex;
  border-bottom: 1px solid #e5e7eb;
`;

const Tab = styled.button<{ active: boolean }>`
  flex: 1;
  padding: 0.75rem 0.5rem;
  border: none;
  background: ${props => props.active ? '#f3f4f6' : 'transparent'};
  color: ${props => props.active ? '#1f2937' : '#6b7280'};
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #f9fafb;
  }
`;

const PreviewContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
`;

const StrategyInfo = styled.div`
  margin-bottom: 1.5rem;
`;

const InfoGroup = styled.div`
  margin-bottom: 1rem;
`;

const InfoLabel = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.25rem;
`;

const InfoInput = styled.input`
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

const InfoTextarea = styled.textarea`
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  min-height: 80px;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const ComponentSummary = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const SummarySection = styled.div`
  background: #f9fafb;
  border-radius: 0.5rem;
  padding: 1rem;
`;

const SummaryTitle = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin: 0 0 0.5rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const SummaryList = styled.ul`
  margin: 0;
  padding-left: 1rem;
  list-style: none;
`;

const SummaryItem = styled.li`
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
  position: relative;

  &:before {
    content: '•';
    color: #3b82f6;
    font-weight: bold;
    position: absolute;
    left: -1rem;
  }
`;

const ValidationSection = styled.div`
  margin-top: 1.5rem;
`;

const ValidationTitle = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin: 0 0 0.75rem 0;
`;

const ValidationItem = styled.div<{ valid: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-radius: 0.375rem;
  margin-bottom: 0.5rem;
  background: ${props => props.valid ? '#f0fdf4' : '#fef2f2'};
  border: 1px solid ${props => props.valid ? '#bbf7d0' : '#fecaca'};
`;

const ValidationIcon = styled.span<{ valid: boolean }>`
  color: ${props => props.valid ? '#16a34a' : '#dc2626'};
`;

const ValidationText = styled.span`
  font-size: 0.875rem;
  color: #374151;
`;

const CodePreview = styled.pre`
  background: #1f2937;
  color: #f9fafb;
  padding: 1rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  line-height: 1.5;
  overflow-x: auto;
  white-space: pre-wrap;
`;

interface StrategyPreviewProps {
  strategy: Partial<TradingStrategy>;
  selectedComponent: any;
  onUpdateStrategy: (strategy: Partial<TradingStrategy>) => void;
  onUpdateComponent: (type: 'indicator' | 'condition' | 'action' | 'riskControl', id: string, updates: any) => void;
}

export const StrategyPreview: React.FC<StrategyPreviewProps> = ({
  strategy,
  selectedComponent,
  onUpdateStrategy,
  onUpdateComponent
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'validation' | 'code'>('overview');

  const handleStrategyInfoChange = (field: string, value: string) => {
    onUpdateStrategy({
      ...strategy,
      [field]: value
    });
  };

  const validateStrategy = () => {
    const validations = [];
    const components = strategy.components || { indicators: [], conditions: [], actions: [], riskControls: [] };

    // Check for required components
    validations.push({
      valid: !!strategy.name && strategy.name.trim().length > 0,
      message: 'Strategy must have a name'
    });

    validations.push({
      valid: components.conditions.length > 0,
      message: 'Strategy must have at least one condition'
    });

    validations.push({
      valid: components.actions.length > 0,
      message: 'Strategy must have at least one action'
    });

    validations.push({
      valid: components.riskControls.length > 0,
      message: 'Strategy should have risk controls (recommended)'
    });

    // Check for logical consistency
    const hasBuyAction = components.actions.some((action: any) => action.type === 'buy');
    const hasSellAction = components.actions.some((action: any) => action.type === 'sell');
    
    validations.push({
      valid: hasBuyAction || hasSellAction,
      message: 'Strategy must have buy or sell actions'
    });

    return validations;
  };

  const generatePseudoCode = () => {
    const components = strategy.components || { indicators: [], conditions: [], actions: [], riskControls: [] };
    
    let code = `// ${strategy.name || 'Untitled Strategy'}\n`;
    code += `// ${strategy.description || 'No description'}\n\n`;

    // Indicators
    if (components.indicators.length > 0) {
      code += '// INDICATORS\n';
      components.indicators.forEach((indicator: any) => {
        code += `${indicator.name} = ${indicator.type}(${Object.entries(indicator.parameters || {})
          .map(([key, value]) => `${key}=${value}`)
          .join(', ')})\n`;
      });
      code += '\n';
    }

    // Conditions
    if (components.conditions.length > 0) {
      code += '// CONDITIONS\n';
      components.conditions.forEach((condition: any, index: number) => {
        code += `condition_${index + 1} = ${condition.type}(${Object.entries(condition.parameters || {})
          .map(([key, value]) => `${key}=${value}`)
          .join(', ')})\n`;
      });
      code += '\n';
    }

    // Trading Logic
    code += '// TRADING LOGIC\n';
    code += 'if (';
    if (components.conditions.length > 0) {
      code += components.conditions.map((_: any, index: number) => `condition_${index + 1}`).join(' AND ');
    } else {
      code += 'true';
    }
    code += ') {\n';

    // Actions
    components.actions.forEach((action: any) => {
      code += `  execute_${action.type}(${Object.entries(action.parameters || {})
        .map(([key, value]) => `${key}=${value}`)
        .join(', ')})\n`;
    });

    code += '}\n\n';

    // Risk Controls
    if (components.riskControls.length > 0) {
      code += '// RISK CONTROLS\n';
      components.riskControls.forEach((control: any) => {
        code += `apply_${control.type}(${Object.entries(control.parameters || {})
          .map(([key, value]) => `${key}=${value}`)
          .join(', ')})\n`;
      });
    }

    return code;
  };

  const validations = validateStrategy();
  const components = strategy.components || { indicators: [], conditions: [], actions: [], riskControls: [] };

  return (
    <PreviewContainer>
      <PreviewHeader>
        <PreviewTitle>Strategy Preview</PreviewTitle>
      </PreviewHeader>

      <TabContainer>
        <Tab active={activeTab === 'overview'} onClick={() => setActiveTab('overview')}>
          Overview
        </Tab>
        <Tab active={activeTab === 'validation'} onClick={() => setActiveTab('validation')}>
          Validation
        </Tab>
        <Tab active={activeTab === 'code'} onClick={() => setActiveTab('code')}>
          Code
        </Tab>
      </TabContainer>

      <PreviewContent>
        {activeTab === 'overview' && (
          <>
            <StrategyInfo>
              <InfoGroup>
                <InfoLabel htmlFor="strategyName">Strategy Name</InfoLabel>
                <InfoInput
                  id="strategyName"
                  type="text"
                  value={strategy.name || ''}
                  onChange={(e) => handleStrategyInfoChange('name', e.target.value)}
                  placeholder="Enter strategy name"
                />
              </InfoGroup>

              <InfoGroup>
                <InfoLabel htmlFor="strategyDescription">Description</InfoLabel>
                <InfoTextarea
                  id="strategyDescription"
                  value={strategy.description || ''}
                  onChange={(e) => handleStrategyInfoChange('description', e.target.value)}
                  placeholder="Describe your strategy..."
                />
              </InfoGroup>
            </StrategyInfo>

            <ComponentSummary>
              <SummarySection>
                <SummaryTitle>
                  📊 Indicators ({components.indicators.length})
                </SummaryTitle>
                <SummaryList>
                  {components.indicators.length > 0 ? (
                    components.indicators.map((indicator: any, index: number) => (
                      <SummaryItem key={index}>{indicator.name}</SummaryItem>
                    ))
                  ) : (
                    <SummaryItem>No indicators added</SummaryItem>
                  )}
                </SummaryList>
              </SummarySection>

              <SummarySection>
                <SummaryTitle>
                  🎯 Conditions ({components.conditions.length})
                </SummaryTitle>
                <SummaryList>
                  {components.conditions.length > 0 ? (
                    components.conditions.map((condition: any, index: number) => (
                      <SummaryItem key={index}>{condition.name}</SummaryItem>
                    ))
                  ) : (
                    <SummaryItem>No conditions added</SummaryItem>
                  )}
                </SummaryList>
              </SummarySection>

              <SummarySection>
                <SummaryTitle>
                  ⚡ Actions ({components.actions.length})
                </SummaryTitle>
                <SummaryList>
                  {components.actions.length > 0 ? (
                    components.actions.map((action: any, index: number) => (
                      <SummaryItem key={index}>{action.name}</SummaryItem>
                    ))
                  ) : (
                    <SummaryItem>No actions added</SummaryItem>
                  )}
                </SummaryList>
              </SummarySection>

              <SummarySection>
                <SummaryTitle>
                  🛡️ Risk Controls ({components.riskControls.length})
                </SummaryTitle>
                <SummaryList>
                  {components.riskControls.length > 0 ? (
                    components.riskControls.map((control: any, index: number) => (
                      <SummaryItem key={index}>{control.name}</SummaryItem>
                    ))
                  ) : (
                    <SummaryItem>No risk controls added</SummaryItem>
                  )}
                </SummaryList>
              </SummarySection>
            </ComponentSummary>
          </>
        )}

        {activeTab === 'validation' && (
          <ValidationSection>
            <ValidationTitle>Strategy Validation</ValidationTitle>
            {validations.map((validation, index) => (
              <ValidationItem key={index} valid={validation.valid}>
                <ValidationIcon valid={validation.valid}>
                  {validation.valid ? '✓' : '⚠'}
                </ValidationIcon>
                <ValidationText>{validation.message}</ValidationText>
              </ValidationItem>
            ))}
          </ValidationSection>
        )}

        {activeTab === 'code' && (
          <div>
            <ValidationTitle>Generated Pseudo Code</ValidationTitle>
            <CodePreview>{generatePseudoCode()}</CodePreview>
          </div>
        )}
      </PreviewContent>
    </PreviewContainer>
  );
};