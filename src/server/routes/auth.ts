import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const authController = new AuthController();

// Public routes
router.post('/register', (req, res) => authController.register(req, res));
router.post('/login', (req, res) => authController.login(req, res));
router.post('/refresh', (req, res) => authController.refreshToken(req, res));
router.post('/logout', (req, res) => authController.logout(req, res));

// Protected routes
router.get('/profile', authenticateToken, (req, res) => authController.getProfile(req, res));
router.put('/profile', authenticateToken, (req, res) => authController.updateProfile(req, res));
router.post('/change-password', authenticateToken, (req, res) => authController.changePassword(req, res));

// Development routes (remove in production)
if (process.env.NODE_ENV === 'development') {
  router.post('/create-test-user', (req, res) => authController.createTestUser(req, res));
  router.get('/users', (req, res) => authController.getAllUsers(req, res));
}

export default router;