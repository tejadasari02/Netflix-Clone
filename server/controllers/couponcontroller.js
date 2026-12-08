
const mongoose = require("mongoose");

const UnusedCoupon = require("../models/unusedcoupon");
const UsedCoupon = require("../models/usedcoupon");



const createCoupon=async(req,res)=>{
    try{
        const {name,Discount,maxDiscount, minPurchase,
            expiryDate
        } = req.body;

        if(!name ||
            !Discount ||
            !maxDiscount ||
            !expiryDate){
            return res.status(400).json({
                sucess:false,
                message:"Please provide all required fields"
            })
        }
         if( Discount < 1|| Discount > 100){
            return res.status(400).json({
                success:false,
                message:"Discount must be between 1 and 100"
            })
         }
          if (maxDiscount < 1 || (minPurchase ?? 0) < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid discount amount or minimum purchase"
            });
        }



 if (new Date(expiryDate) <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Expiry date must be in the future"
            });
        }
      
    const existingCoupon = await UnusedCoupon.findOne({
            name: name.trim().toUpperCase()
        });

      if (existingCoupon) {
            return res.status(409).json({
                success: false,
                message: "Coupon already exists"
            });
        }
     const coupon = await UnusedCoupon.create({
            name,
            Discount,
            maxDiscount,
            minPurchase: minPurchase ?? 0,
            expiryDate,
            createdBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: "Coupon created successfully",
            coupon
        });


    }catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create coupon",
            error: error.message
        });
    }
};


const getUnusedCoupons=async(req,res)=>{
    try{
        const coupons=await UnusedCoupon.find()
        .sort({creatdAt:-1});
        return res.status(200).json({
            sucess:true,
            count:coupons.length,
            coupons

        })
    }catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch coupons",
            error: error.message
        });
    }
};


const getUsedCoupons=async(req,res)=>{
    try{

        const coupons=await UsedCoupon.find()
        .populate("user_id", "name email")
            .populate("coupon_id", "name Discount")
            .populate("subscription_id")
            .sort({ createdAt: -1 });


        return res.status(200).json({
            success: true,
            count: coupons.length,
            coupons
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch used coupons",
            error: error.message
        });
    }
};
const getCouponById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid coupon ID"
            });
        }

        const coupon = await UnusedCoupon.findById(id);

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found"
            });
        }

        return res.status(200).json({
            success: true,
            coupon
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch coupon",
            error: error.message
        });
    }
};

const updateCoupon = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid coupon ID"
            });
        }

        const allowedFields = [
            "name",
            "Discount",
            "maxDiscount",
            "minPurchase",
            "expiresAt",
            "isActive"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (updates.name !== undefined) {
            updates.name = updates.name.trim().toUpperCase();
        }

        if (
            updates.Discount !== undefined &&
            (updates.Discount < 1 || updates.Discount > 100)
        ) {
            return res.status(400).json({
                success: false,
                message: "Discount must be between 1 and 100"
            });
        }

        if (
            updates.maxDiscount !== undefined &&
            updates.maxDiscount < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Maximum discount must be at least 1"
            });
        }

        if (
            updates.minPurchase !== undefined &&
            updates.minPurchase < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Minimum purchase cannot be negative"
            });
        }

        if (
            updates.expiresAt !== undefined &&
            new Date(updates.expiresAt) <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Expiry date must be in the future"
            });
        }

        const coupon = await UnusedCoupon.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Coupon updated successfully",
            coupon
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update coupon",
            error: error.message
        });
    }
}; 
const deleteCoupon = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid coupon ID"
            });
        }

        const coupon = await UnusedCoupon.findByIdAndDelete(id);

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Coupon deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete coupon",
            error: error.message
        });
    }
};
module.exports = {
    createCoupon,
    getUnusedCoupons,
    getUsedCoupons,
    getCouponById,
    updateCoupon,
    deleteCoupon
};