const Doctor = require('../models/Doctor');
const { cache, DOCTORS_KEY } = require('../cache/cache');

// GET /api/v1/doctors  (cached for 60s, X-Cache header shows HIT or MISS)
async function getDoctors(req, res, next) {
  try {
    const cached = cache.get(DOCTORS_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, count: cached.length, data: cached });
    }
    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(DOCTORS_KEY, doctors);
    res.set('X-Cache', 'MISS');
    res.status(200).json({ success: true, count: doctors.length, data: doctors });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/doctors/:id  (doctor only) -> toggle isAvailable, clear cache
async function toggleAvailability(req, res, next) {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del(DOCTORS_KEY); // cache invalidation: next GET will be a MISS
    res.status(200).json({ success: true, data: doctor });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDoctors, toggleAvailability };
