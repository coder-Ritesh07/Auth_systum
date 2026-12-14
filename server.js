import app from "./src/app.js"
import databaseConnectivity from "./src/config/DB.js";

const PORT=5000;

databaseConnectivity()

app.listen(PORT,()=>{
    console.log(`Server Running On Port http://localhost:${PORT}`)
})