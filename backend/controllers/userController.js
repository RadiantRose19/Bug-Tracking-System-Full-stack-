import { getUsers, getUserById } from "../services/userService.js";
import { sendPaginatedSuccess, sendSuccess, sendError, asyncHandler } from "../utils/errorHandler.js";
import { HTTP_STATUS } from "../utils/constants.js";

export const fetchUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const result = await getUsers({ page, limit });

  sendPaginatedSuccess(
    res,
    result.users,
    result.page,
    result.limit,
    result.total,
    "Users fetched successfully",
    HTTP_STATUS.OK
  );
});

export const fetchUserById = asyncHandler(async (req, res) => {
  try {
    const user = await getUserById(req.params.id);
    sendSuccess(res, user, "User fetched successfully", HTTP_STATUS.OK);
  } catch (error) {
    const statusCode = error.message.includes("not found")
      ? HTTP_STATUS.NOT_FOUND
      : HTTP_STATUS.BAD_REQUEST;
    sendError(res, error.message, statusCode, error);
  }
});