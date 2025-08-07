const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const Job = require('../models/Job');
const User = require('../models/User');
const SavedJob = require('../models/SavedJob');

describe('Jobs API', () => {
  let testUser;
  let testJob;
  let authToken;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/job-aggregator-test');
  });

  beforeEach(async () => {
    // Clear test data
    await Job.deleteMany({});
    await User.deleteMany({});
    await SavedJob.deleteMany({});

    // Create test user
    testUser = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });
    await testUser.save();

    // Create test job
    testJob = new Job({
      title: 'Software Engineer',
      company: 'Test Company',
      location: 'Remote',
      description: 'Test job description',
      url: 'https://example.com/job',
      source: 'Indeed',
      salary: '$80,000 - $120,000',
      type: 'Full-time'
    });
    await testJob.save();

    // Get auth token
    const loginResponse = await request(app)
      .post('/api/users/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });
    
    authToken = loginResponse.body.token;
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('GET /api/jobs', () => {
    it('should return all jobs', async () => {
      const response = await request(app)
        .get('/api/jobs')
        .expect(200);

      expect(response.body.jobs).toBeDefined();
      expect(response.body.jobs.length).toBe(1);
      expect(response.body.jobs[0].title).toBe('Software Engineer');
    });

    it('should filter jobs by search term', async () => {
      const response = await request(app)
        .get('/api/jobs?search=engineer')
        .expect(200);

      expect(response.body.jobs.length).toBe(1);
    });

    it('should filter jobs by source', async () => {
      const response = await request(app)
        .get('/api/jobs?source=Indeed')
        .expect(200);

      expect(response.body.jobs.length).toBe(1);
    });

    it('should return empty array for no matches', async () => {
      const response = await request(app)
        .get('/api/jobs?search=nonexistent')
        .expect(200);

      expect(response.body.jobs.length).toBe(0);
    });
  });

  describe('GET /api/jobs/:id', () => {
    it('should return job by ID', async () => {
      const response = await request(app)
        .get(`/api/jobs/${testJob._id}`)
        .expect(200);

      expect(response.body.job.title).toBe('Software Engineer');
    });

    it('should return 404 for non-existent job', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      await request(app)
        .get(`/api/jobs/${fakeId}`)
        .expect(404);
    });
  });

  describe('POST /api/jobs/:id/save', () => {
    it('should save a job for authenticated user', async () => {
      const response = await request(app)
        .post(`/api/jobs/${testJob._id}/save`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(201);

      expect(response.body.message).toBe('Job saved successfully');
    });

    it('should return 401 for unauthenticated user', async () => {
      await request(app)
        .post(`/api/jobs/${testJob._id}/save`)
        .expect(401);
    });

    it('should return 400 if job already saved', async () => {
      // Save job first time
      await request(app)
        .post(`/api/jobs/${testJob._id}/save`)
        .set('Authorization', `Bearer ${authToken}`);

      // Try to save again
      await request(app)
        .post(`/api/jobs/${testJob._id}/save`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);
    });
  });

  describe('GET /api/jobs/saved/all', () => {
    beforeEach(async () => {
      // Create a saved job
      await SavedJob.create({
        user: testUser._id,
        job: testJob._id,
        status: 'saved'
      });
    });

    it('should return user saved jobs', async () => {
      const response = await request(app)
        .get('/api/jobs/saved/all')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.savedJobs.length).toBe(1);
      expect(response.body.savedJobs[0].job.title).toBe('Software Engineer');
    });

    it('should filter by status', async () => {
      const response = await request(app)
        .get('/api/jobs/saved/all?status=saved')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.savedJobs.length).toBe(1);
    });

    it('should return 401 for unauthenticated user', async () => {
      await request(app)
        .get('/api/jobs/saved/all')
        .expect(401);
    });
  });

  describe('PUT /api/jobs/saved/:id', () => {
    let savedJob;

    beforeEach(async () => {
      savedJob = await SavedJob.create({
        user: testUser._id,
        job: testJob._id,
        status: 'saved'
      });
    });

    it('should update saved job', async () => {
      const response = await request(app)
        .put(`/api/jobs/saved/${savedJob._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          status: 'applied',
          notes: 'Applied for this position'
        })
        .expect(200);

      expect(response.body.message).toBe('Saved job updated successfully');
    });

    it('should return 404 for non-existent saved job', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      await request(app)
        .put(`/api/jobs/saved/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'applied' })
        .expect(404);
    });
  });

  describe('DELETE /api/jobs/saved/:id', () => {
    let savedJob;

    beforeEach(async () => {
      savedJob = await SavedJob.create({
        user: testUser._id,
        job: testJob._id,
        status: 'saved'
      });
    });

    it('should delete saved job', async () => {
      const response = await request(app)
        .delete(`/api/jobs/saved/${savedJob._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.message).toBe('Job removed from saved list');
    });

    it('should return 404 for non-existent saved job', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      await request(app)
        .delete(`/api/jobs/saved/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('GET /api/jobs/stats/overview', () => {
    beforeEach(async () => {
      // Create additional test data
      await Job.create([
        {
          title: 'Frontend Developer',
          company: 'Another Company',
          location: 'New York',
          description: 'Another test job',
          url: 'https://example.com/job2',
          source: 'LinkedIn',
          isActive: true
        },
        {
          title: 'Backend Developer',
          company: 'Third Company',
          location: 'San Francisco',
          description: 'Third test job',
          url: 'https://example.com/job3',
          source: 'Glassdoor',
          isActive: false
        }
      ]);

      await SavedJob.create([
        {
          user: testUser._id,
          job: testJob._id,
          status: 'applied'
        }
      ]);
    });

    it('should return job statistics', async () => {
      const response = await request(app)
        .get('/api/jobs/stats/overview')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.totalJobs).toBe(2); // Only active jobs
      expect(response.body.savedJobsCount).toBe(1);
      expect(response.body.appliedJobsCount).toBe(1);
    });
  });
});
