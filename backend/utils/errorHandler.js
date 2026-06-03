/**
 * Custom Error Handler
 */
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

/**
 * Generate Success Response
 */
export const sendSuccess = (res, data, message = "Operation successful", statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Generate Paginated Success Response
 */
export const sendPaginatedSuccess = (
  res,
  data,
  page,
  limit,
  total,
  message = "Data fetched successfully",
  statusCode = 200
) => {
  const totalPages = Math.ceil(total / limit);
  res.status(statusCode).json({
    success: true,
    message,
    page,
    limit,
    total,
    totalPages,
    data,
  });
};

/**
 * Generate Error Response
 */
export const sendError = (res, message = "An error occurred", statusCode = 500) => {
  res.status(statusCode).json({
    success: false,
    message,
  });
};

/**
 * Async Handler Wrapper for Express routes
 * Catches errors and passes them to error middleware
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Central Error Middleware
 */
export const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "An error occurred";

  console.error(`[Error] ${statusCode}: ${message}`);

  if (process.env.NODE_ENV === "development") {
    console.error(err.stack);
  }

  sendError(res, message, statusCode, err);
};

/**
 * Validation Error Handler
 */
export const handleValidationError = (res, errors, statusCode = 400) => {
  const message = Array.isArray(errors)
    ? errors.join(", ")
    : typeof errors === "object"
    ? Object.values(errors).join(", ")
    : errors;

  sendError(res, message, statusCode);
};

/**
 * Not Found Handler
 */
export const notFoundHandler = (req, res) => {
  sendError(res, "Route not found", 404);
};
