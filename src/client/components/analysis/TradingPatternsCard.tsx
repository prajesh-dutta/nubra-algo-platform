import React from 'react';
import styled from 'styled-components';
import { formatNumber } from '../../../shared/utils/helpers';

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
  justify-content: between;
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

const PatternSection = styled.div`
  margin-bottom: 1.5rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const TagContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
`;

const Tag = styled.span<{ variant?: 'primary' | 'secondary' | 'success' | 'warning' }>`
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 500;
  
  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background: #dbeafe;
          color: #1e40af;
        `;
      case 'success':
        return `
          background: #d1fae5;
          color: #065f46;
        `;
      case 'warning':
        return `
          background: #fef3c7;
          color: #92400e;
        `;
      default:
        return `
          background: #f3f4f6;
          color: #374151;
        `;
    }
  }}
`;

const MetricRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f3f4f6;

  &:last-child {
    border-bottom: none;
  }
`;

const MetricLabel = styled.span`
  font-size: 0.875rem;
  color: #6b7280;
`;

const MetricValue = styled.span`
  font-size: 0.875rem;
  font-weight: 600;
  color: #1f2937;
`;

const RiskIndicator = styled.div<{ level: 'low' | 'medium' | 'high' }>`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  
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

const EmptyState = styled.div`
  text-align: center;
  padding: 2rem;
  color: #6b7280;
  font-style: italic;
`;

interface TradingPatterns {
  frequentTimeframes: string[];
  commonInstruments: string[];
  averageHoldTime: number;
  riskTolerance: 'low' | 'medium' | 'high';
}

interface TradingPatternsCardProps {
  patterns: TradingPatterns;
}

export const TradingPatternsCard: React.FC<TradingPatternsCardProps> = ({ patterns }) => {
  const formatHoldTime = (hours: number): string => {
    if (hours < 1) {
      return `${Math.round(hours * 60)} minutes`;
    } else if (hours < 24) {
      return `${formatNumber(hours)} hours`;
    } else if (hours < 168) { // 1 week
      return `${formatNumber(hours / 24)} days`;
    } else {
      return `${formatNumber(hours / 168)} weeks`;
    }
  };

  const getTimeframeVariant = (timeframe: string) => {
    switch (timeframe.toLowerCase()) {
      case 'scalping':
        return 'warning';
      case 'intraday':
        return 'primary';
      case 'swing':
        return 'success';
      case 'position':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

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

  const hasPatterns = patterns.frequentTimeframes.length > 0 || 
                     patterns.commonInstruments.length > 0 || 
                     patterns.averageHoldTime > 0;

  if (!hasPatterns) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            🔍 Trading Patterns
          </CardTitle>
        </CardHeader>
        <EmptyState>
          Not enough trading data to identify patterns.<br />
          Continue trading to see your behavioral insights!
        </EmptyState>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          🔍 Trading Patterns
        </CardTitle>
      </CardHeader>

      {patterns.frequentTimeframes.length > 0 && (
        <PatternSection>
          <SectionTitle>Preferred Timeframes</SectionTitle>
          <TagContainer>
            {patterns.frequentTimeframes.map((timeframe, index) => (
              <Tag key={index} variant={getTimeframeVariant(timeframe)}>
                {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)}
              </Tag>
            ))}
          </TagContainer>
        </PatternSection>
      )}

      {patterns.commonInstruments.length > 0 && (
        <PatternSection>
          <SectionTitle>Most Traded Instruments</SectionTitle>
          <TagContainer>
            {patterns.commonInstruments.slice(0, 8).map((instrument, index) => (
              <Tag key={index} variant="primary">
                {instrument}
              </Tag>
            ))}
            {patterns.commonInstruments.length > 8 && (
              <Tag variant="secondary">
                +{patterns.commonInstruments.length - 8} more
              </Tag>
            )}
          </TagContainer>
        </PatternSection>
      )}

      <PatternSection>
        <SectionTitle>Trading Behavior</SectionTitle>
        
        <MetricRow>
          <MetricLabel>Average Hold Time</MetricLabel>
          <MetricValue>{formatHoldTime(patterns.averageHoldTime)}</MetricValue>
        </MetricRow>

        <MetricRow>
          <MetricLabel>Risk Tolerance</MetricLabel>
          <RiskIndicator level={patterns.riskTolerance}>
            {getRiskIcon(patterns.riskTolerance)}
            {patterns.riskTolerance.charAt(0).toUpperCase() + patterns.riskTolerance.slice(1)} Risk
          </RiskIndicator>
        </MetricRow>

        <MetricRow>
          <MetricLabel>Instrument Diversity</MetricLabel>
          <MetricValue>
            {patterns.commonInstruments.length} instruments
          </MetricValue>
        </MetricRow>

        <MetricRow>
          <MetricLabel>Trading Style</MetricLabel>
          <MetricValue>
            {patterns.frequentTimeframes.length > 0 
              ? patterns.frequentTimeframes[0].charAt(0).toUpperCase() + patterns.frequentTimeframes[0].slice(1)
              : 'Mixed'
            }
          </MetricValue>
        </MetricRow>
      </PatternSection>
    </Card>
  );
};