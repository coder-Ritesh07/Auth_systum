import mongoose from "mongoose";

const employeeSchema=new mongoose.Schema({
    user:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"auth",
      required:[true,"User is Required"]
    },
    firstname:{
        type:String,
        required:[true,"First name is Required"],
    },
    lastname:{
        type:String,
        required:[true,"Last name is Required"]
    },
    department:{
        type:String,
        required:[true,"Department is Required"],
        enum:["IT","Sales","Setup & Installation","HR"]
    }
},{
    timestamps:true
})

const employeeModel=mongoose.model("Emp_info",employeeSchema)

export default employeeModel;