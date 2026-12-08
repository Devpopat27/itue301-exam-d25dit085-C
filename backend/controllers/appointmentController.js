const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');

const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

// Store every date at midnight UTC so the same day always matches
function toUTCMidnight(value) {
  const d = new Date(value);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

// Video = 80% of fee, rounded to nearest rupee
function calculateFee(consultationFee, visitType) {
  return visitType === 'video' ? Math.round(consultationFee * 0.8) : consultationFee;
}

// e.g. MS1733650000000123
function generateAppointmentNo() {
  return 'MS' + Date.now() + Math.floor(100 + Math.random() * 900);
}

// POST /api/v1/appointments  (patient)
async function bookAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot } = req.body;
    const visitType = req.body.visitType || 'in-person';

    // (a) doctor must exist and be available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(400).json({ success: false, message: 'Doctor not found' });
    if (!doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor is not available' });
    }

    // (b) slot clash check (cancelled appointments free the slot)
    const day = toUTCMidnight(date);
    const clash = await Appointment.findOne({
      doctorId,
      date: day,
      timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (clash) {
      return res.status(409).json({ success: false, message: 'This slot is already booked for this doctor' });
    }

    // (c) fee computed on server, any fee from client is ignored
    const fee = calculateFee(doctor.consultationFee, visitType);

    // (d) + (e) unique number, save, 201
    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId,
      date: day,
      timeSlot,
      visitType,
      fee,
    });

    // Fire-and-forget event: listener sends reminder in background, we do NOT wait for it
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: day.toISOString().slice(0, 10),
      timeSlot,
    });

    res.status(201).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/appointments/my  (patient) newest date first, with doctor details
async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');
    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/appointments/:id/cancel  (only the owner, only when booked)
async function cancelAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own appointment' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: `Cannot cancel an appointment that is ${appointment.status}` });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/appointments/:id/status  (doctor) forward only, one step at a time
async function updateStatus(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const currentIndex = STATUS_FLOW.indexOf(appointment.status);
    if (currentIndex === -1 || currentIndex === STATUS_FLOW.length - 1) {
      return res.status(400).json({ success: false, message: `No next status after ${appointment.status}` });
    }
    const nextStatus = STATUS_FLOW[currentIndex + 1];

    // If client sends a status, it must be exactly the next one (no skipping / going back)
    if (req.body.status && req.body.status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid transition ${appointment.status} -> ${req.body.status}. Next allowed: ${nextStatus}`,
      });
    }

    appointment.status = nextStatus;
    await appointment.save();
    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
}

module.exports = { bookAppointment, getMyAppointments, cancelAppointment, updateStatus, calculateFee };
