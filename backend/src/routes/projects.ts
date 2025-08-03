import { Router } from 'express';
import { Project } from '../models';
import { ProjectCreateSchema, ProjectUpdateSchema, ProjectQuerySchema } from '../lib/validation';
import { ValidationError, NotFoundError } from '../lib/errors';
import { createLogger } from '../lib/logger';
import { authenticate, requireMinRole, AuthenticatedRequest } from '../lib/auth';

const router = Router();

// GET /projects - List projects
router.get('/', authenticate, requireMinRole('viewer'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const log = createLogger({ component: 'projects', requestId: (req as any).requestId });
    
    // Parse and validate query parameters
    const queryResult = ProjectQuerySchema.safeParse(req.query);
    if (!queryResult.success) {
      throw new ValidationError('Invalid query parameters');
    }

    const { ownerId, tags } = queryResult.data;
    
    // Build filter
    const filter: any = {};
    if (ownerId) {
      filter.ownerId = ownerId;
    }
    if (tags) {
      filter.tags = { $in: tags.split(',') };
    }

    const projects = await Project.find(filter).sort({ createdAt: -1 });
    
    log.info({ count: projects.length }, 'Retrieved projects');
    
    res.json(projects);
  } catch (error) {
    next(error);
  }
});

// POST /projects - Create project
router.post('/', authenticate, requireMinRole('maintainer'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const log = createLogger({ component: 'projects', requestId: (req as any).requestId });
    
    // Validate request body
    const validationResult = ProjectCreateSchema.safeParse(req.body);
    if (!validationResult.success) {
      throw new ValidationError('Invalid project data');
    }

    const projectData = validationResult.data;
    
    // Create project
    const project = new Project(projectData);
    await project.save();
    
    log.info({ projectId: project._id, name: project.name }, 'Created project');
    
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
});

// GET /projects/:id - Get project by ID
router.get('/:id', authenticate, requireMinRole('viewer'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const log = createLogger({ component: 'projects', requestId: (req as any).requestId });
    
    const project = await Project.findById(req.params['id']);
    if (!project) {
      throw new NotFoundError('Project');
    }
    
    log.info({ projectId: project._id }, 'Retrieved project');
    
    res.json(project);
  } catch (error) {
    next(error);
  }
});

// PUT /projects/:id - Update project
router.put('/:id', authenticate, requireMinRole('maintainer'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const log = createLogger({ component: 'projects', requestId: (req as any).requestId });
    
    // Validate request body
    const validationResult = ProjectUpdateSchema.safeParse(req.body);
    if (!validationResult.success) {
      throw new ValidationError('Invalid project data');
    }

    const updateData = validationResult.data;
    
    const project = await Project.findByIdAndUpdate(
      req.params['id'],
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!project) {
      throw new NotFoundError('Project');
    }
    
    log.info({ projectId: project._id }, 'Updated project');
    
    res.json(project);
  } catch (error) {
    next(error);
  }
});

// DELETE /projects/:id - Delete project
router.delete('/:id', authenticate, requireMinRole('admin'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const log = createLogger({ component: 'projects', requestId: (req as any).requestId });
    
    const project = await Project.findByIdAndDelete(req.params['id']);
    if (!project) {
      throw new NotFoundError('Project');
    }
    
    log.info({ projectId: project._id }, 'Deleted project');
    
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router; 