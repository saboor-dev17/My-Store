const jwt = require("jsonwebtoken");

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    console.log("❌ No token provided!");
    return res
      .status(401)
      .json({ message: "Unauthorized! Token is required." });
  }

  const tokenParts = authHeader.split(" ");
  if (tokenParts.length !== 2 || tokenParts[0] !== "Bearer") {
    console.log("❌ Invalid token format!");
    return res.status(401).json({ message: "Invalid token format!" });
  }

  const token = tokenParts[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user info to request
    console.log("✅ Authenticated User:", req.user);
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      console.error("🔴 Token Expired:", error.message);
      return res
        .status(403)
        .json({ message: "Token expired! Please log in again." });
    } else if (error.name === "JsonWebTokenError") {
      console.error("🔴 Invalid Token:", error.message);
      return res.status(403).json({ message: "Invalid token!" });
    } else {
      console.error("🔴 Authentication Error:", error.message);
      return res.status(403).json({ message: "Authentication failed!" });
    }
  }
};

module.exports = { authenticate };
