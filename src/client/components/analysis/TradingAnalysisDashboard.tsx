import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { TradingAnalysis } from '../../../shared/types';
import { PerformanceMetricsCard } from './PerformanceMetricsCard';
import { TradingPatternsCard } from './TradingPatternsCard';
import { AutomationOpportunitiesCard } from './AutomationOpportunitiesCard';
import { InsightsCard } from './InsightsCard';
import { BenchmarkComparisonCard } from './BenchmarkComparisonCard';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorMessage } from '../common/ErrorMessage';

const DashboardContainer = styled.div`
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

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
`;

const FullWidthGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;

  @media (max-width: 640px) {
    flex-direction: column;
  }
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
    
    &:hover {
      background: #e5e7eb;
    }
  ` : `
    background: #3b82f6;
    color: white;
    
    &:hover {
      background: #2563eb;
    }
  `}

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const RefreshButton = styled(Button)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const LastUpdated = styled.div`
  color: #6b7280;
  font-size: 0.875rem;
  margin-bottom: 1rem;
`;

interface TradingAnalysisDashboardProps {
  userId: string;
}

export const TradingAnalysisDashboard: React.FC<TradingAnalysisDashboardProps> = ({ userId }) => {
  const [analysis, setAnalysis] = useState<TradingAnalysis | null>(null);
  const [insights, setInsights] = useState<any>(null);
  const [benchmarkComparison, setBenchmarkComparison] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalysisData = async () => {
    try {
      setError(null);
      
      // Fetch trading analysis
      const analysisResponse = await fetch(`/api/users/analysis?userId=${userId}`);
      if (!analysisResponse.ok) {
        throw new Error('Failed to fetch trading analysis');
      }
      const analysisData = await analysisResponse.json();
      setAnalysis(analysisData.data);

      // Fetch insights
      const insightsResponse = await fetch(`/api/users/insights?userId=${userId}`);
      if (!insightsResponse.ok) {
        throw new Error('Failed to fetch trading insights');
      }
      const insightsData = await insightsResponse.json();
      setInsights(insightsData.data);

      // Fetch benchmark comparison
      const benchmarkResponse = await fetch(`/api/users/benchmark-comparison?userId=${userId}`);
      if (!benchmarkResponse.ok) {
        throw new Error('Failed to fetch benchmark comparison');
      }
      const benchmarkData = await benchmarkResponse.json();
      setBenchmarkComparison(benchmarkData.data);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analysis data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalysisData();
  }, [userId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAnalysisData();
  };

  const handleGenerateStrategy = () => {
    // Navigate to strategy builder with analysis context
    window.location.href = '/dashboard/builder?fromAnalysis=true';
  };

  const handleViewRecommendations = () => {
    // Navigate to strategy recommendations
    window.location.href = '/dashboard/strategies/recommendations';
  };

  if (loading) {
    return (
      <DashboardContainer>
        <LoadingSpinner size="large" message="Analyzing your trading patterns..." />
      </DashboardContainer>
    );
  }

  if (error) {
    return (
      <DashboardContainer>
        <ErrorMessage 
          message={error} 
          onRetry={handleRefresh}
          retryText="Try Again"
        />
      </DashboardContainer>
    );
  }

  if (!analysis) {
    return (
      <DashboardContainer>
        <ErrorMessage 
          message="No trading data available for analysis. Start trading to see your patterns!"
          showRetry={false}
        />
      </DashboardContainer>
    );
  }

  return (
    <DashboardContainer>
      <Header>
        <Title>Trading Pattern Analysis</Title>
        <Subtitle>
          Discover your trading patterns and identify opportunities for algorithmic automation
        </Subtitle>
      </Header>

      <LastUpdated>
        Last updated: {new Date(analysis.analysisDate).toLocaleString()}
      </LastUpdated>

      <ActionButtons>
        <RefreshButton 
          onClick={handleRefresh} 
          disabled={refreshing}
          variant="secondary"
        >
          {refreshing ? '🔄' : '↻'} {refreshing ? 'Refreshing...' : 'Refresh Analysis'}
        </RefreshButton>
        <Button onClick={handleGenerateStrategy}>
          🛠️ Build Strategy from Patterns
        </Button>
        <Button onClick={handleViewRecommendations} variant="secondary">
          📊 View Strategy Recommendations
        </Button>
      </ActionButtons>

      <Grid>
        <PerformanceMetricsCard metrics={analysis.performanceMetrics} />
        <TradingPatternsCard patterns={analysis.tradingPatterns} />
      </Grid>

      <Grid>
        <AutomationOpportunitiesCard opportunities={analysis.automationOpportunities} />
        {insights && <InsightsCard insights={insights} />}
      </Grid>

      {benchmarkComparison && (
        <FullWidthGrid>
          <BenchmarkComparisonCard comparison={benchmarkComparison} />
        </FullWidthGrid>
      )}
    </DashboardContainer>
  );
};