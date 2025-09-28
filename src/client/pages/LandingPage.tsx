import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

const LandingContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
`;

const Header = styled.header`
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled.h1`
  font-size: 2rem;
  font-weight: bold;
  margin: 0;
`;

const Nav = styled.nav`
  display: flex;
  gap: 2rem;
  align-items: center;
`;

const NavLink = styled(Link)`
  color: white;
  text-decoration: none;
  font-weight: 500;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.8;
  }
`;

const Button = styled(Link)<{ variant?: 'primary' | 'secondary' }>`
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.2s;
  display: inline-block;
  
  ${props => props.variant === 'secondary' ? `
    background: transparent;
    border: 2px solid white;
    color: white;
    
    &:hover {
      background: white;
      color: #667eea;
    }
  ` : `
    background: white;
    color: #667eea;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    }
  `}
`;

const Hero = styled.section`
  text-align: center;
  padding: 4rem 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const HeroTitle = styled.h1`
  font-size: 3.5rem;
  font-weight: bold;
  margin-bottom: 1.5rem;
  line-height: 1.2;

  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const HeroSubtitle = styled.p`
  font-size: 1.25rem;
  margin-bottom: 3rem;
  opacity: 0.9;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

const CTAButtons = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 4rem;

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: center;
  }
`;

const Features = styled.section`
  padding: 4rem 2rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
`;

const FeaturesContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const FeaturesTitle = styled.h2`
  text-align: center;
  font-size: 2.5rem;
  margin-bottom: 3rem;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
`;

const FeatureCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  padding: 2rem;
  border-radius: 1rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-5px);
  }
`;

const FeatureIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
`;

const FeatureTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: 1rem;
`;

const FeatureDescription = styled.p`
  opacity: 0.9;
  line-height: 1.6;
`;

const Stats = styled.section`
  padding: 4rem 2rem;
  text-align: center;
`;

const StatsContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
`;

const StatCard = styled.div`
  padding: 2rem;
`;

const StatNumber = styled.div`
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 1.125rem;
  opacity: 0.9;
`;

const Footer = styled.footer`
  padding: 2rem;
  text-align: center;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  opacity: 0.8;
`;

const LandingPage: React.FC = () => {
  return (
    <LandingContainer>
      <Header>
        <Logo>Nubra</Logo>
        <Nav>
          <NavLink to="/login">Sign In</NavLink>
          <Button to="/register" variant="secondary">Get Started</Button>
        </Nav>
      </Header>

      <Hero>
        <HeroTitle>
          Transition from Manual to<br />
          Algorithmic Trading
        </HeroTitle>
        <HeroSubtitle>
          Bridge the gap between manual trading and algorithmic strategies with our intuitive platform. 
          Learn, build, and deploy trading algorithms with confidence and safety.
        </HeroSubtitle>
        <CTAButtons>
          <Button to="/register">Start Free Trial</Button>
          <Button to="/login" variant="secondary">Sign In</Button>
        </CTAButtons>
      </Hero>

      <Features>
        <FeaturesContainer>
          <FeaturesTitle>Why Choose Nubra?</FeaturesTitle>
          <FeaturesGrid>
            <FeatureCard>
              <FeatureIcon>📊</FeatureIcon>
              <FeatureTitle>Trading Analysis</FeatureTitle>
              <FeatureDescription>
                Analyze your manual trading patterns and discover automation opportunities 
                with our advanced pattern recognition system.
              </FeatureDescription>
            </FeatureCard>

            <FeatureCard>
              <FeatureIcon>🎯</FeatureIcon>
              <FeatureTitle>Smart Recommendations</FeatureTitle>
              <FeatureDescription>
                Get personalized algorithmic strategy recommendations based on your 
                trading behavior, risk profile, and performance goals.
              </FeatureDescription>
            </FeatureCard>

            <FeatureCard>
              <FeatureIcon>🛠️</FeatureIcon>
              <FeatureTitle>Visual Strategy Builder</FeatureTitle>
              <FeatureDescription>
                Build trading strategies with our intuitive drag-and-drop interface. 
                No coding required - just connect indicators, conditions, and actions.
              </FeatureDescription>
            </FeatureCard>

            <FeatureCard>
              <FeatureIcon>🎓</FeatureIcon>
              <FeatureTitle>Guided Learning</FeatureTitle>
              <FeatureDescription>
                Learn algorithmic trading concepts through interactive tutorials, 
                practice modes, and step-by-step guidance from experts.
              </FeatureDescription>
            </FeatureCard>

            <FeatureCard>
              <FeatureIcon>🛡️</FeatureIcon>
              <FeatureTitle>Risk Management</FeatureTitle>
              <FeatureDescription>
                Built-in safety mechanisms, real-time risk monitoring, and automatic 
                circuit breakers protect your capital while you learn.
              </FeatureDescription>
            </FeatureCard>

            <FeatureCard>
              <FeatureIcon>📱</FeatureIcon>
              <FeatureTitle>Mobile-First Design</FeatureTitle>
              <FeatureDescription>
                Access all features on any device with our responsive design. 
                Monitor and manage your strategies anywhere, anytime.
              </FeatureDescription>
            </FeatureCard>
          </FeaturesGrid>
        </FeaturesContainer>
      </Features>

      <Stats>
        <StatsContainer>
          <StatCard>
            <StatNumber>10,000+</StatNumber>
            <StatLabel>Active Traders</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>$50M+</StatNumber>
            <StatLabel>Assets Under Management</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>95%</StatNumber>
            <StatLabel>Success Rate</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>24/7</StatNumber>
            <StatLabel>Market Monitoring</StatLabel>
          </StatCard>
        </StatsContainer>
      </Stats>

      <Footer>
        <p>&copy; 2024 Nubra. All rights reserved. | Built for the future of trading.</p>
      </Footer>
    </LandingContainer>
  );
};

export default LandingPage;