
const express = require("express");
const { body } = require("express-validator");
const {
  registerUser,
  verifyUserOTP,
  loginUser,
  forgotPassword,
  resetPassword,
} = require("../controllers/Usercontroller");

const router = express.Router();


const registerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 60 })
    .withMessage("Name must be 2–60 characters"),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("mobile_no")
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Enter a valid 10-digit Indian mobile number"),

  body("password")
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must be 8–72 characters"),

  body("confirmPassword")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match"),
];


const otpValidation = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("otp")
    .isString()
    .matches(/^\d{6}$/)
    .withMessage("OTP must be exactly 6 digits"),
];


const loginValidation = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required"),
];


const forgotPasswordValidation = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),
];

const resetPasswordValidation = [
  body("password")
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must be 8–72 characters"),
];

router.post("/register", registerValidation, registerUser);

router.post("/verify-otp", otpValidation, verifyUserOTP);

router.post("/login", loginValidation, loginUser);

router.post(
  "/forgot-password",
  forgotPasswordValidation,
  forgotPassword
);


router.post(
  "/reset-password/:token",
  resetPasswordValidation,
  resetPassword
);

module.exports = router;
