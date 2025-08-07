import React from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  Bookmark, 
  CheckCircle, 
  Clock,
  XCircle,
  Star,
  Download,
  Calendar
} from 'lucide-react';

const Dashboard = () => {
  const { data: stats, isLoading, error } = useQuery(
    'jobStats',
    async () => {
      const response = await axios.get('/api/jobs/stats/overview');
      return response.data;
    }
  );

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const StatCard = ({ title, value, icon, color, subtitle }) => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const StatusChart = () => {
    if (!stats?.statusStats) return null;

    const data = stats.statusStats.map(item => ({
      name: item._id.charAt(0).toUpperCase() + item._id.slice(1),
      value: item.count
    }));

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Status</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const SourceChart = () => {
    if (!stats?.sourceStats) return null;

    const data = stats.sourceStats.map(item => ({
      name: item._id,
      jobs: item.count
    }));

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Jobs by Source</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="jobs" fill="#3B82F6" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const RecentActivity = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
      <div className="space-y-4">
        <div className="flex items-center p-3 bg-blue-50 rounded-lg">
          <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
          <div>
            <p className="text-sm font-medium text-gray-900">Applied to Senior Developer position</p>
            <p className="text-xs text-gray-500">2 hours ago</p>
          </div>
        </div>
        <div className="flex items-center p-3 bg-yellow-50 rounded-lg">
          <Clock className="h-5 w-5 text-yellow-600 mr-3" />
          <div>
            <p className="text-sm font-medium text-gray-900">Interview scheduled for Frontend Developer</p>
            <p className="text-xs text-gray-500">1 day ago</p>
          </div>
        </div>
        <div className="flex items-center p-3 bg-green-50 rounded-lg">
          <Bookmark className="h-5 w-5 text-blue-600 mr-3" />
          <div>
            <p className="text-sm font-medium text-gray-900">Saved 3 new job postings</p>
            <p className="text-xs text-gray-500">2 days ago</p>
          </div>
        </div>
      </div>
    </div>
  );

  const QuickActions = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-4">
        <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors">
          <Bookmark className="h-6 w-6 text-gray-400 mr-2" />
          <span className="text-sm font-medium text-gray-700">Browse Jobs</span>
        </button>
        <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors">
          <Download className="h-6 w-6 text-gray-400 mr-2" />
          <span className="text-sm font-medium text-gray-700">Export Data</span>
        </button>
        <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors">
          <Calendar className="h-6 w-6 text-gray-400 mr-2" />
          <span className="text-sm font-medium text-gray-700">Schedule Interview</span>
        </button>
        <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors">
          <Star className="h-6 w-6 text-gray-400 mr-2" />
          <span className="text-sm font-medium text-gray-700">Favorites</span>
        </button>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading dashboard data. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">
          Track your job search progress and insights
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Jobs Available"
          value={stats?.totalJobs || 0}
          icon={<TrendingUp className="h-6 w-6 text-white" />}
          color="bg-blue-500"
        />
        <StatCard
          title="Saved Jobs"
          value={stats?.savedJobsCount || 0}
          icon={<Bookmark className="h-6 w-6 text-white" />}
          color="bg-green-500"
        />
        <StatCard
          title="Applied Jobs"
          value={stats?.appliedJobsCount || 0}
          icon={<CheckCircle className="h-6 w-6 text-white" />}
          color="bg-purple-500"
        />
        <StatCard
          title="Success Rate"
          value={stats?.appliedJobsCount > 0 ? 
            `${Math.round((stats.appliedJobsCount / stats.savedJobsCount) * 100)}%` : 
            '0%'
          }
          icon={<Star className="h-6 w-6 text-white" />}
          color="bg-yellow-500"
          subtitle="Applications per saved job"
        />
      </div>

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <StatusChart />
        <SourceChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <RecentActivity />
        <QuickActions />
      </div>
    </div>
  );
};

export default Dashboard;
