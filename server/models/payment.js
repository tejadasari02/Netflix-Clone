const mongoose=require("mongoose")

const PaymentSchema= new mongoose.Schema({
    user_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        require:true

    },
    userSubscription_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"UserSubscription",
        required:true

    },
     razorpayOrderId: {
            type: String,
            unique: true,
            sparse: true
        },


        razorpayPaymentId: {
            type: String,
            unique: true,
            sparse: true
        },

        razorpaySignature: {
            type: String
        },
        amount: {
            type: Number,
            required: true,
            min: 0
        },

        currency: {
            type: String,
            default: "INR"
        },

        status: {
            type: String,
            enum: ["pending", "paid", "failed"],
            default: "pending"
        },

        paymentMethod: {
            type: String,
            default: "razorpay"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Payment",
    PaymentSchema,
    "Payment_collections"
);


