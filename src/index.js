import app from "./app.js"
import {connectDB} from "./src/db/index.js";
import dotenv from "dotenv";

dotenv.config({path : "./.env"});

connectDB().then(()=>{
    app.on('error',(error)=>{
        console.log("ERR:",error);
    })
    app.listen(process.env.PORT || 6005,()=>{
        console.log(`process is running on port ${process.env.PORT}`);
    })
}).catch((error)=>{
    console.log(error);
})