const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulates sending an SMS reminder (takes 2 seconds) without blocking the API response
appointmentEvents.on('appointment-booked', async (data) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} -> ${data.appointmentNo}`);
    await delay(2000);
    console.log(
      `[REMINDER] done ${new Date().toISOString()} -> SMS sent for ${data.appointmentNo} with ${data.doctorName} on ${data.date} at ${data.timeSlot}`
    );
  } catch (err) {
    console.error('[REMINDER] failed:', err.message); // never crash the server
  }
});
