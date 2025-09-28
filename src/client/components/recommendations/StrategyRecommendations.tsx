import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { StrategyRecommendation } from '../../../shared/types';
import { RecommendationCard } from './RecommendationCard';
import { RecommendationFilters } from './RecommendationFilters';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorMessage } from '../common/ErrorMessage';

const Container = styled.div`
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

const FiltersContainer = styled.div`
  margin-bottom: 2rem;
`;

const RecommendationsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #6b7280;
`;

const EmptyTitle = styled.h3`
  font-size: 1.25rem;
  margin-bottom: 1rem;
  color: #374151;
`;

const EmptyDescription = styled.p`
  margin-bottom: 2rem;
  line-height: 1.6;
`;

const ActionButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #2563eb;
  }
`;

const StatsBar = styled.div`
  display: flex;
  gap: 2rem;
  margin-bottom: 2rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 1rem;
  }
`;

const StatItem = styled.div`
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
`;

const StatLabel = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
`;

interface Filters {
  riskLevel: 'all' | 'low' | 'medium' | 'high';
  minMatchScore: number;
  sortBy: 'matchScore' | 'expectedReturn' | 'riskLevel';
  patternType?: string;
}

interface StrategyRecommendationsProps {
  userId: string;
  patternType?: string;
}

export const StrategyRecommendations: React.FC<StrategyRecommendationsProps> = ({ 
  userId, 
  patternType 
}) => {
  const [recommendations, setRecommendations] = useState<StrategyRecommendation[]>([]);
  const [filteredRecommendations, setFilteredRecommendations] = useState<StrategyRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({
    riskLevel: 'all',
    minMatchScore: 0,
    sortBy: 'matchScore',
    patternType
  });

  const fetchRecommendations = async () => {
    try {
      setError(null);
      setLoading(true);

      const endpoint = patternType 
        ? `/api/strategies/recommendations/pattern?userId=${userId}&patternType=${patternType}`
        : `/api/strategies/recommendations?userId=${userId}`;

      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error('Failed to fetch recommendations');
      }

      const data = await response.json();
      setRecommendations(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load recommendations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [userId, patternType]);

  useEffect(() => {
    applyFilters();
  }, [recommendations, filters]);

  const applyFilters = () => {
    let filtered = [...recommendations];

    // Filter by risk level
    if (filters.riskLevel !== 'all') {
      filtered = filtered.filter(rec => rec.riskLevel === filters.riskLevel);
    }

    // Filter by minimum match score
    filtered = filtered.filter(rec => rec.matchScore >= filters.minMatchScore);

    // Sort recommendations
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'expectedReturn':
          return b.expectedReturn - a.expectedReturn;
        case 'riskLevel':
          const riskOrder = { 'low': 1, 'medium': 2, 'high': 3 };
          return riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
        default:
          return b.matchScore - a.matchScore;
      }
    });

    setFilteredRecommendations(filtered);
  };

  const handleFilterChange = (newFilters: Partial<Filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleStrategySelect = (strategyId: string) => {
    // Navigate to strategy details or builder
    window.location.href = `/dashboard/strategies/${strategyId}`;
  };

  const handleCreateCustomStrategy = () => {
    const params = patternType ? `?patternType=${patternType}` : '';
    window.location.href = `/dashboard/builder${params}`;
  };

  const calculateStats = () => {
    const totalRecommendations = recommendations.length;
    const avgMatchScore = recommendations.length > 0 
      ? recommendations.reduce((sum, rec) => sum + rec.matchScore, 0) / recommendations.length 
      : 0;
    const highMatchCount = recommendations.filter(rec => rec.matchScore >= 80).length;
    const avgExpectedReturn = recommendations.length > 0
      ? recommendations.reduce((sum, rec) => sum + rec.expectedReturn, 0) / recommendations.length
      : 0;

    return {
      totalRecommendations,
      avgMatchScore: Math.round(avgMatchScore),
      highMatchCount,
      avgExpectedReturn: Math.round(avgExpectedReturn * 10) / 10
    };
  };

  if (loading) {
    return (
      <Container>
        <LoadingSpinner size="large" message="Finding the best strategies for you..." />
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <ErrorMessage 
          message={error} 
          onRetry={fetchRecommendations}
          retryText="Try Again"
        />
      </Container>
    );
  }

  const stats = calculateStats();

  return (
    <Container>
      <Header>
        <Title>
          {patternType ? 'Pattern-Based Strategy Recommendations' : 'Strategy Recommendations'}
        </Title>
        <Subtitle>
          {patternType 
            ? `Strategies optimized for your ${patternType.replace('_', ' ')} patterns`
            : 'Personalized algorithmic trading strategies based on your trading behavior'
          }
        </Subtitle>
      </Header>

      {recommendations.length > 0 && (
        <StatsBar>
          <StatItem>
            <StatValue>{stats.totalRecommendations}</StatValue>
            <StatLabel>Total Strategies</StatLabel>
          </StatItem>
          <StatItem>
            <StatValue>{stats.avgMatchScore}%</StatValue>
            <StatLabel>Avg Match Score</StatLabel>
          </StatItem>
          <StatItem>
            <StatValue>{stats.highMatchCount}</StatValue>
            <StatLabel>High Match (80%+)</StatLabel>
          </StatItem>
          <StatItem>
            <StatValue>{stats.avgExpectedReturn}%</StatValue>
            <StatLabel>Avg Expected Return</StatLabel>
          </StatItem>
        </StatsBar>
      )}

      <FiltersContainer>
        <RecommendationFilters 
          filters={filters}
          onFilterChange={handleFilterChange}
          totalCount={recommendations.length}
          filteredCount={filteredRecommendations.length}
        />
      </FiltersContainer>

      {filteredRecommendations.length > 0 ? (
        <RecommendationsGrid>
          {filteredRecommendations.map((recommendation) => (
            <RecommendationCard
              key={recommendation.strategyId}
              recommendation={recommendation}
              onSelect={() => handleStrategySelect(recommendation.strategyId)}
            />
          ))}
        </RecommendationsGrid>
      ) : recommendations.length > 0 ? (
        <EmptyState>
          <EmptyTitle>No strategies match your current filters</EmptyTitle>
          <EmptyDescription>
            Try adjusting your filters to see more recommendations, or create a custom strategy.
          </EmptyDescription>
          <ActionButton onClick={handleCreateCustomStrategy}>
            Create Custom Strategy
          </ActionButton>
        </EmptyState>
      ) : (
        <EmptyState>
          <EmptyTitle>No recommendations available yet</EmptyTitle>
          <EmptyDescription>
            We need more trading data to generate personalized recommendations. 
            Continue trading or try our strategy builder to create your first algorithmic strategy.
          </EmptyDescription>
          <ActionButton onClick={handleCreateCustomStrategy}>
            Build Your First Strategy
          </ActionButton>
        </EmptyState>
      )}
    </Container>
  );
};