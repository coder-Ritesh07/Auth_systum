import mongoose from "mongoose";
import userModel from "../modals/userSchema.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import sessionModel from "../modals/session.modal.js";
import { sendEmail } from "../Services/email.service.js";
import otpModel from "../modals/otp.modal.js";
import { generateSixDigitOtp, getOtpHtml } from "../utils/utils.js";
import employeeModel from "../modals/employeeSchema.js";

const refreshCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  maxAge: 6 * 24 * 60 * 60 * 1000,
};

/**
 *
 * - Function for Create Session and Tokens
 */

async function createSessionAndTokens(userId, req) {
  const sessionDoc = await sessionModel.create({
    user: userId,
    refreshTokenHash: "Pending",
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    revoked: false,
  });
  const refreshToken = jwt.sign(
    { userId, sessionId: sessionDoc.id },
    config.JWT_SECRET_KEY,
    { expiresIn: "1d" },
  );

  sessionDoc.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await sessionDoc.save();

  const accessToken = jwt.sign(
    { userId, sessionId: sessionDoc.id },
    config.JWT_SECRET_KEY,
    { expiresIn: "15m" },
  );

  return { refreshToken, accessToken, sessionId: sessionDoc.id };
}

/**
 *
 * - user Register Controller
 * - Post  api/user/register
 */
async function userRegister(req, res) {
  try {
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

    const otp = generateSixDigitOtp();
    const otpHtml = getOtpHtml(otp);

    const otpHash = await bcrypt.hash(otp, 10);

    await otpModel.create({
      email,
      user: user.id,
      otpHash: otpHash,
    });

    await sendEmail(
      email,
      "OTP Verification",
      `Your OTP Code is ${otp}`,
      otpHtml,
    );

    // const { refreshToken, accessToken } = await createSessionAndTokens(
    //   user.id,
    //   req,
    // );

    // res.cookie("refreshToken", refreshToken, refreshCookieOptions);

    res.status(201).json({
      message: "User Register Successfully",
      success: true,
      user: {
        email: user.email,
        name: user.name,
        verified: user.verified,
      },
    });
  } catch (error) {
    console.error("Error in userRegister:", error);
    return res.status(500).json({
      message: error.message || "Internal Server Error",
      success: false,
    });
  }
}

/**
 *
 * - user login controller
 * - Post  api/user/login
 */
async function userLogin(req, res) {
  try {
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

    if (!isEmailExist.verified) {
      return res.status(401).json({
        message: "Email not Verified",
        success: false,
      });
    }

    // console.log(isEmailExist)
    const decodePassword = await bcrypt.compare(
      password,
      isEmailExist.password,
    );
    console.log(decodePassword);
    if (!decodePassword) {
      return res.status(401).json({
        message: "Unauthorized, Your Password is Incorrect",
        success: false,
      });
    }

    const { refreshToken, accessToken } = await createSessionAndTokens(
      isEmailExist.id,
      req,
    );

    res.cookie("refreshToken", refreshToken, refreshCookieOptions);

    res.status(200).json({
      message: "User Login Successfully",
      success: true,
      accessToken,
      user: {
        email: isEmailExist.email,
        name: isEmailExist.name,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Internal Server Error",
      success: false,
    });
  }
}

/**
 * - user generate a refresh token to get the access token
 * - GET api/user/refreshToken
 */

async function refreshToken(req, res) {
  try {
    const refreshTkn = req.cookies.refreshToken;
    //   console.log(refreshTkn);
    if (!refreshTkn) {
      return res.status(401).json({
        message: "Refresh Token is not Available",
      });
    }
    const deCode = jwt.verify(refreshTkn, config.JWT_SECRET_KEY);
    console.log(deCode.userId, deCode.sessionId, deCode);

    const session = await sessionModel.findOne({
      _id: deCode.sessionId,
      user: deCode.userId,
      revoked: false,
    });
    console.log(session);
    if (!session) {
      return res.status(400).json({
        message: "Session not Found",
        success: false,
      });
    }

    const isTokenValid = await bcrypt.compare(
      refreshTkn,
      session.refreshTokenHash,
    );

    if (!isTokenValid) {
      session.revoked = true;
      await session.save();

      res.clearCookie("refreshToken", {
        httpOnly: refreshCookieOptions.httpOnly,
        secure: refreshCookieOptions.secure,
        sameSite: refreshCookieOptions.sameSite,
      });
      return res.status(401).json({
        message: "Invalid Refresh Token",
        success: false,
      });
    }

    const nextRefreshToken = jwt.sign(
      { userId: deCode.userId, sessionId: session.id },
      config.JWT_SECRET_KEY,
      { expiresIn: "1d" },
    );

    session.refreshTokenHash = await bcrypt.hash(nextRefreshToken, 10);
    await session.save();

    const nextAccessToken = jwt.sign(
      { userId: deCode.userId, session: session.id },
      config.JWT_SECRET_KEY,
      { expiresIn: "15m" },
    );

    res.cookie("refreshToken", nextRefreshToken, refreshCookieOptions);

    res.status(200).json({
      message: "Token Refresh Successfully",
      success: true,
      accessToken: nextAccessToken,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
}

/**
 * - user logout
 * - GET api/user/logout
 */

async function userLogout(req, res) {
  try {
    const tokenFromCookie = req.cookies?.refreshToken;

    if (!tokenFromCookie) {
      return res.status(401).json({
        message: "Token Not Found",
        success: false,
      });
    }

    const deCode = jwt.verify(tokenFromCookie, config.JWT_SECRET_KEY);

    const session = await sessionModel.findOne({
      _id: deCode.sessionId,
      user: deCode.userId,
      revoked: false,
    });

    if (!session) {
      return res.status(401).json({
        message: "Session is not Available",
        success: false,
      });
    }

    const isTokenValid = await bcrypt.compare(
      tokenFromCookie,
      session.refreshTokenHash,
    );

    if (!isTokenValid) {
      return res.status(200).json({
        message: "Token is Invalid",
        success: false,
      });
    }
    session.revoked = true;
    await session.save();

    res.clearCookie("refreshToken", {
      httpOnly: refreshCookieOptions.httpOnly,
      secure: refreshCookieOptions.secure,
      sameSite: refreshCookieOptions.sameSite,
    });

    res.status(200).json({
      message: "User Logout Successfully",
      success: true,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Internal Server Error",
      success: false,
    });
  }
}

/**
 * - LogOut All Devices
 * - GET api/user/logoutAll
 */

async function userLogoutAll(req, res) {
  try {
    const tokenFromCookie = req.cookies.refreshToken;

    if (!tokenFromCookie) {
      return res.status(401).json({
        message: "Token not Found",
        success: false,
      });
    }

    const deCode = jwt.verify(tokenFromCookie, config.JWT_SECRET_KEY);
    console.log(deCode);

    await sessionModel.updateMany(
      {
        user: deCode.userId,
        revoked: false,
      },
      {
        revoked: true,
      },
    );

    res.clearCookie("refreshToken");

    res.status(200).json({
      message: "User Logout From All Devices",
      success: true,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Internal Server Error",
      success: false,
    });
  }
}

async function verify(req, res) {
  try {
    const { email, otp } = req.body;

    console.log(email, otp);

    if (!email || !otp) {
      return res.status(400).json({
        message: "Email and Otp is Required",
        success: false,
      });
    }
    const otpDoc = await otpModel
      .findOne({
        email,
      })
      .sort({ createdAt: -1 });

    if (!otpDoc) {
      return res.status(400).json({
        message: "OTP not found or already used",
        success: false,
      });
    }

    if (otpDoc.expiresAt && new Date(otpDoc.expiresAt) <= new Date()) {
      await otpModel.deleteOne({ _id: otpDoc._id });
      return res.status(400).json({
        message: "OTP has expired",
        success: false,
      });
    }

    const isOtpValid = await bcrypt.compare(String(otp), otpDoc.otpHash);

    if (!isOtpValid) {
      return res.status(401).json({
        message: "Invalid OTP",
        success: false,
      });
    }

    const user = await userModel.findOneAndUpdate(
      { email },
      { verified: true },
      { new: true },
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    await otpModel.deleteMany({ email });

    return res.status(200).json({
      message: "Email verified successfully",
      success: true,
      user: {
        email: user.email,
        name: user.name,
        verified: user.verified,
      },
    });
  } catch (error) {
    console.error("Error in verify:", error);
    return res.status(500).json({
      message: error.message || "Internal Server Error",
      success: false,
    });
  }
}

/**
 * 
 * - Add Employee Details 
 * - Post /api/user/employee
 */

async function employeeDetails(req, res) {
  const { firstname, lastname, department } = req.body;
  if (!firstname || !lastname || !department) {
    return res.status(401).json({
      message: "Every Fields are Required",
      success: false,
    });
  }
  const refreshToken = req.cookies.refreshToken;
  //  console.log(firstname,lastname,department)
  //  console.log(refreshToken)

  const deCode = jwt.verify(refreshToken, config.JWT_SECRET_KEY);
  // console.log(deCode)

  const isUserSessionExist = await sessionModel.findOne({
    _id: deCode.sessionId,
    user: deCode.userId,
  });

  if (!isUserSessionExist) {
    return res.status(401).json({
      message: "Invalid Session",
      success: false,
    });
  }

  const employee = await employeeModel.create({
    user: deCode.userId,
    firstname,
    lastname,
    department,
  });

  await employee.populate("user", "email name verified");

  return res.status(201).json({
    message: "Employee Details Added Successfully",
    success: true,
    employee_info: {
      firstname: employee.firstname,
      lastname: employee.lastname,
      department: employee.department,
      user: employee.user,
    },
  });
}

const allControllers = {
  userRegister,
  userLogin,
  refreshToken,
  userLogout,
  userLogoutAll,
  verify,
  employeeDetails,
};

export default allControllers;
