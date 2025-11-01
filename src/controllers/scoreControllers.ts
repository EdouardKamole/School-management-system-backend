import { Request, Response } from "express";
import { Prisma } from "../utils";

async function addScore(req: Request, res: Response): Promise<any> {
  const { score, studentId, subjectId, type } = req.body;
  const { role, schoolId } = req.user;
  if (!score || !studentId || !subjectId || !type)
    return res.status(400).json({
      error: "please provide the required fiels",
    });

  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "you are not authorized",
      });

    const newScore = await Prisma.score.create({
      data: {
        score,
        schoolId,
        studentId,
        subjectId,
      },
    });

    return res.status(201).json({
      success: "score added succesfully",
      newScore,
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function updateScore(req: Request, res: Response): Promise<any> {
  const { score, scoreId } = req.body;
  const { role, schoolId } = req.user;
  if (!score || !scoreId)
    return res.status(400).json({
      error: "please provide required fields",
    });
  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorized",
      });

    const scoreToUpdate = await Prisma.score.findFirst({
      where: {
        id: scoreId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!scoreToUpdate)
      return res.status(403).json({
        error: "data does not exist or you are not authorized",
      });

    await Prisma.score.update({
      where: {
        id: schoolId,
      },
      data: {
        score,
      },
    });

    return res.status(200).json({
      success: "data was updated successfullY",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function deleteScore(req: Request, res: Response): Promise<any> {
  const { scoreId } = req.query;
  const { role, schoolId } = req.user;
  if (!scoreId)
    return res.status(400).json({
      error: "please provide required query scoreId",
    });
  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });

    const scoreToDelete = await Prisma.score.findFirst({
      where: {
        id: scoreId as string,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!scoreToDelete)
      return res.status(403).json({
        error: "data does not exist or you are not authorized",
      });

    await Prisma.score.delete({
      where: {
        id: scoreId as string,
      },
    });

    return res.status(200).json({
      success: "data was deleted successfullY",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

export { addScore, deleteScore, updateScore };
