import express from "express";
import {
  createNewUser,
  getUsers,
  findUser,
  getStudent,
  getGuardian,
  updateStudent,
} from "../controllers/usersController";
import { checkAndVerifyAuthToken } from "../middlewares/middlewares";
const userRouter = express.Router();

userRouter.post("/register", checkAndVerifyAuthToken, createNewUser);
userRouter.get("/get-users", checkAndVerifyAuthToken, getUsers);
userRouter.get("/get-user", checkAndVerifyAuthToken, findUser);
userRouter.get("/get-student", checkAndVerifyAuthToken, getStudent);
userRouter.get("/get-guardian", checkAndVerifyAuthToken, getGuardian);
userRouter.patch("/update-student", checkAndVerifyAuthToken, updateStudent);

export default userRouter;
