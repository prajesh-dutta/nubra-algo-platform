import React from 'react';
import styled from 'styled-components';
import { useDrop } from 'react-dnd';
import { TradingStrategy } from '../../../shared/types';
import { ComponentNode } from './ComponentNode';

const CanvasContainer = styled.div`
  flex: 1;
  position: relative;
  overflow: auto;
  background: #f9fafb;
`;

const DropZone = styled.div<{ isOver: boolean }>`
  min-height: 100%;
  padding: 2rem;
  background: ${props => props.isOver ? '#eff6ff' : 'transparent'};
  border: ${props => props.isOver ? '2px dashed #3b82f6' : '2px dashed transparent'};
  transition: all 0.2s;
`;

const StrategyFlow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  max-width: 800px;
  margin: 0 auto;
`;

const FlowSection = styled.div`
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #f3f4f6;
`;

const SectionIcon = styled.span`
  font-size: 1.25rem;
`;

const SectionTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
`;

const SectionDescription = styled.p`
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
`;

const ComponentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
`;

const EmptySection = styled.div`
  text-align: center;
  padding: 2rem;
  color: #9ca3af;
  font-style: italic;
  border: 2px dashed #e5e7eb;
  border-radius: 0.5rem;
`;

const FlowArrow = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 2rem;
  color: #6b7280;
  font-size: 1.5rem;
`;

interface StrategyCanvasProps {
  strategy: Partial<TradingStrategy>;
  selectedComponent: any;
  onSelectComponent: (component: any) => void;
  onUpdateComponent: (type: 'indicator' | 'condition' | 'action' | 'riskControl', id: string, updates: any) => void;
  onRemoveComponent: (type: 'indicator' | 'condition' | 'action' | 'riskControl', id: string) => void;
}

export const StrategyCanvas: React.FC<StrategyCanvasProps> = ({
  strategy,
  selectedComponent,
  onSelectComponent,
  onUpdateComponent,
  onRemoveComponent
}) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'component',
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }));

  const components = strategy.components || {
    indicators: [],
    conditions: [],
    actions: [],
    riskControls: []
  };

  const sections = [
    {
      key: 'indicators',
      title: 'Market Analysis',
      description: 'Technical indicators that analyze market data',
      icon: '📊',
      components: components.indicators,
      emptyText: 'Add indicators to analyze market conditions'
    },
    {
      key: 'conditions',
      title: 'Entry & Exit Conditions',
      description: 'Rules that trigger trading actions',
      icon: '🎯',
      components: components.conditions,
      emptyText: 'Add conditions to define when to trade'
    },
    {
      key: 'actions',
      title: 'Trading Actions',
      description: 'Orders and position management',
      icon: '⚡',
      components: components.actions,
      emptyText: 'Add actions to execute trades'
    },
    {
      key: 'riskControls',
      title: 'Risk Management',
      description: 'Safety mechanisms and position limits',
      icon: '🛡️',
      components: components.riskControls,
      emptyText: 'Add risk controls to protect your capital'
    }
  ];

  return (
    <CanvasContainer ref={drop}>
      <DropZone isOver={isOver}>
        <StrategyFlow>
          {sections.map((section, index) => (
            <React.Fragment key={section.key}>
              <FlowSection>
                <SectionHeader>
                  <SectionIcon>{section.icon}</SectionIcon>
                  <div>
                    <SectionTitle>{section.title}</SectionTitle>
                    <SectionDescription>{section.description}</SectionDescription>
                  </div>
                </SectionHeader>

                {section.components.length > 0 ? (
                  <ComponentGrid>
                    {section.components.map((component: any) => (
                      <ComponentNode
                        key={component.id}
                        component={component}
                        type={section.key as any}
                        isSelected={selectedComponent?.id === component.id}
                        onSelect={() => onSelectComponent(component)}
                        onUpdate={(updates) => onUpdateComponent(section.key as any, component.id, updates)}
                        onRemove={() => onRemoveComponent(section.key as any, component.id)}
                      />
                    ))}
                  </ComponentGrid>
                ) : (
                  <EmptySection>
                    {section.emptyText}
                  </EmptySection>
                )}
              </FlowSection>

              {index < sections.length - 1 && (
                <FlowArrow>
                  ↓
                </FlowArrow>
              )}
            </React.Fragment>
          ))}
        </StrategyFlow>
      </DropZone>
    </CanvasContainer>
  );
};