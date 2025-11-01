import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: Decoded | any;
    }
  }
}

interface Decoded {
  id: string;
  role: "ADMIN" | "SUPER_ADMIN" | "TEACHER" | "STUDENT";
  schoolId?: string;
}
//middleware to check and verify auth token
async function checkAndVerifyAuthToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> {
  const token = req.cookies["accessToken"];

  if (!token) return res.status(401).json("Not Authorized");
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY!) as Decoded;
    req.user = decoded;
    return next();
  } catch (error) {
    console.log(error);
    return res.status(401).json("Invalid access token");
  }
}

//middleware to verify refresh token
async function verifyRefreshToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> {
  const refreshToken = req.cookies["refreshToken"];
  if (!refreshToken) return res.status(401).redirect("/login");
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_KEY!);
    req.user = decoded;
    return next();
  } catch (error) {
    console.log(error);
    res.status(401).redirect("/login");
  }
}

export { checkAndVerifyAuthToken, verifyRefreshToken };
