import { Prisma } from "../utils";
import { Role } from "@prisma/client";
import { Request, Response } from "express";
import bcrypt from "bcrypt";

interface GuardianParams {
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  password: string;
  schoolId: string;
  wards: string[];
}

async function registerGuardian({
  guardianName,
  guardianPhone,
  guardianEmail,
  password,
  schoolId,
  wards,
}: GuardianParams): Promise<any> {
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const accountAlreadyExist = await Prisma.user.findUnique({
      where: { email: guardianEmail },
    });

    if (accountAlreadyExist) return;

    const guardian = await Prisma.user.create({
      data: {
        fullName: guardianName,
        email: guardianEmail,
        phone: guardianPhone,
        role: "PARENT",
        password: hashedPassword,
        schoolId,
      },
    });

    await Prisma.parent.create({
      data: {
        fullName: guardianName,
        userId: guardian.id,
        schoolId,
        wards: {
          connect: wards.map((id: string) => ({ id })) || [],
        },
      },
    });

    return "success";
  } catch (error) {
    console.log(error);
    return error;
  }
}

//handles creation of new users
async function createNewUser(req: Request, res: Response): Promise<any> {
  const {
    email,
    password,
    name,
    role,
    phone,
    classId,
    birthDate,
    guardianName,
    guardianPhone,
    guardianEmail,
    schoolId,
    wards,
  } = req.body;

  if (!email || !password || !name)
    return res.status(400).json({ error: "please provide required fields" });

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const user = await Prisma.user.create({
      data: {
        fullName: name,
        email,
        role,
        password: hashedPassword,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    switch (role) {
      case Role.STUDENT:
        await Prisma.student.create({
          data: {
            userId: user.id,
            schoolId,
            fullName: name,
            classId,
            birthDate: new Date(birthDate),
            guardianName,
            guardianEmail,
            guardianPhone,
          },
        });

        break;

      case Role.TEACHER:
        await Prisma.teacher.create({
          data: {
            phone,
            fullName: name,
            userId: user.id,
            email,
            schoolId,
          },
        });
        break;

      case Role.PARENT:
        await Prisma.parent.create({
          data: {
            fullName: name,
            userId: user.id,
            email,
            phone,
            schoolId,
            wards: {
              connect: wards.map((id: string) => ({ id })),
            },
          },
        });

        break;

      case Role.ADMIN:
      case Role.SUPER_ADMIN:
        break;

      default:
        return res.status(400).json({ error: "invalid role" });
    }

    res.status(201).json({
      message: "Registration successfull",
    });
  } catch (error) {
    console.log(error);
    if (error.code === "P2002")
      return res.status(400).json({ error: "email already exists" });
    res.status(500).json({ error: "Internal server error" });
  }
}

async function updateUser(req: Request, res: Response): Promise<any> {}

//finds a single user by id,sort by school and returns infomation
async function findUser(req: Request, res: Response): Promise<any> {
  const { role, id: requestingUser, schoolId } = req.user;
  const { id: userId } = req.query;

  if (
    requestingUser !== userId &&
    role !== "ADMIN" &&
    role !== "TEACHER" &&
    role !== "SUPER_ADMIN"
  )
    return res.status(403).json({ error: "not authorized" });
  try {
    const user = await Prisma.user.findFirst({
      where: {
        id: userId as string,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
      //only selected data are returned back
      include: {
        teacher: true,
        student: true,
        parent: true,
      },
    });

    if (!user)
      return res
        .status(403)
        .json({ error: "user does not exist or you are not authorized" });
    const { password, passwordResetToken, ...userDetails } = user;
    console.log(user);
    res.status(200).json(userDetails);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "internal server error" });
  }
}

//fetchs all users, sort by school id of the request origin or user making the request
async function getUsers(req: Request, res: Response): Promise<any> {
  const { role } = req.user;

  if (role !== "SUPER_ADMIN")
    return res.status(403).json({ error: "not authorized" });
  try {
    const users = await Prisma.user.findMany({
      select: {
        fullName: true,
        email: true,
        userName: true,
        role: true,
        img: true,
        phone: true,
        isSuspended: true,
      },
    });
    res.status(200).json(users);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

//function to get student data with query studentId
async function getStudent(req: Request, res: Response): Promise<any> {
  const studentId = req.query.studentId as string;
  const { role, schoolId } = req.user;

  if (!studentId)
    return res.status(400).json({
      error: "Please provide required fields",
    });

  try {
    // if (role !== "ADMIN" && role !== "TEACHER" && role !== "SUPER_ADMIN")
    //   return res.status(403).json({ error: "not authorized" });

    const student = await Prisma.student.findFirst({
      where: {
        id: studentId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
      include: {
        scores: true,
        submissions: true,
        attendance: true,
      },
    });

    if (!student)
      return res.status(403).json({
        error: "Student does not exist or you are not authorized",
      });

    res.status(200).json(student);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function getGuardian(req: Request, res: Response): Promise<any> {
  const guardianId = req.query.guardianId as string;
  const { role, schoolId } = req.user;
  if (!guardianId)
    return res.status(400).json({
      error: "please provide guardianId query",
    });

  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorized",
      });

    const guardian = await Prisma.parent.findFirst({
      where: {
        id: guardianId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
      include: {
        wards: true,
      },
    });

    if (!guardian)
      return res.status(403).json({
        error: "not authorized or user does not exist",
      });

    return res.status(200).json(guardian);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "internal server error",
    });
  }
}

async function deleteUser(req: Request, res: Response): Promise<any> {
  const userId = req.query.userId as string;
  const { role, schoolId, id } = req.user;
  if (!userId)
    return res.status(400).json({
      error: "please provide userId query",
    });
  try {
    if (id === userId) {
      return res.status(403).json({
        error: "You cannot delete your own user account.",
      });
    }

    const user = await Prisma.user.findFirst({
      where: {
        id: userId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
      select: { id: true },
    });

    if (!user)
      return res.status(403).json({
        error: "user not found or you are not authorized to delete user",
      });

    if (role !== "ADMIN" && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });

    await Prisma.user.delete({
      where: {
        id: userId,
      },
    });

    res.status(200).json({
      success: "user was successfully deleted",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "internal server error",
    });
  }
}

async function updateStudent(req: Request, res: Response): Promise<any> {
  const {
    name,
    classId,
    guardianEmail,
    guardianPhone,
    birthDate,
    guardianName,
    email,
  } = req.body;
  const studentId = req.query.studentId as string;
  const { role, schoolId } = req.user;
  if (
    !name ||
    !classId ||
    !guardianEmail ||
    !guardianPhone ||
    !guardianName ||
    !email
  )
    return res.status(400).json({
      error: "please provide all required fields",
    });
  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });
    const student = await Prisma.student.findFirst({
      where: {
        id: studentId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!student)
      return res.status(403).json({
        error: "student does not exit or you are authorized",
      });

    await Prisma.student.update({
      where: {
        id: studentId,
      },
      data: {
        fullName: name,
        classId,
        guardianEmail,
        guardianName,
        guardianPhone,
        birthDate: new Date(birthDate),
      },
    });
    return res.status(200).json({
      success: "student data updated",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

export {
  createNewUser,
  findUser,
  getUsers,
  updateUser,
  getStudent,
  getGuardian,
  deleteUser,
  updateStudent,
};
