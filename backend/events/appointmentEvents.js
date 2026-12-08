const EventEmitter = require('events');

class AppointmentEvents extends EventEmitter {}

// Export ONE shared instance so emitters and listeners use the same object
module.exports = new AppointmentEvents();
