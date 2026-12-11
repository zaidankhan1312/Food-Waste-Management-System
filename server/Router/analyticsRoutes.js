import express from 'express';
import { getDonorAnalytics, getPlatformAnalytics } from '../Controller/analyticsController.js';
import { getNgoAnalytics, getNgoQuickStats } from '../Controller/ngoAnalyticsController.js'; // Add this import
import { protect, authorize } from '../Middleware/auth_middleware.js';

const router = express.Router();

// Apply protect middleware to all analytics routes
router.use(protect);

// Donor analytics route - accessible to both 'admin' and 'donor' roles
router.get('/donor', authorize('admin', 'donor'), getDonorAnalytics);

// NGO analytics route - accessible to both 'admin' and 'ngo' roles
router.get('/ngo', authorize('admin', 'ngo'), getNgoAnalytics);

// NGO quick stats route - accessible to both 'admin' and 'ngo' roles
router.get('/ngo/quick-stats', authorize('admin', 'ngo'), getNgoQuickStats);

// Admin platform analytics route - accessible only to 'admin' role
router.get('/platform', authorize('admin'), getPlatformAnalytics);

export default router;