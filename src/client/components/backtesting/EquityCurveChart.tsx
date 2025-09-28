import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const ChartContainer = styled.div`
  position: relative;
  height: 400px;
  width: 100%;
`;

const ChartCanvas = styled.canvas`
  max-height: 400px;
`;

interface EquityCurveChartProps {
  equityCurve: { date: Date; value: number }[];
}

export const EquityCurveChart: React.FC<EquityCurveChartProps> = ({ equityCurve }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current || equityCurve.length === 0) return;

    // Destroy existing chart
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    // Prepare data
    const labels = equityCurve.map(point => point.date.toLocaleDateString());
    const data = equityCurve.map(point => point.value);
    const initialValue = equityCurve[0]?.value || 0;

    // Calculate returns for color coding
    const returns = equityCurve.map((point, index) => {
      if (index === 0) return 0;
      return ((point.value - equityCurve[index - 1].value) / equityCurve[index - 1].value) * 100;
    });

    // Create gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.3)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.05)');

    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Portfolio Value',
            data,
            borderColor: '#3b82f6',
            backgroundColor: gradient,
            borderWidth: 2,
            fill: true,
            tension: 0.1,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: '#3b82f6',
            pointHoverBorderColor: '#ffffff',
            pointHoverBorderWidth: 2,
          },
          {
            label: 'Initial Value',
            data: new Array(equityCurve.length).fill(initialValue),
            borderColor: '#6b7280',
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderDash: [5, 5],
            fill: false,
            pointRadius: 0,
            pointHoverRadius: 0,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          intersect: false,
          mode: 'index',
        },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              usePointStyle: true,
              padding: 20,
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleColor: '#ffffff',
            bodyColor: '#ffffff',
            borderColor: '#3b82f6',
            borderWidth: 1,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
              title: (context) => {
                const index = context[0].dataIndex;
                return equityCurve[index].date.toLocaleDateString('en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                });
              },
              label: (context) => {
                const value = context.parsed.y;
                const index = context.dataIndex;
                const returnValue = returns[index];
                const totalReturn = ((value - initialValue) / initialValue) * 100;
                
                return [
                  `Portfolio Value: $${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                  `Daily Return: ${returnValue.toFixed(2)}%`,
                  `Total Return: ${totalReturn.toFixed(2)}%`
                ];
              }
            }
          }
        },
        scales: {
          x: {
            display: true,
            title: {
              display: true,
              text: 'Date',
              color: '#6b7280',
              font: {
                size: 12,
                weight: '500'
              }
            },
            grid: {
              display: false
            },
            ticks: {
              color: '#6b7280',
              maxTicksLimit: 10,
              callback: function(value, index) {
                // Show every nth tick to avoid crowding
                const totalTicks = this.getLabelForValue ? labels.length : 0;
                const step = Math.ceil(totalTicks / 8);
                return index % step === 0 ? labels[index] : '';
              }
            }
          },
          y: {
            display: true,
            title: {
              display: true,
              text: 'Portfolio Value ($)',
              color: '#6b7280',
              font: {
                size: 12,
                weight: '500'
              }
            },
            grid: {
              color: '#f3f4f6',
              borderDash: [2, 2]
            },
            ticks: {
              color: '#6b7280',
              callback: function(value) {
                return '$' + Number(value).toLocaleString('en-US', {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                });
              }
            }
          }
        },
        elements: {
          point: {
            hoverRadius: 8
          }
        }
      }
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [equityCurve]);

  if (equityCurve.length === 0) {
    return (
      <ChartContainer>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '100%',
          color: '#6b7280',
          fontSize: '0.875rem'
        }}>
          No equity curve data available
        </div>
      </ChartContainer>
    );
  }

  return (
    <ChartContainer>
      <ChartCanvas ref={canvasRef} />
    </ChartContainer>
  );
};