import {asyncHandeler} from "../utils/asyncHandeler.js"
import { APIerror } from "../utils/apiError.js";
import {User} from '../models/user.model.js'
import { uploadCloudinary } from "../utils/cloudinary.js";
import { Apiresponse } from "../utils/ApiResponse.js";

const registerUser=asyncHandeler(async(req,res)=>{
    const {fullname,email,username,password}=req.body
    console.log("email :",email);

    if ([fullname,email,username,password].some((field)=>field?.trim()==="")) {
        throw new APIerror(400,"all field are requered !")
    }

    const existedUser=await User.findOne({
        $or:[{username},{email}]
    })
    if(existedUser){
        throw new APIerror(409,'user already exist')
        
    }



    const avatarLocalPath=req.files?.avatar[0]?.path;
    const coverImageLocalPath=req.files?.coverimage[0]?.path;

    if(!avatarLocalPath){
        throw new APIerror(400,'avatar file is requred !')
    }

    const avatar =await uploadCloudinary(avatarLocalPath)
    const coverimage=await uploadCloudinary(coverImageLocalPath)

    if(!avatar){
        throw new APIerror(400, "avatar is required !")
    }

     const user=await User.create({
        fullname,
        avatar:avatar.url,
        coverimage:coverimage?.url || '',
        email,
        password,
        username:username.toLowerCase()
    })

    const createdUser=await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if (!createdUser){
        throw new APIerror(500,"server Error")
    }
    return res.status(201).json(
        new Apiresponse(200,createdUser,"USER REFISTER SUCCESSFULLY")
    )
})


export {registerUser}