import { Request, Response } from 'express';
import { TradingAnalysisService } from '../services/tradingAnalysisService';
import { createErrorResponse, createSuccessResponse } from '../../shared/utils/helpers';

const analysisService = new TradingAnalysisService();

export class AnalysisController {
  async getUserAnalysis(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.query.userId as string || req.user?.userId;
      
      if (!userId) {
        res.status(400).json(createErrorResponse('User ID is required'));
        return;
      }

      // Check if user has access to this analysis
      if (req.user?.userId !== userId && req.user?.role !== 'admin') {
        res.status(403).json(createErrorResponse('Access denied'));
        return;
      }

      const analysis = await analysisService.analyzeUserTradingPatterns(userId);
      res.json(createSuccessResponse(analysis));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get trading analysis';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async getUserInsights(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.query.userId as string || req.user?.userId;
      
      if (!userId) {
        res.status(400).json(createErrorResponse('User ID is required'));
        return;
      }

      // Check if user has access to this analysis
      if (req.user?.userId !== userId && req.user?.role !== 'admin') {
        res.status(403).json(createErrorResponse('Access denied'));
        return;
      }

      const insights = await analysisService.generateTradingInsights(userId);
      res.json(createSuccessResponse(insights));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get trading insights';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async getBenchmarkComparison(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.query.userId as string || req.user?.userId;
      
      if (!userId) {
        res.status(400).json(createErrorResponse('User ID is required'));
        return;
      }

      // Check if user has access to this analysis
      if (req.user?.userId !== userId && req.user?.role !== 'admin') {
        res.status(403).json(createErrorResponse('Access denied'));
        return;
      }

      const comparison = await analysisService.compareAgainstBenchmarks(userId);
      res.json(createSuccessResponse(comparison));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get benchmark comparison';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async refreshAnalysis(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('User not authenticated'));
        return;
      }

      // Force refresh analysis by re-running the analysis
      const analysis = await analysisService.analyzeUserTradingPatterns(req.user.userId);
      const insights = await analysisService.generateTradingInsights(req.user.userId);
      const comparison = await analysisService.compareAgainstBenchmarks(req.user.userId);

      const refreshedData = {
        analysis,
        insights,
        comparison,
        refreshedAt: new Date()
      };

      res.json(createSuccessResponse(refreshedData, 'Analysis refreshed successfully'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to refresh analysis';
      res.status(500).json(createErrorResponse(message));
    }
  }
}