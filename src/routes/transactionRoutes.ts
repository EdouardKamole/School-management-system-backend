import express from "express";
import {
  deleteTransaction,
  addTransaction,
  updateTransaction,
  getTransaction,
} from "../controllers/transactionControllers";

import { checkAndVerifyAuthToken } from "../middlewares/middlewares";

const transactionRouter = express.Router();

transactionRouter.post(
  "/add-transaction",
  checkAndVerifyAuthToken,
  addTransaction
);
transactionRouter.get(
  "/get-transaction",
  checkAndVerifyAuthToken,
  getTransaction
);

transactionRouter.delete(
  "/delete-transaction",
  checkAndVerifyAuthToken,
  deleteTransaction
);

transactionRouter.patch(
  "/update-transaction",
  checkAndVerifyAuthToken,
  updateTransaction
);

export default transactionRouter;
