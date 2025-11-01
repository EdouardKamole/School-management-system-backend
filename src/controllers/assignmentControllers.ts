import { Request, Response } from "express";
import { Prisma } from "../utils";

async function addAssignment(req: Request, res: Response): Promise<any> {
  const { title, description, classId, teacherId } = req.body;
  const { role, schoolId } = req.user;

  if (!title || !classId || !description || !teacherId)
    return res.status(400).json({
      error: "please provide required fields",
    });

  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorrized",
      });
    const assignment = await Prisma.assignment.create({
      data: {
        title,
        description,
        classId,
        teacherId,
        schoolId,
      },
    });

    return res.status(201).json({
      success: "assignment was created succesfully",
      assignment,
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function deleteAssignment(req: Request, res: Response): Promise<any> {
  const { assignmentId } = req.query;
  const { role, schoolId } = req.user;

  if (!assignmentId)
    return res.status(400).json({
      error: "please provide required fields",
    });

  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorized",
      });
    const assignmentToDelete = await Prisma.assignment.findFirst({
      where: {
        id: assignmentId as string,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!assignmentToDelete)
      return res
        .status(403)
        .json({ error: "assignment does not exit or you are not authorized" });

    await Prisma.assignment.delete({
      where: {
        id: assignmentId as string,
      },
    });

    return res.status(201).json({
      success: "assignment was deleted succesfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function updateAssignment(req: Request, res: Response): Promise<any> {
  const { assignmentId, title, description } = req.body;
  const { role, schoolId } = req.user;

  if (!assignmentId || !title || !description)
    return res.status(400).json({
      error: "please provide required fields",
    });

  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorrized",
      });
    const assignment = await Prisma.assignment.findFirst({
      where: {
        id: assignmentId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!assignment)
      return res
        .status(403)
        .json({ error: "assignment does not exit or you are not authorized" });

    await Prisma.assignment.update({
      where: {
        id: assignmentId,
      },
      data: {
        title,
        description,
      },
    });

    return res.status(201).json({
      success: "assignment was updated succesfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function getAssignments(req: Request, res: Response): Promise<any> {
  const classId = req.query.classId as string;
  const { role, schoolId } = req.user;
  if (!classId)
    return res.status(400).json({
      error: "please provide required query assigmentId",
    });
  try {
    const assignments = await Prisma.assignment.findFirst({
      where: {
        classId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!assignments)
      return res.status(403).json({
        error: "no assignments found or you are not authorized",
      });

    return res.status(200).json(assignments);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "internal server error",
    });
  }
}

async function getAssignment(req: Request, res: Response): Promise<any> {
  const assigmentId = req.query.assigmentId as string;
  if (!assigmentId)
    return res.status(400).json({
      error: "please provide required query assigmentId",
    });
  try {
    const assignment = await Prisma.assignment.findUnique({
      where: {
        id: assigmentId,
      },
    });

    if (!assignment)
      return res.status(404).json({
        error: "assignment does not exit",
      });
    res.status(200).json(assignment);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "internal server error",
    });
  }
}

async function viewAssignment(req: Request, res: Response): Promise<any> {
  const assignmentId = req.query.assignmentId as string;
  const { role, schoolId } = req.user;
  if (!assignmentId)
    return res.status(404).json({
      error: "please provide required query assignmentId",
    });
  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorized",
      });
    const assignment = await Prisma.assignment.findFirst({
      where: {
        id: assignmentId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
      include: {
        submissions: true,
      },
    });

    if (!assignment)
      return res.status(403).json({
        error: "assignment not found or you are not authorized",
      });

    return res.status(200).json(assignment);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "internal server error",
    });
  }
}

export {
  addAssignment,
  deleteAssignment,
  updateAssignment,
  getAssignment,
  getAssignments,
  viewAssignment,
};
