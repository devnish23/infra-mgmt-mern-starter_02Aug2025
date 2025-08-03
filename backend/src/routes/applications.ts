import { Router } from 'express';
import { Application } from '../models';
import { ApplicationCreateSchema, ApplicationUpdateSchema, ApplicationQuerySchema } from '../lib/validation';
import { ValidationError, NotFoundError } from '../lib/errors';
import { createLogger } from '../lib/logger';
import { authenticate, requireMinRole, AuthenticatedRequest } from '../lib/auth';

const router = Router();

// GET /applications - List applications
router.get('/', authenticate, requireMinRole('viewer'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const log = createLogger({ component: 'applications', requestId: (req as any).requestId });
    
    // Parse and validate query parameters
    const queryResult = ApplicationQuerySchema.safeParse(req.query);
    if (!queryResult.success) {
      throw new ValidationError('Invalid query parameters');
    }

    const { projectId, vendorKey, env } = queryResult.data;
    
    // Build filter
    const filter: any = {};
    if (projectId) {
      filter.projectId = projectId;
    }
    if (vendorKey) {
      filter.vendorKey = vendorKey;
    }
    if (env) {
      filter.env = env;
    }

    const applications = await Application.find(filter).sort({ createdAt: -1 });
    
    log.info({ count: applications.length }, 'Retrieved applications');
    
    res.json(applications);
  } catch (error) {
    next(error);
  }
});

// POST /applications - Create application
router.post('/', authenticate, requireMinRole('maintainer'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const log = createLogger({ component: 'applications', requestId: (req as any).requestId });
    
    // Validate request body
    const validationResult = ApplicationCreateSchema.safeParse(req.body);
    if (!validationResult.success) {
      throw new ValidationError('Invalid application data');
    }

    const applicationData = validationResult.data;
    
    // Create application
    const application = new Application(applicationData);
    await application.save();
    
    log.info({ 
      applicationId: application._id, 
      name: application.name, 
      projectId: application.projectId 
    }, 'Created application');
    
    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
});

// GET /applications/:id - Get application by ID
router.get('/:id', authenticate, requireMinRole('viewer'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const log = createLogger({ component: 'applications', requestId: (req as any).requestId });
    
    const application = await Application.findById(req.params['id']);
    if (!application) {
      throw new NotFoundError('Application');
    }
    
    log.info({ applicationId: application._id }, 'Retrieved application');
    
    res.json(application);
  } catch (error) {
    next(error);
  }
});

// PUT /applications/:id - Update application
router.put('/:id', authenticate, requireMinRole('maintainer'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const log = createLogger({ component: 'applications', requestId: (req as any).requestId });
    
    // Validate request body
    const validationResult = ApplicationUpdateSchema.safeParse(req.body);
    if (!validationResult.success) {
      throw new ValidationError('Invalid application data');
    }

    const updateData = validationResult.data;
    
    const application = await Application.findByIdAndUpdate(
      req.params['id'],
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!application) {
      throw new NotFoundError('Application');
    }
    
    log.info({ applicationId: application._id }, 'Updated application');
    
    res.json(application);
  } catch (error) {
    next(error);
  }
});

// DELETE /applications/:id - Delete application
router.delete('/:id', authenticate, requireMinRole('admin'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const log = createLogger({ component: 'applications', requestId: (req as any).requestId });
    
    const application = await Application.findByIdAndDelete(req.params['id']);
    if (!application) {
      throw new NotFoundError('Application');
    }
    
    log.info({ applicationId: application._id }, 'Deleted application');
    
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router; 