import express from "express";
import {
  isAuth,
  register,
  login,
  logout,
  sendResetOtp,
  resetPassword,
} from "../controllers/userController.js";
import authUser from "../middlewares/authUser.js";

const userRouter = express.Router();

userRouter.post("/register", register);
userRouter.post("/login", login);
userRouter.post("/forgot-password", sendResetOtp);
userRouter.post("/reset-password", resetPassword);
userRouter.get("/is-auth", authUser, isAuth);
userRouter.get("/logout", logout);

export default userRouter;
