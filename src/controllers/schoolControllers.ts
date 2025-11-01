import { Request, Response } from "express";
import { Prisma } from "../utils";

//function to add school to system
async function addNewSchool(req: Request, res: Response): Promise<any> {
  const { name, email, schoolType } = req.body;
  const { role } = req.user;
  if (!name || !email || !schoolType)
    return res.status(400).json({ error: "Please provide required field" });

  if (role !== "SUPER_ADMIN")
    return res.status(403).json({
      error: "not authorized",
    });

  try {
    const school = await Prisma.school.create({
      data: {
        name,
        email,
        schoolType,
      },
    });

    return res.status(201).json({
      message: "School was added successfully",
      school: school,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Intenal Server error" });
  }
}

//function to fecth school details with query schoolID
async function getSchool(req: Request, res: Response): Promise<any> {
  const { role, schoolId: requestingUserSchool } = req.user;
  const schoolId = req.query.schoolId as string;
  if (!schoolId)
    return res.status(400).json({
      error: "Please provide query schoolId",
    });

  if (role !== "ADMIN" && role !== "SUPER_ADMIN")
    return res.status(404).json({
      error: "not authorized",
    });

  try {
    const school = await Prisma.school.findUnique({
      where: {
        id: schoolId,
      },
      include: {
        classes: {
          include: {
            students: true,
            announcement: true,
            schedules: true,
            assignments: true,
          },
        },
        students: {
          include: {
            scores: true,
          },
        },
        teachers: true,
        parents: true,
        subjects: true,
        transactions: true,
        announcement: true,
        schedules: true,
      },
    });

    if (!school)
      return res
        .status(404)
        .json({ errror: "Could not find school with the provided id" });

    if (requestingUserSchool !== school?.id && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "your are not authorized",
      });

    return res.status(200).json(school);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
}

async function getSchoools(req: Request, res: Response): Promise<any> {
  try {
    const schools = await Prisma.school.findMany();
    return res.status(200).json(schools);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

async function deleteSchool(req: Request, res: Response): Promise<any> {
  const schoolId = req.query.schoolId as string;
  const { id: requestingUser } = req.user;
  if (!schoolId)
    return res.status(400).json({
      error: "Please provide schoolId query",
    });
  try {
    const user = await Prisma.user.findUnique({
      where: {
        id: requestingUser,
      },
    });
    if (user?.role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "Access denied",
      });

    await Prisma.school.delete({
      where: {
        id: schoolId,
      },
    });
    return res.status(200).json({
      success: "School was deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "Internal server error",
    });
  }
}

export { addNewSchool, getSchool, getSchoools, deleteSchool };
