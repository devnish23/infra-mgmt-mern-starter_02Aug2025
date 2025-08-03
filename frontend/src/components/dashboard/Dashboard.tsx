import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  Security,
  Warning,
  CheckCircle,
  Error,
  TrendingUp,
} from '@mui/icons-material';
import axios from 'axios';

interface DashboardData {
  overview: {
    totalProjects: number;
    totalApplications: number;
    totalPatchFacts: number;
    totalEolFacts: number;
  };
  compliance: {
    totalChecks: number;
    passedChecks: number;
    failedChecks: number;
    complianceScore: number;
  };
  vulnerabilities: {
    totalVulnerabilities: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  eol: {
    totalEolItems: number;
    critical: number;
    warning: number;
    info: number;
  };
}

const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await axios.get('/dashboard/overview');
        setData(response.data);
      } catch (error) {
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 3 }}>
        {/* Overview Cards */}
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center">
              <CheckCircle color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">Projects</Typography>
            </Box>
            <Typography variant="h4" color="primary">
              {data?.overview.totalProjects || 0}
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box display="flex" alignItems="center">
              <Security color="secondary" sx={{ mr: 1 }} />
              <Typography variant="h6">Applications</Typography>
            </Box>
            <Typography variant="h4" color="secondary">
              {data?.overview.totalApplications || 0}
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box display="flex" alignItems="center">
              <TrendingUp color="success" sx={{ mr: 1 }} />
              <Typography variant="h6">Patches</Typography>
            </Box>
            <Typography variant="h4" color="success.main">
              {data?.overview.totalPatchFacts || 0}
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box display="flex" alignItems="center">
              <Warning color="warning" sx={{ mr: 1 }} />
              <Typography variant="h6">EOL Items</Typography>
            </Box>
            <Typography variant="h4" color="warning.main">
              {data?.overview.totalEolFacts || 0}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 3, mt: 3 }}>
        {/* Compliance Section */}
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Compliance Overview
          </Typography>
          <Box display="flex" alignItems="center" mb={2}>
            <CircularProgress
              variant="determinate"
              value={data?.compliance.complianceScore || 0}
              size={60}
              sx={{ mr: 2 }}
            />
            <Box>
              <Typography variant="h4">
                {data?.compliance.complianceScore || 0}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Compliance Score
              </Typography>
            </Box>
          </Box>
          <List dense>
            <ListItem>
              <ListItemIcon>
                <CheckCircle color="success" />
              </ListItemIcon>
              <ListItemText
                primary={`${data?.compliance.passedChecks || 0} Passed Checks`}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Error color="error" />
              </ListItemIcon>
              <ListItemText
                primary={`${data?.compliance.failedChecks || 0} Failed Checks`}
              />
            </ListItem>
          </List>
        </Paper>

        {/* Vulnerabilities Section */}
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Vulnerabilities
          </Typography>
          <List dense>
            <ListItem>
              <ListItemIcon>
                <Error color="error" />
              </ListItemIcon>
              <ListItemText
                primary={`${data?.vulnerabilities.critical || 0} Critical`}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Warning color="warning" />
              </ListItemIcon>
              <ListItemText
                primary={`${data?.vulnerabilities.high || 0} High`}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Security color="info" />
              </ListItemIcon>
              <ListItemText
                primary={`${data?.vulnerabilities.medium || 0} Medium`}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <CheckCircle color="success" />
              </ListItemIcon>
              <ListItemText
                primary={`${data?.vulnerabilities.low || 0} Low`}
              />
            </ListItem>
          </List>
        </Paper>
      </Box>

      {/* EOL Section */}
      <Paper sx={{ p: 2, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          End of Life Items
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
          <Box textAlign="center">
            <Error color="error" sx={{ fontSize: 40 }} />
            <Typography variant="h4" color="error">
              {data?.eol.critical || 0}
            </Typography>
            <Typography variant="body2">Critical</Typography>
          </Box>
          <Box textAlign="center">
            <Warning color="warning" sx={{ fontSize: 40 }} />
            <Typography variant="h4" color="warning.main">
              {data?.eol.warning || 0}
            </Typography>
            <Typography variant="body2">Warning</Typography>
          </Box>
          <Box textAlign="center">
            <CheckCircle color="info" sx={{ fontSize: 40 }} />
            <Typography variant="h4" color="info.main">
              {data?.eol.info || 0}
            </Typography>
            <Typography variant="body2">Info</Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default Dashboard; 