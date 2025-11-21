import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";



const registerUser = asyncHandler(async (req,res)=>{
    //extract all information from incoming request
    //vrify if user name exists
    //creat an entry in the db
    //return response -password -refreshtoken

    const {userName,email,fullName,password} = req.body

    if(!email || !userName || !password){
        throw new ApiError("400","all fields necessary");
    }

    const existedUser= await User.findOne({
        $or: [{userName},{email}]
    })

    if(existedUser){
        throw new ApiError("400","User with this username or email already exists")
    }

    const user = await User.create(
        {
            fullName: fullName,
            email: email,
            password:password,
            userName: userName.toLowerCase(),
        }
    );

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    return res.status(201).json(
        new ApiResponse(200,createdUser,"user registered sucessfully")
    );
    
})

const loginUser = asyncHandler(async (req,res)=>{
    //get username,password from req
    //verify user
    //generate access token and refresh token
    //respond with access token and refreshtoken
    const {userName,email,password} = req.body;

    if(!userName || !email) throw new ApiError(400,"all fields arequired");
    if(!password) throw new ApiError(400,"all fields arequired");   

    const user = await User.findOne({
        $or: [{username}, {email}]
    });

    if(!user) throw new ApiError(404,"User does not exist");

    const isPasswordvalid = await user.isPasswordCorrect(password); 

    if(!isPasswordvalid) throw new ApiError(404,"User does not exist");

    const {accessToken,refreshToken} = await generateAcessAndRefreshToken(user._id);
    
    const loggedinUser = await user.findById(user._id).select("-password -refreshToken");

    const options = {
        httpOnly: true,
        secure: true 
    }

    return res
    .status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(
        new ApiResponse(200,{
            user:loggedinUser,accessToken,refreshToken
        },
        'user logged in sucessfully'
    )
    )

})