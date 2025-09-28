import React, { useState, useCallback } from 'react';
import styled from 'styled-components';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TradingStrategy, IndicatorComponent, ConditionComponent, ActionComponent, RiskControlComponent } from '../../../shared/types';
import { ComponentPalette } from './ComponentPalette';
import { StrategyCanvas } from './StrategyCanvas';
import { StrategyPreview } from './StrategyPreview';
import { SaveStrategyModal } from './SaveStrategyModal';
import { generateId } from '../../../shared/utils/helpers';

const BuilderContainer = styled.div`
  display: flex;
  height: calc(100vh - 4rem);
  background: #f9fafb;
`;

const LeftPanel = styled.div`
  width: 300px;
  background: white;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
`;

const MainArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const RightPanel = styled.div`
  width: 350px;
  background: white;
  border-left: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: white;
`;

const Title = styled.h1`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
`;

const Subtitle = styled.p`
  color: #6b7280;
  margin: 0;
`;

const ActionBar = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  padding: 1rem 1.5rem;
  background: white;
  border-bottom: 1px solid #e5e7eb;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' | 'success' }>`
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;

  ${props => {
    switch (props.variant) {
      case 'success':
        return `
          background: #10b981;
          color: white;
          &:hover { background: #059669; }
        `;
      case 'secondary':
        return `
          background: #f3f4f6;
          color: #374151;
          &:hover { background: #e5e7eb; }
        `;
      default:
        return `
          background: #3b82f6;
          color: white;
          &:hover { background: #2563eb; }
        `;
    }
  }}

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const StatusIndicator = styled.div<{ valid: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: ${props => props.valid ? '#10b981' : '#ef4444'};
`;

interface StrategyBuilderProps {
  initialStrategy?: Partial<TradingStrategy>;
  onSave?: (strategy: TradingStrategy) => void;
}

export const StrategyBuilder: React.FC<StrategyBuilderProps> = ({ 
  initialStrategy, 
  onSave 
}) => {
  const [strategy, setStrategy] = useState<Partial<TradingStrategy>>({
    name: initialStrategy?.name || 'New Strategy',
    description: initialStrategy?.description || '',
    components: {
      indicators: initialStrategy?.components?.indicators || [],
      conditions: initialStrategy?.components?.conditions || [],
      actions: initialStrategy?.components?.actions || [],
      riskControls: initialStrategy?.components?.riskControls || []
    },
    status: 'draft',
    ...initialStrategy
  });

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState<any>(null);

  const addComponent = useCallback((
    type: 'indicator' | 'condition' | 'action' | 'riskControl',
    componentData: any
  ) => {
    const newComponent = {
      ...componentData,
      id: generateId()
    };

    setStrategy(prev => ({
      ...prev,
      components: {
        ...prev.components!,
        [`${type}s`]: [...(prev.components as any)[`${type}s`], newComponent]
      }
    }));
  }, []);

  const updateComponent = useCallback((
    type: 'indicator' | 'condition' | 'action' | 'riskControl',
    componentId: string,
    updates: any
  ) => {
    setStrategy(prev => ({
      ...prev,
      components: {
        ...prev.components!,
        [`${type}s`]: (prev.components as any)[`${type}s`].map((comp: any) =>
          comp.id === componentId ? { ...comp, ...updates } : comp
        )
      }
    }));
  }, []);

  const removeComponent = useCallback((
    type: 'indicator' | 'condition' | 'action' | 'riskControl',
    componentId: string
  ) => {
    setStrategy(prev => ({
      ...prev,
      components: {
        ...prev.components!,
        [`${type}s`]: (prev.components as any)[`${type}s`].filter((comp: any) => comp.id !== componentId)
      }
    }));
  }, []);

  const validateStrategy = (): boolean => {
    const components = strategy.components!;
    
    // Must have at least one condition and one action
    if (components.conditions.length === 0) return false;
    if (components.actions.length === 0) return false;
    
    // Must have a name
    if (!strategy.name || strategy.name.trim().length === 0) return false;
    
    return true;
  };

  const handleSave = () => {
    if (validateStrategy()) {
      setShowSaveModal(true);
    }
  };

  const handleBacktest = () => {
    if (validateStrategy()) {
      // Navigate to backtesting with current strategy
      const strategyData = encodeURIComponent(JSON.stringify(strategy));
      window.location.href = `/dashboard/backtest?strategy=${strategyData}`;
    }
  };

  const handleClear = () => {
    setStrategy({
      name: 'New Strategy',
      description: '',
      components: {
        indicators: [],
        conditions: [],
        actions: [],
        riskControls: []
      },
      status: 'draft'
    });
    setSelectedComponent(null);
  };

  const isValid = validateStrategy();
  const hasComponents = strategy.components && (
    strategy.components.indicators.length > 0 ||
    strategy.components.conditions.length > 0 ||
    strategy.components.actions.length > 0 ||
    strategy.components.riskControls.length > 0
  );

  return (
    <DndProvider backend={HTML5Backend}>
      <BuilderContainer>
        <LeftPanel>
          <ComponentPalette onAddComponent={addComponent} />
        </LeftPanel>

        <MainArea>
          <Header>
            <Title>Strategy Builder</Title>
            <Subtitle>
              Drag and drop components to build your algorithmic trading strategy
            </Subtitle>
          </Header>

          <ActionBar>
            <Button onClick={handleClear} variant="secondary">
              Clear All
            </Button>
            <Button onClick={handleBacktest} disabled={!isValid}>
              Backtest Strategy
            </Button>
            <Button onClick={handleSave} disabled={!isValid} variant="success">
              Save Strategy
            </Button>
            
            <StatusIndicator valid={isValid}>
              {isValid ? '✓' : '⚠'} 
              {isValid ? 'Strategy Valid' : 'Strategy Incomplete'}
            </StatusIndicator>
          </ActionBar>

          <StrategyCanvas
            strategy={strategy}
            selectedComponent={selectedComponent}
            onSelectComponent={setSelectedComponent}
            onUpdateComponent={updateComponent}
            onRemoveComponent={removeComponent}
          />
        </MainArea>

        <RightPanel>
          <StrategyPreview
            strategy={strategy}
            selectedComponent={selectedComponent}
            onUpdateStrategy={setStrategy}
            onUpdateComponent={updateComponent}
          />
        </RightPanel>

        {showSaveModal && (
          <SaveStrategyModal
            strategy={strategy}
            onSave={(savedStrategy) => {
              setShowSaveModal(false);
              onSave?.(savedStrategy);
            }}
            onCancel={() => setShowSaveModal(false)}
          />
        )}
      </BuilderContainer>
    </DndProvider>
  );
};