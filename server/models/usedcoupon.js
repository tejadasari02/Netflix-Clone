
const mongoose = require("mongoose");

const usedCouponSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        coupon_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UnusedCoupon",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true,
            uppercase: true
        },

        Discount: {
            type: Number,
            required: true
        },

        maxDiscount: {
            type: Number,
            required: true
        },

        subscription_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subscription",
            required: true
        }
    },
    { timestamps: true }
);

usedCouponSchema.index(
    { user_id: 1, coupon_id: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "UsedCoupon",
    usedCouponSchema,
    "usedcoupon_collections"
);
