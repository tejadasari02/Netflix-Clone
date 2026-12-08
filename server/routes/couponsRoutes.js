const express=require("express")
const { body,validationResult } = require("express-validator");

const router=express.Router()


const {
    createCoupon,
    getUnusedCoupons,
    getUsedCoupons,
    getCouponById,
    updateCoupon,
    deleteCoupon
} = require("../controllers/couponcontroller");

const verifyToken=require("../middleware/verifyToken")
const adminonly=require("../middleware/AdminOnly")
router.use(verifyToken, adminonly);
const createCouponValidation = [
  body("name")
    .trim()
    .matches(/^[A-Za-z0-9_-]{3,30}$/)
    .withMessage("Coupon code must be 3–30 letters, numbers, _ or -"),

  body("Discount")
    .isFloat({ min: 1, max: 100 })
    .withMessage("Discount must be between 1 and 100")
    .toFloat(),

  body("maxDiscount")
    .isFloat({ gt: 0 })
    .withMessage("Maximum discount must be greater than zero")
    .toFloat(),

  body("minPurchase")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum purchase cannot be negative")
    .toFloat(),

  body("expiresAt")
    .isISO8601()
    .withMessage("A valid expiry date is required"),
];

const updateCouponValidation = [
  body("name")
    .optional()
    .trim()
    .matches(/^[A-Za-z0-9_-]{3,30}$/)
    .withMessage("Coupon code must be 3–30 letters, numbers, _ or -"),

  body("Discount")
    .optional()
    .isFloat({ min: 1, max: 100 })
    .withMessage("Discount must be between 1 and 100")
    .toFloat(),

  body("maxDiscount")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Maximum discount must be greater than zero")
    .toFloat(),

  body("minPurchase")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum purchase cannot be negative")
    .toFloat(),

  body("expiresAt")
    .optional()
    .isISO8601()
    .withMessage("Please provide a valid expiry date"),

];


router.post("/create",createCouponValidation,createCoupon);
router.get("/unused", verifyToken,adminonly,getUnusedCoupons);
router.get("/used", getUsedCoupons);
router.get("/:id", getCouponById);
router.put("/:id",updateCouponValidation, updateCoupon);
router.delete("/:id", deleteCoupon);

module.exports=router;