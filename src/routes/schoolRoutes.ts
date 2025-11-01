import express from "express";
import {
  addNewSchool,
  deleteSchool,
  getSchool,
  getSchoools,
} from "../controllers/schoolControllers";
import { checkAndVerifyAuthToken } from "../middlewares/middlewares";

const schoolRouter = express.Router();

schoolRouter.post("/add-school", checkAndVerifyAuthToken, addNewSchool);
schoolRouter.get("/get-school", checkAndVerifyAuthToken, getSchool);
schoolRouter.get("/", checkAndVerifyAuthToken, getSchoools);
schoolRouter.delete("/delete-school", checkAndVerifyAuthToken, deleteSchool);

export default schoolRouter;
