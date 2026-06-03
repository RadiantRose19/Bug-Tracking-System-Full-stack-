import { runSync } from "../services/syncService.js";
import { sendSuccess, sendError, asyncHandler } from "../utils/errorHandler.js";
import { HTTP_STATUS } from "../utils/constants.js";

export const syncData = asyncHandler(async (req, res) => {
  try {
    const dataset = req.app.locals.dataset;
    const result = await runSync(dataset);

    sendSuccess(
      res,
      {
        totalFetched: result.totalFetched,
        inserted: result.inserted,
        duplicates: result.duplicates,
        rejected: result.rejected,
      },
      "Dataset synchronized successfully",
      HTTP_STATUS.OK
    );
  } catch (error) {
    const statusCode = error.message.includes("loaded yet")
      ? HTTP_STATUS.BAD_REQUEST
      : HTTP_STATUS.INTERNAL_SERVER_ERROR;
    sendError(res, error.message, statusCode, error);
  }
});