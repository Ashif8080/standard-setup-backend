import mongoose from "mongoose";
import { Schema } from "mongoose";
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const userSchema=new Schema({
    username:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
        index:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },
    username:{
        type:String,
        required:true,
        unique:false,
        lowercase:false,
        trim:false
    },
    fullname:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },
    avatar:{
        type:String,
        required:true
    },
    coverImage:{
        type:String
    },
    watchHistory:{
        type:mongoose.Schema.ObjectId(),
        ref:"VIdeo"
    },
    password:{
        type:String,
        required:[true,"Password is required"]
    },
    refreshToken:{
        type:String
    }
},{timestamps:true})


userSchema.pre("save",async function (next){
    if(!this.isModified('password')) return next()
    this.password=bcrypt.hash(this.password,10)
    next()
})

userSchema.method.isPasswordcorrect=async function(password) {
    return await bcrypt.compare(password,this.password)
}
userSchema.method.generateAccessToken=async function (){
    return jwt.sign({
        _id:this._id,
        email:this.email,
        username:this.username,
        fullname:this.fullname
    },process.env.ACCESS_TOKEN_SECRET,
    {expiresIn:process.env.ACCESS_TOKEN_EXPPIRY}
)
}

userSchema.method.generateAccessToken=async function (){
    return jwt.sign({
        _id:this._id
    },process.env.REFRESH_TOKEN_SECRET,
    {expiresIn:process.env.REFRESH_TOKEN_SECRET}
)
}

userSchema.method.generateRefreshToken=async function (){}
export const User=mongoose.model("User",userSchema)