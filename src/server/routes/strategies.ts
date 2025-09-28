import { Router } from 'express';
import { StrategyController } from '../controllers/strategyController';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const router = Router();
const strategyController = new StrategyController();

// Public routes (no authentication required)
router.get('/public', (req, res) => strategyController.getPublicStrategies(req, res));
router.get('/search', optionalAuth, (req, res) => strategyController.searchStrategies(req, res));

// Recommendation routes
router.get('/recommendations', (req, res) => strategyController.getRecommendations(req, res));
router.get('/recommendations/pattern', (req, res) => strategyController.getRecommendationsByPattern(req, res));

// Protected routes (authentication required)
router.use(authenticateToken);

// CRUD operations
router.post('/', (req, res) => strategyController.createStrategy(req, res));
router.get('/my', (req, res) => strategyController.getUserStrategies(req, res));
router.get('/stats', (req, res) => strategyController.getStrategyStats(req, res));
router.get('/:id', (req, res) => strategyController.getStrategy(req, res));
router.put('/:id', (req, res) => strategyController.updateStrategy(req, res));
router.delete('/:id', (req, res) => strategyController.deleteStrategy(req, res));

// Strategy operations
router.post('/:id/clone', (req, res) => strategyController.cloneStrategy(req, res));
router.post('/:id/backtest', (req, res) => strategyController.backtestStrategy(req, res));

export default router;