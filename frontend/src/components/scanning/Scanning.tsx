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
import { Security, PlayArrow, Error as ErrorIcon, Warning, Info } from '@mui/icons-material';
import axios from 'axios';

interface ScanRun {
  _id: string;
  scanType: string;
  targets: string[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: string;
  completedAt?: string;
  createdAt: string;
  progress?: number;
  result?: {
    vulnerabilitiesFound?: number;
    criticalIssues?: number;
  };
  error?: string;
}

const Scanning: React.FC = () => {
  const [runs, setRuns] = useState<ScanRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    targets: '',
    scanType: 'nmap' as const,
    options: {},
  });

  useEffect(() => {
    fetchRuns();
  }, []);

  const fetchRuns = async () => {
    try {
      const response = await axios.get('/scanning/runs');
      setRuns(response.data.runs || []);
    } catch (error) {
      setError('Failed to load scan runs');
    } finally {
      setLoading(false);
    }
  };

  const handleStartScan = async () => {
    try {
      const targets = formData.targets.split(',').map(t => t.trim()).filter(t => t);
      await axios.post('/scanning/run', {
        targets,
        scanType: formData.scanType,
        options: formData.options,
      });
      setOpenDialog(false);
      setFormData({ targets: '', scanType: 'nmap', options: {} });
      fetchRuns();
    } catch (error) {
      setError('Failed to start scan');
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

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <ErrorIcon color="error" />;
      case 'high':
        return <Warning color="warning" />;
      case 'medium':
        return <Info color="info" />;
      case 'low':
        return <Info color="success" />;
      default:
        return <Info />;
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
        <Typography variant="h4">Security Scanning</Typography>
        <Button
          variant="contained"
          startIcon={<PlayArrow />}
          onClick={() => setOpenDialog(true)}
        >
          Start Scan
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
                  <Typography variant="h6">Security Scan</Typography>
                </Box>
                <Chip
                  label={run.status}
                  color={getStatusColor(run.status) as any}
                  size="small"
                />
              </Box>

              <Typography variant="body2" color="text.secondary" gutterBottom>
                Scan ID: {run._id}
              </Typography>

              <Typography variant="body2" color="text.secondary" gutterBottom>
                Created: {new Date(run.createdAt).toLocaleString()}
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
                        Vulnerabilities Found
                      </Typography>
                      <Typography variant="h6" color="error">
                        {run.result.vulnerabilitiesFound || 0}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Critical Issues
                      </Typography>
                      <Typography variant="h6" color="error">
                        {run.result.criticalIssues || 0}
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
        <DialogTitle>Start Security Scan</DialogTitle>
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
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Scan Type</InputLabel>
            <Select
              value={formData.scanType}
              label="Scan Type"
              onChange={(e) => setFormData({ ...formData, scanType: e.target.value as any })}
            >
              <MenuItem value="nmap">Nmap Network Scan</MenuItem>
              <MenuItem value="dependency">Dependency Scan</MenuItem>
              <MenuItem value="configuration">Configuration Scan</MenuItem>
              <MenuItem value="authenticated">Authenticated Scan</MenuItem>
            </Select>
          </FormControl>
          <Typography variant="body2" color="text.secondary">
            Select the type of security scan to perform on the specified targets.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleStartScan} variant="contained">
            Start Scan
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Scanning; 