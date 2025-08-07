import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Search, 
  Bookmark, 
  TrendingUp, 
  FileText,
  Globe,
  Zap,
  Users,
  Shield
} from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: <Search className="h-8 w-8 text-blue-600" />,
      title: 'Multi-Source Job Search',
      description: 'Search jobs from Indeed, LinkedIn, Glassdoor, and Remote.co all in one place.'
    },
    {
      icon: <Bookmark className="h-8 w-8 text-green-600" />,
      title: 'Save & Track Jobs',
      description: 'Save interesting jobs and track your application status with detailed notes.'
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-purple-600" />,
      title: 'Smart Analytics',
      description: 'Get insights into your job search with detailed statistics and progress tracking.'
    },
    {
      icon: <FileText className="h-8 w-8 text-orange-600" />,
      title: 'Export Applications',
      description: 'Export your applied jobs to CSV for record keeping and analysis.'
    },
    {
      icon: <Globe className="h-8 w-8 text-indigo-600" />,
      title: 'Remote Work Focus',
      description: 'Specialized in remote and flexible work opportunities worldwide.'
    },
    {
      icon: <Zap className="h-8 w-8 text-yellow-600" />,
      title: 'Real-time Updates',
      description: 'Get the latest job postings with automated scraping and updates.'
    }
  ];

  const stats = [
    { label: 'Job Sources', value: '4+' },
    { label: 'Active Jobs', value: '1000+' },
    { label: 'Users', value: '500+' },
    { label: 'Applications Tracked', value: '2000+' }
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-20 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-3xl">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Find Your Dream Job
            <span className="text-blue-600 block">Faster & Smarter</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Aggregated job listings from top platforms with intelligent tracking, 
            analytics, and export capabilities to streamline your job search.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <Link
                to="/jobs"
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-semibold transition-colors inline-flex items-center justify-center"
              >
                <Search className="h-5 w-5 mr-2" />
                Browse Jobs
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-semibold transition-colors"
                >
                  Get Started Free
                </Link>
                <Link
                  to="/jobs"
                  className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-lg text-lg font-semibold transition-colors"
                >
                  Browse Jobs
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stat.value}
              </div>
              <div className="text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Everything You Need for Your Job Search
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Our platform combines powerful job aggregation with intelligent tracking 
            and analytics to help you find and land your dream job.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-16 rounded-3xl">
        <div className="text-center max-w-3xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Transform Your Job Search?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of job seekers who have found their dream positions 
            using our intelligent job aggregation platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <Link
                to="/dashboard"
                className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 rounded-lg text-lg font-semibold transition-colors"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 rounded-lg text-lg font-semibold transition-colors"
                >
                  Start Free Trial
                </Link>
                <Link
                  to="/login"
                  className="border-2 border-white text-white hover:bg-white hover:text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold transition-colors"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Footer Info */}
      <section className="text-center py-8">
        <div className="flex items-center justify-center space-x-6 text-gray-600">
          <div className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            <span>Secure & Private</span>
          </div>
          <div className="flex items-center">
            <Users className="h-5 w-5 mr-2" />
            <span>User-Friendly</span>
          </div>
          <div className="flex items-center">
            <Zap className="h-5 w-5 mr-2" />
            <span>Lightning Fast</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
