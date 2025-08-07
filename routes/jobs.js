const express = require('express');
const Job = require('../models/Job');
const SavedJob = require('../models/SavedJob');
const { auth } = require('../middleware/auth');
const { createObjectCsvWriter } = require('csv-writer');
const path = require('path');

const router = express.Router();

// Get all jobs with filters
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      source,
      type,
      location,
      sortBy = 'postedDate',
      sortOrder = 'desc'
    } = req.query;

    const query = { isActive: true };

    // Search filter
    if (search) {
      query.$text = { $search: search };
    }

    // Source filter
    if (source) {
      query.source = source;
    }

    // Type filter
    if (type) {
      query.type = type;
    }

    // Location filter
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const jobs = await Job.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// NOTE: Place saved/export/stats routes BEFORE dynamic :id route to avoid conflicts

// Dev-only: seed a few sample jobs so the UI can show data immediately
router.post('/seed/dev', async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ error: 'Not allowed in production' });
    }
    const samples = [
      {
        title: 'Full Stack Developer',
        company: 'Acme Corp',
        location: 'Remote',
        description: 'Work with MERN stack to build web apps.',
        salary: 'Not specified',
        type: 'Full-time',
        experience: '2+ years',
        skills: ['React', 'Node.js', 'MongoDB'],
        url: 'https://example.com/jobs/1',
        source: 'Indeed'
      },
      {
        title: 'Frontend Engineer',
        company: 'Globex',
        location: 'San Francisco, CA',
        description: 'React and TypeScript UI development.',
        salary: 'Not specified',
        type: 'Full-time',
        experience: '3+ years',
        skills: ['React', 'TypeScript', 'CSS'],
        url: 'https://example.com/jobs/2',
        source: 'LinkedIn'
      },
      {
        title: 'Backend Developer',
        company: 'Initech',
        location: 'New York, NY',
        description: 'Build APIs with Node.js and Express.',
        salary: 'Not specified',
        type: 'Contract',
        experience: '4+ years',
        skills: ['Node.js', 'Express', 'MongoDB'],
        url: 'https://example.com/jobs/3',
        source: 'Glassdoor'
      }
    ];
    const result = await Job.insertMany(samples.map(s => ({
      ...s,
      postedDate: new Date(),
      scrapedAt: new Date(),
      isActive: true
    })));
    return res.json({ inserted: result.length });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// Save job (requires authentication)
router.post('/:id/save', auth, async (req, res) => {
  try {
    const jobId = req.params.id;
    const userId = req.user._id;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Check if already saved
    const existingSavedJob = await SavedJob.findOne({ user: userId, job: jobId });
    if (existingSavedJob) {
      return res.status(400).json({ error: 'Job already saved' });
    }

    // Save job
    const savedJob = new SavedJob({
      user: userId,
      job: jobId,
      status: 'saved'
    });

    await savedJob.save();

    res.status(201).json({
      message: 'Job saved successfully',
      savedJob: await savedJob.populate('job')
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's saved jobs
router.get('/saved/all', auth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      priority,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { user: req.user._id };

    if (status) query.status = status;
    if (priority) query.priority = priority;

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const savedJobs = await SavedJob.find(query)
      .populate('job')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await SavedJob.countDocuments(query);

    res.json({
      savedJobs,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update saved job status
router.put('/saved/:id', auth, async (req, res) => {
  try {
    const { status, notes, priority, isFavorite, appliedDate } = req.body;

    const savedJob = await SavedJob.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!savedJob) {
      return res.status(404).json({ error: 'Saved job not found' });
    }

    const updates = {};
    if (status) updates.status = status;
    if (notes !== undefined) updates.notes = notes;
    if (priority) updates.priority = priority;
    if (isFavorite !== undefined) updates.isFavorite = isFavorite;
    if (appliedDate) updates.appliedDate = appliedDate;

    Object.assign(savedJob, updates);
    await savedJob.save();

    res.json({
      message: 'Saved job updated successfully',
      savedJob: await savedJob.populate('job')
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove saved job
router.delete('/saved/:id', auth, async (req, res) => {
  try {
    const savedJob = await SavedJob.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!savedJob) {
      return res.status(404).json({ error: 'Saved job not found' });
    }

    res.json({ message: 'Job removed from saved list' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Export applied jobs to CSV
router.get('/export/applied', auth, async (req, res) => {
  try {
    const appliedJobs = await SavedJob.find({
      user: req.user._id,
      status: { $in: ['applied', 'interviewed', 'rejected', 'accepted'] }
    }).populate('job');

    if (appliedJobs.length === 0) {
      return res.status(404).json({ error: 'No applied jobs found' });
    }

    const csvWriter = createObjectCsvWriter({
      path: path.join(__dirname, '../exports', `applied_jobs_${req.user._id}_${Date.now()}.csv`),
      header: [
        { id: 'title', title: 'Job Title' },
        { id: 'company', title: 'Company' },
        { id: 'location', title: 'Location' },
        { id: 'url', title: 'Job URL' },
        { id: 'status', title: 'Application Status' },
        { id: 'appliedDate', title: 'Applied Date' },
        { id: 'notes', title: 'Notes' },
        { id: 'priority', title: 'Priority' }
      ]
    });

    const records = appliedJobs.map(savedJob => ({
      title: savedJob.job.title,
      company: savedJob.job.company,
      location: savedJob.job.location,
      url: savedJob.job.url,
      status: savedJob.status,
      appliedDate: savedJob.appliedDate ? savedJob.appliedDate.toISOString().split('T')[0] : '',
      notes: savedJob.notes || '',
      priority: savedJob.priority
    }));

    await csvWriter.writeRecords(records);

    res.json({
      message: 'CSV export completed',
      filename: `applied_jobs_${req.user._id}_${Date.now()}.csv`,
      recordCount: records.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get job statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const totalJobs = await Job.countDocuments({ isActive: true });
    const savedJobsCount = await SavedJob.countDocuments({ user: req.user._id });
    const appliedJobsCount = await SavedJob.countDocuments({
      user: req.user._id,
      status: { $in: ['applied', 'interviewed', 'rejected', 'accepted'] }
    });

    const statusStats = await SavedJob.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const sourceStats = await Job.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$source', count: { $sum: 1 } } }
    ]);

    res.json({
      totalJobs,
      savedJobsCount,
      appliedJobsCount,
      statusStats,
      sourceStats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get job by ID (keep this last among similar routes)
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json({ job });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
