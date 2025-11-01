import express from "express";
import {
  addAssignment,
  updateAssignment,
  deleteAssignment,
  viewAssignment,
} from "../controllers/assignmentControllers";
import { checkAndVerifyAuthToken } from "../middlewares/middlewares";

const assignmentRouter = express.Router();

assignmentRouter.post(
  "/create-assignment",
  checkAndVerifyAuthToken,
  addAssignment
);
assignmentRouter.patch(
  "/update-assignment",
  checkAndVerifyAuthToken,
  updateAssignment
);
assignmentRouter.delete(
  "/delete-assignment",
  checkAndVerifyAuthToken,
  deleteAssignment
);

assignmentRouter.get(
  "/view-assignment",
  checkAndVerifyAuthToken,
  viewAssignment
);

export default assignmentRouter;
