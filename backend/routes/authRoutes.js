import express from "express";
import {
  register,
  login,
  getCurrentUserProfile,
} from "../controllers/authController.js";
import { verifyAuth } from "../middleware/auth.js";

const router = express.Router();

/**
 * Authentication Routes
 */

/**
 * POST /auth/register
 * Register a new user
 * Status: 201
 * Body: { name, email, password, role?, department? }
 */
router.post("/register", register);

/**
 * POST /auth/login
 * Login user and get JWT token
 * Status: 200
 * Body: { email, password }
 * Response: { token, _id, userId, name, email, role }
 */
router.post("/login", login);

/**
 * GET /auth/me
 * Get current authenticated user profile
 * Auth Required: Yes
 * Status: 200
 * Response: { _id, userId, name, email, role, department, status }
 */
router.get("/me", verifyAuth, getCurrentUserProfile);

export default router;
