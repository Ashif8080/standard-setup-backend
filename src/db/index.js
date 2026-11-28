import mongoose from "mongoose";
import { DB_NAME } from "../constrant.js";

const getdata=async()=>{
    try {
        const connrctionIntance=await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        console.log(`\n database connected ${DB_NAME} at ${connrctionIntance.connection.host}`);
        
    } catch (error) {
        console.log(`ERROR:${error}`);
        process.exit(1)
        
    }
}
export default getdata
