import express from "express";
import {
  addScore,
  updateScore,
  deleteScore,
} from "../controllers/scoreControllers";
import { checkAndVerifyAuthToken } from "../middlewares/middlewares";

const scoreRouter = express.Router();

scoreRouter.post("/add-score", checkAndVerifyAuthToken, addScore);
scoreRouter.patch("/update-score", checkAndVerifyAuthToken, updateScore);
scoreRouter.delete("delete-score", checkAndVerifyAuthToken, deleteScore);

export default scoreRouter;
