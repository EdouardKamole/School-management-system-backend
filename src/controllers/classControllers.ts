import { Request, Response } from "express";
import { Prisma } from "../utils";

//function to add new classroom
async function addNewClass(req: Request, res: Response): Promise<any> {
  const { name, capacity } = req.body;
  const { schoolId, role } = req.user;

  if (!name || !capacity)
    return res.status(400).json({ error: "Please provide required fields" });

  try {
    if (role !== "ADMIN" && req.user?.role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "Not Authorized",
      });

    const classRoom = await Prisma.class.create({
      data: {
        name,
        schoolId,
        capacity: Number(capacity),
      },
    });

    res.status(201).json({
      message: "class was added succesfully",
      class: classRoom,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

//function to get class by id and filter by school id from the req.user.schoolId
async function getClass(req: Request, res: Response): Promise<any> {
  const classId = req.query.classId as string;
  const { schoolId, role } = req.user;
  if (!classId)
    return res.status(400).json({
      error: "Please Provide required fields",
    });

  switch (role) {
    case "ADMIN":
    case "SUPER_ADMIN":
    case "TEACHER":
      try {
        const classRoom = await Prisma.class.findMany({
          include: {
            students: {
              include: {
                attendance: true,
                scores: true,
                remarks: true,
                transactions: true,
              },
            },
            schedules: true,
            assignments: true,
            announcement: true,
          },
        });

        if (!classRoom)
          return res
            .status(403)
            .json({ error: "classroom not found or you are not authorized" });

        res.status(200).json(classRoom);
      } catch (error) {
        console.log(error);
        res.status(500).json({ error: "internal server error" });
      }

      break;
    case "STUDENT":
      try {
        const classRoom = await Prisma.class.findFirst({
          where: {
            id: classId,
            schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
          },
          include: {
            students: false,
            schedules: true,
            assignments: true,
            announcement: true,
          },
        });

        if (!classRoom)
          return res
            .status(403)
            .json({ error: "classroom not found or you are not authorized" });

        res.status(200).json(classRoom);
      } catch (error) {
        console.log(error);
        res.status(500).json({ error: "internal server error" });
      }
  }
}

async function updateClass(req: Request, res: Response): Promise<any> {
  const { name, teacherId, classId } = req.body;
  const { role, schoolId } = req.user;

  if (!name || !classId)
    return res.status(400).json({
      error: "please provide required field",
    });

  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "you are not authorized",
      });
    const classRoom = await Prisma.class.findUnique({
      where: {
        id: classId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!classRoom)
      return res.status(403).json({
        error: "class not found or you are not authorized",
      });

    await Prisma.class.update({
      where: {
        id: classId,
      },
      data: {
        name,
        teacherId,
      },
    });

    return res.status(200).json({
      success: "class was updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function deleteClass(req: Request, res: Response): Promise<any> {
  const { classId } = req.body;
  const { schoolId, role } = req.user;
  if (role !== "ADMIN" && role !== "SUPER_ADMIN")
    return res.status(403).json({
      error: "not authorized",
    });
  try {
    const classRoom = await Prisma.class.findFirst({
      where: {
        id: classId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!classRoom)
      return res.status(403).json({
        error: "classromm not found or you are not authorized",
      });

    await Prisma.school.delete({
      where: {
        id: classId,
      },
    });

    return res.status(200).json({
      sucess: "classroom was deleted",
    });
  } catch (error) {
    console.log(error);
    res.status(501).json({
      error: "internal server error",
    });
  }
}

export { addNewClass, getClass, deleteClass, updateClass };
