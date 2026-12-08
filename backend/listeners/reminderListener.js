const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    const startTs = new Date().toISOString();
    console.log(
      `[REMINDER] start | ${startTs} | Preparing SMS for ${appointmentNo} (${doctorName}, ${date}, ${timeSlot})`
    );

    setTimeout(() => {
      try {
        const doneTs = new Date().toISOString();
        console.log(
          `[REMINDER] done  | ${doneTs} | SMS reminder sent for ${appointmentNo}`
        );
      } catch (innerErr) {
        console.error('[REMINDER] error during async delivery:', innerErr.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[REMINDER] error scheduling reminder:', err.message);
  }
});
