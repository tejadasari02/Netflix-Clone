const mongoose = require("mongoose")

const subscriptionSchema= new mongoose.Schema({

    name:{
        type:String,
        required:true,
        trim:true
    },
    description:{
        type:String,
        required:true,
        trim:true
    },

    price:{
        type:Number,
        required:true,
        min:0
    },
    duration:{
        type:Number,
        required:true,
        min:1
    },
    
    videoQuality: {
      type: String,
      enum: ["SD", "HD", "Full HD", "4K"],
      required: true
    },
    screens:{
        type:Number,
        required:true,
        min:1
    },

    isActive:{
        type:Boolean,
        default:true
    },
},
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Subscription", subscriptionSchema);

