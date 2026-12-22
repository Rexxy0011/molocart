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
import blockDemoMutations from "../middlewares/blockDemoMutations.js";

const userRouter = express.Router();

userRouter.post("/register", register);
userRouter.post("/login", login);
userRouter.post("/forgot-password", blockDemoMutations, sendResetOtp);
userRouter.post("/reset-password", blockDemoMutations, resetPassword);
userRouter.get("/is-auth", authUser, isAuth);
userRouter.get("/logout", logout);

export default userRouter;
