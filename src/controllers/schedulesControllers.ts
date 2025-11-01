import { Request, Response } from "express";
import { Prisma } from "../utils";

async function addSchedules(req: Request, res: Response): Promise<any> {
  const { title, date, classId, type, description, duration } = req.body;
  const { role, schoolId } = req.user;
  if (!title || !date || !classId || !type)
    return res.status(400).json({
      error: "please provide required fields",
    });
  try {
    if (role !== "ADMIN" && role !== "TEACHER" && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });

    const event = await Prisma.schedule.create({
      data: {
        title,
        schoolId,
        description,
        duration,
        type,
        date: new Date(date),
        classId,
      },
    });

    return res.status(201).json({
      success: "event added successfully",
      event,
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function updateSchedule(req: Request, res: Response): Promise<any> {
  const { eventId, title, date, isCompleted, description, duration, type } =
    req.body;
  const { role, schoolId } = req.user;
  if (!eventId || !title || !date)
    return res.status(400).json({
      error: "please provide fields",
    });
  try {
    if (role !== "ADMIN" && role !== "TEACHER" && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });

    const eventToUpdate = await Prisma.schedule.findFirst({
      where: {
        id: eventId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!eventToUpdate)
      return res.status(403).json({
        error: "event does not exist or your are not authorized",
      });

    await Prisma.schedule.update({
      where: {
        id: eventId,
      },
      data: {
        title,
        isCompleted,
        date: new Date(date),
        duration,
        description,
        type,
      },
    });

    return res.status(200).json({
      success: "event updated succesfully",
      eventToUpdate,
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

async function deleteSchedule(req: Request, res: Response): Promise<any> {
  const eventId = req.query.eventId as string;
  const { role, schoolId } = req.user;
  if (!eventId)
    return res.status(400).json({
      error: "please provide fields",
    });
  try {
    if (role !== "ADMIN" && role !== "TEACHER" && role !== "SUPER_ADMIN")
      return res.status(403).json({
        error: "not authorized",
      });

    const eventToDelete = await Prisma.schedule.findFirst({
      where: {
        id: eventId,
        schoolId: role === "SUPER_ADMIN" ? undefined : schoolId,
      },
    });

    if (!eventToDelete)
      return res.status(403).json({
        error: "event does not exist or your are not authorized",
      });

    await Prisma.schedule.delete({
      where: {
        id: eventId,
      },
    });

    return res.status(200).json({
      error: "event deleted succesfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

export { addSchedules, updateSchedule, deleteSchedule };
