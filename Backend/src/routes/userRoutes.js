
import express from "express";

import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/authorizeRoles.js";

const router = express.Router();

// All routes require admin authentication
router.use(authMiddleware, authorizeRoles("admin"));

// GET all users with search and status filter
router.get("/", getAllUsers);

// Create a new user
router.post("/", createUser);

// Update existing user
router.patch("/:id", updateUser);

// Delete user
router.delete("/:id", deleteUser);

export default router;
