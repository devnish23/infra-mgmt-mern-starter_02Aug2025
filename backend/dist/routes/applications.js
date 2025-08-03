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
        const log = (0, logger_1.createLogger)({ component: 'applications', requestId: req.requestId });
        const queryResult = validation_1.ApplicationQuerySchema.safeParse(req.query);
        if (!queryResult.success) {
            throw new errors_1.ValidationError('Invalid query parameters');
        }
        const { projectId, vendorKey, env } = queryResult.data;
        const filter = {};
        if (projectId) {
            filter.projectId = projectId;
        }
        if (vendorKey) {
            filter.vendorKey = vendorKey;
        }
        if (env) {
            filter.env = env;
        }
        const applications = await models_1.Application.find(filter).sort({ createdAt: -1 });
        log.info({ count: applications.length }, 'Retrieved applications');
        res.json(applications);
    }
    catch (error) {
        next(error);
    }
});
router.post('/', auth_1.authenticate, (0, auth_1.requireMinRole)('maintainer'), async (req, res, next) => {
    try {
        const log = (0, logger_1.createLogger)({ component: 'applications', requestId: req.requestId });
        const validationResult = validation_1.ApplicationCreateSchema.safeParse(req.body);
        if (!validationResult.success) {
            throw new errors_1.ValidationError('Invalid application data');
        }
        const applicationData = validationResult.data;
        const application = new models_1.Application(applicationData);
        await application.save();
        log.info({
            applicationId: application._id,
            name: application.name,
            projectId: application.projectId
        }, 'Created application');
        res.status(201).json(application);
    }
    catch (error) {
        next(error);
    }
});
router.get('/:id', auth_1.authenticate, (0, auth_1.requireMinRole)('viewer'), async (req, res, next) => {
    try {
        const log = (0, logger_1.createLogger)({ component: 'applications', requestId: req.requestId });
        const application = await models_1.Application.findById(req.params['id']);
        if (!application) {
            throw new errors_1.NotFoundError('Application');
        }
        log.info({ applicationId: application._id }, 'Retrieved application');
        res.json(application);
    }
    catch (error) {
        next(error);
    }
});
router.put('/:id', auth_1.authenticate, (0, auth_1.requireMinRole)('maintainer'), async (req, res, next) => {
    try {
        const log = (0, logger_1.createLogger)({ component: 'applications', requestId: req.requestId });
        const validationResult = validation_1.ApplicationUpdateSchema.safeParse(req.body);
        if (!validationResult.success) {
            throw new errors_1.ValidationError('Invalid application data');
        }
        const updateData = validationResult.data;
        const application = await models_1.Application.findByIdAndUpdate(req.params['id'], updateData, { new: true, runValidators: true });
        if (!application) {
            throw new errors_1.NotFoundError('Application');
        }
        log.info({ applicationId: application._id }, 'Updated application');
        res.json(application);
    }
    catch (error) {
        next(error);
    }
});
router.delete('/:id', auth_1.authenticate, (0, auth_1.requireMinRole)('admin'), async (req, res, next) => {
    try {
        const log = (0, logger_1.createLogger)({ component: 'applications', requestId: req.requestId });
        const application = await models_1.Application.findByIdAndDelete(req.params['id']);
        if (!application) {
            throw new errors_1.NotFoundError('Application');
        }
        log.info({ applicationId: application._id }, 'Deleted application');
        res.status(204).send();
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=applications.js.map