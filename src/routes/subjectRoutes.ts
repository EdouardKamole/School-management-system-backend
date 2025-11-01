import express from "express";
import { checkAndVerifyAuthToken } from "../middlewares/middlewares";
import {
  addSubject,
  deleteSubject,
  getSubjets,
  updateSubject,
} from "../controllers/subjectControllers";

const subjectRouter = express.Router();

subjectRouter.post("/add-subject", checkAndVerifyAuthToken, addSubject);
subjectRouter.delete("/delete-subject", checkAndVerifyAuthToken, deleteSubject);
subjectRouter.get("/get-subjects", checkAndVerifyAuthToken, getSubjets);
subjectRouter.patch("/update-subject", checkAndVerifyAuthToken, updateSubject);

export default subjectRouter;
