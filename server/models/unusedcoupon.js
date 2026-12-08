const mongoose=require("mongoose");
const unusedcouponSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
       
        trim:true,
        uppercase:true
    },
    Discount:{
        type:Number,
        required:true,
        min:1,
        max:100
    },
    maxDiscount:{
        type:Number,
        required:true,
        min:1
    },

    minPurchase:{
        type:Number,
        required:true,
        min:0
    },

    expiryDate:{
        type:Date,
        required:true
    },
    createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true
        },

        isActive: {
            type: Boolean,
            default: true
        }
},
{
    timestamps:true
});

unusedcouponSchema.index({ name: 1 }, { unique: true });


module.exports = mongoose.model(
    "UnusedCoupon",
    unusedcouponSchema,
    "unusedcoupon_collections"
);