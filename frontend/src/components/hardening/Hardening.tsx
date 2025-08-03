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
import { Security } from '@mui/icons-material';
import axios from 'axios';

interface HardeningRun {
  _id: string;
  hardeningType: string;
  targets: string[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: string;
  completedAt?: string;
  createdAt: string;
  progress?: number;
  result?: {
    checksPerformed?: number;
    checksPassed?: number;
    checksFailed?: number;
    remediationsApplied?: number;
  };
  error?: string;
}

const Hardening: React.FC = () => {
  const [runs, setRuns] = useState<HardeningRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    targets: '',
    options: {},
  });

  useEffect(() => {
    fetchRuns();
  }, []);

  const fetchRuns = async () => {
    try {
      const response = await axios.get('/hardening/runs');
      setRuns(response.data.runs || []);
    } catch (error) {
      setError('Failed to load hardening runs');
    } finally {
      setLoading(false);
    }
  };

  const handleStartRun = async () => {
    try {
      const targets = formData.targets.split(',').map(t => t.trim()).filter(t => t);
      await axios.post('/hardening/run', {
        targets,
        options: formData.options,
      });
      setOpenDialog(false);
      setFormData({ targets: '', options: {} });
      fetchRuns();
    } catch (error) {
      setError('Failed to start hardening run');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'running':
        return 'warning';
      case 'failed':
        return 'error';
      default:
        return 'default';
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
        <Typography variant="h4">Hardening</Typography>
        <Button
          variant="contained"
          startIcon={<Security />}
          onClick={() => setOpenDialog(true)}
        >
          Start Hardening Run
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 3 }}>
        {runs.map((run) => (
          <Card key={run._id}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Box display="flex" alignItems="center">
                  <Security color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">Hardening Run</Typography>
                </Box>
                <Chip
                  label={run.status}
                  color={getStatusColor(run.status) as any}
                  size="small"
                />
              </Box>

              <Typography variant="body2" color="text.secondary" gutterBottom>
                Run ID: {run._id}
              </Typography>

              <Typography variant="body2" color="text.secondary" gutterBottom>
                Created: {new Date(run.startedAt).toLocaleString()}
              </Typography>

              {run.completedAt && (
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Completed: {new Date(run.completedAt).toLocaleString()}
                </Typography>
              )}

              <Box mt={2}>
                <Typography variant="body2" gutterBottom>
                  Progress: {run.progress || 0}%
                </Typography>
                <Box sx={{ width: '100%', bgcolor: 'grey.200', borderRadius: 1 }}>
                  <Box
                    sx={{
                      width: `${run.progress || 0}%`,
                      bgcolor: run.status === 'failed' ? 'error.main' : 'primary.main',
                      height: 8,
                      borderRadius: 1,
                    }}
                  />
                </Box>
              </Box>

              {run.result && (
                <Box mt={2}>
                  <Typography variant="subtitle2" gutterBottom>
                    Results:
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Checks Performed
                      </Typography>
                      <Typography variant="h6" color="primary">
                        {run.result.checksPerformed || 0}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Checks Passed
                      </Typography>
                      <Typography variant="h6" color="success.main">
                        {run.result.checksPassed || 0}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Checks Failed
                      </Typography>
                      <Typography variant="h6" color="error">
                        {run.result.checksFailed || 0}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Remediations Applied
                      </Typography>
                      <Typography variant="h6" color="warning.main">
                        {run.result.remediationsApplied || 0}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              )}

              {run.error && (
                <Box mt={2}>
                  <Typography variant="subtitle2" color="error" gutterBottom>
                    Error:
                  </Typography>
                  <Typography variant="body2" color="error">
                    {run.error}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        ))}
      </Box>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Start Hardening Run</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Targets (comma-separated)"
            fullWidth
            variant="outlined"
            value={formData.targets}
            onChange={(e) => setFormData({ ...formData, targets: e.target.value })}
            placeholder="server1.example.com, server2.example.com"
            sx={{ mb: 2 }}
          />
          <Typography variant="body2" color="text.secondary">
            Enter the hostnames or IP addresses of the targets to harden.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleStartRun} variant="contained">
            Start Run
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Hardening; 