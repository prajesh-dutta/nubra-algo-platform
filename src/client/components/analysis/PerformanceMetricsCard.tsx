import React from 'react';
import styled from 'styled-components';
import { formatPercentage, formatNumber } from '../../../shared/utils/helpers';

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

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const MetricItem = styled.div`
  text-align: center;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.5rem;
  border: 1px solid #f3f4f6;
`;

const MetricValue = styled.div<{ positive?: boolean; negative?: boolean }>`
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
  
  ${props => {
    if (props.positive) return 'color: #10b981;';
    if (props.negative) return 'color: #ef4444;';
    return 'color: #1f2937;';
  }}
`;

const MetricLabel = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
`;

const MetricDescription = styled.div`
  font-size: 0.75rem;
  color: #9ca3af;
  margin-top: 0.25rem;
  line-height: 1.3;
`;

const OverallScore = styled.div`
  margin-top: 1.5rem;
  padding: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 0.5rem;
  color: white;
  text-align: center;
`;

const ScoreValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
`;

const ScoreLabel = styled.div`
  font-size: 0.875rem;
  opacity: 0.9;
`;

interface PerformanceMetrics {
  totalReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
  winRate: number;
}

interface PerformanceMetricsCardProps {
  metrics: PerformanceMetrics;
}

export const PerformanceMetricsCard: React.FC<PerformanceMetricsCardProps> = ({ metrics }) => {
  // Calculate overall performance score (0-100)
  const calculateOverallScore = (): number => {
    let score = 0;
    
    // Return component (25 points max)
    if (metrics.totalReturn > 20) score += 25;
    else if (metrics.totalReturn > 10) score += 20;
    else if (metrics.totalReturn > 5) score += 15;
    else if (metrics.totalReturn > 0) score += 10;
    
    // Sharpe ratio component (25 points max)
    if (metrics.sharpeRatio > 2) score += 25;
    else if (metrics.sharpeRatio > 1.5) score += 20;
    else if (metrics.sharpeRatio > 1) score += 15;
    else if (metrics.sharpeRatio > 0.5) score += 10;
    else if (metrics.sharpeRatio > 0) score += 5;
    
    // Drawdown component (25 points max)
    if (metrics.maxDrawdown < 5) score += 25;
    else if (metrics.maxDrawdown < 10) score += 20;
    else if (metrics.maxDrawdown < 15) score += 15;
    else if (metrics.maxDrawdown < 25) score += 10;
    else if (metrics.maxDrawdown < 35) score += 5;
    
    // Win rate component (25 points max)
    if (metrics.winRate > 70) score += 25;
    else if (metrics.winRate > 60) score += 20;
    else if (metrics.winRate > 50) score += 15;
    else if (metrics.winRate > 40) score += 10;
    else if (metrics.winRate > 30) score += 5;
    
    return Math.min(score, 100);
  };

  const getScoreGrade = (score: number): string => {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B+';
    if (score >= 60) return 'B';
    if (score >= 50) return 'C+';
    if (score >= 40) return 'C';
    if (score >= 30) return 'D';
    return 'F';
  };

  const overallScore = calculateOverallScore();
  const grade = getScoreGrade(overallScore);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          📊 Performance Metrics
        </CardTitle>
      </CardHeader>

      <MetricsGrid>
        <MetricItem>
          <MetricValue positive={metrics.totalReturn > 0} negative={metrics.totalReturn < 0}>
            {formatPercentage(metrics.totalReturn)}
          </MetricValue>
          <MetricLabel>Total Return</MetricLabel>
          <MetricDescription>
            Overall profit/loss from your trading activity
          </MetricDescription>
        </MetricItem>

        <MetricItem>
          <MetricValue positive={metrics.sharpeRatio > 1} negative={metrics.sharpeRatio < 0}>
            {formatNumber(metrics.sharpeRatio)}
          </MetricValue>
          <MetricLabel>Sharpe Ratio</MetricLabel>
          <MetricDescription>
            Risk-adjusted return measure (higher is better)
          </MetricDescription>
        </MetricItem>

        <MetricItem>
          <MetricValue negative={metrics.maxDrawdown > 20} positive={metrics.maxDrawdown < 10}>
            {formatPercentage(metrics.maxDrawdown)}
          </MetricValue>
          <MetricLabel>Max Drawdown</MetricLabel>
          <MetricDescription>
            Largest peak-to-trough decline (lower is better)
          </MetricDescription>
        </MetricItem>

        <MetricItem>
          <MetricValue positive={metrics.winRate > 50} negative={metrics.winRate < 40}>
            {formatPercentage(metrics.winRate)}
          </MetricValue>
          <MetricLabel>Win Rate</MetricLabel>
          <MetricDescription>
            Percentage of profitable trades
          </MetricDescription>
        </MetricItem>
      </MetricsGrid>

      <OverallScore>
        <ScoreValue>{overallScore}/100 ({grade})</ScoreValue>
        <ScoreLabel>Overall Performance Score</ScoreLabel>
      </OverallScore>
    </Card>
  );
};