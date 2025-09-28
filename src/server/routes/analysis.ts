import { Router } from 'express';
import { AnalysisController } from '../controllers/analysisController';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const router = Router();
const analysisController = new AnalysisController();

// All analysis routes require authentication or user ID parameter
router.get('/trading-patterns', optionalAuth, (req, res) => analysisController.getUserAnalysis(req, res));
router.get('/insights', optionalAuth, (req, res) => analysisController.getUserInsights(req, res));
router.get('/benchmark-comparison', optionalAuth, (req, res) => analysisController.getBenchmarkComparison(req, res));

// Protected routes (authentication required)
router.use(authenticateToken);
router.post('/refresh', (req, res) => analysisController.refreshAnalysis(req, res));

export default router;