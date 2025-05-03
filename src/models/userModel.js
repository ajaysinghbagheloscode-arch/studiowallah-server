import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name:{
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: [true, "Email already exists"],
    trim: true,
  },
  phone:{
    type: String,
    required: true,
    unique: [true, "Phone number already exists"],
    trim: true,
    match: [/^\d{10}$/, "Phone number must be exactly 10 digits"],
  },
  role:{
    type: String,
    enum: ["admin", "user"],
    default: "user",
  },
  addresses:[{
    type:mongoose.Schema.Types.ObjectId,
    ref: "Address",
  }],
  cart:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Cart",
  },
  wishlist:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Wishlist",
  },
  otp:{
    type:Number,
    default: null,
  },
  otpExpires:{
    type: Date,
    default: null,
  },
},{timestamps: true});

export default mongoose.model("User", userSchema);