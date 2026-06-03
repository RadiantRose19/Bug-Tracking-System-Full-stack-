import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { generateToken } from "../middleware/auth.js";

/**
 * User registration service
 */
export const registerUser = async (userData) => {
  const { name, email, password, role = "developer", department } = userData;

  // Validate required fields
  if (!name || !email || !password) {
    throw new Error("Name, email, and password are required");
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error("Invalid email format");
  }

  // Validate password length
  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters long");
  }

  // Check if user already exists
  const existingUser = await User.findOne({
    $or: [{ email: email.toLowerCase() }],
  });

  if (existingUser) {
    throw new Error("User with this email already exists");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Generate unique userId
  const userCount = await User.countDocuments();
  const userId = `USR${String(userCount + 1).padStart(4, "0")}`;

  // Create new user
  const newUser = await User.create({
    userId,
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password: hashedPassword,
    role: role.toLowerCase(),
    department: department ? department.trim() : undefined,
    status: "active",
  });

  // Return user data (without password)
  return {
    _id: newUser._id,
    userId: newUser.userId,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    createdAt: newUser.createdAt,
  };
};

/**
 * User login service
 */
export const loginUser = async (credentials) => {
  const { email, password } = credentials;

  // Validate required fields
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  // Find user by email
  const user = await User.findOne({ email: email.toLowerCase().trim() });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  // Check if user is active
  if (user.status !== "active") {
    throw new Error("User account is inactive");
  }

  // Generate token
  const token = generateToken(user);

  // Return user data and token
  return {
    token,
    data: {
      _id: user._id,
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

/**
 * Get current authenticated user
 */
export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  if (user.status !== "active") {
    throw new Error("User account is inactive");
  }

  return {
    _id: user._id,
    userId: user.userId,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    status: user.status,
  };
};
