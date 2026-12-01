
const express = require("express");
const router = express.Router();

const { body, validationResult } = require("express-validator");

const {
  registerAdmin,
  loginAdmin,
} = require("../controllers/Admincontroller");

const verifyToken = require("../middleware/verifyToken");
const adminOnly = require("../middleware/AdminOnly");



const checkValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  next();
};



const registerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required"),

  body("mobile")
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Enter a valid 10-digit Indian mobile number"),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email")
    .normalizeEmail(),

  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters"),

  body("confirmPassword")
    .custom((value, { req }) => {
      return value === req.body.password;
    })
    .withMessage("Passwords do not match"),
];


const loginValidation = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required"),
];



router.post(
  "/register",
  registerValidation,
  checkValidation,
  registerAdmin
);


router.post(
  "/login",
  loginValidation,
  checkValidation,
  loginAdmin
);


router.get(
  "/dashboard",
  verifyToken,
  adminOnly,
  (req, res) => {
    res.status(200).json({
      message: "Welcome to Admin Dashboard",
    });
  }
);

module.exports = router;
