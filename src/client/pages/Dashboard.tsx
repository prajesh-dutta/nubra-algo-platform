import React from 'react';
import { Routes, Route } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../hooks/useAuth';
import { TradingAnalysisDashboard } from '../components/analysis/TradingAnalysisDashboard';
import { StrategyRecommendations } from '../components/recommendations/StrategyRecommendations';
import { StrategyBuilder } from '../components/strategy-builder/StrategyBuilder';

const DashboardContainer = styled.div`
  min-height: 100vh;
  background: #f9fafb;
  display: flex;
`;

const Sidebar = styled.aside`
  width: 250px;
  background: white;
  border-right: 1px solid #e5e7eb;
  padding: 2rem 0;
`;

const SidebarHeader = styled.div`
  padding: 0 2rem 2rem;
  border-bottom: 1px solid #e5e7eb;
`;

const Logo = styled.h1`
  font-size: 1.5rem;
  font-weight: bold;
  color: #1f2937;
  margin: 0;
`;

const Nav = styled.nav`
  padding: 2rem 0;
`;

const NavItem = styled.div<{ active?: boolean }>`
  padding: 0.75rem 2rem;
  color: ${props => props.active ? '#3b82f6' : '#6b7280'};
  background: ${props => props.active ? '#eff6ff' : 'transparent'};
  border-right: ${props => props.active ? '3px solid #3b82f6' : 'none'};
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.75rem;

  &:hover {
    background: #f3f4f6;
    color: #374151;
  }
`;

const MainContent = styled.main`
  flex: 1;
  padding: 2rem;
`;

const Header = styled.header`
  background: white;
  padding: 1.5rem 2rem;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const HeaderTitle = styled.h1`
  font-size: 1.875rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
`;

const UserMenu = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const UserInfo = styled.div`
  text-align: right;
`;

const UserName = styled.div`
  font-weight: 500;
  color: #1f2937;
`;

const UserEmail = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
`;

const LogoutButton = styled.button`
  padding: 0.5rem 1rem;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #dc2626;
  }
`;

const ContentArea = styled.div`
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  min-height: 500px;
`;

const WelcomeCard = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  border-radius: 0.75rem;
  margin-bottom: 2rem;
`;

const WelcomeTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
`;

const WelcomeText = styled.p`
  opacity: 0.9;
  margin-bottom: 1.5rem;
`;

const GetStartedButton = styled.button`
  background: white;
  color: #667eea;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.375rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
`;

const QuickStats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
`;

const StatLabel = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.5rem;
`;

const StatValue = styled.div`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
`;

const ComingSoon = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #6b7280;
`;

const ComingSoonTitle = styled.h3`
  font-size: 1.25rem;
  margin-bottom: 1rem;
  color: #374151;
`;

const ComingSoonText = styled.p`
  margin-bottom: 2rem;
`;

// Dashboard Overview Component
const DashboardOverview: React.FC = () => {
  const { user } = useAuth();

  return (
    <>
      <WelcomeCard>
        <WelcomeTitle>Welcome to Nubra, {user?.email}!</WelcomeTitle>
        <WelcomeText>
          Ready to transition from manual to algorithmic trading? Let's start by analyzing your trading patterns.
        </WelcomeText>
        <GetStartedButton>
          Start Your Journey
        </GetStartedButton>
      </WelcomeCard>

      <QuickStats>
        <StatCard>
          <StatLabel>Trading Experience</StatLabel>
          <StatValue>Beginner</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Strategies Created</StatLabel>
          <StatValue>0</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Backtests Run</StatLabel>
          <StatValue>0</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Learning Progress</StatLabel>
          <StatValue>0%</StatValue>
        </StatCard>
      </QuickStats>

      <ComingSoon>
        <ComingSoonTitle>Your Trading Dashboard</ComingSoonTitle>
        <ComingSoonText>
          This is where you'll see your trading performance, active strategies, and market insights.
          More features are being built and will be available soon!
        </ComingSoonText>
      </ComingSoon>
    </>
  );
};

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = React.useState('overview');

  const handleLogout = async () => {
    await logout();
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'analysis', label: 'Trading Analysis', icon: '📈' },
    { id: 'strategies', label: 'Strategies', icon: '🎯' },
    { id: 'builder', label: 'Strategy Builder', icon: '🛠️' },
    { id: 'backtest', label: 'Backtesting', icon: '⏮️' },
    { id: 'live', label: 'Live Trading', icon: '🔴' },
    { id: 'performance', label: 'Performance', icon: '📊' },
    { id: 'community', label: 'Community', icon: '👥' },
    { id: 'learning', label: 'Learning Center', icon: '🎓' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <DashboardContainer>
      <Sidebar>
        <SidebarHeader>
          <Logo>Nubra</Logo>
        </SidebarHeader>
        <Nav>
          {navItems.map(item => (
            <NavItem
              key={item.id}
              active={activeSection === item.id}
              onClick={() => setActiveSection(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </NavItem>
          ))}
        </Nav>
      </Sidebar>

      <MainContent>
        <Header>
          <HeaderTitle>
            {navItems.find(item => item.id === activeSection)?.label || 'Dashboard'}
          </HeaderTitle>
          <UserMenu>
            <UserInfo>
              <UserName>Welcome back!</UserName>
              <UserEmail>{user?.email}</UserEmail>
            </UserInfo>
            <LogoutButton onClick={handleLogout}>
              Logout
            </LogoutButton>
          </UserMenu>
        </Header>

        <ContentArea>
          <Routes>
            <Route path="/" element={<DashboardOverview />} />
            <Route path="/analysis" element={<TradingAnalysisDashboard userId={user?.userId || ''} />} />
            <Route path="/strategies/recommendations" element={<StrategyRecommendations userId={user?.userId || ''} />} />
            <Route path="/builder" element={<StrategyBuilder />} />
            <Route path="/strategies" element={
              <ComingSoon>
                <ComingSoonTitle>Strategy Management</ComingSoonTitle>
                <ComingSoonText>
                  View and manage your algorithmic trading strategies.
                </ComingSoonText>
              </ComingSoon>
            } />
            <Route path="/backtest" element={
              <ComingSoon>
                <ComingSoonTitle>Backtesting</ComingSoonTitle>
                <ComingSoonText>
                  Test your strategies against historical market data.
                </ComingSoonText>
              </ComingSoon>
            } />
            <Route path="/live" element={
              <ComingSoon>
                <ComingSoonTitle>Live Trading</ComingSoonTitle>
                <ComingSoonText>
                  Deploy your strategies for live trading.
                </ComingSoonText>
              </ComingSoon>
            } />
            <Route path="/performance" element={
              <ComingSoon>
                <ComingSoonTitle>Performance Analytics</ComingSoonTitle>
                <ComingSoonText>
                  Detailed performance analysis and reporting.
                </ComingSoonText>
              </ComingSoon>
            } />
            <Route path="/community" element={
              <ComingSoon>
                <ComingSoonTitle>Community</ComingSoonTitle>
                <ComingSoonText>
                  Connect with other traders and share strategies.
                </ComingSoonText>
              </ComingSoon>
            } />
            <Route path="/learning" element={
              <ComingSoon>
                <ComingSoonTitle>Learning Center</ComingSoonTitle>
                <ComingSoonText>
                  Educational resources and tutorials.
                </ComingSoonText>
              </ComingSoon>
            } />
            <Route path="/settings" element={
              <ComingSoon>
                <ComingSoonTitle>Settings</ComingSoonTitle>
                <ComingSoonText>
                  Manage your account and trading preferences.
                </ComingSoonText>
              </ComingSoon>
            } />
            <Route path="*" element={<DashboardOverview />} />
          </Routes>
        </ContentArea>
      </MainContent>
    </DashboardContainer>
  );
};

export default Dashboard;