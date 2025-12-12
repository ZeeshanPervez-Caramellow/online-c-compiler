import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"
import { User } from "../models/user.model.js";

export const generateAccessAndRefreshToken = async (userId)=> {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;
        await user.save({validateBeforeSave: false});
        return {refreshToken,accessToken};
    } catch (error) {
        throw new ApiError(500,"Someting went wrong while generating Access Token and refresh token");
    }
}

export const registerUser = asyncHandler(async (req,res)=>{
    //extract all information from incoming request
    //verify if user name exists
    //creat an entry in the db
    //return response -password -refreshtoken

    const {userName,email,fullname,password} = req.body

    console.log(userName,email,fullname,password);

    if(!email || !userName || !password || !fullname){
        throw new ApiError(400,"all fields necessary");
    }

    const existedUser= await User.findOne({
        $or: [{userName},{email}]
    })

    if(existedUser){
        throw new ApiError("400","User with this username or email already exists")
    }

    const user = await User.create(
        {
            fullname: fullname,
            email: email,
            password:password,
            userName: userName.toLowerCase(),
        }
    );

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

     return res.status(201).json(
        new ApiResponse(200, createdUser, "User registered Successfully")
    )

    
})

export const loginUser = asyncHandler(async (req,res)=>{
    //get username,password from req
    //verify user
    //generate access token and refresh token
    //respond with access token and refreshtoken
    const {userName,email,password} = req.body;

    if(!userName || !email) throw new ApiError(400,"all fields arequired");
    if(!password) throw new ApiError(400,"all fields arequired");   

    const user = await User.findOne({
        $or: [{userName}, {email}]
    });

    if(!user) throw new ApiError(404,"User does not exist");

    const isPasswordvalid = await user.isPasswordCorrect(password); 

    if(!isPasswordvalid) throw new ApiError(404,"User does not exist");

    const {accessToken,refreshToken} = await generateAccessAndRefreshToken(user._id);
    
    const loggedinUser = await User.findById(user._id).select("-password -refreshToken");

    const options = {
        httpOnly: true,
        secure: true
    }



    return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(
            200, 
            {
                user: loggedInUser, accessToken, refreshToken
            },
            "User logged In Successfully"
        )
    )

})

export const logoutUser =  asyncHandler(async (req,res)=>{
    //
    //verify jwt
    //remove webtoken from cookies
    //redirect to login web page

    const { accessToken,refreshToken } = req.cookies || {};

    if (!accessToken || !refreshToken) {
      throw new ApiError(401, "Unauthorized access");
    }

    const verifyAccessUser = jwt.verify(accessToken,ACCESS_TOKEN_SECRET);

    if(!verifyAccessUser){
        throw new ApiError(400,"unauthorized access");
    }

    const verifyRefreshUser = jwt.verify(refreshToken,REFRESH_TOKEN_SECRET);

    if(!verifyRefreshUser){
        throw new ApiError(400,"unauthorized access");
    }

    res.clearCookie("accessToken", { httpOnly: true, secure: true });
    res.clearCookie("refreshToken", { httpOnly: true, secure: true });

      return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged Out"))
})
