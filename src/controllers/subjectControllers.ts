import { Request, Response } from "express";
import { Prisma } from "../utils";

async function addSubject(req: Request, res: Response): Promise<any> {
  const { name, teacherId } = req.body;
  const { role, schoolId: requestingUserSchool } = req.user;

  if (!name)
    return res.status(400).json({
      error: "please provide required fields",
    });

  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorized",
      });

    const subject = await Prisma.subject.create({
      data: {
        name,
        schoolId: requestingUserSchool,
        teacherId,
      },
    });

    return res.status(201).json({
      success: "subject added successfully",
      subject,
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function deleteSubject(req: Request, res: Response): Promise<any> {
  const { subjectId } = req.query;
  const { role, schoolId } = req.user;

  if (!subjectId)
    return res.status(400).json({
      error: "please provide subjectId query",
    });

  if (role !== "ADMIN" && role !== "SUPER_ADMIN")
    return res.status(403).json({
      error: "not authorized",
    });

  try {
    const subjectToDelete = await Prisma.subject.findFirst({
      where: {
        id: subjectId as string,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!subjectToDelete)
      return res.status(403).json({
        error: "subject not found or you are not authorized",
      });

    return res.status(200).json({
      success: "subject was deleted succesfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "internal server erroe" });
  }
}

async function updateSubject(req: Request, res: Response): Promise<any> {
  const { name, subjectId, teacherId } = req.body;
  const { role, schoolId: requestingUserSchool } = req.user;
  if (!name)
    return res.status(400).json({
      error: "please provide required field",
    });
  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorized",
      });

    const subject = await Prisma.subject.findFirst({
      where: {
        id: subjectId,
        schoolId: role === "SUPER_ADMIN" ? undefined : requestingUserSchool,
      },
    });

    if (!subject)
      return res.status(403).json({
        error: "subject does not exist or you are not authorized",
      });

    await Prisma.subject.update({
      where: { id: subjectId },
      data: {
        name,
        teacherId,
      },
    });

    res.status(200).json({
      success: "subject was updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function getSubjets(req: Request, res: Response): Promise<any> {
  const { role, schoolId } = req.user;
  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "internal server error",
      });

    const subjects = await Prisma.subject.findMany({
      where: {
        schoolId,
      },
    });

    if (!subjects)
      return res.status(404).json({
        error: "not found",
      });

    return res.status(200).json(subjects);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "internal server error",
    });
  }
}

export { addSubject, deleteSubject, getSubjets, updateSubject };
