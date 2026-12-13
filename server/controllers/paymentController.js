
const mongoose=require("mongoose")
const crypto = require("crypto");
const Razorpay = require("razorpay");

const Payment=require("../models/payment")
const UserSubscription = require("../models/UserSubscription");
const Subscription = require("../models/Subscription");

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});



const createPaymentOrder=async (req,res) => {
    try {

        const{userSubscription_id}=req.body
        if(!userSubscription_id){
            return res.status(400).json({
                success:false,
                message:"User subscription ID is required"
            })
        }

        if (!mongoose.Types.ObjectId.isValid(userSubscription_id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user subscription ID"
            });
        }
       const userSubscription = await UserSubscription.findOne({
    _id: userSubscription_id,
    user_id: req.user.id,
    status: "pending",
    paymentStatus: "pending"
});

if (!userSubscription) {
    return res.status(404).json({
        success: false,
        message: "Pending user subscription not found"
    });
}
        const plan = await Subscription.findOne({
    _id: userSubscription.subscription_id,
    isActive: true
});

if (!plan) {
    return res.status(404).json({
        success: false,
        message: "Subscription plan not found"
    });
}
        const amount = Math.round(plan.price * 100);

        if (amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid subscription amount"
            });
        }
     const existingPayment = await Payment.findOne({
    userSubscription_id: userSubscription._id,
    user_id: req.user.id,
    status: "pending"
});
        if (existingPayment) {
            return res.status(200).json({
                success: true,
                message: "Pending payment order already exists",
                data: {
                    orderId: existingPayment.razorpayOrderId,
                    amount: Math.round(existingPayment.amount * 100),
                    currency: existingPayment.currency,
                    keyId: process.env.RAZORPAY_KEY_ID
                }
            });
        }

        // Create Razorpay order
        const order = await razorpay.orders.create({
            amount,
            currency: "INR",
            receipt: `sub_${userSubscription._id}`
        });

        // Save payment record
        const payment = await Payment.create({
            user_id: req.user.id,
            userSubscription_id: userSubscription._id,
            razorpayOrderId: order.id,
            amount: plan.price,
            currency: "INR",
            status: "pending",
            paymentMethod: "razorpay"
        });

        return res.status(201).json({
            success: true,
            message: "Payment order created successfully",
            data: {
                payment,
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
                keyId: process.env.RAZORPAY_KEY_ID
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create payment order",
            error: error.message
        });
    }
};





const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment verification details are required"
            });
        }

        
        if (!/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature format"
            });
        }

       
        const payment = await Payment.findOne({
            razorpayOrderId: razorpay_order_id,
            user_id: req.user.id
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment record not found"
            });
        }

       
        if (payment.status === "paid") {
            return res.status(200).json({
                success: true,
                message: "Payment already verified"
            });
        }

        
        const generatedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

      
        const receivedBuffer = Buffer.from(razorpay_signature, "hex");
        const generatedBuffer = Buffer.from(generatedSignature, "hex");

        const isValidSignature =
            receivedBuffer.length === generatedBuffer.length &&
            crypto.timingSafeEqual(
                receivedBuffer,
                generatedBuffer
            );

        if (!isValidSignature) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature"
            });
        }
 
       
        const razorpayPayment = await razorpay.payments.fetch(
            razorpay_payment_id
        );

        
        if (
            razorpayPayment.order_id !== payment.razorpayOrderId ||
            razorpayPayment.status !== "captured" ||
            razorpayPayment.amount !== Math.round(payment.amount * 100) ||
            razorpayPayment.currency !== payment.currency
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment details do not match or payment is not captured"
            });
        }

        
        const userSubscription = await UserSubscription.findOne({
            _id: payment.userSubscription_id,
            user_id: req.user.id,
            status: "pending",
            paymentStatus: "pending"
        });

        if (!userSubscription) {
            return res.status(404).json({
                success: false,
                message: "Pending subscription record not found"
            });
        }

        
        const plan = await subscription.findById(
            userSubscription.subscription_id
        );

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: "Subscription plan not found"
            });
        }

        
        const startDate = new Date();
        const endDate = new Date(startDate);

        endDate.setMonth(
            endDate.getMonth() + plan.duration
        );

        
        payment.razorpayPaymentId = razorpay_payment_id;
        payment.razorpaySignature = razorpay_signature;
        payment.status = "paid";

        await payment.save();

        
        userSubscription.status = "active";
        userSubscription.paymentStatus = "paid";
        userSubscription.startDate = startDate;
        userSubscription.endDate = endDate;

        await userSubscription.save();

        return res.status(200).json({
            success: true,
            message: "Payment verified and subscription activated successfully",
            data: {
                payment,
                subscription: userSubscription
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Payment verification failed",
            error: error.message
        });
    }
};


module.exports = {
    createPaymentOrder,
    verifyPayment
};