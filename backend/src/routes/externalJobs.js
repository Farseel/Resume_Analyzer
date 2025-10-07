import express from 'express';
import { verifyToken } from '../middleware/index.js';
import {
  searchExternalJobs,
  getExternalJobDetails,
  getJobSourceStats,
  testJobSourceConnections
} from '../controllers/externalJobsController.js';

const router = express.Router();

// Public routes for external job search (with optional auth for personalization)
router.get('/search', searchExternalJobs);
router.get('/job/:source/:jobId', getExternalJobDetails);

// Protected routes for management and stats
router.get('/stats', verifyToken, getJobSourceStats);
router.get('/test-connections', verifyToken, testJobSourceConnections);

export default router;