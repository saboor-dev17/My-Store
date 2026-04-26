const sgMail = require("@sendgrid/mail");
const dotenv = require("dotenv");

// Set SendGrid API Key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendEmail = async (to, subject, text, html) => {
  try {
    const msg = {
      to,
      from: "harmanrick81@gmail.com", // Your verified sender email
      subject,
      text,
      html,
    };

    await sgMail.send(msg);
    console.log("SendGrid API Key:", process.env.SENDGRID_API_KEY);
    console.log("✅ Email sent successfully");
  } catch (error) {
    console.error("❌ Error sending email:", error.response?.body || error);
  }
};

module.exports = sendEmail;
