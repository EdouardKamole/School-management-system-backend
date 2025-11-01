import express from "express";
import {
  addRemark,
  updateRemark,
  deleteRemark,
} from "../controllers/remarkControllers";
import { checkAndVerifyAuthToken } from "../middlewares/middlewares";

const remarkRouter = express.Router();

remarkRouter.post("/create-remark", checkAndVerifyAuthToken, addRemark);
remarkRouter.patch("/update-remark", checkAndVerifyAuthToken, updateRemark);
remarkRouter.delete("/delete-remark", checkAndVerifyAuthToken, deleteRemark);

export default remarkRouter;
