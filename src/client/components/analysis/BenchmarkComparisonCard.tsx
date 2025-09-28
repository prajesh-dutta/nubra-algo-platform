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
  margin-bottom: 1.5rem;
`;

const CardTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const CardSubtitle = styled.p`
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
`;

const ComparisonGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const MetricComparison = styled.div`
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
`;

const MetricHeader = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 1rem;
`;

const MetricName = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin: 0;
`;

const ComparisonBars = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const MetricBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const BarLabel = styled.span`
  font-size: 0.75rem;
  color: #6b7280;
  min-width: 60px;
`;

const BarContainer = styled.div`
  flex: 1;
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
`;

const BarFill = styled.div<{ width: number; color: string }>`
  height: 100%;
  width: ${props => props.width}%;
  background: ${props => props.color};
  transition: width 0.3s ease;
`;

const BarValue = styled.span<{ positive?: boolean; negative?: boolean }>`
  font-size: 0.75rem;
  font-weight: 600;
  min-width: 50px;
  text-align: right;
  
  ${props => {
    if (props.positive) return 'color: #10b981;';
    if (props.negative) return 'color: #ef4444;';
    return 'color: #374151;';
  }}
`;

const InsightsSection = styled.div`
  margin-top: 2rem;
`;

const InsightsTitle = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1rem 0;
`;

const InsightsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const InsightItem = styled.div<{ type: 'positive' | 'negative' | 'neutral' }>`
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  line-height: 1.5;
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  
  ${props => {
    switch (props.type) {
      case 'positive':
        return `
          background: #d1fae5;
          color: #065f46;
          border-left: 4px solid #10b981;
        `;
      case 'negative':
        return `
          background: #fee2e2;
          color: #991b1b;
          border-left: 4px solid #ef4444;
        `;
      default:
        return `
          background: #f3f4f6;
          color: #374151;
          border-left: 4px solid #6b7280;
        `;
    }
  }}
`;

const InsightIcon = styled.span`
  font-size: 1rem;
  margin-top: 0.125rem;
`;

interface BenchmarkComparisonData {
  userMetrics: {
    totalReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
  };
  benchmarkMetrics: {
    totalReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
  };
  comparison: string[];
}

interface BenchmarkComparisonCardProps {
  comparison: BenchmarkComparisonData;
}

export const BenchmarkComparisonCard: React.FC<BenchmarkComparisonCardProps> = ({ 
  comparison 
}) => {
  const { userMetrics, benchmarkMetrics } = comparison;

  const getComparisonData = (userValue: number, benchmarkValue: number, isInverted = false) => {
    const maxValue = Math.max(Math.abs(userValue), Math.abs(benchmarkValue)) * 1.2;
    const userWidth = Math.abs(userValue) / maxValue * 100;
    const benchmarkWidth = Math.abs(benchmarkValue) / maxValue * 100;
    
    let userBetter: boolean;
    if (isInverted) {
      userBetter = userValue < benchmarkValue; // Lower is better (e.g., drawdown)
    } else {
      userBetter = userValue > benchmarkValue; // Higher is better
    }

    return {
      userWidth,
      benchmarkWidth,
      userColor: userBetter ? '#10b981' : '#ef4444',
      benchmarkColor: '#6b7280',
      userBetter
    };
  };

  const getInsightType = (insight: string): 'positive' | 'negative' | 'neutral' => {
    const lowerInsight = insight.toLowerCase();
    if (lowerInsight.includes('exceed') || lowerInsight.includes('good') || lowerInsight.includes('better') || lowerInsight.includes('lower drawdown')) {
      return 'positive';
    }
    if (lowerInsight.includes('below') || lowerInsight.includes('could be improved') || lowerInsight.includes('consider')) {
      return 'negative';
    }
    return 'neutral';
  };

  const getInsightIcon = (type: 'positive' | 'negative' | 'neutral'): string => {
    switch (type) {
      case 'positive':
        return '✅';
      case 'negative':
        return '⚠️';
      default:
        return 'ℹ️';
    }
  };

  const metrics = [
    {
      name: 'Total Return',
      user: userMetrics.totalReturn,
      benchmark: benchmarkMetrics.totalReturn,
      format: formatPercentage,
      isInverted: false
    },
    {
      name: 'Sharpe Ratio',
      user: userMetrics.sharpeRatio,
      benchmark: benchmarkMetrics.sharpeRatio,
      format: formatNumber,
      isInverted: false
    },
    {
      name: 'Max Drawdown',
      user: userMetrics.maxDrawdown,
      benchmark: benchmarkMetrics.maxDrawdown,
      format: formatPercentage,
      isInverted: true
    },
    {
      name: 'Win Rate',
      user: userMetrics.winRate,
      benchmark: benchmarkMetrics.winRate,
      format: formatPercentage,
      isInverted: false
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          📊 Benchmark Comparison
        </CardTitle>
        <CardSubtitle>
          See how your trading performance compares to market benchmarks and industry standards
        </CardSubtitle>
      </CardHeader>

      <ComparisonGrid>
        {metrics.map((metric, index) => {
          const compData = getComparisonData(metric.user, metric.benchmark, metric.isInverted);
          
          return (
            <MetricComparison key={index}>
              <MetricHeader>
                <MetricName>{metric.name}</MetricName>
              </MetricHeader>
              
              <ComparisonBars>
                <MetricBar>
                  <BarLabel>You</BarLabel>
                  <BarContainer>
                    <BarFill width={compData.userWidth} color={compData.userColor} />
                  </BarContainer>
                  <BarValue 
                    positive={compData.userBetter} 
                    negative={!compData.userBetter}
                  >
                    {metric.format(metric.user)}
                  </BarValue>
                </MetricBar>
                
                <MetricBar>
                  <BarLabel>Market</BarLabel>
                  <BarContainer>
                    <BarFill width={compData.benchmarkWidth} color={compData.benchmarkColor} />
                  </BarContainer>
                  <BarValue>
                    {metric.format(metric.benchmark)}
                  </BarValue>
                </MetricBar>
              </ComparisonBars>
            </MetricComparison>
          );
        })}
      </ComparisonGrid>

      <InsightsSection>
        <InsightsTitle>Key Insights</InsightsTitle>
        <InsightsList>
          {comparison.comparison.map((insight, index) => {
            const type = getInsightType(insight);
            return (
              <InsightItem key={index} type={type}>
                <InsightIcon>{getInsightIcon(type)}</InsightIcon>
                <span>{insight}</span>
              </InsightItem>
            );
          })}
        </InsightsList>
      </InsightsSection>
    </Card>
  );
};