import {asyncHandeler} from "../utils/asyncHandeler.js"
import { APIerror } from "../utils/apiError.js";
import {User} from '../models/user.model.js'
import { uploadCloudinary } from "../utils/cloudinary.js";
import { Apiresponse } from "../utils/ApiResponse.js";


const generateAccessAndrefreshToken=async (userID)=>{
    try {
        const user=await User.findById(userID)
        const accessToken=user.generateAccessToken()
        const refreshToken=user.generateRefreshToken()
        user.refreshToken=refreshToken
        await user.save({validateBeforeSave:false})
        return {accessToken,refreshToken}

    } catch (error) {
        throw new APIerror(500,'something went wrong while generating refresh and access token !')
    }
}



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


const loginUesr=asyncHandeler(async(req,res)=>{
    // req body->data
    // username or email
    //find the user
    //password check
    //accesss and refresh token
    //send cookies
    //response successfull

    const {email,username,password}=req.body
    if(!username || !email){
        throw new APIerror(400,"username password is required")
    }
    const user=User.findOne({
        $or:[{username},{email}]
    })
    if(!user){
        throw new APIerror(404,'user does not exist !')
    }
    const isPasswordvalid=await user.isPasswordcorrect(password)
    if(!isPasswordvalid){
        throw new APIerror(401,'invalid credentials !')
    }
    const {accessToken,refreshToken}=await generateAccessAndrefreshToken(user._id)

    const loggedInUser=User.findById(user._id).select('-password -refreshToken')
    const option={
        httpOnly:true,
        secure:true
    }
    return res.status(200).cookie('accessToken',accessToken,option).cookie('refreshToken',refreshToken,option).json(
        new Apiresponse(200,{
            uesr:loggedInUser,accessToken,refreshToken
        },'User logged in succesfully')
    )
})

const logOutUser=asyncHandeler(async(req,res)=>{
        User.findByIdAndUpdate(
            req.body._id,{
                $set:{
                    refreshToken:undefined
                },
            },
            {
                new:true
            }
        )
        return res.status(200).clearCookie('accessToken',option),clearCookie('refreshToken',option).json(
            new Apiresponse(200,{},'User logout !')
        )

    })

export {registerUser,loginUesr , logOutUser}