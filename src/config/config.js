import dotenv from "dotenv";

dotenv.config();

if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI is not available on Environment Variable");
}
if (!process.env.JWT_SECRET_KEY) {
  throw new Error("JWT_SECRET_KEY is not Available");
}
if (!process.env.CLIENT_ID) {
  throw new Error("CLIENT_ID is not Available");
}
if (!process.env.CLIENT_SECRET) {
  throw new Error("CLIENT_SECRET is not Available");
}
if (!process.env.GOOGLE_REFRESH_TOKEN) {
  throw new Error("GOOGLE_REFRESH_TOKEN is not Available"); 
}
if(!process.env.GOOGLE_USER)
{
  throw new Error("GOOGLE_USER is not Available");
}

const config = {
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET_KEY: process.env.JWT_SECRET_KEY,
    CLIENT_ID: process.env.CLIENT_ID,
    CLIENT_SECRET: process.env.CLIENT_SECRET,
    GOOGLE_REFRESH_TOKEN: process.env.GOOGLE_REFRESH_TOKEN,
    GOOGLE_USER: process.env.GOOGLE_USER
};

export default config;
