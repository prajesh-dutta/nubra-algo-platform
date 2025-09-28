import React, { useState } from 'react';
import styled from 'styled-components';
import { StrategyRecommendation } from '../../../shared/types';
import { formatPercentage, formatNumber } from '../../../shared/utils/helpers';

const Card = styled.div`
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  transition: all 0.2s;
  cursor: pointer;

  &:hover {
    box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
    border-color: #3b82f6;
    transform: translateY(-2px);
  }
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const StrategyName = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  line-height: 1.4;
`;

const MatchScore = styled.div<{ score: number }>`
  padding: 0.375rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.875rem;
  font-weight: 600;
  text-align: center;
  min-width: 60px;
  
  ${props => {
    if (props.score >= 80) {
      return `
        background: #d1fae5;
        color: #065f46;
      `;
    } else if (props.score >= 60) {
      return `
        background: #dbeafe;
        color: #1e40af;
      `;
    } else {
      return `
        background: #fef3c7;
        color: #92400e;
      `;
    }
  }}
`;

const Description = styled.p`
  font-size: 0.875rem;
  color: #6b7280;
  line-height: 1.5;
  margin: 0 0 1rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
`;

const MetricItem = styled.div`
  text-align: center;
  padding: 0.75rem 0.5rem;
  background: #f9fafb;
  border-radius: 0.5rem;
`;

const MetricValue = styled.div<{ positive?: boolean; negative?: boolean }>`
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  
  ${props => {
    if (props.positive) return 'color: #10b981;';
    if (props.negative) return 'color: #ef4444;';
    return 'color: #1f2937;';
  }}
`;

const MetricLabel = styled.div`
  font-size: 0.75rem;
  color: #6b7280;
`;

const RiskBadge = styled.div<{ level: 'low' | 'medium' | 'high' }>`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 500;
  margin-bottom: 1rem;
  
  ${props => {
    switch (props.level) {
      case 'low':
        return `
          background: #d1fae5;
          color: #065f46;
        `;
      case 'medium':
        return `
          background: #fef3c7;
          color: #92400e;
        `;
      case 'high':
        return `
          background: #fee2e2;
          color: #991b1b;
        `;
    }
  }}
`;

const ReasonsSection = styled.div`
  margin-bottom: 1rem;
`;

const ReasonsToggle = styled.button`
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 0.25rem;

  &:hover {
    color: #2563eb;
  }
`;

const ReasonsList = styled.ul`
  margin: 0.75rem 0 0 0;
  padding-left: 1rem;
  list-style: none;
`;

const ReasonItem = styled.li`
  font-size: 0.875rem;
  color: #374151;
  margin-bottom: 0.25rem;
  position: relative;

  &:before {
    content: '✓';
    color: #10b981;
    font-weight: 600;
    position: absolute;
    left: -1rem;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.75rem;
`;

const PrimaryButton = styled.button`
  flex: 1;
  padding: 0.75rem 1rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #2563eb;
  }
`;

const SecondaryButton = styled.button`
  padding: 0.75rem 1rem;
  background: #f3f4f6;
  color: #374151;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #e5e7eb;
  }
`;

const BacktestInfo = styled.div`
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.5rem;
  font-style: italic;
`;

interface RecommendationCardProps {
  recommendation: StrategyRecommendation;
  onSelect: () => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({ 
  recommendation, 
  onSelect 
}) => {
  const [showReasons, setShowReasons] = useState(false);

  const getRiskIcon = (level: 'low' | 'medium' | 'high'): string => {
    switch (level) {
      case 'low':
        return '🛡️';
      case 'medium':
        return '⚖️';
      case 'high':
        return '🚀';
    }
  };

  const handleClone = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Navigate to strategy builder with this strategy as template
    window.location.href = `/dashboard/builder?clone=${recommendation.strategyId}`;
  };

  const handleViewDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Navigate to detailed strategy view
    window.location.href = `/dashboard/strategies/${recommendation.strategyId}/details`;
  };

  return (
    <Card onClick={onSelect}>
      <CardHeader>
        <StrategyName>{recommendation.name}</StrategyName>
        <MatchScore score={recommendation.matchScore}>
          {recommendation.matchScore}%
        </MatchScore>
      </CardHeader>

      <Description>{recommendation.description}</Description>

      <RiskBadge level={recommendation.riskLevel}>
        {getRiskIcon(recommendation.riskLevel)}
        {recommendation.riskLevel.charAt(0).toUpperCase() + recommendation.riskLevel.slice(1)} Risk
      </RiskBadge>

      <MetricsGrid>
        <MetricItem>
          <MetricValue positive={recommendation.expectedReturn > 0}>
            {formatPercentage(recommendation.expectedReturn)}
          </MetricValue>
          <MetricLabel>Expected Return</MetricLabel>
        </MetricItem>
        <MetricItem>
          <MetricValue positive={recommendation.backtestResults.sharpeRatio > 1}>
            {formatNumber(recommendation.backtestResults.sharpeRatio)}
          </MetricValue>
          <MetricLabel>Sharpe Ratio</MetricLabel>
        </MetricItem>
        <MetricItem>
          <MetricValue 
            positive={recommendation.backtestResults.maxDrawdown < 10}
            negative={recommendation.backtestResults.maxDrawdown > 20}
          >
            {formatPercentage(recommendation.backtestResults.maxDrawdown)}
          </MetricValue>
          <MetricLabel>Max Drawdown</MetricLabel>
        </MetricItem>
      </MetricsGrid>

      {recommendation.backtestResults.period !== 'No backtest data' && (
        <BacktestInfo>
          Backtest period: {recommendation.backtestResults.period}
        </BacktestInfo>
      )}

      <ReasonsSection>
        <ReasonsToggle onClick={(e) => {
          e.stopPropagation();
          setShowReasons(!showReasons);
        }}>
          Why this matches you {showReasons ? '▼' : '▶'}
        </ReasonsToggle>
        
        {showReasons && (
          <ReasonsList>
            {recommendation.reasonsForMatch.map((reason, index) => (
              <ReasonItem key={index}>{reason}</ReasonItem>
            ))}
          </ReasonsList>
        )}
      </ReasonsSection>

      <ActionButtons>
        <PrimaryButton onClick={onSelect}>
          Use This Strategy
        </PrimaryButton>
        <SecondaryButton onClick={handleClone}>
          Clone & Modify
        </SecondaryButton>
      </ActionButtons>
    </Card>
  );
};