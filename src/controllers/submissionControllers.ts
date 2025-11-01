import { Request, Response } from "express";
import { Prisma } from "../utils";

//needs to add multer and cloudinary --------------------------------
async function addSubmision(req: Request, res: Response): Promise<any> {
  const { assignmentId, studentId, contentUrl } = req.body;
  const { schoolId } = req.user;
  if (!assignmentId || !studentId || !contentUrl)
    return res.status(400).json({
      error: "please provide required fields",
    });
  try {
    const submission = await Prisma.submission.create({
      data: {
        contentUrl,
        assignmentId,
        studentId,
        schoolId,
      },
    });
    return res.status(201).json({
      success: "assignment was created succesfully",
      submission,
    });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

export { addSubmision };
