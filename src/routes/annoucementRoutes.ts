import express from "express";
import { checkAndVerifyAuthToken } from "../middlewares/middlewares";
import {
  addSchoolAnnouncement,
  updateSchoolAnnouncement,
  deleteSchoolAnnouncement,
  addclassAnnouncement,
  updateclassAnnouncement,
  deleteclassAnnouncement,
} from "../controllers/announcementControllers";
const announcementRouter = express.Router();

announcementRouter.post(
  "/create-announcement",
  checkAndVerifyAuthToken,
  addSchoolAnnouncement
);
announcementRouter.patch(
  "/update-announcement",
  checkAndVerifyAuthToken,
  updateSchoolAnnouncement
);
announcementRouter.delete(
  "/delete-annoucement",
  checkAndVerifyAuthToken,
  deleteSchoolAnnouncement
);
announcementRouter.post(
  "/create-class-announcement",
  checkAndVerifyAuthToken,
  addclassAnnouncement
);
announcementRouter.patch(
  "/update-class-announcement",
  checkAndVerifyAuthToken,
  updateclassAnnouncement
);
announcementRouter.delete(
  "/delete-class-annoucement",
  checkAndVerifyAuthToken,
  deleteclassAnnouncement
);

export default announcementRouter;
