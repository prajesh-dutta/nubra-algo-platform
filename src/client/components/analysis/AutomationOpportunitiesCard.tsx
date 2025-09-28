import React, { useState } from 'react';
import styled from 'styled-components';
import { formatPercentage } from '../../../shared/utils/helpers';

const Card = styled.div`
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
`;

const CardTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ViewToggle = styled.div`
  display: flex;
  background: #f3f4f6;
  border-radius: 0.5rem;
  padding: 0.25rem;
`;

const ToggleButton = styled.button<{ active: boolean }>`
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  ${props => props.active ? `
    background: white;
    color: #1f2937;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  ` : `
    background: transparent;
    color: #6b7280;
    
    &:hover {
      color: #374151;
    }
  `}
`;

const OpportunityList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const OpportunityItem = styled.div`
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  transition: all 0.2s;
  cursor: pointer;

  &:hover {
    border-color: #3b82f6;
    box-shadow: 0 2px 4px rgba(59, 130, 246, 0.1);
  }
`;

const OpportunityHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
`;

const OpportunityType = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const TypeIcon = styled.span`
  font-size: 1.25rem;
`;

const TypeLabel = styled.span`
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  text-transform: capitalize;
`;

const ImprovementBadge = styled.div<{ level: 'low' | 'medium' | 'high' }>`
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  
  ${props => {
    switch (props.level) {
      case 'low':
        return `
          background: #fef3c7;
          color: #92400e;
        `;
      case 'medium':
        return `
          background: #dbeafe;
          color: #1e40af;
        `;
      case 'high':
        return `
          background: #d1fae5;
          color: #065f46;
        `;
    }
  }}
`;

const OpportunityDescription = styled.p`
  font-size: 0.875rem;
  color: #6b7280;
  line-height: 1.5;
  margin: 0;
`;

const ActionButton = styled.button`
  margin-top: 0.75rem;
  padding: 0.5rem 1rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #2563eb;
  }
`;

const SummaryView = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const SummaryCard = styled.div`
  text-align: center;
  padding: 1.5rem;
  background: #f9fafb;
  border-radius: 0.5rem;
  border: 1px solid #f3f4f6;
`;

const SummaryValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.25rem;
`;

const SummaryLabel = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 2rem;
  color: #6b7280;
  font-style: italic;
`;

interface AutomationOpportunity {
  patternType: string;
  description: string;
  potentialImprovement: number;
}

interface AutomationOpportunitiesCardProps {
  opportunities: AutomationOpportunity[];
}

export const AutomationOpportunitiesCard: React.FC<AutomationOpportunitiesCardProps> = ({ 
  opportunities 
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'summary'>('list');

  const getOpportunityIcon = (type: string): string => {
    switch (type.toLowerCase()) {
      case 'time_based':
        return '⏰';
      case 'instrument_focus':
        return '🎯';
      case 'hold_time_consistency':
        return '⏱️';
      case 'risk_management':
        return '🛡️';
      case 'technical_analysis':
        return '📊';
      case 'pattern_recognition':
        return '🔍';
      case 'volume_analysis':
        return '📈';
      default:
        return '🤖';
    }
  };

  const getImprovementLevel = (improvement: number): 'low' | 'medium' | 'high' => {
    if (improvement >= 20) return 'high';
    if (improvement >= 10) return 'medium';
    return 'low';
  };

  const formatPatternType = (type: string): string => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const handleCreateStrategy = (opportunity: AutomationOpportunity) => {
    // Navigate to strategy builder with opportunity context
    const params = new URLSearchParams({
      type: opportunity.patternType,
      improvement: opportunity.potentialImprovement.toString()
    });
    window.location.href = `/dashboard/builder?${params.toString()}`;
  };

  const totalImprovement = opportunities.reduce((sum, opp) => sum + opp.potentialImprovement, 0);
  const avgImprovement = opportunities.length > 0 ? totalImprovement / opportunities.length : 0;
  const highImpactCount = opportunities.filter(opp => opp.potentialImprovement >= 20).length;

  if (opportunities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            🤖 Automation Opportunities
          </CardTitle>
        </CardHeader>
        <EmptyState>
          No automation opportunities identified yet.<br />
          More trading data will help us find patterns to automate!
        </EmptyState>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          🤖 Automation Opportunities
        </CardTitle>
        <ViewToggle>
          <ToggleButton 
            active={viewMode === 'list'} 
            onClick={() => setViewMode('list')}
          >
            List
          </ToggleButton>
          <ToggleButton 
            active={viewMode === 'summary'} 
            onClick={() => setViewMode('summary')}
          >
            Summary
          </ToggleButton>
        </ViewToggle>
      </CardHeader>

      {viewMode === 'summary' ? (
        <SummaryView>
          <SummaryCard>
            <SummaryValue>{opportunities.length}</SummaryValue>
            <SummaryLabel>Opportunities Found</SummaryLabel>
          </SummaryCard>
          <SummaryCard>
            <SummaryValue>{formatPercentage(avgImprovement)}</SummaryValue>
            <SummaryLabel>Avg. Improvement</SummaryLabel>
          </SummaryCard>
          <SummaryCard>
            <SummaryValue>{highImpactCount}</SummaryValue>
            <SummaryLabel>High Impact</SummaryLabel>
          </SummaryCard>
          <SummaryCard>
            <SummaryValue>{formatPercentage(totalImprovement)}</SummaryValue>
            <SummaryLabel>Total Potential</SummaryLabel>
          </SummaryCard>
        </SummaryView>
      ) : (
        <OpportunityList>
          {opportunities.map((opportunity, index) => (
            <OpportunityItem key={index}>
              <OpportunityHeader>
                <OpportunityType>
                  <TypeIcon>{getOpportunityIcon(opportunity.patternType)}</TypeIcon>
                  <TypeLabel>{formatPatternType(opportunity.patternType)}</TypeLabel>
                </OpportunityType>
                <ImprovementBadge level={getImprovementLevel(opportunity.potentialImprovement)}>
                  +{formatPercentage(opportunity.potentialImprovement)} improvement
                </ImprovementBadge>
              </OpportunityHeader>
              <OpportunityDescription>
                {opportunity.description}
              </OpportunityDescription>
              <ActionButton onClick={() => handleCreateStrategy(opportunity)}>
                Create Strategy
              </ActionButton>
            </OpportunityItem>
          ))}
        </OpportunityList>
      )}
    </Card>
  );
};