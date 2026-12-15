import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
      required: [true, "User is Required"],
    },
    refreshTokenHash: {
      type: String,
      required: [true, "RefreshToken is Required"],
    },
    ip: {
      type: String,
      required: [true, "IP address is Required"],
    },
    userAgent: {
      type: String,
      required: [true, "User Agent is Required"],
    },
    revoked: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  },
);

const sessionModel = mongoose.model("session", sessionSchema);

export default sessionModel;
