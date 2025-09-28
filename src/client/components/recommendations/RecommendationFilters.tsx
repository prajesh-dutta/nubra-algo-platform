import React from 'react';
import styled from 'styled-components';

const FiltersContainer = styled.div`
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
`;

const FiltersHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const FiltersTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
`;

const ResultsCount = styled.span`
  font-size: 0.875rem;
  color: #6b7280;
`;

const FiltersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const FilterLabel = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
`;

const Select = styled.select`
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: white;
  cursor: pointer;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const RangeContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const RangeInput = styled.input`
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: #e5e7eb;
  outline: none;
  cursor: pointer;

  &::-webkit-slider-thumb {
    appearance: none;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #3b82f6;
    cursor: pointer;
    border: 2px solid white;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }

  &::-moz-range-thumb {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #3b82f6;
    cursor: pointer;
    border: 2px solid white;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
`;

const RangeValue = styled.span`
  font-size: 0.75rem;
  color: #6b7280;
  text-align: center;
`;

const ClearButton = styled.button`
  padding: 0.5rem 1rem;
  background: #f3f4f6;
  color: #374151;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #e5e7eb;
  }
`;

interface Filters {
  riskLevel: 'all' | 'low' | 'medium' | 'high';
  minMatchScore: number;
  sortBy: 'matchScore' | 'expectedReturn' | 'riskLevel';
  patternType?: string;
}

interface RecommendationFiltersProps {
  filters: Filters;
  onFilterChange: (filters: Partial<Filters>) => void;
  totalCount: number;
  filteredCount: number;
}

export const RecommendationFilters: React.FC<RecommendationFiltersProps> = ({
  filters,
  onFilterChange,
  totalCount,
  filteredCount
}) => {
  const handleRiskLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ riskLevel: e.target.value as Filters['riskLevel'] });
  };

  const handleSortByChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ sortBy: e.target.value as Filters['sortBy'] });
  };

  const handleMinMatchScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ minMatchScore: parseInt(e.target.value) });
  };

  const handleClearFilters = () => {
    onFilterChange({
      riskLevel: 'all',
      minMatchScore: 0,
      sortBy: 'matchScore'
    });
  };

  const hasActiveFilters = filters.riskLevel !== 'all' || filters.minMatchScore > 0;

  return (
    <FiltersContainer>
      <FiltersHeader>
        <FiltersTitle>Filter & Sort</FiltersTitle>
        <ResultsCount>
          Showing {filteredCount} of {totalCount} strategies
        </ResultsCount>
      </FiltersHeader>

      <FiltersGrid>
        <FilterGroup>
          <FilterLabel htmlFor="riskLevel">Risk Level</FilterLabel>
          <Select
            id="riskLevel"
            value={filters.riskLevel}
            onChange={handleRiskLevelChange}
          >
            <option value="all">All Risk Levels</option>
            <option value="low">Low Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="high">High Risk</option>
          </Select>
        </FilterGroup>

        <FilterGroup>
          <FilterLabel htmlFor="sortBy">Sort By</FilterLabel>
          <Select
            id="sortBy"
            value={filters.sortBy}
            onChange={handleSortByChange}
          >
            <option value="matchScore">Match Score</option>
            <option value="expectedReturn">Expected Return</option>
            <option value="riskLevel">Risk Level</option>
          </Select>
        </FilterGroup>

        <FilterGroup>
          <FilterLabel htmlFor="minMatchScore">
            Minimum Match Score: {filters.minMatchScore}%
          </FilterLabel>
          <RangeContainer>
            <RangeInput
              id="minMatchScore"
              type="range"
              min="0"
              max="100"
              step="10"
              value={filters.minMatchScore}
              onChange={handleMinMatchScoreChange}
            />
            <RangeValue>{filters.minMatchScore}% - 100%</RangeValue>
          </RangeContainer>
        </FilterGroup>

        {hasActiveFilters && (
          <FilterGroup>
            <FilterLabel>&nbsp;</FilterLabel>
            <ClearButton onClick={handleClearFilters}>
              Clear Filters
            </ClearButton>
          </FilterGroup>
        )}
      </FiltersGrid>
    </FiltersContainer>
  );
};