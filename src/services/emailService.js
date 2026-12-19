const sendEmail = async (options) => {
  const brevoApiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.EMAIL_USER;

  const payload = {
    sender: {
      name: "Fountain HFC",
      email: senderEmail, // Must match the email verified in Brevo
    },
    to: [{ email: options.to }],
    subject: options.subject,
    htmlContent: options.html,
  };

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": brevoApiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Brevo API Error: ${error}`);
  }

  return { success: true };
};