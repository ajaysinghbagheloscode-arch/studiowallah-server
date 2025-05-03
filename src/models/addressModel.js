import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
  street: {
    type: String,
    required: true,
  },
  zipCode: {
    type: String,
    required: true,
    match: [/^\d{6}$/, "Zip code must be exactly 6 digits"],
  },
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  country: {
    type: String,
    required: true,
  },
},{timestamps: true});

export default mongoose.model("Address", addressSchema);