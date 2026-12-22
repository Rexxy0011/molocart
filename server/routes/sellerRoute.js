import express from "express";
import {
  demoSellerLogin,
  isSellerAuth,
  sellerLogin,
  sellerLogout,
} from "../controllers/sellerController.js";

import authSeller from "../middlewares/authSeller.js";
import blockDemoMutations from "../middlewares/blockDemoMutations.js";
import { createRateLimiter } from "../middlewares/rateLimit.js";

const sellerRouter = express.Router();

const demoLoginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many demo login attempts. Please try again in a few minutes.",
});

sellerRouter.post("/login", sellerLogin);
sellerRouter.post("/demo-login", demoLoginLimiter, demoSellerLogin);
sellerRouter.get("/is-auth", authSeller, blockDemoMutations, isSellerAuth);
sellerRouter.get("/logout", sellerLogout);
sellerRouter.post("/logout", sellerLogout);

export default sellerRouter;
