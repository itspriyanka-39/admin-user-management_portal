
import express from "express";

import {
  registerUser,
  loginUser,
  getMe,
} from "../Controllers/authController.js";

import authMiddleware from "../Middleware/authMiddleware.js";
import authorizeRoles from "../Middleware/authorizeRoles.js";
import User from "../Models/User.js";

const router = express.Router();

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get logged-in user
router.get("/me", authMiddleware, getMe);

// Admin-only: Get all users
router.get(
  "/users",
  authMiddleware,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const users = await User.find().select("-password");

      res.status(200).json({
        message: "Users fetched successfully",
        users,
      });
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);

export default router;
