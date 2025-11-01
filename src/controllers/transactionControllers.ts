import { Request, Response } from "express";
import { Prisma } from "../utils";

async function addTransaction(req: Request, res: Response): Promise<any> {
  const { amount, type, studentId, date } = req.body;
  const { role, schoolId } = req.user;
  if (!amount || !date || !type || !studentId)
    return res.status(400).json({
      error: "please provide required fields",
    });
  try {
    if (role !== "SUPER_ADMIN" && role !== "ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });
    const transaction = await Prisma.transaction.create({
      data: {
        date: new Date(date),
        amount: Number(amount),
        type,
        studentId,
        schoolId,
      },
    });
    return res.status(201).json(transaction);
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function getTransaction(req: Request, res: Response): Promise<any> {
  const transactionId = req.query.transactionId as string;
  const { role, schoolId } = req.user;
  if (!transactionId)
    return res.status(400).json({
      error: "please provide required query transactionId",
    });
  try {
    const transaction = await Prisma.transaction.findFirst({
      where: {
        id: transactionId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });
    if (!transaction)
      return res.status(403).json({
        error: "school does not exist or you are not authorized",
      });
    return res.status(200).json(transaction);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "internal server error",
    });
  }
}

async function updateTransaction(req: Request, res: Response): Promise<any> {
  const transactionId = req.query.transactionId as string;
  const { amount, date, studentId, status } = req.body;
  const { role, schoolId } = req.user;
  if (!transactionId)
    return res.status(400).json({
      error: "please provide required query transactionId",
    });
  try {
    if (role !== "SUPER_ADMIN" && role !== "ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });
    const transaction = await Prisma.transaction.findFirst({
      where: {
        id: transactionId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });
    if (!transaction)
      return res.status(403).json({
        error: "school does not exist or you are not authorized",
      });

    await Prisma.transaction.update({
      where: { id: transactionId },
      data: {
        date,
        amount,
        status,
        studentId,
      },
    });

    return res.status(200).json({
      message: "transaction was updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function deleteTransaction(req: Request, res: Response): Promise<any> {
  const transactionId = req.query.transactionId as string;
  const { role, schoolId } = req.user;
  if (!transactionId)
    return res.status(400).json({
      error: "please provide required query transactionId",
    });
  try {
    if (role !== "SUPER_ADMIN" && role !== "ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });
    const transaction = await Prisma.transaction.findFirst({
      where: {
        id: transactionId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });
    if (!transaction)
      return res.status(403).json({
        error: "school does not exist or you are not authorized",
      });

    await Prisma.transaction.delete({
      where: {
        id: transactionId,
      },
    });

    return res.status(200).json({
      message: "transaction was deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

export { addTransaction, getTransaction, updateTransaction, deleteTransaction };
