import mongoose from "mongoose"
import config from "./config.js";


function databaseConnectivity(){
    mongoose.connect(config.MONGO_URI).then(()=>{
        console.log("Database Connected Successfully.....")
    }).catch((err)=>{
      console.log("Database Connection Failed0,err");
      process.exit(1)
    })
}

export default databaseConnectivity;