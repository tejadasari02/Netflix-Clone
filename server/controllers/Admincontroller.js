
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


const registerAdmin = async (req, res) => {
  try {
    const { name, mobile, email, password } = req.body;

    
    if (!name || !mobile || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingAdmin = await Admin.findOne({
      $or: [
        { email: normalizedEmail },
        { mobile: mobile.trim() },
      ],
    });

    if (existingAdmin) {
      return res.status(409).json({
        message: "Email or mobile number already registered",
      });
    }

    
    const hashedPassword = await bcrypt.hash(password, 10);

    
    const admin = await Admin.create({
      name: name.trim(),
      mobile: mobile.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      isLoggedIn: false,
      LoginHistory: [],
    });

    return res.status(201).json({
      message: "Admin registered successfully",
      admin: {
        id: admin._id,
        name: admin.name,
        mobile: admin.mobile,
        email: admin.email,
      },
    });

  } catch (error) {
    console.error("Admin registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email or mobile number already exists",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};



const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "JWT_SECRET is not configured",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const admin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (
      !admin ||
      !(await bcrypt.compare(password, admin.password))
    ) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    admin.LoginHistory.push(new Date());
    admin.isLoggedIn = true;

    await admin.save();

    return res.status(200).json({
      message: "Admin login successful",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        mobile: admin.mobile,
        isLoggedIn: admin.isLoggedIn,
        LoginHistory: admin.LoginHistory,
      },
    });

  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = {
  registerAdmin,
  loginAdmin,
};
