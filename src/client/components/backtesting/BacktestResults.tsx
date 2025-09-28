import React, { useState } from 'react';
import styled from 'styled-components';
import { BacktestResult } from '../../../shared/types';
import { formatPercentage, formatNumber, formatCurrency } from '../../../shared/utils/helpers';
import { EquityCurveChart } from './EquityCurveChart';
import { TradesList } from './TradesList';
import { MetricsComparison } from './MetricsComparison';

const ResultsContainer = styled.div`
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: #6b7280;
  font-size: 1.125rem;
`;

const TabContainer = styled.div`
  display: flex;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 2rem;
`;

const Tab = styled.button<{ active: boolean }>`
  padding: 1rem 1.5rem;
  border: none;
  background: ${props => props.active ? '#f3f4f6' : 'transparent'};
  color: ${props => props.active ? '#1f2937' : '#6b7280'};
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 2px solid ${props => props.active ? '#3b82f6' : 'transparent'};

  &:hover {
    background: #f9fafb;
  }
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const MetricCard = styled.div`
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
`;

const MetricValue = styled.div<{ positive?: boolean; negative?: boolean }>`
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  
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

const ChartContainer = styled.div`
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  margin-bottom: 2rem;
`;

const ChartTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1rem 0;
`;

const SummarySection = styled.div`
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  margin-bottom: 2rem;
`;

const SummaryTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1rem 0;
`;

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
`;

const SummaryItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f3f4f6;

  &:last-child {
    border-bottom: none;
  }
`;

const SummaryLabel = styled.span`
  font-size: 0.875rem;
  color: #6b7280;
`;

const SummaryValue = styled.span<{ positive?: boolean; negative?: boolean }>`
  font-size: 0.875rem;
  font-weight: 600;
  
  ${props => {
    if (props.positive) return 'color: #10b981;';
    if (props.negative) return 'color: #ef4444;';
    return 'color: #1f2937;';
  }}
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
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

interface BacktestResultsProps {
  result: BacktestResult;
  strategyName: string;
  onSaveStrategy?: () => void;
  onRunNewBacktest?: () => void;
}

export const BacktestResults: React.FC<BacktestResultsProps> = ({
  result,
  strategyName,
  onSaveStrategy,
  onRunNewBacktest
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'chart' | 'trades' | 'comparison'>('overview');

  const getPerformanceGrade = (metrics: any): string => {
    let score = 0;
    
    if (metrics.totalReturn > 20) score += 25;
    else if (metrics.totalReturn > 10) score += 20;
    else if (metrics.totalReturn > 5) score += 15;
    else if (metrics.totalReturn > 0) score += 10;
    
    if (metrics.sharpeRatio > 2) score += 25;
    else if (metrics.sharpeRatio > 1.5) score += 20;
    else if (metrics.sharpeRatio > 1) score += 15;
    else if (metrics.sharpeRatio > 0.5) score += 10;
    
    if (metrics.maxDrawdown < 5) score += 25;
    else if (metrics.maxDrawdown < 10) score += 20;
    else if (metrics.maxDrawdown < 15) score += 15;
    else if (metrics.maxDrawdown < 25) score += 10;
    
    if (metrics.winRate > 70) score += 25;
    else if (metrics.winRate > 60) score += 20;
    else if (metrics.winRate > 50) score += 15;
    else if (metrics.winRate > 40) score += 10;

    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B+';
    if (score >= 60) return 'B';
    if (score >= 50) return 'C+';
    if (score >= 40) return 'C';
    return 'D';
  };

  const grade = getPerformanceGrade(result.metrics);
  const periodDays = Math.ceil((result.period.end.getTime() - result.period.start.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <ResultsContainer>
      <Header>
        <Title>Backtest Results: {strategyName}</Title>
        <Subtitle>
          Period: {result.period.start.toLocaleDateString()} - {result.period.end.toLocaleDateString()} 
          ({periodDays} days)
        </Subtitle>
      </Header>

      <ActionButtons>
        <Button onClick={onSaveStrategy}>
          Save Strategy
        </Button>
        <Button onClick={onRunNewBacktest} variant="secondary">
          Run New Backtest
        </Button>
      </ActionButtons>

      <TabContainer>
        <Tab active={activeTab === 'overview'} onClick={() => setActiveTab('overview')}>
          Overview
        </Tab>
        <Tab active={activeTab === 'chart'} onClick={() => setActiveTab('chart')}>
          Equity Curve
        </Tab>
        <Tab active={activeTab === 'trades'} onClick={() => setActiveTab('trades')}>
          Trades ({result.trades.length})
        </Tab>
        <Tab active={activeTab === 'comparison'} onClick={() => setActiveTab('comparison')}>
          Benchmark Comparison
        </Tab>
      </TabContainer>

      {activeTab === 'overview' && (
        <>
          <MetricsGrid>
            <MetricCard>
              <MetricValue positive={result.metrics.totalReturn > 0} negative={result.metrics.totalReturn < 0}>
                {formatPercentage(result.metrics.totalReturn)}
              </MetricValue>
              <MetricLabel>Total Return</MetricLabel>
              <MetricDescription>
                Overall profit/loss from the strategy
              </MetricDescription>
            </MetricCard>

            <MetricCard>
              <MetricValue positive={result.metrics.annualizedReturn > 0}>
                {formatPercentage(result.metrics.annualizedReturn)}
              </MetricValue>
              <MetricLabel>Annualized Return</MetricLabel>
              <MetricDescription>
                Return adjusted for yearly performance
              </MetricDescription>
            </MetricCard>

            <MetricCard>
              <MetricValue positive={result.metrics.sharpeRatio > 1}>
                {formatNumber(result.metrics.sharpeRatio)}
              </MetricValue>
              <MetricLabel>Sharpe Ratio</MetricLabel>
              <MetricDescription>
                Risk-adjusted return measure
              </MetricDescription>
            </MetricCard>

            <MetricCard>
              <MetricValue positive={result.metrics.sortinoRatio > 1}>
                {formatNumber(result.metrics.sortinoRatio)}
              </MetricValue>
              <MetricLabel>Sortino Ratio</MetricLabel>
              <MetricDescription>
                Downside risk-adjusted return
              </MetricDescription>
            </MetricCard>

            <MetricCard>
              <MetricValue negative={result.metrics.maxDrawdown > 20} positive={result.metrics.maxDrawdown < 10}>
                {formatPercentage(result.metrics.maxDrawdown)}
              </MetricValue>
              <MetricLabel>Max Drawdown</MetricLabel>
              <MetricDescription>
                Largest peak-to-trough decline
              </MetricDescription>
            </MetricCard>

            <MetricCard>
              <MetricValue positive={result.metrics.winRate > 50}>
                {formatPercentage(result.metrics.winRate)}
              </MetricValue>
              <MetricLabel>Win Rate</MetricLabel>
              <MetricDescription>
                Percentage of profitable trades
              </MetricDescription>
            </MetricCard>

            <MetricCard>
              <MetricValue positive={result.metrics.profitFactor > 1.5}>
                {formatNumber(result.metrics.profitFactor)}
              </MetricValue>
              <MetricLabel>Profit Factor</MetricLabel>
              <MetricDescription>
                Ratio of gross profit to gross loss
              </MetricDescription>
            </MetricCard>

            <MetricCard>
              <MetricValue>
                {result.metrics.totalTrades}
              </MetricValue>
              <MetricLabel>Total Trades</MetricLabel>
              <MetricDescription>
                Number of completed trades
              </MetricDescription>
            </MetricCard>
          </MetricsGrid>

          <SummarySection>
            <SummaryTitle>Performance Summary (Grade: {grade})</SummaryTitle>
            <SummaryGrid>
              <div>
                <SummaryItem>
                  <SummaryLabel>Strategy Performance</SummaryLabel>
                  <SummaryValue positive={result.metrics.totalReturn > 0}>
                    {result.metrics.totalReturn > 0 ? 'Profitable' : 'Unprofitable'}
                  </SummaryValue>
                </SummaryItem>
                <SummaryItem>
                  <SummaryLabel>Risk Level</SummaryLabel>
                  <SummaryValue>
                    {result.metrics.maxDrawdown < 10 ? 'Low' : 
                     result.metrics.maxDrawdown < 20 ? 'Medium' : 'High'}
                  </SummaryValue>
                </SummaryItem>
                <SummaryItem>
                  <SummaryLabel>Consistency</SummaryLabel>
                  <SummaryValue positive={result.metrics.winRate > 60}>
                    {result.metrics.winRate > 60 ? 'High' : 
                     result.metrics.winRate > 40 ? 'Medium' : 'Low'}
                  </SummaryValue>
                </SummaryItem>
              </div>
              <div>
                <SummaryItem>
                  <SummaryLabel>Average Trade</SummaryLabel>
                  <SummaryValue>
                    {result.metrics.totalTrades > 0 
                      ? formatPercentage(result.metrics.totalReturn / result.metrics.totalTrades)
                      : '0%'
                    }
                  </SummaryValue>
                </SummaryItem>
                <SummaryItem>
                  <SummaryLabel>Trading Frequency</SummaryLabel>
                  <SummaryValue>
                    {(result.metrics.totalTrades / periodDays * 30).toFixed(1)} trades/month
                  </SummaryValue>
                </SummaryItem>
                <SummaryItem>
                  <SummaryLabel>Risk-Adjusted Performance</SummaryLabel>
                  <SummaryValue positive={result.metrics.sharpeRatio > 1}>
                    {result.metrics.sharpeRatio > 1.5 ? 'Excellent' :
                     result.metrics.sharpeRatio > 1 ? 'Good' :
                     result.metrics.sharpeRatio > 0.5 ? 'Fair' : 'Poor'}
                  </SummaryValue>
                </SummaryItem>
              </div>
            </SummaryGrid>
          </SummarySection>
        </>
      )}

      {activeTab === 'chart' && (
        <ChartContainer>
          <ChartTitle>Equity Curve</ChartTitle>
          <EquityCurveChart equityCurve={result.equityCurve} />
        </ChartContainer>
      )}

      {activeTab === 'trades' && (
        <TradesList trades={result.trades} />
      )}

      {activeTab === 'comparison' && (
        <MetricsComparison 
          strategyMetrics={result.metrics}
          benchmarkName="S&P 500"
        />
      )}
    </ResultsContainer>
  );
};