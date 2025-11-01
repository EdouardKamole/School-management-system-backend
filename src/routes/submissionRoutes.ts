import express from "express";
import { addSubmision } from "../controllers/submissionControllers";
import { checkAndVerifyAuthToken } from "../middlewares/middlewares";

const submissionRouter = express.Router();

submissionRouter.post(
  "/submit-assignment",
  checkAndVerifyAuthToken,
  addSubmision
);

export default submissionRouter;
