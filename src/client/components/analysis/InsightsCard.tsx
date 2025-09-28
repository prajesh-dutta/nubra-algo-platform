import React, { useState } from 'react';
import styled from 'styled-components';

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

const TabContainer = styled.div`
  display: flex;
  background: #f3f4f6;
  border-radius: 0.5rem;
  padding: 0.25rem;
  margin-bottom: 1.5rem;
`;

const Tab = styled.button<{ active: boolean }>`
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  flex: 1;
  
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

const ContentSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const InsightItem = styled.div`
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.5rem;
  border-left: 4px solid #3b82f6;
`;

const InsightText = styled.p`
  font-size: 0.875rem;
  color: #374151;
  line-height: 1.6;
  margin: 0;
`;

const RecommendationItem = styled.div`
  padding: 1rem;
  background: #f0fdf4;
  border-radius: 0.5rem;
  border-left: 4px solid #10b981;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
`;

const RecommendationIcon = styled.span`
  font-size: 1.25rem;
  margin-top: 0.125rem;
`;

const RecommendationContent = styled.div`
  flex: 1;
`;

const RecommendationText = styled.p`
  font-size: 0.875rem;
  color: #065f46;
  line-height: 1.6;
  margin: 0 0 0.5rem 0;
`;

const ActionButton = styled.button`
  padding: 0.375rem 0.75rem;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #059669;
  }
`;

const RiskAssessmentCard = styled.div`
  padding: 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 0.75rem;
  color: white;
  text-align: center;
`;

const RiskTitle = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
`;

const RiskDescription = styled.p`
  font-size: 0.875rem;
  opacity: 0.9;
  line-height: 1.5;
  margin: 0;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 2rem;
  color: #6b7280;
  font-style: italic;
`;

interface InsightsData {
  insights: string[];
  recommendations: string[];
  riskAssessment: string;
}

interface InsightsCardProps {
  insights: InsightsData;
}

export const InsightsCard: React.FC<InsightsCardProps> = ({ insights }) => {
  const [activeTab, setActiveTab] = useState<'insights' | 'recommendations' | 'risk'>('insights');

  const handleTakeAction = (recommendation: string) => {
    // Determine action based on recommendation content
    if (recommendation.toLowerCase().includes('strategy')) {
      window.location.href = '/dashboard/strategies/recommendations';
    } else if (recommendation.toLowerCase().includes('risk') || recommendation.toLowerCase().includes('stop')) {
      window.location.href = '/dashboard/settings/risk';
    } else if (recommendation.toLowerCase().includes('position sizing')) {
      window.location.href = '/dashboard/builder?focus=position-sizing';
    } else {
      window.location.href = '/dashboard/builder';
    }
  };

  const getRecommendationIcon = (recommendation: string): string => {
    if (recommendation.toLowerCase().includes('strategy')) return '🎯';
    if (recommendation.toLowerCase().includes('risk')) return '🛡️';
    if (recommendation.toLowerCase().includes('position')) return '⚖️';
    if (recommendation.toLowerCase().includes('trend')) return '📈';
    if (recommendation.toLowerCase().includes('timing')) return '⏰';
    return '💡';
  };

  const hasData = insights.insights.length > 0 || 
                  insights.recommendations.length > 0 || 
                  insights.riskAssessment;

  if (!hasData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            💡 Trading Insights
          </CardTitle>
        </CardHeader>
        <EmptyState>
          No insights available yet.<br />
          Continue trading to generate personalized insights!
        </EmptyState>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          💡 Trading Insights
        </CardTitle>
      </CardHeader>

      <TabContainer>
        <Tab 
          active={activeTab === 'insights'} 
          onClick={() => setActiveTab('insights')}
        >
          Insights ({insights.insights.length})
        </Tab>
        <Tab 
          active={activeTab === 'recommendations'} 
          onClick={() => setActiveTab('recommendations')}
        >
          Recommendations ({insights.recommendations.length})
        </Tab>
        <Tab 
          active={activeTab === 'risk'} 
          onClick={() => setActiveTab('risk')}
        >
          Risk Profile
        </Tab>
      </TabContainer>

      <ContentSection>
        {activeTab === 'insights' && (
          <>
            {insights.insights.length > 0 ? (
              insights.insights.map((insight, index) => (
                <InsightItem key={index}>
                  <InsightText>{insight}</InsightText>
                </InsightItem>
              ))
            ) : (
              <EmptyState>No insights available</EmptyState>
            )}
          </>
        )}

        {activeTab === 'recommendations' && (
          <>
            {insights.recommendations.length > 0 ? (
              insights.recommendations.map((recommendation, index) => (
                <RecommendationItem key={index}>
                  <RecommendationIcon>
                    {getRecommendationIcon(recommendation)}
                  </RecommendationIcon>
                  <RecommendationContent>
                    <RecommendationText>{recommendation}</RecommendationText>
                    <ActionButton onClick={() => handleTakeAction(recommendation)}>
                      Take Action
                    </ActionButton>
                  </RecommendationContent>
                </RecommendationItem>
              ))
            ) : (
              <EmptyState>No recommendations available</EmptyState>
            )}
          </>
        )}

        {activeTab === 'risk' && (
          <RiskAssessmentCard>
            <RiskTitle>Your Risk Profile</RiskTitle>
            <RiskDescription>
              {insights.riskAssessment || 'Risk assessment not available'}
            </RiskDescription>
          </RiskAssessmentCard>
        )}
      </ContentSection>
    </Card>
  );
};