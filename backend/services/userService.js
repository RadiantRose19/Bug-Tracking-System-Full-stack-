import mongoose from "mongoose";
import User from "../models/User.js";

export const getUsers = async ({ page = 1, limit = 10 }) => {
  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.max(Number(limit) || 10, 1);
  const skip = (pageNum - 1) * limitNum;

  const [total, users] = await Promise.all([
    User.countDocuments(),
    User.find()
      .select("_id userId name email role status")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
  ]);

  return {
    users,
    page: pageNum,
    limit: limitNum,
    total,
  };
};

export const getUserById = async (id) => {
  let user = null;

  if (mongoose.Types.ObjectId.isValid(id)) {
    user = await User.findById(id).select(
      "_id userId name email role department status"
    );
  }

  if (!user) {
    user = await User.findOne({ userId: id }).select(
      "_id userId name email role department status"
    );
  }

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};