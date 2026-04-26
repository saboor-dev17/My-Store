const Admin = require("../models/Admin");

/**
 * Add a sub-admin (Only Super Admin can do this)
 */
const addSubAdmin = async (req, res) => {
  try {
    const { email } = req.body;
    console.log("Received request to add sub-admin:", email);

    // Make sure req.user is populated
    if (!req.user || !req.user.email) {
      return res.status(401).json({ message: "Unauthorized access!" });
    }

    const requesterEmail = req.user.email;

    // Check if requester is Super Admin
    const requester = await Admin.findOne({ email: requesterEmail });

    if (!requester || requester.role !== "super-admin") {
      return res
        .status(403)
        .json({ message: "Access denied! You are not a super-admin." });
    }

    // Check if the email already exists
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: "Admin already exists!" });
    }

    // Create a new sub-admin
    const newAdmin = new Admin({ email, role: "sub-admin" });
    await newAdmin.save();

    res.status(201).json({ message: "Sub-admin added successfully!" });
  } catch (error) {
    console.error("Error in addSubAdmin:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

/**
 * Delete a sub-admin (Only Super Admin can do this)
 */
const deleteSubAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const requesterEmail = req.user.email; // From auth middleware

    // Check if requester is Super Admin
    const requester = await Admin.findOne({ email: requesterEmail });
    if (!requester || requester.role !== "super-admin") {
      return res.status(403).json({ message: "Access denied!" });
    }

    // Prevent deletion of the Super Admin
    const adminToDelete = await Admin.findById(id);
    if (!adminToDelete) {
      return res.status(404).json({ message: "Admin not found!" });
    }
    if (adminToDelete.role === "super-admin") {
      return res.status(400).json({ message: "Cannot delete Super Admin!" });
    }

    // Delete sub-admin
    await Admin.findByIdAndDelete(id);

    res.status(200).json({ message: "Sub-admin deleted successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

/**
 * Get all admins
 */
const getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find();
    res.status(200).json(admins);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports = {
  addSubAdmin,
  deleteSubAdmin,
  getAllAdmins,
};
