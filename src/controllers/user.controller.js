import {asyncHandeler} from "../utils/asyncHandeler.js"
import { APIerror } from "../utils/apiError.js";
import {User} from '../models/user.model.js'
import { uploadCloudinary } from "../utils/cloudinary.js";
import { Apiresponse } from "../utils/ApiResponse.js";
import jwt from 'jsonwebtoken'
import mongoose from "mongoose";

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
         const option={
        httpOnly:true,
        secure:true
        }
        return res.status(200).clearCookie('accessToken',option),clearCookie('refreshToken',option).json(
            new Apiresponse(200,{},'User logout !')
        )

    })

const refreshAccessToken=asyncHandeler(async(req,res)=>{
    try {
        const incomingRefreshToken=req.cookies?.refreshToken
        if(! incomingRefreshToken){
            throw new APIerror(400,'unauthorized token')
        }
        const decodedToken=await jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET)
        const user=await User.findById(decodedToken?._id)
        if(!user){
            throw new APIerror(400,'invalid refresh token')
        }
        if (incomingRefreshToken !== user?.refreshToken){
            throw new APIerror(400,'refresh token used')
        }
        const Option={
            httpOnly:true,
            secure:true
        }
        const {accessToken,newrefreshToken}=await generateAccessAndrefreshToken(user._id)
        return res.status(200).cookie('accessToken',accessToken,Option).cookie('refreshToken',refreshToken,Option).json(
            new Apiresponse(200,{accessToken:accessToken,refreshToken:newrefreshToken},'access token refreshed')
        )
    } catch (error) {
        throw new APIerror(400,error?.message || 'invalid refresh token')
    }
})

const changeCurrentPassword=asyncHandeler(async(req,res)=>{
    const {oldPassword,newPassword}=await req.body
    const user=await User.findById(req.user?._id)
    const isPasswordcorrect=await user.isPasswordcorrect(oldPassword)
    if(!isPasswordcorrect){
        throw new APIerror(400,'invalid old password !')
    }
    user.password=newPassword
    await user.save({validateBeforeSave:false})
    return res.status(200).json(
        new Apiresponse(200,{},'password update succesfully')
    )
})

const currentUser=asyncHandeler(async(req,res,next)=>{
    return res.status(200).json(
        new Apiresponse(200,req.user,'User fetched succesfylly !')
    )

})

const updateAccountdetails=asyncHandeler(async(req,res)=>{
    const {fullname,email}=await req.body
    if (!fullname || !email){
        throw new APIerror(400,'fullname and email must be required !')
    }
    const user=await User.findByIdAndUpdate(req.user?._id,{$set:{fullname:fullname,email:email}},{new:true}).select('-password -refreshToken')
    return res.status(200).json(
        new Apiresponse(200,user,'full name update successfully !')
    )
})
const UpdateUserAvatar=asyncHandeler(async(req,res)=>{
    const avatarLocalPath=await req.file?.path
    if(! avatarLocalPath){
        throw new APIerror(400,'avatar can not found')
    }
    const avatar=await uploadCloudinary(avatarLocalPath)
    if(! avatar.url){
        throw new APIerror(400,'Error while upload avatar !')
    }
    const user= await User.findByIdAndDelete(req.user._id,{$set:{avatar:avatar.url}},{new:true}).select('-password -refreshToken')
    return res.status(200),json(
        new Apiresponse(200,user,'avatar update successfully !')
    )
})
const UpdateUserCoverimage=asyncHandeler(async(req,res)=>{
    const coverImageLocalPath=await req.file?.path
    if(! coverImageLocalPath){
        throw new APIerror(400,'coverImage can not found')
    }
    const coverImage=await uploadCloudinary(coverImageLocalPath)
    if(! coverImage.url){
        throw new APIerror(400,'error while upload coverImage !')
    }
    const user=await User.findByIdAndUpdate(req.user._id,{$set:{coverImage:coverImage.url}},{new:true}).select('-password -refreshToken')
    return res.status(200).json(
        new Apiresponse(200,user,'coverimage update successfully !')
    )
})
const getChannelProfile = asyncHandeler(async (req, res) => {
  const { username } = await req.params
  if (!username?.trim()) {
    throw new APIerror(400,'username is empty')
  }
  const channel = await User.aggregate([
    {
      $match: {
      username:username?.toLowerCase()
      }
    },
    {
      $lookup: {
        from: 'subcriptions',
        localField: '_id',
        foreignField: 'channel',
        as:'subcribers'
      }
    },
    {
      $lookup: {
        from: 'subcriptions',
        localField: '_id',
        foreignField: 'subscriber',
        as:'subcribedTo'
      }
    },
    {
      $addFields: {
        subcribersCount: {$size:'$subcribers'},
        subcribedToCount: { $size: '$subcribedTo' },
        isSubscribed : {
          $cond: {
            if: { $in: [req.user?._id, '$subscribers'] },
            then: true,
            else: false
          }
        }
      }
    },
    {
      $project: {
        fullname: 1,
        username: 1,
        subscriberCount: 1,
        subcribedToCount: 1,
        avatar: 1,
        coverImage:1
      }
    }
  ])
  if (!channel) {
    throw new APIerror(400,"Channel does not exists !")
  }
  return res.status(200).json(
    new Apiresponse(200,channel[0],'user channel fetched succesfully !')
  )
})

const getWatchHistory = asyncHandeler(async (req, res) => {
  const user = await User.aggregate(
    {
      $match: {
      _id:new mongoose.Types.ObjectId(req.user?._id)
      }
    },
    {
      $lookup: {
        from: 'videos',
        localField: 'watchHistory',
        foreignField: '_id',
        as: 'watchHostory',
        pipeline: [{
          $lookup: {
            from: 'user',
            localField: 'owner',
            foreignField: '_id',
            as: 'owener',
            pipeline: [{
              $project: {
                fullname: 1,
                username: 1,
                avatar:1
              }
            }, {
              $addFields: {
                owner: {
                  $first:'owner'
                }
              }
            }]
          }
        }]
      }
    },
    {

    }
  )
})



export {
    registerUser,
    loginUesr ,
    logOutUser,
    refreshAccessToken,
    changeCurrentPassword,
    currentUser,
    updateAccountdetails,
    UpdateUserAvatar,
    UpdateUserCoverimage,
    channel

}
