import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Add, Edit, Delete } from '@mui/icons-material';
import axios from 'axios';

interface Application {
  _id: string;
  name: string;
  version: string;
  vendor: string;
  projectId: string;
  hostname: string;
  os: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const Applications: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [projects, setProjects] = useState<Array<{ _id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingApplication, setEditingApplication] = useState<Application | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    version: '',
    vendor: '',
    projectId: '',
    hostname: '',
    os: '',
  });

  useEffect(() => {
    fetchApplications();
    fetchProjects();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await axios.get('/applications');
      setApplications(response.data);
    } catch (error) {
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await axios.get('/projects');
      setProjects(response.data);
    } catch (error) {
      console.error('Failed to load projects');
    }
  };

  const handleOpenDialog = (application?: Application) => {
    if (application) {
      setEditingApplication(application);
      setFormData({
        name: application.name,
        version: application.version,
        vendor: application.vendor,
        projectId: application.projectId,
        hostname: application.hostname,
        os: application.os,
      });
    } else {
      setEditingApplication(null);
      setFormData({
        name: '',
        version: '',
        vendor: '',
        projectId: '',
        hostname: '',
        os: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingApplication(null);
    setFormData({
      name: '',
      version: '',
      vendor: '',
      projectId: '',
      hostname: '',
      os: '',
    });
  };

  const handleSubmit = async () => {
    try {
      if (editingApplication) {
        await axios.put(`/applications/${editingApplication._id}`, formData);
      } else {
        await axios.post('/applications', formData);
      }
      fetchApplications();
      handleCloseDialog();
    } catch (error) {
      setError('Failed to save application');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/applications/${id}`);
      fetchApplications();
    } catch (error) {
      setError('Failed to delete application');
    }
  };

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Name', width: 200 },
    { field: 'version', headerName: 'Version', width: 120 },
    { field: 'vendor', headerName: 'Vendor', width: 150 },
    { field: 'hostname', headerName: 'Hostname', width: 150 },
    { field: 'os', headerName: 'OS', width: 120 },
    { field: 'status', headerName: 'Status', width: 120 },
    {
      field: 'createdAt',
      headerName: 'Created',
      width: 150,
      valueFormatter: (params: any) => new Date(params.value).toLocaleDateString(),
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 120,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<Edit />}
          label="Edit"
          onClick={() => handleOpenDialog(params.row)}
        />,
        <GridActionsCellItem
          icon={<Delete />}
          label="Delete"
          onClick={() => handleDelete(params.id as string)}
        />,
      ],
    },
  ];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Applications</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add Application
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ height: 400, width: '100%' }}>
        <DataGrid
          rows={applications}
          columns={columns}
          loading={loading}
          getRowId={(row) => row._id}
          pageSizeOptions={[5, 10, 25]}
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 10 },
            },
          }}
        />
      </Box>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingApplication ? 'Edit Application' : 'Add Application'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 1 }}>
            <TextField
              label="Name"
              fullWidth
              variant="outlined"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <TextField
              label="Version"
              fullWidth
              variant="outlined"
              value={formData.version}
              onChange={(e) => setFormData({ ...formData, version: e.target.value })}
            />
            <TextField
              label="Vendor"
              fullWidth
              variant="outlined"
              value={formData.vendor}
              onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Project</InputLabel>
              <Select
                value={formData.projectId}
                label="Project"
                onChange={(e: SelectChangeEvent<string>) => setFormData({ ...formData, projectId: e.target.value })}
              >
                {projects.map((project) => (
                  <MenuItem key={project._id} value={project._id}>
                    {project.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Hostname"
              fullWidth
              variant="outlined"
              value={formData.hostname}
              onChange={(e) => setFormData({ ...formData, hostname: e.target.value })}
            />
            <TextField
              label="Operating System"
              fullWidth
              variant="outlined"
              value={formData.os}
              onChange={(e) => setFormData({ ...formData, os: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingApplication ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Applications; 