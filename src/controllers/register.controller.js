import mongoose from "mongoose";
import userModel from "../modals/userSchema.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../config/config.js";

/**
 *
 * - user Register Controller
 * - Post  api/user/register
 */
async function userRegister(req, res) {
  const { email, name, password } = req.body;

  if (!email || !name || !password) {
    return res.status(400).json({
      message: "email or name or password is required",
      success: false,
    });
  }

  const isEmailExist = await userModel.findOne({
    $or: [{ name }, { email }],
  });
  if (isEmailExist) {
    return res.status(409).json({
      success: false,
      message: "Email or username already exists",
    });
  }
  const salt = await bcrypt.genSalt(10);
  const hashPassword = await bcrypt.hash(password, salt);
  const user = await userModel.create({
    email,
    name,
    password: hashPassword,
  });

  const accessToken = jwt.sign({ userId: user.id }, config.JWT_SECRET_KEY, {
    expiresIn: "15m",
  });

  const refreshToken = jwt.sign({ userId: user.id }, config.JWT_SECRET_KEY, {
    expiresIn: "1d",
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 6 * 24 * 60 * 60 * 1000,
  });

  res.status(201).json({
    message: "User Created Successfully",
    success: true,
    accessToken,
    user,
  });
  console.log(email, name, password);
}

/**
 *
 * - user login controller
 * - Post  api/user/login
 */
async function userLogin(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and Password is Required",
      success: false,
    });
  }
  const isEmailExist = await userModel.findOne({ email });

  if (!isEmailExist) {
    return res.status(401).json({
      message: "Invalid Email Address",
      success: false,
    });
  }
  // console.log(isEmailExist)
  const decodePassword = await bcrypt.compare(password, isEmailExist.password);
  console.log(decodePassword);
  if (!decodePassword) {
    return res.status(401).json({
      message: "Unauthorized, Your Password is Incorrect",
      success: false,
    });
  }
  const accessToken = jwt.sign(
    { userId: isEmailExist.id },
    config.JWT_SECRET_KEY,
    { expiresIn: "15m" },
  );
  const refreshToken = jwt.sign(
    { userId: isEmailExist.id },
    config.JWT_SECRET_KEY,
    { expiresIn: "1d" },
  );

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 6 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    message: "User Login Successfully",
    success: true,
    user: {
      userId: isEmailExist.id,
      email: isEmailExist.email,
    },
    accessToken,
  });
}

/**
 * - user fetch data from database
 * - GET api/user/fetchUser
 */

async function refreshToken(req, res) {
  const refreshTkn = req.cookies.refreshToken;
  //   console.log(refreshTkn);
  if (!refreshTkn) {
    res.status(401).json({
      message: "Refresh Token is not Available",
    });
  }
  const deCode = jwt.verify(refreshTkn, config.JWT_SECRET_KEY);
  //    console.log(deCode.userId)

  const refreshToken = jwt.sign(
    { userId: deCode.userId },
    config.JWT_SECRET_KEY,
    { expiresIn: "7d" },
  );

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 6 * 24 * 60 * 60 * 1000,
  });

  const accessToken = jwt.sign(
    { userId: deCode.userId },
    config.JWT_SECRET_KEY,
    { expiresIn: "15m" },
  );

  res.status(200).json({
    message: "Access Token Refresh Successfully",
    success: true,
    accessToken
  });
}

const allControllers = {
  userRegister,
  userLogin,
  refreshToken,
};

export default allControllers;
