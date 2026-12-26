
import express from "express";

import {
  getProfile,
  updateProfile,
  changeProfilePassword,
} from "../controllers/profileController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getProfile);

router.patch("/", updateProfile);

router.patch("/password", changeProfilePassword);

export default router;
