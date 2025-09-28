import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import { Trade } from '../../../shared/types';
import { formatCurrency, formatPercentage } from '../../../shared/utils/helpers';

const Container = styled.div`
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
`;

const Header = styled.div`
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Title = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
`;

const FilterContainer = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
`;

const FilterSelect = styled.select`
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: white;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const StatsBar = styled.div`
  padding: 1rem 1.5rem;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
`;

const StatItem = styled.div`
  text-align: center;
`;

const StatValue = styled.div<{ positive?: boolean; negative?: boolean }>`
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  
  ${props => {
    if (props.positive) return 'color: #10b981;';
    if (props.negative) return 'color: #ef4444;';
    return 'color: #1f2937;';
  }}
`;

const StatLabel = styled.div`
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const TableContainer = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.thead`
  background: #f9fafb;
`;

const TableRow = styled.tr<{ profitable?: boolean }>`
  border-bottom: 1px solid #f3f4f6;
  transition: background-color 0.2s;

  &:hover {
    background: #f9fafb;
  }

  ${props => props.profitable !== undefined && `
    border-left: 3px solid ${props.profitable ? '#10b981' : '#ef4444'};
  `}
`;

const TableHeaderCell = styled.th`
  padding: 0.75rem 1rem;
  text-align: left;
  font-size: 0.75rem;
  font-weight: 600;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid #e5e7eb;
`;

const TableCell = styled.td`
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  color: #1f2937;
  white-space: nowrap;
`;

const StatusBadge = styled.span<{ status: string }>`
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 500;
  
  ${props => {
    switch (props.status) {
      case 'closed':
        return `
          background: #d1fae5;
          color: #065f46;
        `;
      case 'open':
        return `
          background: #dbeafe;
          color: #1e40af;
        `;
      default:
        return `
          background: #f3f4f6;
          color: #374151;
        `;
    }
  }}
`;

const PnLCell = styled(TableCell)<{ positive?: boolean; negative?: boolean }>`
  font-weight: 600;
  
  ${props => {
    if (props.positive) return 'color: #10b981;';
    if (props.negative) return 'color: #ef4444;';
    return 'color: #1f2937;';
  }}
`;

const Pagination = styled.div`
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: between;
  align-items: center;
  border-top: 1px solid #e5e7eb;
`;

const PaginationInfo = styled.span`
  font-size: 0.875rem;
  color: #6b7280;
`;

const PaginationButtons = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const PaginationButton = styled.button<{ active?: boolean }>`
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  background: ${props => props.active ? '#3b82f6' : 'white'};
  color: ${props => props.active ? 'white' : '#374151'};
  border-radius: 0.375rem;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.active ? '#2563eb' : '#f9fafb'};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

interface TradesListProps {
  trades: Trade[];
}

export const TradesList: React.FC<TradesListProps> = ({ trades }) => {
  const [filter, setFilter] = useState<'all' | 'profitable' | 'losing'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'pnl' | 'duration'>('date');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const filteredAndSortedTrades = useMemo(() => {
    let filtered = [...trades];

    // Apply filter
    if (filter === 'profitable') {
      filtered = filtered.filter(trade => (trade.pnl || 0) > 0);
    } else if (filter === 'losing') {
      filtered = filtered.filter(trade => (trade.pnl || 0) < 0);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.entryTime).getTime() - new Date(a.entryTime).getTime();
        case 'pnl':
          return (b.pnl || 0) - (a.pnl || 0);
        case 'duration':
          if (!a.exitTime || !b.exitTime) return 0;
          const aDuration = new Date(a.exitTime).getTime() - new Date(a.entryTime).getTime();
          const bDuration = new Date(b.exitTime).getTime() - new Date(b.entryTime).getTime();
          return bDuration - aDuration;
        default:
          return 0;
      }
    });

    return filtered;
  }, [trades, filter, sortBy]);

  const paginatedTrades = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedTrades.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedTrades, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedTrades.length / itemsPerPage);

  const calculateStats = () => {
    const closedTrades = trades.filter(trade => trade.status === 'closed' && trade.pnl !== undefined);
    const profitableTrades = closedTrades.filter(trade => (trade.pnl || 0) > 0);
    const losingTrades = closedTrades.filter(trade => (trade.pnl || 0) < 0);
    
    const totalPnL = closedTrades.reduce((sum, trade) => sum + (trade.pnl || 0), 0);
    const winRate = closedTrades.length > 0 ? (profitableTrades.length / closedTrades.length) * 100 : 0;
    const avgWin = profitableTrades.length > 0 
      ? profitableTrades.reduce((sum, trade) => sum + (trade.pnl || 0), 0) / profitableTrades.length 
      : 0;
    const avgLoss = losingTrades.length > 0 
      ? Math.abs(losingTrades.reduce((sum, trade) => sum + (trade.pnl || 0), 0) / losingTrades.length)
      : 0;

    return {
      totalTrades: closedTrades.length,
      totalPnL,
      winRate,
      avgWin,
      avgLoss,
      profitableTrades: profitableTrades.length,
      losingTrades: losingTrades.length
    };
  };

  const formatDuration = (entryTime: Date, exitTime?: Date): string => {
    if (!exitTime) return 'Open';
    
    const duration = new Date(exitTime).getTime() - new Date(entryTime).getTime();
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
      return `${days}d ${hours % 24}h`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      const minutes = Math.floor(duration / (1000 * 60));
      return `${minutes}m`;
    }
  };

  const stats = calculateStats();

  return (
    <Container>
      <Header>
        <Title>Trade History</Title>
        <FilterContainer>
          <FilterSelect value={filter} onChange={(e) => setFilter(e.target.value as any)}>
            <option value="all">All Trades</option>
            <option value="profitable">Profitable Only</option>
            <option value="losing">Losing Only</option>
          </FilterSelect>
          <FilterSelect value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
            <option value="date">Sort by Date</option>
            <option value="pnl">Sort by P&L</option>
            <option value="duration">Sort by Duration</option>
          </FilterSelect>
        </FilterContainer>
      </Header>

      <StatsBar>
        <StatItem>
          <StatValue>{stats.totalTrades}</StatValue>
          <StatLabel>Total Trades</StatLabel>
        </StatItem>
        <StatItem>
          <StatValue positive={stats.totalPnL > 0} negative={stats.totalPnL < 0}>
            {formatCurrency(stats.totalPnL)}
          </StatValue>
          <StatLabel>Total P&L</StatLabel>
        </StatItem>
        <StatItem>
          <StatValue positive={stats.winRate > 50}>
            {formatPercentage(stats.winRate)}
          </StatValue>
          <StatLabel>Win Rate</StatLabel>
        </StatItem>
        <StatItem>
          <StatValue positive={true}>
            {formatCurrency(stats.avgWin)}
          </StatValue>
          <StatLabel>Avg Win</StatLabel>
        </StatItem>
        <StatItem>
          <StatValue negative={true}>
            {formatCurrency(stats.avgLoss)}
          </StatValue>
          <StatLabel>Avg Loss</StatLabel>
        </StatItem>
      </StatsBar>

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Date</TableHeaderCell>
              <TableHeaderCell>Instrument</TableHeaderCell>
              <TableHeaderCell>Side</TableHeaderCell>
              <TableHeaderCell>Quantity</TableHeaderCell>
              <TableHeaderCell>Entry Price</TableHeaderCell>
              <TableHeaderCell>Exit Price</TableHeaderCell>
              <TableHeaderCell>Duration</TableHeaderCell>
              <TableHeaderCell>P&L</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <tbody>
            {paginatedTrades.map((trade) => (
              <TableRow 
                key={trade.tradeId} 
                profitable={trade.pnl !== undefined ? trade.pnl > 0 : undefined}
              >
                <TableCell>
                  {new Date(trade.entryTime).toLocaleDateString()}
                </TableCell>
                <TableCell>{trade.instrument}</TableCell>
                <TableCell>
                  <span style={{ 
                    color: trade.side === 'buy' ? '#10b981' : '#ef4444',
                    fontWeight: '500',
                    textTransform: 'uppercase'
                  }}>
                    {trade.side}
                  </span>
                </TableCell>
                <TableCell>{trade.quantity.toLocaleString()}</TableCell>
                <TableCell>{formatCurrency(trade.entryPrice)}</TableCell>
                <TableCell>
                  {trade.exitPrice ? formatCurrency(trade.exitPrice) : '-'}
                </TableCell>
                <TableCell>
                  {formatDuration(new Date(trade.entryTime), trade.exitTime ? new Date(trade.exitTime) : undefined)}
                </TableCell>
                <PnLCell 
                  positive={trade.pnl !== undefined && trade.pnl > 0}
                  negative={trade.pnl !== undefined && trade.pnl < 0}
                >
                  {trade.pnl !== undefined ? formatCurrency(trade.pnl) : '-'}
                </PnLCell>
                <TableCell>
                  <StatusBadge status={trade.status}>
                    {trade.status}
                  </StatusBadge>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </TableContainer>

      {totalPages > 1 && (
        <Pagination>
          <PaginationInfo>
            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredAndSortedTrades.length)} of {filteredAndSortedTrades.length} trades
          </PaginationInfo>
          <PaginationButtons>
            <PaginationButton 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </PaginationButton>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = i + 1;
              return (
                <PaginationButton
                  key={page}
                  active={currentPage === page}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </PaginationButton>
              );
            })}
            <PaginationButton 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </PaginationButton>
          </PaginationButtons>
        </Pagination>
      )}
    </Container>
  );
};