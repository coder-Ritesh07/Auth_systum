import mongoose from "mongoose";


const otpSchema=new mongoose.Schema({
    email:{
        type:String,
        required:[true,"Email is Required"]
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"auth",
        required:[true,"User is Required"]
    },
    otpHash:{
        type:String,
        required:[true,"OTP Hash is Required"]
    }
},{
    timestamps:true
})

const otpModel=mongoose.model("otp",otpSchema)

export default otpModel