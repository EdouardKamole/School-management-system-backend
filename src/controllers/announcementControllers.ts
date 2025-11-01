import { Request, Response } from "express";
import { Prisma } from "../utils";

async function addSchoolAnnouncement(
  req: Request,
  res: Response
): Promise<any> {
  const { title, details } = req.body;
  const { role, schoolId, id: reqestingUserId } = req.user;
  if (!title || !details)
    return res.status(400).json({
      error: "please provide required fields",
    });
  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });
    const annoucement = await Prisma.schoolAnnouncement.create({
      data: {
        schoolId,
        title,
        details,
        creatorId: reqestingUserId,
      },
    });

    return res.status(201).json({
      success: "announcement was created successfully",
      annoucement,
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function updateSchoolAnnouncement(
  req: Request,
  res: Response
): Promise<any> {
  const { announcementId, title, details } = req.body;
  const { role, schoolId } = req.user;
  if (!announcementId || !title || !details)
    return res.status(400).json({
      error: "please provide required fields",
    });

  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });

    const announcement = await Prisma.schoolAnnouncement.findFirst({
      where: {
        id: announcementId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!announcement)
      return res.status(403).json({
        error: "announcement does not exist or you are not authorized",
      });

    await Prisma.schoolAnnouncement.update({
      where: {
        id: announcementId,
      },
      data: {
        title,
        details,
      },
    });

    return res.status(200).json({
      success: "announcement updated successfully",
      announcement,
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function deleteSchoolAnnouncement(
  req: Request,
  res: Response
): Promise<any> {
  const announcementId = req.query.announcementId as string;
  const { role, schoolId } = req.user;
  if (!announcementId)
    return res.status(400).json({
      error: "please provide announcementId query",
    });

  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });
    const announcement = await Prisma.schoolAnnouncement.findFirst({
      where: {
        id: announcementId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!announcement)
      return res
        .status(403)
        .json("announcement does not exist or you are not authorized");
    await Prisma.schoolAnnouncement.delete({
      where: {
        id: announcementId,
      },
    });

    return res.status(200).json({
      success: "announcement was deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({ error: "internal server error" });
  }
}

async function addclassAnnouncement(req: Request, res: Response): Promise<any> {
  const { title, details, classId } = req.body;
  const { role, schoolId } = req.user;
  if (!title || !details)
    return res.status(400).json({
      error: "please provide required fields",
    });
  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && role !== "TEACHER")
      return res.status(403).json({
        error: "not authorized",
      });
    const announcement = await Prisma.classAnnouncement.create({
      data: {
        classId,
        schoolId,
        title,
        details,
      },
    });

    return res.status(201).json({
      success: "announcement was created successfully",
      announcement,
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function updateclassAnnouncement(
  req: Request,
  res: Response
): Promise<any> {
  const { announcementId, title, details } = req.body;
  const { role, schoolId } = req.user;
  if (!announcementId || !title || !details)
    return res.status(400).json({
      error: "please provide required fields",
    });

  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN" && "TEACHER")
      return res.status(403).json({
        error: "not authorized",
      });

    const announcement = await Prisma.classAnnouncement.findFirst({
      where: {
        id: announcementId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!announcement)
      return res.status(403).json({
        error: "announcement does not exist or you are not authorized",
      });

    await Prisma.classAnnouncement.update({
      where: {
        id: announcementId,
      },
      data: {
        title,
        details,
      },
    });

    return res.status(200).json({
      success: "announcement updated successfully",
      announcement,
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function deleteclassAnnouncement(
  req: Request,
  res: Response
): Promise<any> {
  const announcementId = req.query.announcementId as string;
  const { role, schoolId } = req.user;
  if (!announcementId)
    return res.status(400).json({
      error: "please provide announcementId query",
    });

  try {
    if (role !== "ADMIN" && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });
    const announcement = await Prisma.classAnnouncement.findFirst({
      where: {
        id: announcementId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!announcement)
      return res
        .status(403)
        .json("announcement does not exist or you are not authorized");
    await Prisma.classAnnouncement.delete({
      where: {
        id: announcementId,
      },
    });

    return res.status(200).json({
      success: "announcement was deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({ error: "internal server error" });
  }
}

export {
  addSchoolAnnouncement,
  updateSchoolAnnouncement,
  deleteSchoolAnnouncement,
  addclassAnnouncement,
  updateclassAnnouncement,
  deleteclassAnnouncement,
};
