const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const clinicInfo = {
  name: process.env.CLINIC_NAME || 'Kaasvee Dental Clinic',
  address: process.env.CLINIC_ADDRESS || 'Chandramoulinagar, Guntur',
  phone: process.env.CLINIC_PHONE || '+91-XXXXXXXXXX',
  email: process.env.CLINIC_EMAIL || 'contact@kaasveedental.com',
  timings: 'Mon-Sun: 10:00 AM - 02:00 PM, 05:00 PM - 09:00 PM',
};

async function sendAppointmentConfirmation(appointment, patient) {
  const mailOptions = {
    from: `"${clinicInfo.name}" <${process.env.SMTP_USER}>`,
    to: patient.email,
    subject: `Appointment Confirmation - ${clinicInfo.name}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .appointment-details { background: white; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #4F46E5; }
          .detail-row { margin: 10px 0; }
          .label { font-weight: bold; color: #4F46E5; }
          .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; }
          .btn { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🦷 ${clinicInfo.name}</h1>
            <p>Your Smile, Our Priority</p>
          </div>
          <div class="content">
            <h2>Appointment Confirmation</h2>
            <p>Dear ${patient.first_name} ${patient.last_name},</p>
            <p>Your appointment has been successfully booked. We look forward to seeing you!</p>

            <div class="appointment-details">
              <div class="detail-row">
                <span class="label">📅 Date:</span> ${new Date(appointment.appointment_date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <div class="detail-row">
                <span class="label">🕐 Time:</span> ${formatTime(appointment.appointment_time)}
              </div>
              <div class="detail-row">
                <span class="label">🦷 Service:</span> ${appointment.service_name || 'Dental Consultation'}
              </div>
              <div class="detail-row">
                <span class="label">📍 Location:</span> ${clinicInfo.address}
              </div>
              ${appointment.notes ? `<div class="detail-row"><span class="label">📝 Notes:</span> ${appointment.notes}</div>` : ''}
            </div>

            <p><strong>Please arrive 10 minutes before your scheduled appointment time.</strong></p>

            <p>If you need to reschedule or cancel, please contact us at least 24 hours in advance.</p>

            <a href="tel:${clinicInfo.phone}" class="btn">📞 Call Us</a>

            <div class="footer">
              <p><strong>${clinicInfo.name}</strong></p>
              <p>${clinicInfo.address}</p>
              <p>Phone: ${clinicInfo.phone} | Email: ${clinicInfo.email}</p>
              <p>Timings: ${clinicInfo.timings}</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Confirmation email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending confirmation email:', error);
    return { success: false, error: error.message };
  }
}

async function sendAppointmentReminder(appointment, patient) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const appointmentDate = new Date(appointment.appointment_date);

  if (appointmentDate.toDateString() !== tomorrow.toDateString()) {
    return { skipped: true, reason: 'Not a day before appointment' };
  }

  const mailOptions = {
    from: `"${clinicInfo.name}" <${process.env.SMTP_USER}>`,
    to: patient.email,
    subject: `Reminder: Your Appointment Tomorrow at ${clinicInfo.name}`,
    html: `
      <!DOCTYPE html>
      <html>
      <body>
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
          <h2 style="color: #4F46E5;">🔔 Appointment Reminder</h2>
          <p>Dear ${patient.first_name} ${patient.last_name},</p>
          <p>This is a friendly reminder about your appointment <strong>tomorrow</strong>:</p>
          <p><strong>Date:</strong> ${new Date(appointment.appointment_date).toLocaleDateString()}<br>
             <strong>Time:</strong> ${formatTime(appointment.appointment_time)}</p>
          <p>We look forward to seeing you!</p>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Reminder email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending reminder email:', error);
    return { success: false, error: error.message };
  }
}

function formatTime(time) {
  if (!time) return '';
  const [hours, minutes] = time.toString().split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes || '00'} ${ampm}`;
}

module.exports = {
  sendAppointmentConfirmation,
  sendAppointmentReminder,
  clinicInfo,
};
