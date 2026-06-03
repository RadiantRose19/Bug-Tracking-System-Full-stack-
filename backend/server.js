import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/db.js";
import { syncDataset } from "./utils/syncDataset.js";
import { verifyAuth, verifyRole } from "./middleware/auth.js";
import { errorMiddleware, notFoundHandler } from "./utils/errorHandler.js";
import User from "./models/User.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import syncRoutes from "./routes/syncRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = Number(process.env.PORT) || 3002;
const apiBaseUrl = (process.env.API_BASE_URL || "https://t4e-testserver.onrender.com/api").replace(/\/$/, "");

app.use(express.json());
app.use(cors());

app.locals.dataset = null;
let loadError = null;

const normalizeSetCandidates = (rawSet) => {
  const trimmed = rawSet.trim();
  const upper = trimmed.toUpperCase();
  const cleaned = upper.replace(/[\s_-]/g, "");
  const candidates = new Set();

  if (!trimmed) return [];
  candidates.add(trimmed);
  candidates.add(upper);
  candidates.add(cleaned);

  if (/^[A-Z]$/.test(cleaned)) {
    candidates.add(cleaned);
    candidates.add(`SET_${cleaned}`);
    candidates.add(`SET${cleaned}`);
    candidates.add(`SET-${cleaned}`);
  }

  if (/^SET[A-Z]$/.test(cleaned)) {
    const letter = cleaned.slice(3);
    candidates.add(letter);
    candidates.add(`SET_${letter}`);
    candidates.add(`SET-${letter}`);
  }

  return Array.from(candidates).filter(Boolean);
};

const isInvalidSetError = (error) => {
  const message = error?.response?.data?.message || error?.response?.data?.error || error?.message || "";
  return message.toLowerCase().includes("invalid set");
};

const loadDataset = async () => {
  const studentId = (process.env.STUDENT_ID || "").trim();
  const password = (process.env.STUDENT_PASSWORD || "").trim();
  const rawSet = (process.env.STUDENT_SET || "").trim();

  if (!studentId || !password || !rawSet) {
    throw new Error("STUDENT_ID, STUDENT_PASSWORD, and STUDENT_SET are required in .env");
  }

  const setCandidates = normalizeSetCandidates(rawSet);
  console.log(`Loading dataset with: studentId=${studentId}, set=${rawSet}`);

  let tokenRes = null;
  let lastError = null;

  for (const candidate of setCandidates) {
    try {
      console.log(`Trying dataset set value: ${candidate}`);
      tokenRes = await axios.post(`${apiBaseUrl}/public/token`, {
        studentId,
        password,
        set: candidate,
      });
      console.log(`Dataset token acquired with set=${candidate}`);
      break;
    } catch (error) {
      lastError = error;
      if (!isInvalidSetError(error)) {
        throw error;
      }
      console.warn(`Set candidate rejected: ${candidate}`);
    }
  }

  if (!tokenRes) {
    throw lastError || new Error("Unable to fetch dataset token");
  }

  const { token, dataUrl } = tokenRes.data;
  const dataRes = await axios.get(`${apiBaseUrl}${dataUrl}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  app.locals.dataset = dataRes.data;
  loadError = null;
  console.log(`Dataset loaded for ${studentId} (${rawSet})`);
};

/**
 * Root endpoint
 */
app.get("/", (_req, res) => {
  res.json({
    message: "API is running",
    endpoints: ["/health", "/dataset", "/sync", "/auth"],
    datasetLoaded: app.locals.dataset !== null,
  });
});

/**
 * Health check endpoint
 */
app.get("/health", async (_req, res) => {
  try {
    const documentCount = await User.countDocuments();
    res.status(200).json({
      success: true,
      message: "Database connected successfully",
      data: {
        database: "connected",
        documentCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message,
    });
  }
});

/**
 * Get dataset endpoint
 */
app.get("/dataset", (req, res) => {
  const currentDataset = req.app.locals.dataset;
  if (loadError) {
    return res.status(503).json({ error: loadError });
  }
  if (!currentDataset) {
    return res.status(503).json({ error: "Dataset is still loading. Try again in a few seconds." });
  }
  res.json(currentDataset);
});

/**
 * Auth Routes
 */
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/sync", syncRoutes);

/**
 * Not Found Handler
 */
app.use(notFoundHandler);

/**
 * Global Error Handler
 */
app.use(errorMiddleware);

const startServer = async () => {
  try {
    await connectDB();
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }

  try {
    await loadDataset();
  } catch (err) {
    loadError = err.response?.data?.message || err.message;
    console.error("Error loading dataset:", loadError);
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log(`Dataset: http://localhost:${PORT}/dataset`);
    console.log(`Sync endpoint: POST http://localhost:${PORT}/sync`);
    console.log(`Auth endpoints: http://localhost:${PORT}/auth`);
  });
};

startServer();


