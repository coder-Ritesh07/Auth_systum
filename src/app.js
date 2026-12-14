import express from "express";
import registerRouter from "./router/register.router.js";
import morgan from "morgan";
import cookieParser from "cookie-parser";


const app=express()

app.use(cookieParser())
app.use(morgan("dev"))
app.use(express.json());

app.use("/api/user",registerRouter)

export default app;