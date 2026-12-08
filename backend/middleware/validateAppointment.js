const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../models/Appointment');

// Validates the booking body BEFORE any database call -> 400 on bad input
function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const errors = [];

  if (!mongoose.isValidObjectId(doctorId)) errors.push('doctorId is not a valid id');

  const d = new Date(date);
  if (!date || isNaN(d.getTime())) {
    errors.push('date is not valid');
  } else {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (d < today) errors.push('date cannot be in the past');
  }

  if (!TIME_SLOTS.includes(timeSlot)) errors.push('timeSlot must be one of ' + TIME_SLOTS.join(', '));
  if (visitType && !VISIT_TYPES.includes(visitType)) errors.push('visitType must be in-person or video');

  if (errors.length) return res.status(400).json({ success: false, message: errors.join('; ') });
  next();
}

module.exports = validateAppointment;
