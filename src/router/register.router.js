import express from "express"
import allControllers from "../controllers/register.controller.js";

const registerRouter=express.Router();


registerRouter.post("/register",allControllers.userRegister)

registerRouter.post("/login",allControllers.userLogin)

registerRouter.post("/refresh-token",allControllers.refreshToken)

registerRouter.get("/logout",allControllers.userLogout)

registerRouter.get("/logoutAll",allControllers.userLogoutAll)

registerRouter.post("/verify-email",allControllers.verify)

registerRouter.post("/employee",allControllers.employeeDetails)

export default registerRouter;