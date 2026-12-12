const mongoose = require("mongoose");
const UserSubscription = require("../models/UserSubscription");
const Subscription = require("../models/Subscription");


const createUserSubscription = async (req, res) => {
    try {
        const { subscription_id } = req.body;

        if (!subscription_id) {
            return res.status(400).json({
                success: false,
                message: "Subscription ID is required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(subscription_id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subscription ID"
            });
        }

        const plan = await Subscription.findOne({
            _id: subscription_id,
            isActive: true
        });

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: "Subscription plan not found"
            });
        }

        const existingSubscription = await UserSubscription.findOne({
            user_id: req.user.id,
            status: "active",
            paymentStatus: "paid",
            endDate: { $gt: new Date() }
        });

        if (existingSubscription) {
            return res.status(400).json({
                success: false,
                message: "You already have an active subscription"
            });
        }

        const startDate = new Date();
        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + plan.duration);

        const userSubscription = await UserSubscription.create({
            user_id: req.user.id,
            subscription_id: plan._id,
            startDate,
            endDate,
            status: "pending",
            paymentStatus: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Subscription created. Please complete payment.",
            data: userSubscription
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create user subscription",
            error: error.message
        });
    }
};


const getMySubscription = async (req, res) => {
    try {
        const subscription = await UserSubscription.findOne({
            user_id: req.user.id,
            status: "active",
            paymentStatus: "paid",
            endDate: { $gt: new Date() }
        })
            .populate(
                "subscription_id",
                "name price duration videoQuality screens"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: subscription
                ? "Current subscription found"
                : "No active subscription found",
            data: subscription
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch subscription",
            error: error.message
        });
    }
};


const getSubscriptionHistory = async (req, res) => {
    try {
        const subscriptions = await UserSubscription.find({
            user_id: req.user.id
        }).populate(
            "subscription_id",
            "name price duration videoQuality screens"
        ).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: subscriptions.length,
            data: subscriptions
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch subscription history",
            error: error.message
        });
    }
};


const cancelSubscription = async (req, res) => {
    try {
        const subscription = await UserSubscription.findOne({
            user_id: req.user.id,
            status: "active",
            paymentStatus: "paid",
            endDate: { $gt: new Date() }
        }).sort({ createdAt: -1 });

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: "No active subscription found"
            });
        }

        subscription.status = "cancelled";
        await subscription.save();

        return res.status(200).json({
            success: true,
            message: "Subscription cancelled successfully",
            data: subscription
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to cancel subscription",
            error: error.message
        });
    }
};


module.exports = {
    createUserSubscription,
    getMySubscription,
    getSubscriptionHistory,
    cancelSubscription
};