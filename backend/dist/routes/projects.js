"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const models_1 = require("../models");
const validation_1 = require("../lib/validation");
const errors_1 = require("../lib/errors");
const logger_1 = require("../lib/logger");
const auth_1 = require("../lib/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticate, (0, auth_1.requireMinRole)('viewer'), async (req, res, next) => {
    try {
        const log = (0, logger_1.createLogger)({ component: 'projects', requestId: req.requestId });
        const queryResult = validation_1.ProjectQuerySchema.safeParse(req.query);
        if (!queryResult.success) {
            throw new errors_1.ValidationError('Invalid query parameters');
        }
        const { ownerId, tags } = queryResult.data;
        const filter = {};
        if (ownerId) {
            filter.ownerId = ownerId;
        }
        if (tags) {
            filter.tags = { $in: tags.split(',') };
        }
        const projects = await models_1.Project.find(filter).sort({ createdAt: -1 });
        log.info({ count: projects.length }, 'Retrieved projects');
        res.json(projects);
    }
    catch (error) {
        next(error);
    }
});
router.post('/', auth_1.authenticate, (0, auth_1.requireMinRole)('maintainer'), async (req, res, next) => {
    try {
        const log = (0, logger_1.createLogger)({ component: 'projects', requestId: req.requestId });
        const validationResult = validation_1.ProjectCreateSchema.safeParse(req.body);
        if (!validationResult.success) {
            throw new errors_1.ValidationError('Invalid project data');
        }
        const projectData = validationResult.data;
        const project = new models_1.Project(projectData);
        await project.save();
        log.info({ projectId: project._id, name: project.name }, 'Created project');
        res.status(201).json(project);
    }
    catch (error) {
        next(error);
    }
});
router.get('/:id', auth_1.authenticate, (0, auth_1.requireMinRole)('viewer'), async (req, res, next) => {
    try {
        const log = (0, logger_1.createLogger)({ component: 'projects', requestId: req.requestId });
        const project = await models_1.Project.findById(req.params['id']);
        if (!project) {
            throw new errors_1.NotFoundError('Project');
        }
        log.info({ projectId: project._id }, 'Retrieved project');
        res.json(project);
    }
    catch (error) {
        next(error);
    }
});
router.put('/:id', auth_1.authenticate, (0, auth_1.requireMinRole)('maintainer'), async (req, res, next) => {
    try {
        const log = (0, logger_1.createLogger)({ component: 'projects', requestId: req.requestId });
        const validationResult = validation_1.ProjectUpdateSchema.safeParse(req.body);
        if (!validationResult.success) {
            throw new errors_1.ValidationError('Invalid project data');
        }
        const updateData = validationResult.data;
        const project = await models_1.Project.findByIdAndUpdate(req.params['id'], updateData, { new: true, runValidators: true });
        if (!project) {
            throw new errors_1.NotFoundError('Project');
        }
        log.info({ projectId: project._id }, 'Updated project');
        res.json(project);
    }
    catch (error) {
        next(error);
    }
});
router.delete('/:id', auth_1.authenticate, (0, auth_1.requireMinRole)('admin'), async (req, res, next) => {
    try {
        const log = (0, logger_1.createLogger)({ component: 'projects', requestId: req.requestId });
        const project = await models_1.Project.findByIdAndDelete(req.params['id']);
        if (!project) {
            throw new errors_1.NotFoundError('Project');
        }
        log.info({ projectId: project._id }, 'Deleted project');
        res.status(204).send();
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=projects.js.map