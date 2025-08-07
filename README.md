# Job Aggregator API

A comprehensive MERN stack application that scrapes job listings from multiple public sources, allows users to save and track jobs, and provides CSV export functionality for applied jobs.

## Features

### Core Features
- **Multi-Source Job Scraping**: Scrapes jobs from Indeed, LinkedIn, Glassdoor, and Remote.co
- **Async & Parallel Scraping**: Efficient scraping using Puppeteer and Cheerio
- **User Authentication**: JWT-based authentication with user registration and login
- **Job Management**: Save, track, and manage job applications with status tracking
- **Advanced Filtering**: Search and filter jobs by source, type, location, and more
- **CSV Export**: Export applied jobs to CSV for record keeping
- **Real-time Dashboard**: Analytics and statistics for job search progress
- **Admin Panel**: Manage scraping schedules and system administration

### Technical Features
- **MERN Stack**: MongoDB, Express.js, React.js, Node.js
- **Responsive Design**: Modern UI with Tailwind CSS
- **Real-time Updates**: React Query for efficient data fetching
- **Security**: JWT authentication, rate limiting, and input validation
- **Caching**: Redis integration for performance optimization
- **Docker Support**: Containerized deployment with Docker Compose
- **Unit Tests**: Jest testing framework for backend components

## Prerequisites

- Node.js 16+ 
- MongoDB 6.0+
- Redis 7.0+ (optional, for caching)
- Git

## Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd job-aggregator-api
```

### 2. Install Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 3. Environment Setup
```bash
# Copy environment variables
cp env.example .env

# Edit .env file with your configuration
nano .env
```

### 4. Database Setup
```bash
# Start MongoDB (if not already running)
mongod

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo:6.0
```

### 5. Start the Application

#### Development Mode
```bash
# Start backend server
npm run dev

# In another terminal, start frontend
cd client
npm start
```

#### Production Mode
```bash
# Build and start
npm run build
npm start
```

### 6. Docker Deployment (Recommended)
```bash
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f
```

## API Endpoints

### Authentication
- `POST /api/users/register` - User registration
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Jobs
- `GET /api/jobs` - Get all jobs with filters
- `GET /api/jobs/:id` - Get job by ID
- `POST /api/jobs/:id/save` - Save a job
- `GET /api/jobs/saved/all` - Get user's saved jobs
- `PUT /api/jobs/saved/:id` - Update saved job
- `DELETE /api/jobs/saved/:id` - Remove saved job
- `GET /api/jobs/export/applied` - Export applied jobs to CSV
- `GET /api/jobs/stats/overview` - Get job statistics

### Scraping (Admin Only)
- `POST /api/scraping/manual` - Manual scraping
- `POST /api/scraping/source/:source` - Scrape specific source
- `GET /api/scraping/status` - Get scraping status
- `POST /api/scraping/cleanup` - Cleanup old jobs
- `POST /api/scraping/schedule` - Schedule scraping
- `DELETE /api/scraping/schedule` - Stop scheduled scraping

## Usage

### For Users
1. **Register/Login**: Create an account or sign in
2. **Browse Jobs**: Use filters to find relevant positions
3. **Save Jobs**: Click the bookmark icon to save interesting jobs
4. **Track Applications**: Update status and add notes to saved jobs
5. **Export Data**: Export applied jobs to CSV for record keeping
6. **View Dashboard**: Monitor your job search progress

### For Administrators
1. **Manual Scraping**: Trigger job scraping manually
2. **Schedule Scraping**: Set up automated scraping schedules
3. **Monitor System**: View scraping statistics and system health
4. **Cleanup**: Remove old job listings to maintain performance

## Testing

### Backend Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- --testPathPattern=jobs.test.js
```

### Frontend Tests
```bash
cd client
npm test
```

## Docker Commands

```bash
# Build the application
docker build -t job-aggregator .

# Run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down

# Rebuild and restart
docker-compose up -d --build
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment mode | development |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/job-aggregator |
| `JWT_SECRET` | JWT signing secret | your-secret-key |
| `REDIS_URL` | Redis connection string | redis://localhost:6379 |

## Project Structure

```
job-aggregator-api/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   └── App.js
│   └── package.json
├── models/                 # MongoDB models
├── routes/                 # API routes
├── services/               # Business logic
├── middleware/             # Express middleware
├── exports/                # CSV export directory
├── tests/                  # Test files
├── server.js              # Express server
├── package.json
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@jobaggregator.com or create an issue in the repository.

## Roadmap

- [ ] Add more job sources (Stack Overflow, AngelList)
- [ ] Implement job recommendations
- [ ] Add email notifications
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Integration with ATS systems
