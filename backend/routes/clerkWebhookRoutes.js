// routes/clerkWebhookRoutes.js

const express = require('express');
const { handleWebhook } = require('../controllers/clerkWebhookController');

const router = express.Router();

// Clerk sends webhooks as POST requests
// We use express.raw to handle the request body correctly for webhook signature verification
router.post('/', express.raw({ type: 'application/json' }), handleWebhook);

module.exports = router;