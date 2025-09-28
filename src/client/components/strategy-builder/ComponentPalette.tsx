import React, { useState } from 'react';
import styled from 'styled-components';
import { useDrag } from 'react-dnd';

const PaletteContainer = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
`;

const PaletteHeader = styled.div`
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
`;

const PaletteTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
`;

const CategoryTabs = styled.div`
  display: flex;
  border-bottom: 1px solid #e5e7eb;
`;

const CategoryTab = styled.button<{ active: boolean }>`
  flex: 1;
  padding: 0.75rem 0.5rem;
  border: none;
  background: ${props => props.active ? '#f3f4f6' : 'transparent'};
  color: ${props => props.active ? '#1f2937' : '#6b7280'};
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #f9fafb;
  }
`;

const ComponentList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
`;

const ComponentGroup = styled.div`
  margin-bottom: 1.5rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const GroupTitle = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin: 0 0 0.75rem 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const ComponentItem = styled.div`
  padding: 0.75rem;
  margin-bottom: 0.5rem;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  cursor: grab;
  transition: all 0.2s;

  &:hover {
    border-color: #3b82f6;
    box-shadow: 0 2px 4px rgba(59, 130, 246, 0.1);
  }

  &:active {
    cursor: grabbing;
  }
`;

const ComponentName = styled.div`
  font-size: 0.875rem;
  font-weight: 500;
  color: #1f2937;
  margin-bottom: 0.25rem;
`;

const ComponentDescription = styled.div`
  font-size: 0.75rem;
  color: #6b7280;
  line-height: 1.4;
`;

const ComponentIcon = styled.span`
  font-size: 1.25rem;
  margin-right: 0.5rem;
`;

interface DraggableComponentProps {
  component: any;
  type: string;
  onAdd: (type: string, component: any) => void;
}

const DraggableComponent: React.FC<DraggableComponentProps> = ({ component, type, onAdd }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'component',
    item: { component, componentType: type },
    end: (item, monitor) => {
      const dropResult = monitor.getDropResult();
      if (item && dropResult) {
        onAdd(type, component);
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  return (
    <ComponentItem
      ref={drag}
      style={{ opacity: isDragging ? 0.5 : 1 }}
      onClick={() => onAdd(type, component)}
    >
      <ComponentName>
        <ComponentIcon>{component.icon}</ComponentIcon>
        {component.name}
      </ComponentName>
      <ComponentDescription>{component.description}</ComponentDescription>
    </ComponentItem>
  );
};

interface ComponentPaletteProps {
  onAddComponent: (type: 'indicator' | 'condition' | 'action' | 'riskControl', component: any) => void;
}

export const ComponentPalette: React.FC<ComponentPaletteProps> = ({ onAddComponent }) => {
  const [activeCategory, setActiveCategory] = useState<'indicators' | 'conditions' | 'actions' | 'risk'>('indicators');

  const indicators = [
    {
      type: 'sma',
      name: 'Simple Moving Average',
      description: 'Average price over a specified period',
      icon: '📈',
      parameters: { period: 20 }
    },
    {
      type: 'ema',
      name: 'Exponential Moving Average',
      description: 'Weighted average giving more importance to recent prices',
      icon: '📊',
      parameters: { period: 12 }
    },
    {
      type: 'rsi',
      name: 'RSI',
      description: 'Relative Strength Index momentum oscillator',
      icon: '⚡',
      parameters: { period: 14, overbought: 70, oversold: 30 }
    },
    {
      type: 'macd',
      name: 'MACD',
      description: 'Moving Average Convergence Divergence',
      icon: '🌊',
      parameters: { fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 }
    },
    {
      type: 'bollinger',
      name: 'Bollinger Bands',
      description: 'Price channels based on standard deviation',
      icon: '📏',
      parameters: { period: 20, stdDev: 2 }
    },
    {
      type: 'stochastic',
      name: 'Stochastic Oscillator',
      description: 'Momentum indicator comparing closing price to price range',
      icon: '🎯',
      parameters: { kPeriod: 14, dPeriod: 3 }
    }
  ];

  const conditions = [
    {
      type: 'price_above',
      name: 'Price Above',
      description: 'Trigger when price is above a value or indicator',
      icon: '⬆️',
      parameters: { value: 100 }
    },
    {
      type: 'price_below',
      name: 'Price Below',
      description: 'Trigger when price is below a value or indicator',
      icon: '⬇️',
      parameters: { value: 100 }
    },
    {
      type: 'indicator_cross',
      name: 'Indicator Crossover',
      description: 'Trigger when one indicator crosses another',
      icon: '✂️',
      parameters: { indicator1: 'sma_fast', indicator2: 'sma_slow', direction: 'above' }
    },
    {
      type: 'volume_threshold',
      name: 'Volume Threshold',
      description: 'Trigger based on trading volume levels',
      icon: '📊',
      parameters: { threshold: 1000000, comparison: 'above' }
    },
    {
      type: 'time_condition',
      name: 'Time Condition',
      description: 'Trigger at specific times or time ranges',
      icon: '⏰',
      parameters: { startTime: '09:30', endTime: '16:00' }
    },
    {
      type: 'pattern_recognition',
      name: 'Pattern Recognition',
      description: 'Detect common chart patterns',
      icon: '🔍',
      parameters: { pattern: 'breakout', sensitivity: 0.8 }
    }
  ];

  const actions = [
    {
      type: 'buy',
      name: 'Buy Order',
      description: 'Execute a buy order',
      icon: '🟢',
      parameters: { quantity: 100, orderType: 'market' }
    },
    {
      type: 'sell',
      name: 'Sell Order',
      description: 'Execute a sell order',
      icon: '🔴',
      parameters: { quantity: 100, orderType: 'market' }
    },
    {
      type: 'stop_loss',
      name: 'Stop Loss',
      description: 'Set a stop loss order',
      icon: '🛑',
      parameters: { percentage: 5, trailingStop: false }
    },
    {
      type: 'take_profit',
      name: 'Take Profit',
      description: 'Set a take profit order',
      icon: '🎯',
      parameters: { percentage: 10, partialExit: false }
    },
    {
      type: 'scale_in',
      name: 'Scale In',
      description: 'Gradually increase position size',
      icon: '📈',
      parameters: { steps: 3, interval: 0.5 }
    },
    {
      type: 'scale_out',
      name: 'Scale Out',
      description: 'Gradually decrease position size',
      icon: '📉',
      parameters: { steps: 3, interval: 0.5 }
    }
  ];

  const riskControls = [
    {
      type: 'max_position_size',
      name: 'Max Position Size',
      description: 'Limit maximum position size',
      icon: '📏',
      parameters: { maxSize: 1000, unit: 'shares' }
    },
    {
      type: 'daily_loss_limit',
      name: 'Daily Loss Limit',
      description: 'Stop trading after daily loss threshold',
      icon: '🚫',
      parameters: { maxLoss: 500, unit: 'dollars' }
    },
    {
      type: 'correlation_limit',
      name: 'Correlation Limit',
      description: 'Limit correlated positions',
      icon: '🔗',
      parameters: { maxCorrelation: 0.7, maxPositions: 3 }
    },
    {
      type: 'volatility_filter',
      name: 'Volatility Filter',
      description: 'Adjust strategy based on market volatility',
      icon: '🌪️',
      parameters: { threshold: 0.2, action: 'reduce_size' }
    },
    {
      type: 'drawdown_protection',
      name: 'Drawdown Protection',
      description: 'Reduce risk during drawdown periods',
      icon: '🛡️',
      parameters: { maxDrawdown: 10, reduction: 0.5 }
    }
  ];

  const categories = [
    { key: 'indicators', label: 'Indicators', components: indicators },
    { key: 'conditions', label: 'Conditions', components: conditions },
    { key: 'actions', label: 'Actions', components: actions },
    { key: 'risk', label: 'Risk Controls', components: riskControls }
  ];

  const activeComponents = categories.find(cat => cat.key === activeCategory)?.components || [];

  return (
    <PaletteContainer>
      <PaletteHeader>
        <PaletteTitle>Component Palette</PaletteTitle>
      </PaletteHeader>

      <CategoryTabs>
        {categories.map(category => (
          <CategoryTab
            key={category.key}
            active={activeCategory === category.key}
            onClick={() => setActiveCategory(category.key as any)}
          >
            {category.label}
          </CategoryTab>
        ))}
      </CategoryTabs>

      <ComponentList>
        <ComponentGroup>
          <GroupTitle>{categories.find(cat => cat.key === activeCategory)?.label}</GroupTitle>
          {activeComponents.map((component, index) => (
            <DraggableComponent
              key={index}
              component={component}
              type={activeCategory === 'risk' ? 'riskControl' : activeCategory.slice(0, -1)}
              onAdd={onAddComponent}
            />
          ))}
        </ComponentGroup>
      </ComponentList>
    </PaletteContainer>
  );
};