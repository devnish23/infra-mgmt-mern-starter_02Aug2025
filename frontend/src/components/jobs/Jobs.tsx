import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';
import { PlayArrow, Work, Refresh, CheckCircle, Schedule } from '@mui/icons-material';
import axios from 'axios';

interface Job {
  id: string;
  queue: string;
  status: 'waiting' | 'active' | 'completed' | 'failed';
  progress: number;
  data: Record<string, any>;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  result?: any;
  error?: string;
}

const Jobs: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [jobType, setJobType] = useState('inventory');
  const [formData, setFormData] = useState({
    targets: '',
    options: {},
  });

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchJobs = async () => {
    try {
      // For now, we'll create mock job data since the backend might not be fully implemented
      const mockJobs: Job[] = [
        {
          id: 'job-1',
          queue: 'inventory',
          status: 'completed',
          progress: 100,
          data: { hostname: 'server1.example.com' },
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          completedAt: new Date().toISOString(),
          result: { processedApps: 5 },
        },
        {
          id: 'job-2',
          queue: 'vendor-sync',
          status: 'active',
          progress: 60,
          data: { vendorKey: 'redhat' },
          createdAt: new Date(Date.now() - 1800000).toISOString(),
          startedAt: new Date(Date.now() - 1200000).toISOString(),
        },
        {
          id: 'job-3',
          queue: 'patch-management',
          status: 'waiting',
          progress: 0,
          data: { applicationIds: ['app1', 'app2'] },
          createdAt: new Date().toISOString(),
        },
      ];
      setJobs(mockJobs);
    } catch (error) {
      setError('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleStartJob = async () => {
    try {
      let endpoint = '';
      let data = {};

      switch (jobType) {
        case 'inventory':
          endpoint = '/jobs/inventory';
          data = {
            hostname: formData.targets,
            os: 'Linux',
            apps: [
              { name: 'nginx', version: '1.18.0', vendor: 'nginx' },
              { name: 'postgresql', version: '13.4', vendor: 'postgresql' },
            ],
          };
          break;
        case 'vendor-sync':
          endpoint = '/jobs/vendor-sync';
          data = { vendorKey: formData.targets };
          break;
        case 'patch-management':
          endpoint = '/jobs/patch-management';
          data = { applicationIds: formData.targets.split(',').map(t => t.trim()) };
          break;
        case 'autofix':
          endpoint = '/jobs/autofix';
          data = {
            targetType: 'vulnerability',
            targets: formData.targets.split(',').map(t => t.trim()),
            options: formData.options,
          };
          break;
      }

      await axios.post(endpoint, data);
      setOpenDialog(false);
      setFormData({ targets: '', options: {} });
      fetchJobs();
    } catch (error) {
      setError('Failed to start job');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'active':
        return 'warning';
      case 'failed':
        return 'error';
      case 'waiting':
        return 'default';
      default:
        return 'default';
    }
  };

  const getQueueIcon = (queue: string) => {
    switch (queue) {
      case 'inventory':
        return <Work />;
      case 'vendor-sync':
        return <Refresh />;
      case 'patch-management':
        return <CheckCircle />;
      case 'autofix':
        return <Schedule />;
      default:
        return <Work />;
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Background Jobs</Typography>
        <Button
          variant="contained"
          startIcon={<PlayArrow />}
          onClick={() => setOpenDialog(true)}
        >
          Start Job
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 3 }}>
        {jobs.map((job) => (
          <Card key={job.id}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Box display="flex" alignItems="center">
                  {getQueueIcon(job.queue)}
                  <Typography variant="h6" sx={{ ml: 1 }}>
                    {job.queue.replace('-', ' ').toUpperCase()}
                  </Typography>
                </Box>
                <Chip
                  label={job.status}
                  color={getStatusColor(job.status) as any}
                  size="small"
                />
              </Box>

              <Typography variant="body2" color="text.secondary" gutterBottom>
                Job ID: {job.id}
              </Typography>

              <Typography variant="body2" color="text.secondary" gutterBottom>
                Created: {new Date(job.createdAt).toLocaleString()}
              </Typography>

              {job.startedAt && (
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Started: {new Date(job.startedAt).toLocaleString()}
                </Typography>
              )}

              {job.completedAt && (
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Completed: {new Date(job.completedAt).toLocaleString()}
                </Typography>
              )}

              <Box mt={2}>
                <Typography variant="body2" gutterBottom>
                  Progress: {job.progress}%
                </Typography>
                <Box sx={{ width: '100%', bgcolor: 'grey.200', borderRadius: 1 }}>
                  <Box
                    sx={{
                      width: `${job.progress}%`,
                      bgcolor: job.status === 'failed' ? 'error.main' : 'primary.main',
                      height: 8,
                      borderRadius: 1,
                    }}
                  />
                </Box>
              </Box>

              {job.result && (
                <Box mt={2}>
                  <Typography variant="subtitle2" gutterBottom>
                    Result:
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {JSON.stringify(job.result, null, 2)}
                  </Typography>
                </Box>
              )}

              {job.error && (
                <Box mt={2}>
                  <Typography variant="subtitle2" color="error" gutterBottom>
                    Error:
                  </Typography>
                  <Typography variant="body2" color="error">
                    {job.error}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        ))}
      </Box>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Start Background Job</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Job Type</InputLabel>
            <Select
              value={jobType}
              label="Job Type"
              onChange={(e: SelectChangeEvent<string>) => setJobType(e.target.value)}
            >
              <MenuItem value="inventory">Inventory Processing</MenuItem>
              <MenuItem value="vendor-sync">Vendor Sync</MenuItem>
              <MenuItem value="patch-management">Patch Management</MenuItem>
              <MenuItem value="autofix">Autofix</MenuItem>
            </Select>
          </FormControl>
          <TextField
            margin="dense"
            label="Targets/Parameters"
            fullWidth
            variant="outlined"
            value={formData.targets}
            onChange={(e) => setFormData({ ...formData, targets: e.target.value })}
            placeholder="Enter job-specific parameters"
            sx={{ mb: 2 }}
          />
          <Typography variant="body2" color="text.secondary">
            Enter the parameters specific to the selected job type.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleStartJob} variant="contained">
            Start Job
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Jobs; 