import express from "express";
import {
  handleLogin,
  checkAuthStatus,
  refreshToken,
} from "../controllers/authControllers";
import {
  verifyRefreshToken,
  checkAndVerifyAuthToken,
} from "../middlewares/middlewares";

const authRouter = express.Router();

authRouter.post("/login", handleLogin);
authRouter.get("/refresh-token", verifyRefreshToken, refreshToken);
authRouter.get("/auth-status", checkAndVerifyAuthToken, checkAuthStatus);

export default authRouter;
