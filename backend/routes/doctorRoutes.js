const router = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { getDoctors, toggleAvailability } = require('../controllers/doctorController');

router.get('/', getDoctors); // public
router.patch('/:id', authGuard, authorize('doctor'), toggleAvailability);

module.exports = router;
