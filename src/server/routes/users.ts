import { Router } from 'express';
import { AnalysisController } from '../controllers/analysisController';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const router = Router();
const analysisController = new AnalysisController();

// User analysis endpoints (can be accessed with userId parameter or authentication)
router.get('/analysis', optionalAuth, (req, res) => analysisController.getUserAnalysis(req, res));
router.get('/insights', optionalAuth, (req, res) => analysisController.getUserInsights(req, res));
router.get('/benchmark-comparison', optionalAuth, (req, res) => analysisController.getBenchmarkComparison(req, res));

// Protected user routes
router.use(authenticateToken);

// User profile and settings would go here
// router.get('/profile', (req, res) => userController.getProfile(req, res));
// router.put('/profile', (req, res) => userController.updateProfile(req, res));

export default router;