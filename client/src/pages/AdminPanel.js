import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import { 
  Settings, 
  Play, 
  Pause, 
  RefreshCw, 
  Trash2,
  Download,
  BarChart3,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const [scrapingForm, setScrapingForm] = useState({
    searchTerm: 'software engineer',
    location: 'remote'
  });
  const [scheduleForm, setScheduleForm] = useState({
    cronExpression: '0 */6 * * *',
    searchTerm: 'software engineer',
    location: 'remote'
  });
  const queryClient = useQueryClient();

  const { data: scrapingStatus, isLoading: statusLoading } = useQuery(
    'scrapingStatus',
    async () => {
      const response = await axios.get('/api/scraping/status');
      return response.data;
    },
    { refetchInterval: 30000 } // Refresh every 30 seconds
  );

  const { data: scheduleStatus, isLoading: scheduleLoading } = useQuery(
    'scheduleStatus',
    async () => {
      const response = await axios.get('/api/scraping/schedule');
      return response.data;
    }
  );

  const manualScrapingMutation = useMutation(
    async (data) => {
      const response = await axios.post('/api/scraping/manual', data);
      return response.data;
    },
    {
      onSuccess: (data) => {
        toast.success(`Scraping completed! ${data.savedToDatabase} new jobs added.`);
        queryClient.invalidateQueries(['scrapingStatus']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Scraping failed');
      }
    }
  );

  const scheduleScrapingMutation = useMutation(
    async (data) => {
      const response = await axios.post('/api/scraping/schedule', data);
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Scraping scheduled successfully!');
        queryClient.invalidateQueries(['scheduleStatus']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to schedule scraping');
      }
    }
  );

  const stopScrapingMutation = useMutation(
    async () => {
      await axios.delete('/api/scraping/schedule');
    },
    {
      onSuccess: () => {
        toast.success('Scheduled scraping stopped');
        queryClient.invalidateQueries(['scheduleStatus']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to stop scraping');
      }
    }
  );

  const cleanupMutation = useMutation(
    async (daysOld) => {
      const response = await axios.post('/api/scraping/cleanup', { daysOld });
      return response.data;
    },
    {
      onSuccess: (data) => {
        toast.success(`Cleanup completed! ${data.cleanedCount} old jobs marked as inactive.`);
        queryClient.invalidateQueries(['scrapingStatus']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Cleanup failed');
      }
    }
  );

  const handleManualScraping = () => {
    manualScrapingMutation.mutate(scrapingForm);
  };

  const handleScheduleScraping = () => {
    scheduleScrapingMutation.mutate(scheduleForm);
  };

  const handleStopScraping = () => {
    stopScrapingMutation.mutate();
  };

  const handleCleanup = () => {
    cleanupMutation.mutate(30);
  };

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

  const ManualScrapingSection = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Manual Scraping</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Search Term
          </label>
          <input
            type="text"
            value={scrapingForm.searchTerm}
            onChange={(e) => setScrapingForm({...scrapingForm, searchTerm: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., software engineer"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <input
            type="text"
            value={scrapingForm.location}
            onChange={(e) => setScrapingForm({...scrapingForm, location: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., remote, New York"
          />
        </div>
      </div>
      <button
        onClick={handleManualScraping}
        disabled={manualScrapingMutation.isLoading}
        className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {manualScrapingMutation.isLoading ? (
          <>
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            Scraping...
          </>
        ) : (
          <>
            <Play className="h-4 w-4 mr-2" />
            Start Scraping
          </>
        )}
      </button>
    </div>
  );

  const ScheduleScrapingSection = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Schedule Scraping</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cron Expression
          </label>
          <input
            type="text"
            value={scheduleForm.cronExpression}
            onChange={(e) => setScheduleForm({...scheduleForm, cronExpression: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="0 */6 * * *"
          />
          <p className="text-xs text-gray-500 mt-1">Every 6 hours by default</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Search Term
          </label>
          <input
            type="text"
            value={scheduleForm.searchTerm}
            onChange={(e) => setScheduleForm({...scheduleForm, searchTerm: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., software engineer"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <input
            type="text"
            value={scheduleForm.location}
            onChange={(e) => setScheduleForm({...scheduleForm, location: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., remote"
          />
        </div>
      </div>
      <div className="flex space-x-3">
        <button
          onClick={handleScheduleScraping}
          disabled={scheduleScrapingMutation.isLoading}
          className="flex-1 flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
        >
          {scheduleScrapingMutation.isLoading ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Scheduling...
            </>
          ) : (
            <>
              <Clock className="h-4 w-4 mr-2" />
              Schedule
            </>
          )}
        </button>
        <button
          onClick={handleStopScraping}
          disabled={stopScrapingMutation.isLoading || !scheduleStatus?.isScheduled}
          className="flex-1 flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
        >
          {stopScrapingMutation.isLoading ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Stopping...
            </>
          ) : (
            <>
              <Pause className="h-4 w-4 mr-2" />
              Stop
            </>
          )}
        </button>
      </div>
      {scheduleStatus?.isScheduled && (
        <div className="mt-4 p-3 bg-green-50 rounded-md">
          <div className="flex items-center">
            <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
            <span className="text-sm text-green-800">
              Scheduled scraping is active. Next run: {new Date(scheduleStatus.nextRun).toLocaleString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  const SystemActionsSection = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">System Actions</h3>
      <div className="space-y-4">
        <button
          onClick={handleCleanup}
          disabled={cleanupMutation.isLoading}
          className="w-full flex items-center justify-center px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 disabled:opacity-50"
        >
          {cleanupMutation.isLoading ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Cleaning...
            </>
          ) : (
            <>
              <Trash2 className="h-4 w-4 mr-2" />
              Cleanup Old Jobs (30+ days)
            </>
          )}
        </button>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
            <Download className="h-4 w-4 mr-2" />
            Export All Jobs
          </button>
          <button className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
            <BarChart3 className="h-4 w-4 mr-2" />
            View Analytics
          </button>
        </div>
      </div>
    </div>
  );

  if (statusLoading || scheduleLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Panel</h1>
        <p className="text-gray-600">
          Manage job scraping and system administration
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Jobs"
          value={scrapingStatus?.totalJobs || 0}
          icon={<BarChart3 className="h-6 w-6 text-white" />}
          color="bg-blue-500"
        />
        <StatCard
          title="Active Jobs"
          value={scrapingStatus?.activeJobs || 0}
          icon={<CheckCircle className="h-6 w-6 text-white" />}
          color="bg-green-500"
        />
        <StatCard
          title="Recent Jobs"
          value={scrapingStatus?.recentJobs || 0}
          icon={<Clock className="h-6 w-6 text-white" />}
          color="bg-purple-500"
          subtitle="Last 24 hours"
        />
        <StatCard
          title="Last Scraped"
          value={scrapingStatus?.lastScraped ? 
            new Date(scrapingStatus.lastScraped).toLocaleDateString() : 
            'Never'
          }
          icon={<AlertCircle className="h-6 w-6 text-white" />}
          color="bg-yellow-500"
        />
      </div>

      {/* Admin Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <ManualScrapingSection />
        <ScheduleScrapingSection />
      </div>

      <SystemActionsSection />
    </div>
  );
};

export default AdminPanel;
