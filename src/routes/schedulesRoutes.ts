import express from "express";
import { checkAndVerifyAuthToken } from "../middlewares/middlewares";
import {
  addSchedules,
  deleteSchedule,
  updateSchedule,
} from "../controllers/schedulesControllers";

const scheduleRouter = express.Router();

scheduleRouter.post("/add-event", checkAndVerifyAuthToken, addSchedules);
scheduleRouter.patch("/update-event", checkAndVerifyAuthToken, updateSchedule);
scheduleRouter.delete("/delete-event", checkAndVerifyAuthToken, deleteSchedule);

export default scheduleRouter;
