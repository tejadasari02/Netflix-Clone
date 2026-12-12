const express=require("express")
const router=express.Router();


const {
    createUserSubscription,
    getMySubscription,
    getSubscriptionHistory,
    cancelSubscription
} = require("../controllers/userSubscriptionController");
const verifyToken = require("../middleware/verifyToken");
const userOnly = require("../middleware/userOnly");

router.use(verifyToken, userOnly);
router.post("/create", createUserSubscription);
router.get("/my-subscription", getMySubscription);
router.get("/history", getSubscriptionHistory);

router.patch("/cancel", cancelSubscription);
module.exports = router;