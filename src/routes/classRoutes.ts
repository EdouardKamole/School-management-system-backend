import express from "express";
import {
  addNewClass,
  getClass,
  deleteClass,
  updateClass,
} from "../controllers/classControllers";
import { checkAndVerifyAuthToken } from "../middlewares/middlewares";

const classRouter = express.Router();

classRouter.post("/add-classroom", checkAndVerifyAuthToken, addNewClass);
classRouter.get("/get-classroom", checkAndVerifyAuthToken, getClass);
classRouter.get("/delete-classroom", checkAndVerifyAuthToken, deleteClass);
classRouter.patch("/update-class", checkAndVerifyAuthToken, updateClass);

export default classRouter;
