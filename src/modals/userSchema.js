import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is Required"],
      unique: [true, "Email is Already Exist"],
    },
    name: {
      type: String,
      required: [true, "Name is Required"],
    },
    password: {
      type: String,
      required: [true, "Password is Required"],
      unique: [true, "Password is Already Used"],
    },
    verified: {
      type: Boolean,
      default:false
    },
  },
  { timestamps: true },
);

const userModel = mongoose.model("auth", userSchema);

export default userModel;
