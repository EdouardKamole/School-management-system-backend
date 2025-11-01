import { Prisma } from "../utils";
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

//handles login/ authenticating users
async function handleLogin(req: Request, res: Response): Promise<any> {
  const { email, password } = req.body;
  console.log(email, password);

  if (!email || !password)
    return res.status(400).json({ error: "Please provide email and password" });

  try {
    const user = await Prisma.user.findUnique({
      where: { email },
      include: {
        student: true,
        parent: true,
        teacher: true,
      },
    });

    if (!user) return res.status(404).json({ error: "invalid credentials" });

    const passwordIsValid = await bcrypt.compare(password, user.password);

    if (passwordIsValid) {
      const accessToken = jwt.sign(
        {
          role: user.role,
          id: user.id,
          schoolId: user.schoolId,
        },
        process.env.JWT_SECRET_KEY!,
        { expiresIn: "1d" }
      );

      const refreshToken = jwt.sign(
        {
          role: user.role,
          id: user.id,
          schoolId: user.schoolId,
        },
        process.env.JWT_REFRESH_KEY!,
        { expiresIn: "2d" }
      );

      const tokenIsAvailable = await Prisma.refreshToken.findUnique({
        where: {
          userId: user.id,
        },
      });

      if (!tokenIsAvailable) {
        await Prisma.refreshToken.create({
          data: {
            userId: user.id,
            token: refreshToken,
          },
        });
      } else {
        await Prisma.refreshToken.delete({
          where: { userId: user.id },
        });

        await Prisma.refreshToken.create({
          data: {
            userId: user.id,
            token: refreshToken,
          },
        });
      }

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // set to true in production
        sameSite: "strict",
        maxAge: 24 * 60 * 60 * 1000,
      });

      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // set to true in production
        sameSite: "strict",
        maxAge: 48 * 60 * 60 * 1000,
      });

      const { password, passwordResetToken, userName, ...userDetails } = user;
      res.status(200).json({
        message: "login succesfull",
        userDetails,
      });
    } else {
      res.status(400).json("invalid credentials");
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

//check auth status
async function checkAuthStatus(req: Request, res: Response): Promise<any> {
  const { id } = req.user;
  try {
    const user = await Prisma.user.findUnique({
      where: {
        id,
      },
      include: {
        parent: true,
        student: true,
        teacher: true,
      },
    });
    if (!user)
      return res
        .status(404)
        .json({ error: "something went wrong, plese login again" });
    const { password, passwordResetToken, userName, ...userDetails } = user;
    return res.status(200).json(userDetails);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "internal server error",
    });
  }
}

//handles reset and change of password
async function resetUserPassword(req: Request, res: Response): Promise<any> {
  res.status(200).json();
}

// handle change of email
async function changeUserEmail(req: Request, res: Response): Promise<any> {
  res.status(200).json();
}

//generates new auth token
async function refreshToken(req: Request, res: Response): Promise<any> {
  const { id: reqestingUserId, role, schoolId } = req.user;
  try {
    const token = req.cookies.refreshToken as string;
    const tokenExist = await Prisma.refreshToken.findUnique({
      where: {
        token,
      },
    });

    if (!tokenExist)
      return res.status(401).json({
        error: "not authorized",
      });
    await Prisma.refreshToken.delete({
      where: {
        userId: reqestingUserId,
      },
    });

    const accessToken = jwt.sign(
      {
        id: reqestingUserId,
        schoolId,
        role,
      },
      process.env.JWT_SECRET_KEY!,
      { expiresIn: "1d" }
    );

    const refreshToken = jwt.sign(
      {
        id: reqestingUserId,
        schoolId,
        role,
      },
      process.env.JWT_REFRESH_KEY!,
      {
        expiresIn: "1d",
      }
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // set to true in production
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // set to true in production
      sameSite: "strict",
      maxAge: 48 * 60 * 60 * 1000,
    });

    await Prisma.refreshToken.create({
      data: {
        userId: reqestingUserId,
        token: refreshToken,
      },
    });

    return res.status(200).json({ message: "Token refreshed" });
  } catch (error) {
    console.log(error);
    return res.status(501).json({
      error: "internal server error",
    });
  }
}

export { handleLogin, checkAuthStatus, refreshToken };
