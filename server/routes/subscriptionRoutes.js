const express = require("express");
const router = express.Router();

const {
    createSubscription,
    getAllSubscriptions,
    getSubscriptionById,
    updateSubscription,
    deactivateSubscription
} = require("../controllers/subscriptionController");

const verifyToken = require("../middleware/verifyToken");
const adminOnly = require("../middleware/AdminOnly");
const userOnly=require("../middleware/userOnly")


router.post("/create", verifyToken, adminOnly, createSubscription);

router.get("/", verifyToken, userOnly, getAllSubscriptions);
router.get("/:id", verifyToken, userOnly, getSubscriptionById);
router.put("/:id", verifyToken, adminOnly, updateSubscription);
router.delete("/:id/deactivate", verifyToken, adminOnly, deactivateSubscription);
module.exports = router;