// src/services/emailService.js

const sendEmail = async (options) => {
  const brevoApiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.EMAIL_USER;

  if (!brevoApiKey) {
    throw new Error('BREVO_API_KEY is not set in environment variables');
  }
  if (!senderEmail) {
    throw new Error('EMAIL_USER is not set in environment variables');
  }

  const payload = {
    sender: {
      name: 'Fountain HFC',
      email: senderEmail, // Must match the email verified in Brevo
    },
    to: [{ email: options.to }],
    subject: options.subject,
    htmlContent: options.html,
  };

  // Optional: support attachments if provided (used for report PDFs later)
  if (options.attachments && options.attachments.length > 0) {
    payload.attachment = options.attachments.map((a) => ({
      content: a.content, // base64 string
      name: a.name,
    }));
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': brevoApiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Brevo API Error: ${error}`);
  }

  return { success: true };
};

// ─── Wrapper used by authController.requestOTP and other controllers ───
const sendReportEmail = async ({ to, subject, html, pdfBuffer, filename }) => {
  try {
    const attachments = [];

    // If a PDF buffer is provided, convert to base64 for Brevo API
    if (pdfBuffer) {
      attachments.push({
        content: Buffer.from(pdfBuffer).toString('base64'),
        name: filename || 'report.pdf',
      });
    }

    await sendEmail({
      to,
      subject,
      html,
      attachments,
    });

    return { success: true };
  } catch (error) {
    console.error('❌ sendReportEmail error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendEmail, sendReportEmail };