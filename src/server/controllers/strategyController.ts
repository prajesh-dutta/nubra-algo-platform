import { Request, Response } from 'express';
import { TradingStrategyRepository } from '../repositories/TradingStrategyRepository';
import { StrategyRecommendationService } from '../services/strategyRecommendationService';
import { BacktestingService } from '../services/backtestingService';
import { validateTradingStrategy } from '../../shared/utils/validation';
import { createErrorResponse, createSuccessResponse } from '../../shared/utils/helpers';

const strategyRepository = new TradingStrategyRepository();
const recommendationService = new StrategyRecommendationService();
const backtestingService = new BacktestingService();

export class StrategyController {
  async createStrategy(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('User not authenticated'));
        return;
      }

      // Validate request data
      const { error } = validateTradingStrategy(req.body);
      if (error) {
        res.status(400).json(createErrorResponse(error.details[0].message));
        return;
      }

      // Add user ID to strategy
      const strategyData = {
        ...req.body,
        createdBy: req.user.userId
      };

      const strategy = await strategyRepository.createStrategy(strategyData);
      res.status(201).json(createSuccessResponse(strategy, 'Strategy created successfully'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create strategy';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async getStrategy(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const strategy = await strategyRepository.getStrategy(id);

      if (!strategy) {
        res.status(404).json(createErrorResponse('Strategy not found'));
        return;
      }

      // Check if user has access to this strategy
      if (!strategy.isPublic && strategy.createdBy !== req.user?.userId) {
        res.status(403).json(createErrorResponse('Access denied'));
        return;
      }

      res.json(createSuccessResponse(strategy));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get strategy';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async updateStrategy(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('User not authenticated'));
        return;
      }

      const { id } = req.params;
      const strategy = await strategyRepository.getStrategy(id);

      if (!strategy) {
        res.status(404).json(createErrorResponse('Strategy not found'));
        return;
      }

      // Check if user owns this strategy
      if (strategy.createdBy !== req.user.userId) {
        res.status(403).json(createErrorResponse('Access denied'));
        return;
      }

      const updatedStrategy = await strategyRepository.updateStrategy(id, req.body);
      res.json(createSuccessResponse(updatedStrategy, 'Strategy updated successfully'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update strategy';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async deleteStrategy(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('User not authenticated'));
        return;
      }

      const { id } = req.params;
      const strategy = await strategyRepository.getStrategy(id);

      if (!strategy) {
        res.status(404).json(createErrorResponse('Strategy not found'));
        return;
      }

      // Check if user owns this strategy
      if (strategy.createdBy !== req.user.userId) {
        res.status(403).json(createErrorResponse('Access denied'));
        return;
      }

      await strategyRepository.delete(id);
      res.json(createSuccessResponse(null, 'Strategy deleted successfully'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete strategy';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async getUserStrategies(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('User not authenticated'));
        return;
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const strategies = await strategyRepository.getStrategiesByUser(req.user.userId, page, limit);
      res.json(createSuccessResponse(strategies));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get user strategies';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async getPublicStrategies(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const strategies = await strategyRepository.getPublicStrategies(page, limit);
      res.json(createSuccessResponse(strategies));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get public strategies';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async getRecommendations(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.query.userId as string || req.user?.userId;
      if (!userId) {
        res.status(400).json(createErrorResponse('User ID is required'));
        return;
      }

      const limit = parseInt(req.query.limit as string) || 10;
      const recommendations = await recommendationService.generateRecommendations(userId, limit);
      
      res.json(createSuccessResponse(recommendations));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get recommendations';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async getRecommendationsByPattern(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.query.userId as string || req.user?.userId;
      const patternType = req.query.patternType as string;

      if (!userId) {
        res.status(400).json(createErrorResponse('User ID is required'));
        return;
      }

      if (!patternType) {
        res.status(400).json(createErrorResponse('Pattern type is required'));
        return;
      }

      const limit = parseInt(req.query.limit as string) || 5;
      const recommendations = await recommendationService.getRecommendationsByPattern(userId, patternType, limit);
      
      res.json(createSuccessResponse(recommendations));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get pattern-based recommendations';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async cloneStrategy(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('User not authenticated'));
        return;
      }

      const { id } = req.params;
      const { name } = req.body;

      const clonedStrategy = await strategyRepository.cloneStrategy(id, req.user.userId, name);
      
      if (!clonedStrategy) {
        res.status(404).json(createErrorResponse('Strategy not found or cannot be cloned'));
        return;
      }

      res.status(201).json(createSuccessResponse(clonedStrategy, 'Strategy cloned successfully'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to clone strategy';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async backtestStrategy(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('User not authenticated'));
        return;
      }

      const { id } = req.params;
      const strategy = await strategyRepository.getStrategy(id);

      if (!strategy) {
        res.status(404).json(createErrorResponse('Strategy not found'));
        return;
      }

      // Check if user has access to this strategy
      if (!strategy.isPublic && strategy.createdBy !== req.user.userId) {
        res.status(403).json(createErrorResponse('Access denied'));
        return;
      }

      // Validate strategy for backtesting
      const validation = backtestingService.validateStrategy(strategy);
      if (!validation.valid) {
        res.status(400).json(createErrorResponse(`Strategy validation failed: ${validation.errors.join(', ')}`));
        return;
      }

      // Get backtest configuration from request or use defaults
      const config = {
        ...backtestingService.getDefaultConfig(),
        ...req.body.config
      };

      // Run backtest
      const result = await backtestingService.runBacktest(strategy, config);

      // Save backtest results to strategy
      await strategyRepository.addBacktestResults(id, [result]);

      res.json(createSuccessResponse(result, 'Backtest completed successfully'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to run backtest';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async searchStrategies(req: Request, res: Response): Promise<void> {
    try {
      const searchTerm = req.query.q as string;
      const userId = req.user?.userId;
      const includePublic = req.query.includePublic !== 'false';
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      if (!searchTerm) {
        res.status(400).json(createErrorResponse('Search term is required'));
        return;
      }

      const strategies = await strategyRepository.searchStrategies(
        searchTerm,
        userId,
        includePublic,
        page,
        limit
      );

      res.json(createSuccessResponse(strategies));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to search strategies';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async getStrategyStats(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const stats = await strategyRepository.getStrategyStats(userId);
      
      res.json(createSuccessResponse(stats));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get strategy stats';
      res.status(500).json(createErrorResponse(message));
    }
  }
}