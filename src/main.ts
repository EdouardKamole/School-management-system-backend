import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import {
  userRouter,
  authRouter,
  scheduleRouter,
  schoolRouter,
  scoreRouter,
  assignmentRouter,
  submissionRouter,
  subjectRouter,
  classRouter,
  remarkRouter,
  announcementRouter,
  transactionRouter,
} from "./routers";

dotenv.config();

const PORT = process.env.PORT || 4001;

const app = express();
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true, // Allow cookies if needed
  })
);
app.use(cookieParser());
app.use(express.json());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/schools", schoolRouter);
app.use("/api/v1/class", classRouter);
app.use("/api/v1/subjects", subjectRouter);
app.use("/api/v1/assignments", assignmentRouter);
app.use("/api/v1/scores", scoreRouter);
app.use("/api/v1/submissions", submissionRouter);
app.use("/api/v1/schedules", scheduleRouter);
app.use("/api/v1/remarks", remarkRouter);
app.use("/api/v1/announcements", announcementRouter);
app.use("/api/v1/transactions", transactionRouter);

app.listen(PORT, () =>
  console.log(`Server has started and running on port ${PORT}`)
);
