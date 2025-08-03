import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = process.env['PORT'] || 4000;
const JWT_SECRET = process.env['JWT_SECRET'] || 'your-secret-key';

// In-memory storage for testing
const users: any[] = [];

// Middleware
app.use(cors({
  origin: process.env['FRONTEND_URL'] || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString()
  });
});

// Signup endpoint
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, userData } = req.body;
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = {
      id: Date.now().toString(),
      email,
      password: hashedPassword,
      firstName: userData?.firstName || '',
      lastName: userData?.lastName || '',
      roles: ['viewer'],
      createdAt: new Date()
    };

    users.push(user);

    // Generate token
    const token = jwt.sign(
      { 
        userId: user.id,
        email: user.email,
        roles: user.roles 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ error: 'Failed to create account' });
  }
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { 
        userId: user.id,
        email: user.email,
        roles: user.roles 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Login failed' });
  }
});

// Profile endpoint
app.get('/api/auth/profile', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roles: user.roles
    });
  } catch (error) {
    console.error('Profile error:', error);
    return res.status(401).json({ error: 'Invalid token' });
  }
});

// Dashboard data endpoint
app.get('/api/dashboard', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Mock dashboard data
    const dashboardData = {
      stats: {
        totalProjects: 5,
        totalApplications: 12,
        activeScans: 2,
        completedHardening: 8
      },
      recentActivity: [
        {
          id: 1,
          type: 'scan',
          description: 'Security scan completed for Project Alpha',
          timestamp: new Date().toISOString()
        },
        {
          id: 2,
          type: 'harden',
          description: 'Hardening applied to Server Beta',
          timestamp: new Date(Date.now() - 3600000).toISOString()
        }
      ],
      alerts: [
        {
          id: 1,
          severity: 'high',
          message: 'Critical vulnerability detected in Application X',
          timestamp: new Date().toISOString()
        }
      ]
    };

    return res.json(dashboardData);
  } catch (error) {
    console.error('Dashboard error:', error);
    return res.status(500).json({ error: 'Failed to load dashboard data' });
  }
});

// Dashboard overview endpoint
app.get('/api/dashboard/overview', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Mock dashboard overview data matching frontend expectations
    const overviewData = {
      overview: {
        totalProjects: 5,
        totalApplications: 12,
        totalPatchFacts: 25,
        totalEolFacts: 8
      },
      compliance: {
        totalChecks: 150,
        passedChecks: 135,
        failedChecks: 15,
        complianceScore: 90
      },
      vulnerabilities: {
        totalVulnerabilities: 15,
        critical: 3,
        high: 5,
        medium: 4,
        low: 3
      },
      eol: {
        totalEolItems: 8,
        critical: 2,
        warning: 3,
        info: 3
      }
    };

    return res.json(overviewData);
  } catch (error) {
    console.error('Dashboard overview error:', error);
    return res.status(500).json({ error: 'Failed to load dashboard overview' });
  }
});

// Projects endpoint
app.get('/api/projects', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Mock projects data
    const projects = [
      {
        _id: '1',
        name: 'Project Alpha',
        description: 'Main production environment',
        ownerId: user.id,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '2',
        name: 'Project Beta',
        description: 'Development environment',
        ownerId: user.id,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '3',
        name: 'Project Gamma',
        description: 'Testing environment',
        ownerId: user.id,
        status: 'inactive',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    return res.json(projects);
  } catch (error) {
    console.error('Projects error:', error);
    return res.status(500).json({ error: 'Failed to load projects' });
  }
});

// Applications endpoint
app.get('/api/applications', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Mock applications data
    const applications = [
      {
        _id: '1',
        name: 'Web Application',
        projectId: '1',
        vendor: 'microsoft',
        version: '2.1.0',
        hostname: 'web-server-01',
        os: 'Ubuntu 20.04',
        status: 'active',
        lastSeen: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '2',
        name: 'Database Server',
        projectId: '1',
        vendor: 'oracle',
        version: '19.3.0',
        hostname: 'db-server-01',
        os: 'CentOS 8',
        status: 'active',
        lastSeen: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '3',
        name: 'Load Balancer',
        projectId: '2',
        vendor: 'nginx',
        version: '1.20.1',
        hostname: 'lb-server-01',
        os: 'Ubuntu 18.04',
        status: 'active',
        lastSeen: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    return res.json(applications);
  } catch (error) {
    console.error('Applications error:', error);
    return res.status(500).json({ error: 'Failed to load applications' });
  }
});

// Hardening runs endpoint
app.get('/api/hardening/runs', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Mock hardening runs data
    const hardeningRuns = [
      {
        _id: '1',
        hardeningType: 'cis_compliance',
        targets: ['server-01', 'server-02'],
        status: 'completed',
        startedAt: new Date(Date.now() - 86400000).toISOString(),
        completedAt: new Date(Date.now() - 86400000 + 3600000).toISOString(),
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        progress: 100,
        result: {
          checksPerformed: 25,
          checksPassed: 22,
          checksFailed: 3,
          remediationsApplied: 2
        }
      },
      {
        _id: '2',
        hardeningType: 'security_hardening',
        targets: ['server-03'],
        status: 'running',
        startedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        progress: 65,
        result: {
          checksPerformed: 15,
          checksPassed: 12,
          checksFailed: 3,
          remediationsApplied: 1
        }
      }
    ];

    return res.json({ runs: hardeningRuns });
  } catch (error) {
    console.error('Hardening runs error:', error);
    return res.status(500).json({ error: 'Failed to load hardening runs' });
  }
});

// Scanning runs endpoint
app.get('/api/scanning/runs', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Mock scanning runs data
    const scanningRuns = [
      {
        _id: '1',
        scanType: 'nmap',
        targets: ['192.168.1.10', '192.168.1.11'],
        status: 'completed',
        startedAt: new Date(Date.now() - 172800000).toISOString(),
        completedAt: new Date(Date.now() - 172800000 + 7200000).toISOString(),
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        progress: 100,
        result: {
          vulnerabilitiesFound: 8,
          criticalIssues: 2
        }
      },
      {
        _id: '2',
        scanType: 'vulnerability',
        targets: ['web-server-01'],
        status: 'completed',
        startedAt: new Date(Date.now() - 86400000).toISOString(),
        completedAt: new Date(Date.now() - 86400000 + 5400000).toISOString(),
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        progress: 100,
        result: {
          vulnerabilitiesFound: 5,
          criticalIssues: 1
        }
      }
    ];

    return res.json({ runs: scanningRuns });
  } catch (error) {
    console.error('Scanning runs error:', error);
    return res.status(500).json({ error: 'Failed to load scanning runs' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Signup: http://localhost:${PORT}/api/auth/signup`);
  console.log(`Login: http://localhost:${PORT}/api/auth/login`);
  console.log(`Dashboard: http://localhost:${PORT}/api/dashboard`);
  console.log(`Projects: http://localhost:${PORT}/api/projects`);
  console.log(`Applications: http://localhost:${PORT}/api/applications`);
  console.log(`Hardening: http://localhost:${PORT}/api/hardening/runs`);
  console.log(`Scanning: http://localhost:${PORT}/api/scanning/runs`);
});

// Additional endpoints for full CRUD operations

// Create project endpoint
app.post('/api/projects', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { name, description } = req.body;
    
    // Mock project creation
    const newProject = {
      _id: Date.now().toString(),
      name,
      description,
      ownerId: user.id,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return res.status(201).json(newProject);
  } catch (error) {
    console.error('Create project error:', error);
    return res.status(500).json({ error: 'Failed to create project' });
  }
});

// Update project endpoint
app.put('/api/projects/:id', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { id } = req.params;
    const { name, description } = req.body;
    
    // Mock project update
    const updatedProject = {
      _id: id,
      name,
      description,
      ownerId: user.id,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return res.json(updatedProject);
  } catch (error) {
    console.error('Update project error:', error);
    return res.status(500).json({ error: 'Failed to update project' });
  }
});

// Delete project endpoint
app.delete('/api/projects/:id', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { id } = req.params;
    
    // Mock project deletion
    return res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    return res.status(500).json({ error: 'Failed to delete project' });
  }
});

// Create application endpoint
app.post('/api/applications', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { name, version, vendor, projectId, hostname, os } = req.body;
    
    // Mock application creation
    const newApplication = {
      _id: Date.now().toString(),
      name,
      version,
      vendor,
      projectId,
      hostname,
      os,
      status: 'active',
      lastSeen: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return res.status(201).json(newApplication);
  } catch (error) {
    console.error('Create application error:', error);
    return res.status(500).json({ error: 'Failed to create application' });
  }
});

// Update application endpoint
app.put('/api/applications/:id', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { id } = req.params;
    const { name, version, vendor, projectId, hostname, os } = req.body;
    
    // Mock application update
    const updatedApplication = {
      _id: id,
      name,
      version,
      vendor,
      projectId,
      hostname,
      os,
      status: 'active',
      lastSeen: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return res.json(updatedApplication);
  } catch (error) {
    console.error('Update application error:', error);
    return res.status(500).json({ error: 'Failed to update application' });
  }
});

// Delete application endpoint
app.delete('/api/applications/:id', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { id } = req.params;
    
    // Mock application deletion
    return res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    console.error('Delete application error:', error);
    return res.status(500).json({ error: 'Failed to delete application' });
  }
});

// Start hardening run endpoint
app.post('/api/hardening/run', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { targets, options } = req.body;
    
    // Mock hardening run creation
    const newRun = {
      _id: Date.now().toString(),
      hardeningType: 'cis_compliance',
      targets,
      status: 'pending',
      startedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      progress: 0
    };

    return res.status(201).json(newRun);
  } catch (error) {
    console.error('Start hardening run error:', error);
    return res.status(500).json({ error: 'Failed to start hardening run' });
  }
});

// Start scan run endpoint
app.post('/api/scanning/run', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { targets, scanType, options } = req.body;
    
    // Mock scan run creation
    const newRun = {
      _id: Date.now().toString(),
      scanType,
      targets,
      status: 'pending',
      startedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      progress: 0
    };

    return res.status(201).json(newRun);
  } catch (error) {
    console.error('Start scan run error:', error);
    return res.status(500).json({ error: 'Failed to start scan run' });
  }
}); 