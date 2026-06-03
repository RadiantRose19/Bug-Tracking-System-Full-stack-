import { syncDataset } from "../utils/syncDataset.js";

export const runSync = async (dataset) => {
  if (!dataset) {
    throw new Error("Dataset is not loaded yet");
  }

  return syncDataset(dataset);
};