
const express = require("express");
const router = express.Router();

const {
    createPaymentOrder,
    verifyPayment
} = require("../controllers/paymentController");

const verifyToken = require("../middleware/verifyToken");

router.post("/create-order", verifyToken, createPaymentOrder);

router.post("/verify", verifyToken, verifyPayment);

module.exports = router;
