const router = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const c = require('../controllers/appointmentController');

router.post('/', authGuard, authorize('patient'), validateAppointment, c.bookAppointment);
router.get('/my', authGuard, authorize('patient'), c.getMyAppointments);
router.patch('/:id/cancel', authGuard, c.cancelAppointment); // owner check inside controller
router.patch('/:id/status', authGuard, authorize('doctor'), c.updateStatus);

module.exports = router;
