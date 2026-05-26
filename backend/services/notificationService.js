const nodemailer = require('nodemailer');
const twilio = require('twilio');
const dotenv = require('dotenv');

dotenv.config();

// Nodemailer setup
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: process.env.SMTP_PORT || 2525,
    auth: {
        user: process.env.SMTP_USER || 'your_smtp_user',
        pass: process.env.SMTP_PASS || 'your_smtp_pass'
    }
});

// Twilio setup
let twilioClient = null;
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

if (accountSid && accountSid.startsWith('AC') && authToken) {
    twilioClient = twilio(accountSid, authToken);
} else {
    console.warn("Twilio credentials missing or invalid. SMS notifications will be mocked.");
}

/**
 * Send Email Alert
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} text - Email body text
 */
const sendEmail = async (to, subject, text) => {
    try {
        if (!to) return;
        const mailOptions = {
            from: process.env.EMAIL_FROM || 'alerts@krisharthi.com',
            to,
            subject,
            text
        };
        const info = await transporter.sendMail(mailOptions);
        console.log(`Email sent to ${to}: ${info.messageId}`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error(`Failed to send email to ${to}:`, error.message);
        return { success: false, error: error.message };
    }
};

/**
 * Send SMS Alert via Twilio
 * @param {string} to - Recipient phone number (with country code)
 * @param {string} body - SMS content
 */
const sendSMS = async (to, body) => {
    try {
        if (!twilioClient || !to || !process.env.TWILIO_PHONE_NUMBER) {
            console.log(`Mock SMS to ${to}: ${body}`);
            return { success: true, mock: true };
        }
        
        const message = await twilioClient.messages.create({
            body,
            from: process.env.TWILIO_PHONE_NUMBER,
            to
        });
        console.log(`SMS sent to ${to}: ${message.sid}`);
        return { success: true, sid: message.sid };
    } catch (error) {
        console.error(`Failed to send SMS to ${to}:`, error.message);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendEmail,
    sendSMS
};
