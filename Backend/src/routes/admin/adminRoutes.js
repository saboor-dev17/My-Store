const express = require("express");
const Admin = require("../../models/Admin.js");
const { authenticate } = require("../../middlewares/authMiddleware.js"); // Import middleware
const router = express.Router();
const {
  addSubAdmin,
  deleteSubAdmin,
  getAllAdmins,
} = require("../../controllers/adminController.js");

const jwt = require("jsonwebtoken");

router.post("/google-login", async (req, res) => {
  const { email } = req.body;

  try {
    const existingAdmin = await Admin.findOne({ email });

    if (!existingAdmin) {
      return res.json({ exists: false });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: existingAdmin._id,
        email: existingAdmin.email,
        role: existingAdmin.role, // Role included in token
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.json({ exists: true, token, role: existingAdmin.role }); // Return role
  } catch (error) {
    console.error("Error checking admin in DB:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Route to add a sub-admin (Only Super Admin can do this)
router.post("/add-sub-admin", authenticate, addSubAdmin);

// Route to delete a sub-admin (Only Super Admin can do this)
router.delete("/delete-sub-admin/:id", authenticate, deleteSubAdmin);

// Route to get all admins (Super Admin can view all admins)

router.get("/get-all-admins", authenticate, getAllAdmins);

module.exports = router;
