import mongoose from "mongoose"
import config from "./config.js";
import dns from "dns"

dns.setServers([
    "1.1.1.1",
    "8.8.8.8"
])


function databaseConnectivity(){
    mongoose.connect(config.MONGO_URI).then(()=>{
        console.log("Database Connected Successfully.....")
    }).catch((err)=>{
      console.log("Database Connection Failed",err);
      process.exit(1)
    })
}

export default databaseConnectivity;