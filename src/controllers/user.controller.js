import {asyncHandeler} from "../utils/asyncHandeler.js"
import { APIerror } from "../utils/apiError.js";

const registerUser=asyncHandeler(async(req,res)=>{
    const {fullname,email,username,password}=req.body
    console.log("email :",email);

    if ([fullname,email,username,password].some(()=>field?.trim()==="")) {
        throw new APIerror(400,"all field are requered !")
    } else {
        
    }
    
})

export {registerUser}