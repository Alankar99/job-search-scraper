import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import { 
  Bookmark, 
  Filter, 
  Download, 
  Edit3, 
  Trash2,
  Star,
  Calendar,
  MapPin,
  Building,
  ExternalLink,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const SavedJobs = () => {
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    page: 1
  });
  const [editingJob, setEditingJob] = useState(null);
  const [editForm, setEditForm] = useState({});
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery(
    ['savedJobs', filters],
    async () => {
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });
      
      const response = await axios.get(`/api/jobs/saved/all?${params.toString()}`);
      return response.data;
    }
  );

  const updateJobMutation = useMutation(
    async ({ jobId, updates }) => {
      const response = await axios.put(`/api/jobs/saved/${jobId}`, updates);
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['savedJobs']);
        toast.success('Job updated successfully!');
        setEditingJob(null);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to update job');
      }
    }
  );

  const deleteJobMutation = useMutation(
    async (jobId) => {
      await axios.delete(`/api/jobs/saved/${jobId}`);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['savedJobs']);
        toast.success('Job removed from saved list');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to remove job');
      }
    }
  );

  const exportJobs = async () => {
    try {
      const response = await axios.get('/api/jobs/export/applied');
      toast.success(`Export completed! ${response.data.recordCount} records exported.`);
    } catch (error) {
      toast.error('Failed to export jobs');
    }
  };

  const handleEdit = (job) => {
    setEditingJob(job._id);
    setEditForm({
      status: job.status,
      priority: job.priority,
      notes: job.notes || '',
      isFavorite: job.isFavorite
    });
  };

  const handleSaveEdit = () => {
    updateJobMutation.mutate({
      jobId: editingJob,
      updates: editForm
    });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'applied':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'interviewed':
        return <Clock className="h-4 w-4 text-blue-600" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'accepted':
        return <Star className="h-4 w-4 text-yellow-600" />;
      default:
        return <Bookmark className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'applied':
        return 'bg-green-100 text-green-800';
      case 'interviewed':
        return 'bg-blue-100 text-blue-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'accepted':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const SavedJobCard = ({ savedJob }) => (
    <div className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${
      savedJob.isFavorite ? 'border-yellow-400' : 'border-gray-200'
    }`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center mb-2">
            <h3 className="text-lg font-semibold text-gray-900 mr-2">
              {savedJob.job.title}
            </h3>
            {savedJob.isFavorite && (
              <Star className="h-4 w-4 text-yellow-500" />
            )}
          </div>
          <div className="flex items-center text-gray-600 mb-2">
            <Building className="h-4 w-4 mr-1" />
            <span>{savedJob.job.company}</span>
          </div>
          <div className="flex items-center text-gray-600 mb-2">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{savedJob.job.location}</span>
          </div>
          {savedJob.appliedDate && (
            <div className="flex items-center text-gray-600 mb-2">
              <Calendar className="h-4 w-4 mr-1" />
              <span>Applied: {new Date(savedJob.appliedDate).toLocaleDateString()}</span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(savedJob.status)}`}>
            {savedJob.status}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(savedJob.priority)}`}>
            {savedJob.priority}
          </span>
        </div>
      </div>
      
      {savedJob.notes && (
        <div className="mb-4 p-3 bg-gray-50 rounded-md">
          <p className="text-sm text-gray-700">{savedJob.notes}</p>
        </div>
      )}
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleEdit(savedJob)}
            className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
            title="Edit job"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => deleteJobMutation.mutate(savedJob._id)}
            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
            title="Remove job"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <a
          href={savedJob.job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          View Job
          <ExternalLink className="h-4 w-4 ml-1" />
        </a>
      </div>
    </div>
  );

  const EditModal = () => {
    if (!editingJob) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
          <h3 className="text-lg font-semibold mb-4">Edit Saved Job</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="saved">Saved</option>
                <option value="applied">Applied</option>
                <option value="interviewed">Interviewed</option>
                <option value="rejected">Rejected</option>
                <option value="accepted">Accepted</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select
                value={editForm.priority}
                onChange={(e) => setEditForm({...editForm, priority: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={editForm.notes}
                onChange={(e) => setEditForm({...editForm, notes: e.target.value})}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="Add notes about this job..."
              />
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isFavorite"
                checked={editForm.isFavorite}
                onChange={(e) => setEditForm({...editForm, isFavorite: e.target.checked})}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="isFavorite" className="ml-2 text-sm text-gray-700">
                Mark as favorite
              </label>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={() => setEditingJob(null)}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              disabled={updateJobMutation.isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {updateJobMutation.isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const FilterSection = () => (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Filter className="h-5 w-5 mr-2 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        </div>
        <button
          onClick={exportJobs}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
        >
          <Download className="h-4 w-4 mr-2" />
          Export Applied Jobs
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            value={filters.status}
            onChange={(e) => setFilters({...filters, status: e.target.value, page: 1})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="saved">Saved</option>
            <option value="applied">Applied</option>
            <option value="interviewed">Interviewed</option>
            <option value="rejected">Rejected</option>
            <option value="accepted">Accepted</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            value={filters.priority}
            onChange={(e) => setFilters({...filters, priority: e.target.value, page: 1})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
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
        <p className="text-red-600">Error loading saved jobs. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Saved Jobs</h1>
        <p className="text-gray-600">
          Track your job applications and manage your saved positions
        </p>
      </div>

      <FilterSection />

      <div className="mb-4 flex justify-between items-center">
        <p className="text-gray-600">
          {data?.savedJobs?.length || 0} saved jobs
        </p>
      </div>

      {data?.savedJobs?.length === 0 ? (
        <div className="text-center py-12">
          <Bookmark className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No saved jobs</h3>
          <p className="text-gray-600">Start browsing jobs to save interesting positions.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data?.savedJobs?.map(savedJob => (
            <SavedJobCard key={savedJob._id} savedJob={savedJob} />
          ))}
        </div>
      )}

      <EditModal />
    </div>
  );
};

export default SavedJobs;
