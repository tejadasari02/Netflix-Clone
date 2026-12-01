const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const { validationResult } = require("express-validator");

const userModel = require("../models/user");

const generateOTP = require("../services/otpGenerate");

const {
  sendOTPEmail,
  sendPasswordResetEmail,
} = require("../services/nodemailer");


const registerUser=async(req,res)=>{
    try{

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                message: "Validation failed",
                errors: errors.array(),
            });
        }



        const { name, email, mobile_no, password } = req.body;
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await userModel.findOne({
            email: normalizedEmail,

        })

         if (existingUser) {
      return res.status(409).json({
        message: existingUser.isVerified
          ? "Email is already registered"
          : "An unverified account already exists. Please complete OTP verification.",
      });
    }
 

    const hashedPassword = await bcrypt.hash(password, 12);


const otp = generateOTP();

 const otpHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    const user = await userModel.create({
      name: name.trim(),
      email: normalizedEmail,
      mobile_no,
      password: hashedPassword,
      isVerified: false,
      otpHash,
      otpExpires: new Date(Date.now() + 5 * 60 * 1000),
    });

     try {
      await sendOTPEmail(normalizedEmail, otp, user.name);
    } catch (emailError) {
      await user.deleteOne({ _id: user._id });

      console.error("OTP email sending failed:", emailError.message);

      return res.status(500).json({
        message: "Unable to send OTP email. Please try again.",
      });
    }

    return res.status(201).json({
      message: "Registration started. Please verify the OTP sent to your email.",
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const verifyUserOTP = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const email = req.body.email.toLowerCase().trim();
    const { otp } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User account not found. Please register first.",
      });
    }

    if (user.isVerified) {
      return res.status(200).json({
        message: "Email is already verified. Please log in.",
      });
    }

    if (
      !user.otpHash ||
      !user.otpExpires ||
      user.otpExpires.getTime() <= Date.now()
    ) {
      return res.status(400).json({
        message: "OTP has expired. Request a new OTP.",
      });
    }

    const submittedHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    const isOTPValid = crypto.timingSafeEqual(
      Buffer.from(submittedHash, "hex"),
      Buffer.from(user.otpHash, "hex")
    );

    if (!isOTPValid) {
      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "JWT_SECRET is not configured",
      });
    }

    // Verify the user's email.
    user.isVerified = true;
    user.otpHash = null;
    user.otpExpires = null;

    await user.save();

    // Automatically create a login session.
    const token = jwt.sign(
      {
        id: user._id,
        role: "user",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Email verified successfully. You are now logged in.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile_no: user.mobile_no,
      },
    });
  } catch (error) {
    console.error("OTP verification error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// POST /api/users/login
const loginUser = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await userModel.findOne({
  email: normalizedEmail,
});

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: "Please verify your email before logging in",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "JWT_SECRET is not configured",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: "user",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile_no: user.mobile_no,
      },
    });
  } catch (error) {
    console.error("User login error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// POST /api/users/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    const user = await userModel.findOne({
      email: normalizedEmail,
      isVerified: true,
    });

    // Always return the same response to prevent email enumeration.
    const successResponse = {
      message:
        "If an account exists with this email, a password reset link has been sent.",
    };

    if (!user) {
      return res.status(200).json(successResponse);
    }

    // Generate a secure random token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the SHA-256 hash in MongoDB.
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await user.save();

    try {
      console.log("Sending reset email to:", user.email);
      await sendPasswordResetEmail(
        user.email,
        resetToken,
        user.name
      );
    } catch (emailError) {
      // Clear the token if email delivery fails.
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;

      await user.save();

      console.error(
        "Password reset email error:",
        emailError.message
      );

      return res.status(500).json({
        message: "Unable to send password reset email. Please try again.",
      });
    }

    return res.status(200).json(successResponse);
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// POST /api/users/reset-password/:token
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        message: "Reset token and new password are required",
      });
    }

    if (typeof password !== "string" ||
        password.length < 8 ||
        password.length > 72) {
      return res.status(400).json({
        message: "Password must be 8–72 characters",
      });
    }

    
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    
    const user = await userModel.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
      isVerified: true,
    });

    if (!user) {
      return res.status(400).json({
        message: "Password reset link is invalid or expired",
      });
    }

    
    user.password = await bcrypt.hash(password, 12);

    
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    return res.status(200).json({
      message: "Password reset successful. Please log in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
        
      message: "Internal server error",
    });
  }
};

module.exports = {
  registerUser,
  verifyUserOTP,
  loginUser,
  forgotPassword,
  resetPassword,
};
