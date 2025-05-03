import User from '../models/userModel.js';
import Cart from '../models/cartModel.js';
import Wishlist from '../models/wishListModel.js';
import generateOTP from '../utils/auth/generateOtp.js';

const register=async (req, res) => {
  const {name,email,phone}=req.body;
  try {
    const existingUser=await User.findOne({
      $or:[{email},{phone}],
    });
    if(existingUser){
      return res.status(400).json({message:"User already exists with this email or phone number"});
    }
    const cart=await Cart.create({});
    const wishlist=await Wishlist.create({});
    const newUser=await User.create({
      name,
      email,
      phone,
      cart:cart._id,
      wishlist:wishlist._id,
    });
    res.status(201).json({message:'User registered successfully',data:newUser._id});
  } catch (error) {
    res.status(500).json({message: "Internal server error", error: error.message});
  }
};

const login=async(req,res)=>{
  const {email,phone}=req.body;
  try {
    if(!email && !phone){
      return res.status(400).json({message:"Email or phone required"});
    }
    const user=await User.findOne({
      $or:[{email},{phone}]
    });
    if(!user){
      return res.status(404).json({message:'User not found'});
    }
    const otpCred=generateOTP(4);
    user.otp=otpCred.otp;
    user.otpExpires=otpCred.expires;
    await user.save();
    console.log(otpCred);
    //TODO: send main
    res.status(200).json({message:'OTP sent successfully',data:user._id}); // otpCred should not be sent here
  } catch (error) {
    res.status(500).json({message: "Internal server error", error: error.message});
  }
}

const verifyOtp=async(req,res)=>{
  const {otp,userId}=req.body;
  try {
    if(!otp || userId){
      return res.status(400).json({message:'Otp and UserId required'});
    }
    const user=await User.findById(userId);
    if(!user){
      return res.status(404).json({message:'User not found'});
    }
    isOtpValid=user.otp===otp && user.otpExpires>Date.now();
    if(!isOtpValid){
      return res.status(401).json({message:'Invalid or Expire OTP'});
    }
    user.otp=null;
    user.otpExpires=null;
    //TODO: send cookies
    await user.save();
    res.status(200).json({message:'User verified successfully',data:user})
  } catch (error) {
    res.status(500).json({message: "Internal server error", error: error.message});
  }
}

const getCurrentUser=async(req,res)=>{
  try {
    res.status(200).json({message:'Current User fetched successfully',data:req.user});
  } catch (error) {
    res.status(500).json({message: "Internal server error", error: error.message});
  }
}

const logout=async(req,res)=>{
  try {
    
  } catch (error) {
    
  }
}


export {
  register,
  login,
  verifyOtp,
  getCurrentUser,
  logout
}