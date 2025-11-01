import { Request, Response } from "express";
import { Prisma } from "../utils";

async function addRemark(req: Request, res: Response): Promise<any> {
  const { studentId, remark } = req.body;
  const { role, schoolId, id: reqestingUserId } = req.user;
  if (!studentId || !remark)
    return res.status(400).json({
      error: "please provide required fields",
    });
  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorized",
      });
    const newRemark = await Prisma.remark.create({
      data: {
        remark,
        studentId,
        schoolId,
        userId: reqestingUserId,
      },
    });

    return res.status(201).json({
      success: "remark was added",
      newRemark,
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function updateRemark(req: Request, res: Response): Promise<any> {
  const { remark } = req.body;
  const remarkId = req.query.remarkId as string;
  const { role, schoolId } = req.user;
  if (!remark || !remarkId)
    return res.status(400).json({
      error: "plese provide required fields / query",
    });
  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorized",
      });
    const remarkToUpdate = await Prisma.remark.findFirst({
      where: {
        id: remarkId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!remarkToUpdate)
      return res.status(403).json({
        error: "data does not exit or you are not authorized",
      });

    await Prisma.remark.update({
      where: {
        id: remarkId,
      },
      data: {
        remark,
      },
    });

    return res.status(200).json({
      success: "remark was updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function deleteRemark(req: Request, res: Response): Promise<any> {
  const remarkId = req.query.remarkId as string;
  const { role, schoolId } = req.user;
  if (!remarkId)
    return res.status(400).json({
      error: "plese provide required query remarkId",
    });
  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorized",
      });
    const remarkDelete = await Prisma.remark.findFirst({
      where: {
        id: remarkId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!remarkDelete)
      return res.status(403).json({
        error: "data does not exit or you are not authorized",
      });

    await Prisma.remark.delete({
      where: {
        id: remarkId,
      },
    });

    return res.status(200).json({
      success: "remark was deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

export { addRemark, updateRemark, deleteRemark };
