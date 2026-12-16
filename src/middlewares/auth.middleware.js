import { User } from "../models/user.model";
import { APIerror } from "../utils/apiError";
import { asyncHandeler } from "../utils/asyncHandeler";
import jwt from 'jsonwebtoken'


export const verifyJWT=asyncHandeler(async(req,res,next)=>{
    try {
        const token =req.cookies?.accessToken || req.header('Aothurization')?.replace('Bearer','')
        if (!token){
            throw new APIerror(401,'Unauthorized request')
        }
        const decodecToken=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
        const user=await User.findById(decodecToken?._id).select('-password -refreshToken')
        if(!user){
            throw new APIerror(401,'invalid Access token')
        } 
        req.user=user;
        next()
    } catch (error) {
        throw new APIerror(401,error?.message || 'Invalid Access Token !')
    }
})
export {verifyJWT}