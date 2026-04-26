const sendEmail = require("./utils/sendEmail");

sendEmail(
  "harmanrick81@gmail.com", // Replace with your email
  "Test Email",
  "This is a test email sent from Node.js",
  "<h1>This is a test email</h1>"
)
  .then(() => console.log("✅ Test email sent successfully"))
  .catch((err) =>
    console.error("❌ Error sending test email:", err.response?.body || err)
  );
