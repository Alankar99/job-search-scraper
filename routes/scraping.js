const express = require('express');
const JobScraper = require('../services/scrapers');
const { adminAuth } = require('../middleware/auth');
const cron = require('node-cron');

const router = express.Router();
const scraper = new JobScraper();

// Manual scraping endpoint (admin only)
router.post('/manual', adminAuth, async (req, res) => {
  try {
    const { searchTerm = 'software engineer', location = 'remote' } = req.body;

    console.log(`Starting manual scraping for: ${searchTerm} in ${location}`);
    
    const result = await scraper.scrapeAllSources(searchTerm, location);
    
    res.json({
      message: 'Scraping completed successfully',
      ...result
    });
  } catch (error) {
    console.error('Manual scraping error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Scrape specific source
router.post('/source/:source', adminAuth, async (req, res) => {
  try {
    const { source } = req.params;
    const { searchTerm = 'software engineer', location = 'remote' } = req.body;

    let jobs = [];
    let sourceName = '';

    switch (source.toLowerCase()) {
      case 'indeed':
        jobs = await scraper.scrapeIndeed(searchTerm, location);
        sourceName = 'Indeed';
        break;
      case 'linkedin':
        jobs = await scraper.scrapeLinkedIn(searchTerm, location);
        sourceName = 'LinkedIn';
        break;
      case 'glassdoor':
        jobs = await scraper.scrapeGlassdoor(searchTerm, location);
        sourceName = 'Glassdoor';
        break;
      case 'remoteco':
        jobs = await scraper.scrapeRemoteCo(searchTerm);
        sourceName = 'Remote.co';
        break;
      default:
        return res.status(400).json({ error: 'Invalid source specified' });
    }

    const savedJobs = await scraper.saveJobsToDatabase(jobs);

    res.json({
      message: `Scraping completed for ${sourceName}`,
      totalScraped: jobs.length,
      savedToDatabase: savedJobs.length,
      jobs: savedJobs
    });
  } catch (error) {
    console.error('Source scraping error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get scraping status
router.get('/status', adminAuth, async (req, res) => {
  try {
    const totalJobs = await require('../models/Job').countDocuments();
    const activeJobs = await require('../models/Job').countDocuments({ isActive: true });
    const recentJobs = await require('../models/Job').countDocuments({
      scrapedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });

    res.json({
      totalJobs,
      activeJobs,
      recentJobs,
      lastScraped: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cleanup old jobs
router.post('/cleanup', adminAuth, async (req, res) => {
  try {
    const { daysOld = 30 } = req.body;
    const cleanedCount = await scraper.cleanupOldJobs(daysOld);

    res.json({
      message: 'Cleanup completed',
      cleanedCount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Schedule scraping (admin only)
router.post('/schedule', adminAuth, async (req, res) => {
  try {
    const { cronExpression = '0 */6 * * *', searchTerm = 'software engineer', location = 'remote' } = req.body;

    // Validate cron expression
    if (!cron.validate(cronExpression)) {
      return res.status(400).json({ error: 'Invalid cron expression' });
    }

    // Stop existing scheduled task if any
    if (global.scheduledScraping) {
      global.scheduledScraping.stop();
    }

    // Schedule new scraping task
    global.scheduledScraping = cron.schedule(cronExpression, async () => {
      console.log('Running scheduled scraping...');
      try {
        await scraper.scrapeAllSources(searchTerm, location);
        console.log('Scheduled scraping completed');
      } catch (error) {
        console.error('Scheduled scraping error:', error);
      }
    });

    res.json({
      message: 'Scraping scheduled successfully',
      cronExpression,
      searchTerm,
      location
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Stop scheduled scraping
router.delete('/schedule', adminAuth, async (req, res) => {
  try {
    if (global.scheduledScraping) {
      global.scheduledScraping.stop();
      global.scheduledScraping = null;
      res.json({ message: 'Scheduled scraping stopped' });
    } else {
      res.json({ message: 'No scheduled scraping found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get scheduled scraping status
router.get('/schedule', adminAuth, async (req, res) => {
  try {
    const isScheduled = !!global.scheduledScraping;
    // node-cron does not expose a stable public API for next run in all versions.
    // To avoid runtime errors, we only report whether a job is scheduled.
    res.json({ isScheduled });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
