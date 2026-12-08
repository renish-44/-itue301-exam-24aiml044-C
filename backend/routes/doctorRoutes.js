const express = require('express');
const { getDoctors, toggleAvailability } = require('../controllers/doctorController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Public doctor directory
router.get('/', getDoctors);

// Doctor-only availability toggle
router.patch('/:id', authGuard, authorize('doctor'), toggleAvailability);

module.exports = router;
