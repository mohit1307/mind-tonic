const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const auth = require('../middleware/auth');

// All admin routes strictly enforce verified Supabase JWT authentication + Admin DB role
router.use(auth);
router.use(auth.requireAdmin);

// Dashboard overview with date range filtering (?range=7d|30d|all)
router.get('/overview', adminController.getOverview);

// Platform analytics (?range=7d|30d|all)
router.get('/analytics', adminController.getAnalytics);

// User management
router.get('/users', adminController.getUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);

// System activity logs
router.get('/logs', adminController.getLogs);

// Website settings & configuration
router.get('/settings', adminController.getSettings);
router.post('/settings', adminController.updateSettings);

module.exports = router;
