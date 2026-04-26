const axios = require("axios");

const verifyCaptcha = async (req, res, next) => {
  const { captchaToken } = req.body;

  if (!captchaToken) {
    return res.status(400).json({ error: "CAPTCHA token is missing" });
  }

  try {
    const secretKey = process.env.RECAPTCHA_SECRET_KEY; // Store in .env

    // Send the request correctly
    const { data } = await axios.post(
      "https://www.google.com/recaptcha/api/siteverify",
      new URLSearchParams({
        secret: secretKey,
        response: captchaToken,
      }).toString(),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    if (!data.success) {
      console.error("reCAPTCHA verification failed:", data);
      return res.status(400).json({ error: "CAPTCHA verification failed" });
    }

    console.log("reCAPTCHA verified successfully:", data);
    next(); // CAPTCHA passed, proceed
  } catch (error) {
    console.error("Error verifying reCAPTCHA:", error);
    res.status(500).json({ error: "Error verifying CAPTCHA" });
  }
};

module.exports = verifyCaptcha;
