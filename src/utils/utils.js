import crypto from "crypto";

export function generateSixDigitOtp() {
  // Upper bound (1000000) is exclusive, so max output is 999999
  return crypto.randomInt(100000, 1000000).toString();
}

// const otp = generateSixDigitOtp(); 
// console.log(otp);


export function getOtpHtml(otp){
    return `
    <div style="font-family: Arial, sans-serif; text-align: center;">
      <h2 style="color: #333;">Your OTP Code</h2>
      <p style="font-size: 18px; color: #555;">Use the following OTP to complete your action:</p>
      <div style="font-size: 24px; font-weight: bold; color: #007BFF; margin-top: 20px;">${otp}</div>
      <p style="font-size: 14px; color: #999; margin-top: 20px;">This OTP is valid for a limited time. Please do not share it with anyone.</p>
    </div>
    `;
}