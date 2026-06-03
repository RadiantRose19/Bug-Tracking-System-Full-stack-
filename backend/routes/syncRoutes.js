import express from "express";
import { syncData } from "../controllers/syncController.js";
import { verifyAuth, verifyRole } from "../middleware/auth.js";

const router = express.Router();

router.post("/", verifyAuth, verifyRole(["admin", "manager"]), syncData);

export default router;
