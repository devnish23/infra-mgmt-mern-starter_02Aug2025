const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/infra-mgmt';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Schemas (same as in index-prod.ts)
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String, default: '' },
  lastName: { type: String, default: '' },
  roles: [{ type: String, default: ['viewer'] }],
  createdAt: { type: Date, default: Date.now }
});

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  ownerId: { type: String, required: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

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

const User = mongoose.model('User', userSchema);
const Project = mongoose.model('Project', projectSchema);
const Application = mongoose.model('Application', applicationSchema);
const HardeningRun = mongoose.model('HardeningRun', hardeningRunSchema);
const ScanRun = mongoose.model('ScanRun', scanRunSchema);

async function setupDatabase() {
  try {
    console.log('Setting up database...');

    // Clear existing data
    await User.deleteMany({});
    await Project.deleteMany({});
    await Application.deleteMany({});
    await HardeningRun.deleteMany({});
    await ScanRun.deleteMany({});

    console.log('Cleared existing data');

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 12);
    const adminUser = new User({
      email: 'admin@example.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      roles: ['admin']
    });
    await adminUser.save();
    console.log('Created admin user');

    // Create sample projects
    const project1 = new Project({
      name: 'Project Alpha',
      description: 'Main production environment',
      ownerId: adminUser._id,
      status: 'active'
    });
    await project1.save();

    const project2 = new Project({
      name: 'Project Beta',
      description: 'Development environment',
      ownerId: adminUser._id,
      status: 'active'
    });
    await project2.save();

    const project3 = new Project({
      name: 'Project Gamma',
      description: 'Testing environment',
      ownerId: adminUser._id,
      status: 'inactive'
    });
    await project3.save();
    console.log('Created sample projects');

    // Create sample applications
    const app1 = new Application({
      name: 'Web Application',
      projectId: project1._id,
      vendor: 'microsoft',
      version: '2.1.0',
      hostname: 'web-server-01',
      os: 'Ubuntu 20.04',
      status: 'active'
    });
    await app1.save();

    const app2 = new Application({
      name: 'Database Server',
      projectId: project1._id,
      vendor: 'oracle',
      version: '19.3.0',
      hostname: 'db-server-01',
      os: 'CentOS 8',
      status: 'active'
    });
    await app2.save();

    const app3 = new Application({
      name: 'Load Balancer',
      projectId: project2._id,
      vendor: 'nginx',
      version: '1.20.1',
      hostname: 'lb-server-01',
      os: 'Ubuntu 18.04',
      status: 'active'
    });
    await app3.save();
    console.log('Created sample applications');

    // Create sample hardening runs
    const hardeningRun1 = new HardeningRun({
      hardeningType: 'cis_compliance',
      targets: ['server-01', 'server-02'],
      status: 'completed',
      startedAt: new Date(Date.now() - 86400000),
      completedAt: new Date(Date.now() - 86400000 + 3600000),
      progress: 100,
      result: {
        checksPerformed: 25,
        checksPassed: 22,
        checksFailed: 3,
        remediationsApplied: 2
      }
    });
    await hardeningRun1.save();

    const hardeningRun2 = new HardeningRun({
      hardeningType: 'security_hardening',
      targets: ['server-03'],
      status: 'running',
      startedAt: new Date(),
      progress: 65,
      result: {
        checksPerformed: 15,
        checksPassed: 12,
        checksFailed: 3,
        remediationsApplied: 1
      }
    });
    await hardeningRun2.save();
    console.log('Created sample hardening runs');

    // Create sample scan runs
    const scanRun1 = new ScanRun({
      scanType: 'nmap',
      targets: ['192.168.1.10', '192.168.1.11'],
      status: 'completed',
      startedAt: new Date(Date.now() - 172800000),
      completedAt: new Date(Date.now() - 172800000 + 7200000),
      progress: 100,
      result: {
        vulnerabilitiesFound: 8,
        criticalIssues: 2
      }
    });
    await scanRun1.save();

    const scanRun2 = new ScanRun({
      scanType: 'vulnerability',
      targets: ['web-server-01'],
      status: 'completed',
      startedAt: new Date(Date.now() - 86400000),
      completedAt: new Date(Date.now() - 86400000 + 5400000),
      progress: 100,
      result: {
        vulnerabilitiesFound: 5,
        criticalIssues: 1
      }
    });
    await scanRun2.save();
    console.log('Created sample scan runs');

    console.log('Database setup completed successfully!');
    console.log('Admin user: admin@example.com / admin123');
    console.log('Sample data has been created for testing.');

  } catch (error) {
    console.error('Database setup failed:', error);
  } finally {
    mongoose.connection.close();
  }
}

setupDatabase(); 