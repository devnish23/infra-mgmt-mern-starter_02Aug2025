import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/infra-mgmt';

// MongoDB Connection
mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// User Schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String, default: '' },
  lastName: { type: String, default: '' },
  roles: [{ type: String, default: ['viewer'] }],
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Project Schema
const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  ownerId: { type: String, required: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Project = mongoose.model('Project', projectSchema);

// Application Schema
const applicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  projectId: { type: String, required: true },
  vendor: { type: String },
  version: { type: String },
  hostname: { type: String },
  os: { type: String },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  lastSeen: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Application = mongoose.model('Application', applicationSchema);

// Hardening Run Schema
const hardeningRunSchema = new mongoose.Schema({
  hardeningType: { type: String, required: true },
  targets: [{ type: String }],
  status: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  progress: { type: Number, default: 0 },
  result: {
    checksPerformed: { type: Number, default: 0 },
    checksPassed: { type: Number, default: 0 },
    checksFailed: { type: Number, default: 0 },
    remediationsApplied: { type: Number, default: 0 }
  },
  error: { type: String }
});

const HardeningRun = mongoose.model('HardeningRun', hardeningRunSchema);

// Scan Run Schema
const scanRunSchema = new mongoose.Schema({
  scanType: { type: String, required: true },
  targets: [{ type: String }],
  status: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  progress: { type: Number, default: 0 },
  result: {
    vulnerabilitiesFound: { type: Number, default: 0 },
    criticalIssues: { type: Number, default: 0 }
  },
  error: { type: String }
});

const ScanRun = mongoose.model('ScanRun', scanRunSchema);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Authentication middleware
const authenticateToken = async (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Signup endpoint
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, userData } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = new User({
      email,
      password: hashedPassword,
      firstName: userData?.firstName || '',
      lastName: userData?.lastName || '',
      roles: ['viewer']
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { 
        userId: user._id,
        email: user.email,
        roles: user.roles 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(201).json({
      token,
      user: {
        id: user._id,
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
    const user = await User.findOne({ email });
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
        userId: user._id,
        email: user.email,
        roles: user.roles 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      token,
      user: {
        id: user._id,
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
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    return res.json({
      id: req.user._id,
      email: req.user.email,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      roles: req.user.roles
    });
  } catch (error) {
    console.error('Profile error:', error);
    return res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Dashboard overview endpoint
app.get('/api/dashboard/overview', authenticateToken, async (req, res) => {
  try {
    // Get counts from database
    const totalProjects = await Project.countDocuments();
    const totalApplications = await Application.countDocuments();
    const totalHardeningRuns = await HardeningRun.countDocuments();
    const totalScanRuns = await ScanRun.countDocuments();

    // Mock additional data for now
    const overviewData = {
      overview: {
        totalProjects,
        totalApplications,
        totalPatchFacts: 25, // Mock data
        totalEolFacts: 8 // Mock data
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

// Projects endpoints
app.get('/api/projects', authenticateToken, async (req, res) => {
  try {
    const projects = await Project.find({ ownerId: req.user._id });
    return res.json(projects);
  } catch (error) {
    console.error('Projects error:', error);
    return res.status(500).json({ error: 'Failed to load projects' });
  }
});

app.post('/api/projects', authenticateToken, async (req, res) => {
  try {
    const { name, description } = req.body;
    
    const project = new Project({
      name,
      description,
      ownerId: req.user._id
    });

    await project.save();
    return res.status(201).json(project);
  } catch (error) {
    console.error('Create project error:', error);
    return res.status(500).json({ error: 'Failed to create project' });
  }
});

app.put('/api/projects/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    
    const project = await Project.findOneAndUpdate(
      { _id: id, ownerId: req.user._id },
      { name, description, updatedAt: new Date() },
      { new: true }
    );

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    return res.json(project);
  } catch (error) {
    console.error('Update project error:', error);
    return res.status(500).json({ error: 'Failed to update project' });
  }
});

app.delete('/api/projects/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const project = await Project.findOneAndDelete({ _id: id, ownerId: req.user._id });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    return res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    return res.status(500).json({ error: 'Failed to delete project' });
  }
});

// Applications endpoints
app.get('/api/applications', authenticateToken, async (req, res) => {
  try {
    const applications = await Application.find();
    return res.json(applications);
  } catch (error) {
    console.error('Applications error:', error);
    return res.status(500).json({ error: 'Failed to load applications' });
  }
});

app.post('/api/applications', authenticateToken, async (req, res) => {
  try {
    const { name, version, vendor, projectId, hostname, os } = req.body;
    
    const application = new Application({
      name,
      version,
      vendor,
      projectId,
      hostname,
      os
    });

    await application.save();
    return res.status(201).json(application);
  } catch (error) {
    console.error('Create application error:', error);
    return res.status(500).json({ error: 'Failed to create application' });
  }
});

app.put('/api/applications/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, version, vendor, projectId, hostname, os } = req.body;
    
    const application = await Application.findByIdAndUpdate(
      id,
      { name, version, vendor, projectId, hostname, os, updatedAt: new Date() },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    return res.json(application);
  } catch (error) {
    console.error('Update application error:', error);
    return res.status(500).json({ error: 'Failed to update application' });
  }
});

app.delete('/api/applications/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const application = await Application.findByIdAndDelete(id);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    return res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    console.error('Delete application error:', error);
    return res.status(500).json({ error: 'Failed to delete application' });
  }
});

// Hardening runs endpoints
app.get('/api/hardening/runs', authenticateToken, async (req, res) => {
  try {
    const runs = await HardeningRun.find().sort({ createdAt: -1 });
    return res.json({ runs });
  } catch (error) {
    console.error('Hardening runs error:', error);
    return res.status(500).json({ error: 'Failed to load hardening runs' });
  }
});

app.post('/api/hardening/run', authenticateToken, async (req, res) => {
  try {
    const { targets, options } = req.body;
    
    const run = new HardeningRun({
      hardeningType: 'cis_compliance',
      targets,
      status: 'pending'
    });

    await run.save();
    return res.status(201).json(run);
  } catch (error) {
    console.error('Start hardening run error:', error);
    return res.status(500).json({ error: 'Failed to start hardening run' });
  }
});

// Scanning runs endpoints
app.get('/api/scanning/runs', authenticateToken, async (req, res) => {
  try {
    const runs = await ScanRun.find().sort({ createdAt: -1 });
    return res.json({ runs });
  } catch (error) {
    console.error('Scanning runs error:', error);
    return res.status(500).json({ error: 'Failed to load scanning runs' });
  }
});

app.post('/api/scanning/run', authenticateToken, async (req, res) => {
  try {
    const { targets, scanType, options } = req.body;
    
    const run = new ScanRun({
      scanType,
      targets,
      status: 'pending'
    });

    await run.save();
    return res.status(201).json(run);
  } catch (error) {
    console.error('Start scan run error:', error);
    return res.status(500).json({ error: 'Failed to start scan run' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Production server started on port ${PORT}`);
  console.log(`MongoDB URI: ${MONGODB_URI}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
}); 