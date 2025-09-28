import React from 'react';
import styled from 'styled-components';
import { formatPercentage, formatNumber } from '../../../shared/utils/helpers';

const Container = styled.div`
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
`;

const Title = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1.5rem 0;
`;

const ComparisonGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const MetricComparison = styled.div`
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
`;

const MetricHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const MetricName = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin: 0;
`;

const WinnerBadge = styled.span<{ winner: 'strategy' | 'benchmark' | 'tie' }>`
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
  
  ${props => {
    switch (props.winner) {
      case 'strategy':
        return `
          background: #d1fae5;
          color: #065f46;
        `;
      case 'benchmark':
        return `
          background: #fee2e2;
          color: #991b1b;
        `;
      default:
        return `
          background: #f3f4f6;
          color: #374151;
        `;
    }
  }}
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
  min-width: 70px;
`;

const BarContainer = styled.div`
  flex: 1;
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
`;

const BarFill = styled.div<{ width: number; color: string }>`
  height: 100%;
  width: ${props => props.width}%;
  background: ${props => props.color};
  transition: width 0.3s ease;
`;

const BarValue = styled.span<{ better?: boolean; worse?: boolean }>`
  font-size: 0.75rem;
  font-weight: 600;
  min-width: 60px;
  text-align: right;
  
  ${props => {
    if (props.better) return 'color: #10b981;';
    if (props.worse) return 'color: #ef4444;';
    return 'color: #374151;';
  }}
`;

const SummarySection = styled.div`
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
`;

const SummaryTitle = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1rem 0;
`;

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const SummaryCard = styled.div<{ type: 'positive' | 'negative' | 'neutral' }>`
  padding: 1rem;
  border-radius: 0.5rem;
  text-align: center;
  
  ${props => {
    switch (props.type) {
      case 'positive':
        return `
          background: #d1fae5;
          border: 1px solid #a7f3d0;
        `;
      case 'negative':
        return `
          background: #fee2e2;
          border: 1px solid #fecaca;
        `;
      default:
        return `
          background: #f3f4f6;
          border: 1px solid #e5e7eb;
        `;
    }
  }}
`;

const SummaryValue = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
  color: #1f2937;
`;

const SummaryLabel = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
`;

interface MetricsComparisonProps {
  strategyMetrics: {
    totalReturn: number;
    annualizedReturn: number;
    sharpeRatio: number;
    sortinoRatio: number;
    maxDrawdown: number;
    winRate: number;
    profitFactor: number;
    totalTrades: number;
  };
  benchmarkName: string;
}

export const MetricsComparison: React.FC<MetricsComparisonProps> = ({
  strategyMetrics,
  benchmarkName
}) => {
  // Mock benchmark data (in a real app, this would come from an API)
  const benchmarkMetrics = {
    totalReturn: 8.5,
    annualizedReturn: 8.5,
    sharpeRatio: 0.8,
    sortinoRatio: 1.1,
    maxDrawdown: 15.2,
    winRate: 45.0,
    profitFactor: 1.3,
    totalTrades: 0 // Benchmark doesn't have individual trades
  };

  const getComparisonData = (
    strategyValue: number,
    benchmarkValue: number,
    isInverted = false // For metrics where lower is better (like drawdown)
  ) => {
    const maxValue = Math.max(Math.abs(strategyValue), Math.abs(benchmarkValue)) * 1.2;
    const strategyWidth = Math.abs(strategyValue) / maxValue * 100;
    const benchmarkWidth = Math.abs(benchmarkValue) / maxValue * 100;
    
    let strategyBetter: boolean;
    if (isInverted) {
      strategyBetter = strategyValue < benchmarkValue;
    } else {
      strategyBetter = strategyValue > benchmarkValue;
    }

    return {
      strategyWidth,
      benchmarkWidth,
      strategyColor: strategyBetter ? '#10b981' : '#ef4444',
      benchmarkColor: '#6b7280',
      winner: Math.abs(strategyValue - benchmarkValue) < 0.1 ? 'tie' : 
              (strategyBetter ? 'strategy' : 'benchmark') as 'strategy' | 'benchmark' | 'tie'
    };
  };

  const getWinnerText = (winner: 'strategy' | 'benchmark' | 'tie'): string => {
    switch (winner) {
      case 'strategy':
        return 'Strategy Wins';
      case 'benchmark':
        return `${benchmarkName} Wins`;
      default:
        return 'Tie';
    }
  };

  const metrics = [
    {
      name: 'Total Return',
      strategy: strategyMetrics.totalReturn,
      benchmark: benchmarkMetrics.totalReturn,
      format: formatPercentage,
      isInverted: false
    },
    {
      name: 'Annualized Return',
      strategy: strategyMetrics.annualizedReturn,
      benchmark: benchmarkMetrics.annualizedReturn,
      format: formatPercentage,
      isInverted: false
    },
    {
      name: 'Sharpe Ratio',
      strategy: strategyMetrics.sharpeRatio,
      benchmark: benchmarkMetrics.sharpeRatio,
      format: formatNumber,
      isInverted: false
    },
    {
      name: 'Sortino Ratio',
      strategy: strategyMetrics.sortinoRatio,
      benchmark: benchmarkMetrics.sortinoRatio,
      format: formatNumber,
      isInverted: false
    },
    {
      name: 'Max Drawdown',
      strategy: strategyMetrics.maxDrawdown,
      benchmark: benchmarkMetrics.maxDrawdown,
      format: formatPercentage,
      isInverted: true
    },
    {
      name: 'Win Rate',
      strategy: strategyMetrics.winRate,
      benchmark: benchmarkMetrics.winRate,
      format: formatPercentage,
      isInverted: false
    }
  ];

  // Calculate overall performance score
  const strategyWins = metrics.filter(metric => {
    const comparison = getComparisonData(metric.strategy, metric.benchmark, metric.isInverted);
    return comparison.winner === 'strategy';
  }).length;

  const benchmarkWins = metrics.filter(metric => {
    const comparison = getComparisonData(metric.strategy, metric.benchmark, metric.isInverted);
    return comparison.winner === 'benchmark';
  }).length;

  const ties = metrics.length - strategyWins - benchmarkWins;

  return (
    <Container>
      <Title>Strategy vs {benchmarkName} Comparison</Title>
      
      <ComparisonGrid>
        {metrics.map((metric, index) => {
          const comparison = getComparisonData(metric.strategy, metric.benchmark, metric.isInverted);
          
          return (
            <MetricComparison key={index}>
              <MetricHeader>
                <MetricName>{metric.name}</MetricName>
                <WinnerBadge winner={comparison.winner}>
                  {getWinnerText(comparison.winner)}
                </WinnerBadge>
              </MetricHeader>
              
              <ComparisonBars>
                <MetricBar>
                  <BarLabel>Strategy</BarLabel>
                  <BarContainer>
                    <BarFill width={comparison.strategyWidth} color={comparison.strategyColor} />
                  </BarContainer>
                  <BarValue 
                    better={comparison.winner === 'strategy'} 
                    worse={comparison.winner === 'benchmark'}
                  >
                    {metric.format(metric.strategy)}
                  </BarValue>
                </MetricBar>
                
                <MetricBar>
                  <BarLabel>{benchmarkName}</BarLabel>
                  <BarContainer>
                    <BarFill width={comparison.benchmarkWidth} color={comparison.benchmarkColor} />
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

      <SummarySection>
        <SummaryTitle>Performance Summary</SummaryTitle>
        <SummaryGrid>
          <SummaryCard type={strategyWins > benchmarkWins ? 'positive' : strategyWins < benchmarkWins ? 'negative' : 'neutral'}>
            <SummaryValue>{strategyWins}</SummaryValue>
            <SummaryLabel>Strategy Wins</SummaryLabel>
          </SummaryCard>
          <SummaryCard type={benchmarkWins > strategyWins ? 'positive' : benchmarkWins < strategyWins ? 'negative' : 'neutral'}>
            <SummaryValue>{benchmarkWins}</SummaryValue>
            <SummaryLabel>{benchmarkName} Wins</SummaryLabel>
          </SummaryCard>
          <SummaryCard type="neutral">
            <SummaryValue>{ties}</SummaryValue>
            <SummaryLabel>Ties</SummaryLabel>
          </SummaryCard>
          <SummaryCard type={strategyWins > benchmarkWins ? 'positive' : strategyWins < benchmarkWins ? 'negative' : 'neutral'}>
            <SummaryValue>
              {strategyWins > benchmarkWins ? 'Outperforming' : 
               strategyWins < benchmarkWins ? 'Underperforming' : 'Matching'}
            </SummaryValue>
            <SummaryLabel>Overall Result</SummaryLabel>
          </SummaryCard>
        </SummaryGrid>
      </SummarySection>
    </Container>
  );
};