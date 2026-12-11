import express from 'express';
import { getNgoAnalytics, getNgoQuickStats } from '../Controller/ngoAnalyticsController.js';
import { protect, authorize } from '../Middleware/auth_middleware.js';

const router = express.Router();

// All routes are protected and require NGO role
router.use(protect);
router.use(authorize('ngo'));

// GET /api/analytics/ngo - Full NGO analytics
router.get('/ngo', getNgoAnalytics);

// GET /api/analytics/ngo/quick-stats - Quick stats for dashboard cards
router.get('/ngo/quick-stats', getNgoQuickStats);

export default router;