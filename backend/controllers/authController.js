import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../services/authService.js";
import {
  sendSuccess,
  sendError,
  asyncHandler,
} from "../utils/errorHandler.js";
import { HTTP_STATUS } from "../utils/constants.js";

/**
 * POST /auth/register
 * Register a new user
 * Status: 201
 */
export const register = asyncHandler(async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return sendError(res, "Name, email, and password are required", HTTP_STATUS.BAD_REQUEST);
    }

    // Call service
    const user = await registerUser({
      name,
      email,
      password,
      role: role || "developer",
      department,
    });

    // Send response
    sendSuccess(res, user, "User registered successfully", HTTP_STATUS.CREATED);
  } catch (error) {
    const statusCode = error.message.includes("already exists")
      ? HTTP_STATUS.CONFLICT
      : HTTP_STATUS.BAD_REQUEST;
    sendError(res, error.message, statusCode, error);
  }
});

/**
 * POST /auth/login
 * Login user
 * Status: 200
 */
export const login = asyncHandler(async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return sendError(res, "Email and password are required", HTTP_STATUS.BAD_REQUEST);
    }

    // Call service
    const result = await loginUser({ email, password });

    // Send response
    sendSuccess(
      res,
      {
        token: result.token,
        ...result.data,
      },
      "Login successful",
      HTTP_STATUS.OK
    );
  } catch (error) {
    const statusCode = error.message.includes("Invalid") 
      ? HTTP_STATUS.BAD_REQUEST
      : HTTP_STATUS.UNAUTHORIZED;
    sendError(res, error.message, statusCode, error);
  }
});

/**
 * GET /auth/me
 * Get current authenticated user
 * Auth Required: Yes
 * Status: 200
 */
export const getCurrentUserProfile = asyncHandler(async (req, res) => {
  try {
    // Get user ID from JWT token (set by auth middleware)
    const userId = req.user._id;

    // Call service
    const user = await getCurrentUser(userId);

    // Send response
    sendSuccess(
      res,
      user,
      "Authenticated user fetched successfully",
      HTTP_STATUS.OK
    );
  } catch (error) {
    const statusCode = error.message.includes("not found")
      ? HTTP_STATUS.NOT_FOUND
      : HTTP_STATUS.UNAUTHORIZED;
    sendError(res, error.message, statusCode, error);
  }
});
