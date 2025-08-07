const axios = require('axios');
const cheerio = require('cheerio');
const puppeteer = require('puppeteer');
const Job = require('../models/Job');

class JobScraper {
  constructor() {
    this.browser = null;
  }

  static normalizeUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return '';
    let url = rawUrl.trim();
    if (!url) return '';
    if (url.startsWith('//')) {
      url = `https:${url}`;
    } else if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }
    return url;
  }

  async initBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
    }
  }

  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  // Indeed scraper
  async scrapeIndeed(searchTerm = 'software engineer', location = 'remote') {
    try {
      await this.initBrowser();
      const page = await this.browser.newPage();
      
      // Set user agent to avoid detection
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      
      const url = `https://www.indeed.com/jobs?q=${encodeURIComponent(searchTerm)}&l=${encodeURIComponent(location)}`;
      await page.goto(url, { waitUntil: 'networkidle2' });

      const jobs = await page.evaluate(() => {
        const jobCards = document.querySelectorAll('.job_seen_beacon');
        const jobs = [];

        jobCards.forEach((card, index) => {
          if (index >= 10) return; // Limit to 10 jobs per scrape

          const titleElement = card.querySelector('.jobTitle');
          const companyElement = card.querySelector('.companyName');
          const locationElement = card.querySelector('.companyLocation');
          const salaryElement = card.querySelector('.salary-snippet');
          const descriptionElement = card.querySelector('.job-snippet');

          if (titleElement && companyElement) {
            const title = titleElement.textContent.trim();
            const company = companyElement.textContent.trim();
            const location = locationElement ? locationElement.textContent.trim() : 'Remote';
            const salary = salaryElement ? salaryElement.textContent.trim() : 'Not specified';
            const description = descriptionElement ? descriptionElement.textContent.trim() : '';
            const url = titleElement && titleElement.href ? titleElement.href : '';

            jobs.push({
              title,
              company,
              location,
              salary,
              description,
              url,
              source: 'Indeed'
            });
          }
        });

        return jobs;
      });

      await page.close();
      return jobs;
    } catch (error) {
      console.error('Indeed scraping error:', error);
      return [];
    }
  }

  // LinkedIn scraper
  async scrapeLinkedIn(searchTerm = 'software engineer', location = 'remote') {
    try {
      await this.initBrowser();
      const page = await this.browser.newPage();
      
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      
      const url = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(searchTerm)}&location=${encodeURIComponent(location)}`;
      await page.goto(url, { waitUntil: 'networkidle2' });

      const jobs = await page.evaluate(() => {
        const jobCards = document.querySelectorAll('.job-search-card');
        const jobs = [];

        jobCards.forEach((card, index) => {
          if (index >= 10) return;

          const titleElement = card.querySelector('.job-search-card__title');
          const companyElement = card.querySelector('.job-search-card__subtitle');
          const locationElement = card.querySelector('.job-search-card__location');
          const descriptionElement = card.querySelector('.job-search-card__description');

          if (titleElement && companyElement) {
            const title = titleElement.textContent.trim();
            const company = companyElement.textContent.trim();
            const location = locationElement ? locationElement.textContent.trim() : 'Remote';
            const description = descriptionElement ? descriptionElement.textContent.trim() : '';
            const url = card && card.href ? card.href : '';

            jobs.push({
              title,
              company,
              location,
              salary: 'Not specified',
              description,
              url,
              source: 'LinkedIn'
            });
          }
        });

        return jobs;
      });

      await page.close();
      return jobs;
    } catch (error) {
      console.error('LinkedIn scraping error:', error);
      return [];
    }
  }

  // Glassdoor scraper
  async scrapeGlassdoor(searchTerm = 'software engineer', location = 'remote') {
    try {
      await this.initBrowser();
      const page = await this.browser.newPage();
      
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      
      const url = `https://www.glassdoor.com/Job/${encodeURIComponent(location)}-${encodeURIComponent(searchTerm)}-jobs-SRCH_IL.0,6_IC1147401_KO7,23.htm`;
      await page.goto(url, { waitUntil: 'networkidle2' });

      const jobs = await page.evaluate(() => {
        const jobCards = document.querySelectorAll('.react-job-listing');
        const jobs = [];

        jobCards.forEach((card, index) => {
          if (index >= 10) return;

          const titleElement = card.querySelector('.jobLink');
          const companyElement = card.querySelector('.employer-name');
          const locationElement = card.querySelector('.location');
          const salaryElement = card.querySelector('.salary-estimate');

          if (titleElement && companyElement) {
            const title = titleElement.textContent.trim();
            const company = companyElement.textContent.trim();
            const location = locationElement ? locationElement.textContent.trim() : 'Remote';
            const salary = salaryElement ? salaryElement.textContent.trim() : 'Not specified';
            const url = titleElement && titleElement.href ? titleElement.href : '';

            jobs.push({
              title,
              company,
              location,
              salary,
              description: '',
              url,
              source: 'Glassdoor'
            });
          }
        });

        return jobs;
      });

      await page.close();
      return jobs;
    } catch (error) {
      console.error('Glassdoor scraping error:', error);
      return [];
    }
  }

  // Remote.co scraper
  async scrapeRemoteCo(searchTerm = 'software engineer') {
    try {
      const response = await axios.get(`https://remote.co/remote-jobs/search/?search_keywords=${encodeURIComponent(searchTerm)}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      const $ = cheerio.load(response.data);
      const jobs = [];

      $('.job_listings .job_listing').each((index, element) => {
        if (index >= 10) return;

        const title = $(element).find('.job_listing-title a').text().trim();
        const company = $(element).find('.job_listing-company').text().trim();
        const location = $(element).find('.job_listing-location').text().trim() || 'Remote';
        const description = $(element).find('.job_listing-snippet').text().trim();
        const url = $(element).find('.job_listing-title a').attr('href');

        if (title && company) {
          jobs.push({
            title,
            company,
            location,
            salary: 'Not specified',
            description,
            url: url ? `https://remote.co${url}` : '',
            source: 'Remote.co'
          });
        }
      });

      return jobs;
    } catch (error) {
      console.error('Remote.co scraping error:', error);
      return [];
    }
  }

  // RemoteOK public API scraper (robust JSON source)
  async scrapeRemoteOK(searchTerm = 'software') {
    try {
      const { data } = await axios.get('https://remoteok.com/api', {
        headers: {
          'User-Agent': 'Mozilla/5.0'
        },
      });
      if (!Array.isArray(data)) return [];

      const term = searchTerm.toLowerCase();
      const jobs = data
        .filter(item => item && item.position && item.company)
        .filter(item => item.position.toLowerCase().includes(term))
        .slice(0, 20)
        .map(item => ({
          title: item.position,
          company: item.company,
          location: Array.isArray(item.location) ? item.location.join(', ') : (item.location || 'Remote'),
          salary: 'Not specified',
          description: (item.description || '').replace(/<[^>]*>/g, '').slice(0, 500),
          url: item.url || item.apply_url || (item.id ? `https://remoteok.com/remote-jobs/${item.id}` : ''),
          source: 'RemoteOK',
        }));
      return jobs;
    } catch (error) {
      console.error('RemoteOK scraping error:', error);
      return [];
    }
  }

  // Arbeitnow public API scraper (robust JSON source)
  async scrapeArbeitNow(searchTerm = 'software') {
    try {
      const { data } = await axios.get('https://arbeitnow.com/api/job-board-api');
      const term = searchTerm.toLowerCase();
      const jobs = (data?.data || [])
        .filter(item => item && item.title && item.company_name)
        .filter(item => item.title.toLowerCase().includes(term))
        .slice(0, 20)
        .map(item => ({
          title: item.title,
          company: item.company_name,
          location: Array.isArray(item.location) ? item.location.join(', ') : (item.location || 'Remote'),
          salary: 'Not specified',
          description: (item.description || '').replace(/<[^>]*>/g, '').slice(0, 500),
          url: item.url,
          source: 'Arbeitnow',
        }));
      return jobs;
    } catch (error) {
      console.error('Arbeitnow scraping error:', error);
      return [];
    }
  }

  // Parallel scraping function
  async scrapeAllSources(searchTerm = 'software engineer', location = 'remote') {
    try {
      console.log('Starting parallel job scraping...');
      
      // Default to API-based sources only for ToS compliance
      const scrapingPromises = [
        this.scrapeRemoteOK(searchTerm),
        this.scrapeArbeitNow(searchTerm)
      ];

      const results = await Promise.allSettled(scrapingPromises);
      
      let allJobs = [];
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          const normalized = (result.value || []).map(j => ({
            ...j,
            url: JobScraper.normalizeUrl(j.url),
          }));
          allJobs = allJobs.concat(normalized);
          console.log(`Scraped ${result.value.length} jobs from source ${index + 1}`);
        } else {
          console.error(`Scraping failed for source ${index + 1}:`, result.reason);
        }
      });

      // Save jobs to database
      const savedJobs = await this.saveJobsToDatabase(allJobs);
      
      await this.closeBrowser();
      
      return {
        totalScraped: allJobs.length,
        savedToDatabase: savedJobs.length,
        jobs: savedJobs
      };
    } catch (error) {
      console.error('Parallel scraping error:', error);
      await this.closeBrowser();
      return { totalScraped: 0, savedToDatabase: 0, jobs: [] };
    }
  }

  // Save jobs to database with deduplication
  async saveJobsToDatabase(jobs) {
    const savedJobs = [];
    
    for (const jobData of jobs) {
      try {
        // Check if job already exists (based on title, company, and source)
        const existingJob = await Job.findOne({
          title: jobData.title,
          company: jobData.company,
          source: jobData.source
        });

        if (!existingJob) {
          const job = new Job({
            ...jobData,
            postedDate: new Date(),
            scrapedAt: new Date(),
            isActive: true
          });

          await job.save();
          savedJobs.push(job);
        }
      } catch (error) {
        console.error('Error saving job:', error);
      }
    }

    return savedJobs;
  }

  // Clean up old jobs (mark as inactive)
  async cleanupOldJobs(daysOld = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const result = await Job.updateMany(
        { 
          scrapedAt: { $lt: cutoffDate },
          isActive: true 
        },
        { isActive: false }
      );

      console.log(`Marked ${result.modifiedCount} old jobs as inactive`);
      return result.modifiedCount;
    } catch (error) {
      console.error('Cleanup error:', error);
      return 0;
    }
  }
}

module.exports = JobScraper;
