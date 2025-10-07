import JobSourceManager from '../services/jobSources/JobSourceManager.js';
import { logger } from '../utils/logger.js';

/**
 * Initialize job sources on server startup
 */
export const initializeJobSources = async () => {
  try {
    const config = {
      indeed: {
        rateLimit: {
          requests: parseInt(process.env.INDEED_RATE_LIMIT_REQUESTS) || 100,
          period: parseInt(process.env.INDEED_RATE_LIMIT_PERIOD) || 86400000
        }
      },
      github: {
        rateLimit: {
          requests: parseInt(process.env.GITHUB_RATE_LIMIT_REQUESTS) || 60,
          period: parseInt(process.env.GITHUB_RATE_LIMIT_PERIOD) || 60000
        }
      }
    };

    await JobSourceManager.initialize(config);
    logger.info('Job sources initialized successfully');
    
  } catch (error) {
    logger.error('Failed to initialize job sources:', error);
    // Don't throw - allow server to start with limited functionality
  }
};

/**
 * Search for jobs using external sources
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
export const searchExternalJobs = async (req, res) => {
  try {
    const {
      keywords = [],
      location = '',
      jobType = '',
      experienceLevel = '',
      remote = false,
      salaryMin = null,
      limit = 10,
      sources = null
    } = req.query;

    // Build search criteria
    const criteria = {
      keywords: Array.isArray(keywords) ? keywords : [keywords].filter(Boolean),
      location,
      jobType,
      experienceLevel,
      remote: remote === 'true',
      limit: parseInt(limit) || 10
    };

    if (salaryMin) {
      criteria.salaryMin = parseInt(salaryMin);
    }

    // Search jobs
    const results = await JobSourceManager.searchJobs(
      criteria, 
      sources ? sources.split(',') : null
    );

    res.json({
      success: true,
      data: {
        ...results,
        searchCriteria: criteria
      }
    });

  } catch (error) {
    console.error('External job search error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search external job sources',
      error: error.message
    });
  }
};

/**
 * Get job details from external source
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
export const getExternalJobDetails = async (req, res) => {
  try {
    const { jobId, source } = req.params;

    if (!jobId || !source) {
      return res.status(400).json({
        success: false,
        message: 'Job ID and source are required'
      });
    }

    const result = await JobSourceManager.getJobDetails(jobId, source);

    if (!result.success) {
      return res.status(404).json({
        success: false,
        message: result.error || 'Job not found'
      });
    }

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get external job details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get job details',
      error: error.message
    });
  }
};

/**
 * Get job source statistics
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
export const getJobSourceStats = async (req, res) => {
  try {
    const stats = JobSourceManager.getSourceStats();
    
    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get job source stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get job source statistics',
      error: error.message
    });
  }
};

/**
 * Test job source connections
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
export const testJobSourceConnections = async (req, res) => {
  try {
    const results = await JobSourceManager.testAllConnections();
    
    res.json({
      success: true,
      data: {
        connectionTests: results,
        timestamp: new Date()
      }
    });

  } catch (error) {
    console.error('Test job source connections error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to test job source connections',
      error: error.message
    });
  }
};