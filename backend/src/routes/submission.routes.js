
import express from "express";
import { authMiddleware } from "../middleware/middleware.js";

import {
  getAllSubmissions,
  getAllTheSubmissionsForProblem,
  getSubmissionsForProblem
} from "../controllers/submission.controller.js";

const router = express.Router();

router.get("/get-all-submissions", authMiddleware, getAllSubmissions);

router.get("/get-submissions/:problemId", authMiddleware, getSubmissionsForProblem);

router.get("/get-submissions-count/:problemId", authMiddleware, getAllTheSubmissionsForProblem);

export default router;
