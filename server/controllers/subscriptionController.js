const mongoose=require("mongoose")
const Subscription=require("../models/Subscription")


const createSubscription=async(req,res)=>{
    try{



 const { name,description, price, duration,videoQuality,screens } = req.body;

 if(!name||!description|| price === undefined ||
            duration === undefined ||
            !videoQuality ||
            screens === undefined)
        {
            return res.status(400).json({
                success:false,
                message:"require to provide all fileds"
            })
        }


        const existingPlan=await Subscription.findOne({
            name:name.trim()
        })

        if(existingPlan){
            return res.status(400).json({
                success:false,
                message:"Subscription plan already exists"
            })

        }

        const subscription=await Subscription.create({
            name,
            description,
            price,
            duration,
            videoQuality,
            screens,
            createdBy: req.user.id
        })

        return res.status(200).json({
            success:true,
            messsage:"Subscription plan created successfully",
            data:subscription
        })



    }catch(error){
        return res.status(500).json({
            sucess:false,
            messsage:"internel server error",
            error:error.message
        })
    }
}



const getAllSubscriptions= async(req,res) =>{

    try{


        const subscriptions=await Subscription.find({
            isActive:true,

        }).sort({price:1})

        return res.status(200).json({
            success: true,
            count: subscriptions.length,
            data: subscriptions
        });


    }catch(error){
         return res.status(500).json({
            sucess:false,
            messsage:"Failed to fetch subscriptions plans",
            error:error.message
        })

    }

};

const  getSubscriptionById =async(req,res)=>{
    try{

        const{id}=req.params;

        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).json({
                success:false,
                message:"Invalid subscription ID"
            })
        }


        const subscription=await Subscription.findOne({
            _id:id,
            isActive:true
        })


        if(!subscription){
            return res.status(404).json({
                success:false,
                message:"Subscription plan not found"
            });
        }

        return res.status(200).json({
            success:true,
          data:subscription
        });

    }catch(error){
        return res.status(500).json({
            sucess:false,
            messsage:"Failed to fetch subscription plans",
            error:error.message
        });


    }
}



const updateSubscription = async (req, res) => {
    try{

    const{id}=req.params;
    if(!mongoose.Types.ObjectId.isValid(id)){
        return res.status(400).json({
                success: false,
                message: "Invalid subscription ID"
            });
    }


    const allowfields=[ "name","description", "price", "duration", 
        "videoQuality",  "screens","isActive"];
        const updates = {};

        allowfields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }

        if (updates.name) {
            updates.name = updates.name.trim();

            const existingPlan = await Subscription.findOne({
                name: updates.name,
                _id: { $ne: id }
            });

            if (existingPlan) {
                return res.status(409).json({
                    success: false,
                    message: "Another subscription plan has this name"
                });
            }
        }
         
        const subscription = await Subscription.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );
        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: "Subscription plan not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Subscription plan updated successfully",
            data: subscription
        });


    }catch(error){
        
        return res.status(500).json({
            sucess:false,
            messsage:"Failed to update subscription plan",
            error:error.message
        })

    }
}




const deactivateSubscription = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subscription ID"
            });
        }

        const subscription = await Subscription.findByIdAndUpdate(
            id,
            { isActive: false },
            { new: true }
        );

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: "Subscription plan not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Subscription plan deactivated successfully",
            data: subscription
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to deactivate subscription plan",
            error: error.message
        });
    }
};


module.exports = {
    createSubscription,
    getAllSubscriptions,
    getSubscriptionById,
    updateSubscription,
    deactivateSubscription
};